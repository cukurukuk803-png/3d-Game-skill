"""Compare identical brief pairs on a dedicated, loopback-only llama.cpp instance."""

import argparse, json, subprocess, sys
from pathlib import Path
from urllib.request import Request, build_opener, ProxyHandler

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--port", default=19572, type=int)
parser.add_argument("--model", required=True)
args = parser.parse_args()
url = "http://127.0.0.1:" + str(args.port) + "/v1/chat/completions"
http = build_opener(ProxyHandler({}))
labels = ["rpg", "platformer", "open-world", "blank", "racing", "shooter", "puzzle"]
system = (
    "Choose a 3D game template. Output exactly one label: "
    + ", ".join(labels)
    + ". Use blank for unsupported genres."
)


def cli(cmd, idea):
    return json.loads(
        subprocess.check_output(
            [sys.executable, "-B", ROOT / "scripts/arunika.py", cmd, idea]
        )
    )


results = []
for idea, expected, topic in json.loads((ROOT / "eval/extended.json").read_text()):
    plan = cli("plan", idea)["preset"]
    routes = [r["topic"] for r in cli("route", idea)["routes"]]
    row = dict(idea=idea, expected=expected, topic=topic, plan=plan, routes=routes)
    for condition in ["without", "with"]:
        hint = (
            ""
            if condition == "without"
            else "\nArunika plan: " + plan + "\nModules: " + ", ".join(routes)
        )
        req = dict(
            model=args.model,
            temperature=0,
            seed=42,
            max_tokens=14,
            grammar="root ::= " + " | ".join(json.dumps(s) for s in labels),
            messages=[
                dict(role="system", content=system),
                dict(role="user", content=idea + hint),
            ],
        )
        with http.open(
            Request(
                url,
                data=json.dumps(req).encode(),
                headers={"Content-Type": "application/json"},
            ),
            timeout=360,
        ) as response:
            answer = json.load(response)["choices"][0]["message"]["content"]
        row[condition] = {"answer": answer, "correct": answer.strip().lower() == expected}
    results.append(row)
    print(json.dumps(row, ensure_ascii=False), file=sys.stderr, flush=True)
print(
    json.dumps(
        dict(model=args.model, systemPrompt=system, results=results),
        ensure_ascii=False,
        indent=2,
    )
)
