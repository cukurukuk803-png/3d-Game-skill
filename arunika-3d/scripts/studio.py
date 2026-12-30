"""Offline lookup for the imported skills. The human-readable map owns the routes."""
from pathlib import Path
import hashlib
import json
import re

if __package__:
    from .clarify import resolve_hp
else:
    from clarify import resolve_hp

ROOT = Path(__file__).resolve().parents[1]
GUIDE = "BACA-DULU.md"
INDEX = ROOT / "catalog/studio.json"


def normalize(value):
    return " ".join(re.findall(r"\w+\+*", value.casefold().replace("_", " ")))


# Pair nearby evidence instead of treating every wall, hit or adjective as a task.
PASS_THROUGH = frozenset("""
    tembus nembus nembusin menembus ditembus ketembus tembusin
    nerobos terobos menerobos lolos bablas nyelonong
    ngelewatin ngelewati melewati nyangkut kejebak terjebak jatuh jatoh
    clipping clips clip stuck falls falling through
""".split())
SOLID = frozenset("""
    tembok dinding pagar lantai tanah batu pintu gerbang atap plafon objek
    penghalang pembatas rintangan collider beton platform map
    wall walls door ground floor barrier obstacle geometry
""".split())
ACTION = frozenset("""
    pukul pukulan dipukul mukul memukul nonjok tonjok tonjokan tinju punch punches
    tendang tendangan nendang kick tebas tebasan sabetan gebuk hantam hantaman
    serang serangan nyerang hit hits melee combat pedang senjata tembakan
    nembak tembak shoot shooting lompat lompatan mendarat landing jump dash
    ledakan benturan impact tabrakan
""".split())
FEEDBACK = frozenset("""
    rasa rasanya berasa kerasa terasa feel feels feedback impact bobot berbobot
    berat ringan mantap mantep mantul nampol nendang puas satisfying punchy juicy
    hambar lemes lemah datar flat weightless garing greget bertenaga ngena ngangkat
""".split())


def nearby(tokens, actions, cues, radius=5):
    for i, token in enumerate(tokens):
        if token in actions:
            left = tokens[max(0, i-radius):i]
            right = tokens[i+1:i+radius+1]
            if cues.intersection(left + right):
                return True
    return False


def route_terms(query):
    """Return shared tokens and the specific task to prioritize in both routers."""
    tokens = normalize(resolve_hp(query)).split()
    # Possessives are common on action words and object names in informal briefs.
    roots = [re.sub(r"(?:nya|ku|mu)$", "", t) for t in tokens]
    physical = [t for i, t in enumerate(roots)
                if not (t == "tembus" and roots[i+1:i+2] == ["pandang"])]
    if ({"tunneling", "tunnelling", "collider", "collision", "collisions", "kolisi"}.intersection(roots)
            or nearby(physical, PASS_THROUGH, SOLID)
            or ({"bug", "glitch", "malah", "kok"}.intersection(roots)
                and nearby(physical, {"masuk", "nyusup", "masukin"}, {"tembok", "dinding", "lantai", "tanah", "batu"}))):
        return tokens, "collision"
    # On mobile, distinguish sluggish performance from feedback after an action.
    feel = []
    for token in roots:
        if token in {"berat", "ringan", "kerasa", "terasa", "berasa"}:
            recent = feel[-3:]
            if "ponsel" in recent and not ACTION.intersection(recent):
                continue
        feel.append(token)
    if (set(roots) & {"gamefeel", "hitstop", "knockback", "screenshake", "juice"}
            or re.search(r"\b(?:game feel|screen shake|hit stop|umpan balik aksi)\b", " ".join(roots))
            or nearby(feel, ACTION, FEEDBACK)):
        return tokens, "gamefeel"
    return tokens, None


def rules():
    engines, tasks = {}, []
    section = ""
    for line in (ROOT / GUIDE).read_text(encoding="utf8").splitlines():
        if line.startswith("## "):
            section = line[3:]
        if not line.startswith("| ") or ("](" not in line and "`studio-lokal/" not in line):
            continue
        scope, terms, link = (s.strip() for s in line.strip("|").split("|"))
        if "`studio-lokal/" in link:
            label, path = link.rstrip("`").split(" — `")
        else:
            label, path = re.fullmatch(r"\[(.+?)\]\((.+?)\)", link).groups()
        entry = dict(topic=label, file=path)
        aliases = [normalize(t) for t in terms.split(",")]
        if section == "Mesin dan framework":
            engines[scope] = aliases, entry
        else:
            tasks.append((scope, aliases, entry))
    return engines, tasks


