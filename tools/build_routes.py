"""Compile the Twin Tails deck. Only the generated rows reach the browser."""
from collections import defaultdict
import json
from pathlib import Path

SYMBOLS = ("sun", "ripple", "peak", "spark")
# Pair each tail with two calls that disagree in every position.
CARDS = {
    "crossline": ("sun", "peak", "ripple", "peak", "spark"),
    "undertow": ("ripple", "spark", "sun", "peak", "spark"),
    "stepwell": ("peak", "ripple", "spark", "sun", "ripple"),
    "northstar": ("spark", "sun", "ripple", "sun", "ripple"),
    "backbeat": ("sun", "ripple", "sun", "spark", "sun"),
    "echo": ("ripple", "peak", "ripple", "spark", "sun"),
    "turnstile": ("peak", "sun", "spark", "ripple", "peak"),
    "daybreak": ("spark", "ripple", "peak", "ripple", "peak"),
}


def compile_routes(cards):
    rows = []
    for name, sequence in cards.items():
        if len(sequence) != 5 or any(key not in SYMBOLS for key in sequence):
            raise ValueError(f"invalid motif: {name}")
        if any(a == b for a, b in zip(sequence, sequence[1:])):
            raise ValueError(f"adjacent repeat: {name}")
        rows.append({"id": name, "beats": [SYMBOLS.index(key) for key in sequence]})
    if len({tuple(row["beats"]) for row in rows}) != len(rows):
        raise ValueError("duplicate motif")
    if len({tuple(row["beats"][:3]) for row in rows}) != len(rows):
        raise ValueError("ambiguous handoff prefix")
    pairs = defaultdict(list)
    for row in rows:
        pairs[tuple(row["beats"][3:])].append(row["beats"][:3])
    if not rows:
        raise ValueError("empty deck")
    for tail, calls in pairs.items():
        if len(calls) != 2:
            raise ValueError(f"tail {tail} needs one complete pair")
        if any(x == y for x, y in zip(*calls)):
            raise ValueError(f"pair {tail} shares a call position")
    if len(pairs) < 2:
        raise ValueError("a restart needs a second tail pair")
    return rows


def main():
    dest = Path(__file__).resolve().parents[1] / "src" / "routes.js"
    data = json.dumps(compile_routes(CARDS), separators=(",", ":"))
    dest.write_text("/* Generated locally by tools/build_routes.py. */\n"
                    "window.BOOTH_ROUTES = " + data + ";\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
