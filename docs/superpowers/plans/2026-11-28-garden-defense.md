# Garden Defense Implementation Plan

The 45-second round gives players overlapping pigeon arrivals and two decorations to protect. Keep timed routes, input, and per-round damage in `game.js`. Draw the decorations and test hits using the same pixel rectangles in `garden.js`.

- [x] Define fixed arrival times and routes, using the existing walk and warning timings. Have the teapot route pass from a clear shot into cover and back out. Scale the sunset tint to the new round.
- [x] Draw both decorations over pigeons, keep intact and broken artwork separate, and check decoration hits before pigeon hits. Use visible body points for Space and preserve mouse and touch coordinate scaling.
- [x] Update the timer, instructions, HUD, and postcard in `index.html` and `style.css`. Reset the broken decorations with a fresh round.
- [x] Run `node --check garden.js` and `node --check game.js`. Use Playwright CLI to run a clean and damaged round, exercise cover and keyboard targeting, and test mobile touch and overlay fit. Record the results in `HANDOVER.md`.

## Manual reload

- [x] Add three pellets per round and spend one in the shared shot handler. Guard empty shots before evaluating targets or damage.
- [x] Add an ammo box and reload slot below the canvas. Capture mouse and touch pointers from pickup through release. Count a pellet only when the pointer is released inside the slot. Let the keyboard pick up and place a pellet with the same two controls.
- [x] Check a successful drop, a missed drop, empty and full ammo, keyboard controls, the timer during a drag, narrow layouts, and replay using Playwright CLI.
