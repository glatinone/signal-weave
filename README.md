# Signal Weave: Twin Tails · 0.2.0

[Open the live demo](https://signal-weave-glatinone.pages.dev/)

![Twin Tails score receipt with the two possible opening calls.](docs/demo.png)

An original two-person memory relay for one screen. One player watches the first three flashes. The other sees the last two. Every ending fits two different openings, so learning the deck does not tell the second player which opening was shown.

## Run locally in 60 seconds

Clone or download the repository and open **index.html** in a modern browser. Local HTML, CSS, JavaScript and generated pattern data are included. No account, key, API, data subscription, server, internet connection or package installation is needed for local play.

1. Let the anchor look away. Leave Sound cues off if the other player can hear them. Choose No time limit before starting if needed.
2. The scout starts the relay, watches three flashes, then uses the numbered pads or number keys 1–4 to repeat the opening. Each input counts.
3. On Pass the screen, the scout says the pad numbers or signals them using fingers. The anchor takes the device and chooses Anchor ready.
4. Watch two final beats. Enter all five in order: the opening from the scout, then those two beats. Ten points per correct position across both turns, plus twenty if all eight inputs match.
5. Inspect the receipt to see the other possible call. Next crew clears the receipt and selects a different ending. Refresh resets the session.

The default **input** windows are 14 seconds for the scout and 20 for the anchor. The handoff is not timed. The game relies on people playing by the look-away rule. There is no networked multiplayer, persistent leaderboard or anti-cheat system.

## Build and test

Reproduction versions: Python 3.12.16 and Node 24.24.0. See .python-version and .nvmrc. No npm install is needed. In this directory:

```sh
python3 tools/build_web.py
python3 -m unittest tests.test_routes tests.test_handoff -v
node --test tests/engine.cjs tests/twins.cjs
```

The Python command validates and compiles the patterns, then copies the game into public/ for static preview. It does not deploy. Open public/index.html or run `python3 -m http.server 8080 --bind 127.0.0.1 --directory public` and visit [localhost](http://127.0.0.1:8080/). Stop with Ctrl+C. On Windows use `py -3` in place of `python3`.

Browser QA is optional. In a separate environment with a browser, install `python3 -m pip install -r requirements-browser.txt`, then `python3 -m playwright install chromium`, or set CHROME_BIN to your existing Chromium. Initial tool installation may need network access. Run `python3 tests/gui_check.py` from a working copy after building. Playwright 1.62.0 was used with Chrome for Testing 159.0.8154.59. Tests run offline and overwrite screenshots under evidence/gui/. The first draws in the screenshot tests are fixed for repeatability. The game itself chooses randomly. The timeout test uses a controlled clock.

## Project map

- tools/build_routes.py: validates the eight motifs, four paired endings and distinct opening positions. Regenerate src/routes.js instead of editing it by hand.
- src/engine.js: phase transitions, timeouts and positional scoring.
- src/twins.js: next-pair selection and result-only explanations.
- src/game.js and src/style.css: interface, original SVG pad artwork, optional synthesized tones, number keys and touch.
- tests/: compiler, score, next-crew and browser checks.
- .idea/ and .run/: small project settings and a Python build configuration. Select your own interpreter. No machine-specific interpreter, IDE binary, account or JetBrains license is bundled.

## Development evidence and rights

[Compiler change](evidence/pycharm/deck-change.patch) ? [Before](evidence/pycharm/pycharm-before.txt) ? [After](evidence/pycharm/pycharm-after.txt) ? [Build and helper fingerprint](evidence/pycharm/pycharm-build.json).

The PyCharm Community 2024.3.5 bundled unittest helper was invoked from a terminal for four compiler checks before and after the paired-ending redesign. This is not a claim of a completed desktop IDE session or of contest eligibility. Reproduce inside PyCharm by selecting a Python interpreter, choosing unittest and running tests/test_handoff.py from the project root. See [JetBrains testing documentation](https://www.jetbrains.com/help/pycharm/testing-frameworks.html) and the [official challenge rules](https://cloud9.devpost.com/rules).

See LICENSE for the MIT terms for this game source. Original game visuals and synthesized tones. No borrowed game art, GRID dataset, sponsor assets or trademark endorsement. Development and drafting used AI assistance.
