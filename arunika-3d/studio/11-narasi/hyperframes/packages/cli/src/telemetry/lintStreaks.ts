// ---------------------------------------------------------------------------
// Lint streaks: how many edits a finding survives before it clears.
//
// The expensive lint rule is not the slow one, it is the one an agent cannot
// satisfy. That shows up as the same code reappearing on a file the agent just
// edited, over and over. A single lint run cannot see it — the signal only
// exists across runs — so this module keeps the minimum state needed to
// reconstruct it.
//
// What counts as an iteration: the file's content digest CHANGED since the
// last run and the code is still there. Re-running lint on an untouched file
// is not an attempt and does not advance a streak, which is what keeps
// `hyperframes check` (which lints on every invocation) from inflating the
// numbers.
//
// State lives in ~/.hyperframes/lint-streaks.json, the same directory as
// config.json and install-state.json, so `rm -rf ~/.hyperframes` is still a
// full reset. It stores digests only: no file paths, no project names, no
// composition source. The file key is a hash of the absolute path, which is
// enough to correlate consecutive runs on one machine and useless anywhere
// else. Nothing here is written when telemetry is off.
// ---------------------------------------------------------------------------

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { HyperframeLintSeverity } from "@hyperframes/lint";
import { shouldTrack } from "./client.js";

const STATE_FILE = join(homedir(), ".hyperframes", "lint-streaks.json");

/**
 * Emit an unresolved streak once it reaches this many surviving edits. Without
 * it a code that NEVER clears would never produce an event, which is exactly
 * the case worth seeing.
 */
const UNRESOLVED_REPORT_AT = 3;

/** Drop file entries untouched for this long so the state file stays bounded. */
const ENTRY_TTL_MS = 14 * 24 * 60 * 60 * 1000;

/** Hard cap on tracked files, oldest evicted first. */
const MAX_TRACKED_FILES = 500;

interface CodeStreak {
  /** Edits this code has survived. 0 means "first seen, not yet re-linted". */
  edits: number;
  /** Whether an unresolved event has already been emitted for this streak. */
  reported: boolean;
  severity: HyperframeLintSeverity;
}

interface FileEntry {
  contentHash: string;
  codes: Record<string, CodeStreak>;
  updatedAt: number;
}

interface StreakState {
  version: 1;
  files: Record<string, FileEntry>;
}

export interface LintStreakEvent {
  code: string;
  severity: HyperframeLintSeverity;
  /** Edits the finding survived. */
  edits: number;
  /** True when the finding is now gone, false when it is still stuck. */
  cleared: boolean;
}

function emptyState(): StreakState {
  return { version: 1, files: {} };
}

function readState(): StreakState {
  try {
    const parsed: unknown = JSON.parse(readFileSync(STATE_FILE, "utf-8"));
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      (parsed as StreakState).version === 1 &&
      typeof (parsed as StreakState).files === "object"
    ) {
      return parsed as StreakState;
    }
  } catch {
    // Missing, unreadable, or written by a future version — a streak history is
    // an optimisation, not a correctness input, so start over rather than fail
    // the lint run that called us.
  }
  return emptyState();
}

function writeState(state: StreakState, now: number): void {
  const entries = Object.entries(state.files)
    .filter(([, entry]) => now - entry.updatedAt < ENTRY_TTL_MS)
    .sort(([, a], [, b]) => b.updatedAt - a.updatedAt)
    .slice(0, MAX_TRACKED_FILES);

  try {
    mkdirSync(join(homedir(), ".hyperframes"), { recursive: true });
    writeFileSync(
      STATE_FILE,
      JSON.stringify({ version: 1, files: Object.fromEntries(entries) }),
      "utf-8",
    );
  } catch {
    // A read-only or full home directory must not break `hyperframes lint`.
  }
}

function fileKey(projectDir: string, file: string): string {
  return createHash("sha256").update(`${projectDir}\x00${file}`).digest("hex").slice(0, 16);
}

/**
 * Fold this lint run into the streak history and return the events worth
 * emitting. Pure with respect to telemetry: the caller decides what to send.
 *
 * Returns an empty array (and writes nothing) when telemetry is disabled.
 */
export function recordLintRun(
  projectDir: string,
  results: ReadonlyArray<{
    file: string;
    contentHash: string;
    findings: ReadonlyArray<{ code: string; severity: HyperframeLintSeverity }>;
  }>,
  now: number = Date.now(),
): LintStreakEvent[] {
  if (!shouldTrack()) return [];

  const state = readState();
  const events: LintStreakEvent[] = [];

  for (const { file, contentHash, findings } of results) {
    const key = fileKey(projectDir, file);
    const previous = state.files[key];
    const severityByCode = firstSeverityPerCode(findings);

    const codes =
      !previous || previous.contentHash === contentHash
        ? carryForward(previous, severityByCode)
        : foldEdit(previous, severityByCode, events);

    state.files[key] = { contentHash, codes, updatedAt: now };
  }

  writeState(state, now);
  return events;
}

function firstSeverityPerCode(
  findings: ReadonlyArray<{ code: string; severity: HyperframeLintSeverity }>,
): Map<string, HyperframeLintSeverity> {
  const severityByCode = new Map<string, HyperframeLintSeverity>();
  for (const finding of findings) {
    if (!severityByCode.has(finding.code)) severityByCode.set(finding.code, finding.severity);
  }
  return severityByCode;
}

/**
 * The file was not touched since the last run (or has never been seen), so no
 * attempt was made and no streak advances. Existing counts are preserved.
 */
function carryForward(
  previous: FileEntry | undefined,
  severityByCode: Map<string, HyperframeLintSeverity>,
): Record<string, CodeStreak> {
  const codes: Record<string, CodeStreak> = {};
  for (const [code, severity] of severityByCode) {
    codes[code] = previous?.codes[code] ?? { edits: 0, reported: false, severity };
  }
  return codes;
}

/**
 * The file changed since the last run. Every code that is still here survived
 * an edit; every code that is gone was fixed by it. Appends to `events`.
 */
function foldEdit(
  previous: FileEntry,
  severityByCode: Map<string, HyperframeLintSeverity>,
  events: LintStreakEvent[],
): Record<string, CodeStreak> {
  const codes: Record<string, CodeStreak> = {};

  for (const [code, severity] of severityByCode) {
    const prior = previous.codes[code];
    if (!prior) {
      // Newly introduced by the edit — a fresh streak, not a survivor.
      codes[code] = { edits: 0, reported: false, severity };
      continue;
    }
    const edits = prior.edits + 1;
    const shouldReport = !prior.reported && edits >= UNRESOLVED_REPORT_AT;
    if (shouldReport) events.push({ code, severity, edits, cleared: false });
    codes[code] = { edits, reported: prior.reported || shouldReport, severity };
  }

  for (const [code, prior] of Object.entries(previous.codes)) {
    if (severityByCode.has(code)) continue;
    events.push({ code, severity: prior.severity, edits: prior.edits + 1, cleared: true });
  }

  return codes;
}

/** The on-disk location, so a caller (or a test) can point at or clear it. */
export const LINT_STREAK_STATE_FILE = STATE_FILE;

// Arunika: escaped the NUL separator for text-safe distribution.