def project_engine(project):
    if not project:
        return None
    if not project.is_dir():
        raise ValueError("Direktori proyek tidak ditemukan")
    if (project / "project.godot").exists():
        return "godot"
    if (project / "ProjectSettings/ProjectVersion.txt").exists():
        return "unity"
    if any(project.glob("*.uproject")):
        return "unreal"
    package = project / "package.json"
    if package.exists():
        data = json.loads(package.read_text(encoding="utf8"))
        deps = {**data.get("devDependencies", {}), **data.get("dependencies", {})}
        for lib, engine in [
            ("@react-three/fiber", "r3f"), ("babylonjs", "babylon"),
            ("@babylonjs/core", "babylon"), ("playcanvas", "playcanvas"),
            ("phaser", "phaser"), ("pixi.js", "pixi"), ("three", "arunika")
        ]:
            if lib in deps:
                return engine
    return None


def status(entry):
    path = entry["file"]
    part = path.split("/")[1]
    if not (ROOT / path).is_file():
        if path.startswith("studio-lokal/"):
            return dict(entry, missing="Salinan lokal diperlukan. Lihat KREDIT.md")
        return dict(entry, missing="paket/" + part + ".zip")
    return entry


def route(query, project, limit):
    engines, tasks = rules()
    aliases = [terms for terms, _ in engines.values()] + [terms for _, terms, _ in tasks]
    vocabulary = {word for terms in aliases for term in terms for word in term.split()}

    def correct(word):
        if word in vocabulary or not 5 <= len(word) <= 24 or not word.isalpha():
            return word
        variants = {word[:i] + word[i:i+2][::-1] + word[i+2:] for i in range(len(word)-1)}
        variants.update(word[:i] + word[i+1:] for i in range(1, len(word)) if word[i] == word[i-1])
        hits = variants & vocabulary
        return hits.pop() if len(hits) == 1 else word

    tokens, intent = route_terms(query)
    q = " " + " ".join(map(correct, tokens)) + " "

    # Prefer longer phrases, then the first mention. Never match "ui" in "build".
    def rank(terms):
        return max(((len(t.split()), -q.index(" " + t + " ")) for t in terms
                    if " " + t + " " in q), default=(0, 0))

    engine = project_engine(project)
    if not engine:
        matches = [(rank(terms), e) for e, (terms, _) in engines.items() if rank(terms)[0]]
        engine = max(matches)[1] if matches else None
    # Phaser 4 specialists rely on APIs absent from Phaser 3.
    phaser3 = " phaser 3 " in q
    if engine == "phaser" and project and (project / "package.json").exists():
        pkg = json.loads((project / "package.json").read_text(encoding="utf8"))
        version = pkg.get("dependencies", {}).get("phaser", pkg.get("devDependencies", {}).get("phaser", ""))
        phaser3 |= bool(re.match(r"^[~^]?3[.]", version))
    ranked = []
    for scope, terms, entry in tasks:
        if scope not in ("semua", engine):
            continue
        if phaser3 and scope == "phaser":
            continue
        size, pos = rank(terms)
        primary = intent in terms
        if primary or size:
            # Prefer specific mechanics over a genre or tool introduction.
            specific = (entry["topic"] != "blender-core"
                        and "/skills/genres/" not in entry["file"]
                        and "/genres/chipsets/" not in entry["file"])
            # One inferred task may have both a generic and an engine guide.
            # Rank those together, letting the engine-specific one win.
            ranked.append(((primary, 0 if primary else size, scope != "semua", specific, pos), entry))
    ranked.sort(key=lambda pair: pair[0], reverse=True)
    results = []
    covered = set()
    for (primary, size, _, _, pos), entry in ranked:
        if primary:
            span = {intent}
        else:
            start = len(q[:-pos].split()) if pos else 0
            span = set(range(start, start + size))
        if span <= covered:
            continue
        covered.update(span)
        results.append(status(entry))
    if engine and not any(k[2] for k, _ in ranked):
        results.insert(min(1, len(results)), status(engines[engine][1]))
    if not results:
        results = search(query, limit, exact=True)
    return engine, results[:limit]


