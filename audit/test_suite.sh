#!/bin/bash
set -u
cd "$(dirname "$0")/../arunika-3d" || exit 1
export CHROMIUM=/usr/bin/chromium PYTHONDONTWRITEBYTECODE=1 LIBGL_ALWAYS_SOFTWARE=1
log=../audit/${1:-cek}
mkdir -p "$log"
: > "$log/status.txt"
run_check() {
 name="$1"; shift; echo "$@" >"$log/$name.txt"; "$@" >> "$log/$name.txt" 2>&1
 echo "$? $name $*" | tee -a "$log/status.txt"
}
run_check npm npm test
run_check hashes sha256sum -c SHA256SUMS
run_check tools node scripts/build-tools.mjs --check
run_check doctor python3 scripts/kit.py doctor
run_check check python3 -B scripts/kit.py check
run_check archive python3 -B tests/archive.py
run_check studio python3 -B tests/studio.py
run_check generator python3 -B tests/generator.py
run_check scout node scripts/asset-scout.mjs selftest
run_check browser python3 -B tests/browser.py
run_check teluk python3 -B tests/teluk.py