def identifier(path):
    parts = Path(path).parts
    return "/".join(parts[2 if parts[0] == "studio" else 1:-1])


def search(query, limit, source="", exact=False):
    terms = normalize(query)
    if not terms:
        return []
    rows = json.loads(INDEX.read_text(encoding="utf8"))
    sources = json.loads((ROOT / "catalog/studio-sources.json").read_text(encoding="utf8"))
    for src in sources:
        for path, digest in src.get("localOnly", {}).items():
            if path.endswith("/SKILL.md") and (ROOT / path).is_file():
                name, desc = describe(ROOT / path)
                rows.append(dict(id=identifier(path), name=name, file=path, hash=digest, description=desc, source=src["repo"]))
    matches = []
    for item in rows:
        if source and source.casefold() not in (item["source"] + "/" + item["file"].split("/")[2]).casefold():
            continue
        if query.strip() == item["id"]:
            return [status({k: v for k, v in item.items() if k != "hash"})]
        if "/fixtures/" in item["file"]:
            continue
        name = normalize(item["name"])
        path = normalize(item["file"].rsplit("/", 1)[0])
        if exact and terms != name:
            continue
        tokens = set(terms.split())
        if not tokens <= set((path + " " + name + " " + normalize(item["description"])).split()):
            continue
        score = (terms == name, terms in name, len(tokens & set(name.split())), terms in path)
        matches.append((score, item))
    seen = set()
    results = []
    for _, item in sorted(matches, key=lambda m: m[0], reverse=True):
        if item["hash"] in seen:
            continue
        seen.add(item["hash"])
        results.append(status({k: v for k, v in item.items() if k != "hash"}))
        if len(results) >= limit:
            break
    return results


def describe(path):
    text = path.read_text(encoding="utf-8-sig")
    name = path.parent.name
    desc = ""
    if text.startswith("---\n"):
        front = text.split("\n---", 1)[0]
        for key, value in re.findall(r"^(name|description):[ \t]*(.*(?:\n[ \t]+.*)*)", front, re.M):
            value = " ".join(value.strip(" >|-\n\t\"'").split())
            if key == "name":
                name = value or name
            else:
                desc = value
    if not desc:
        desc = " ".join(s.strip("# ") for s in text.splitlines() if s.strip())
    return name, desc[:320]


def index():
    sources = json.loads((ROOT / "catalog/studio-sources.json").read_text())
    rows = []
    pages = {}
    for source in sources:
        folder = ROOT / source["folder"]
        page = pages.setdefault(folder.parent, [f"# {folder.parent.name}", ""])
        repo = source["repo"]
        page.extend([f"## {repo}", "", source["focus"], ""])
        for local in source.get("localOnly", {}):
            if local.endswith(".md") and "LICENSE" not in local:
                page.append(f"- Lokal saja — `{local}`")
        if not source["files"]:
            page.extend(["Di ZIP hanya metadata. Lihat KREDIT.md.", ""])
            continue
        paths = sorted(folder.rglob("SKILL.md"))
        if len(paths) != source["importedSkills"]:
            raise ValueError("Paket tidak lengkap: " + repo)
        for readme in ("README.md", "readme.md", "docs/README.md"):
            if (folder / readme).is_file():
                page.extend([f"[Dokumentasi]({folder.name}/{readme})", ""])
                break
        for path in paths:
            name, desc = describe(path)
            rows.append(dict(id=identifier(path.relative_to(ROOT)), name=name, source=repo, file=path.relative_to(ROOT).as_posix(),
                             description=desc, hash=hashlib.sha256(path.read_bytes()).hexdigest()))
            rel = path.relative_to(folder.parent).as_posix()
            page.append(f"- [{name}]({rel}) — `{path.parent.relative_to(folder)}`")
        page.append("")
    if len({row["id"] for row in rows}) != len(rows):
        raise ValueError("ID skill ganda")
    INDEX.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
    for part, lines in pages.items():
        (part / "INDEX.md").write_text("\n".join(lines), encoding="utf8")
    print(len(rows), "SKILL.md,", len({row["hash"] for row in rows}), "isi unik")


if __name__ == "__main__":
    index()
