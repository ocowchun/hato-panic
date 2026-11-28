# Hato Panic! handover

## Start here

Open [index.html](index.html) directly in a browser and select **Start afternoon**. The prototype uses HTML, CSS, and JavaScript with no dependencies or build step.

## Approved design

- A cozy, lived-in Japanese backyard seen from the veranda. The pixel-art scene includes tea, a crooked broom, terracotta pots, raked gravel, and a persimmon tree.
- One 45-second afternoon. Pigeons land, check their surroundings, hop down, and strut. The tail lift warns that a splat is coming. Click or tap to startle an exposed pigeon with a cartoon BB. Space targets the most urgent pigeon with a clear shot.
- Start with three pellets. Every shot spends one. Drag a pellet from the **Ammo box** into the **Reload slot** to load one while the timer runs. An outside drop leaves the count as it was. With the keyboard, activate the ammo box, then activate the reload slot. Escape cancels a pickup.
- Staggered pairs and a three-bird sunset flock keep several pigeons active. The teapot and bonsai can shield pigeons. A shot on an intact decoration breaks it, and the broken artwork stays through the end of the round.
- The postcard shows the shooed, splat, and broken counts and names any broken decorations. A clean round requires zero splats and zero breaks. **Play again** resets the garden. Sound starts off and can be enabled from the header.

## Source files

| File | Responsibility |
| --- | --- |
| [index.html](index.html) | Page, game canvas, score display, and start and end overlays |
| [style.css](style.css) | Responsive layout, typography, buttons, and pixel scaling |
| [garden.js](garden.js) | Canvas artwork, pigeon sprites, splats, and sunset tint |
| [game.js](game.js) | Arrival schedule, pigeon behavior, controls, round state, scores, and synthesized sound |

## Verification

- Passed `node --check garden.js` and `node --check game.js`.
- Passed the Playwright CLI desktop playtest at 1280 × 720 and the mobile WebKit playtest with iPhone 15 emulation. On both, a clear round ended at 15 shooed, zero splats, and zero breaks. A separate spotless-gravel round with both decorations broken lost the clean verdict and named both decorations. Replay restored the timer, scores, and intact props.
- Desktop Space skipped a warning pigeon fully behind the bonsai and shooed the exposed bird. Mobile received trusted touch input and both overlays fit at 393 px and 320 px. The tests also checked overlap during the opening, the three-bird sunset flock, and splats from unattended pigeons.
- A normal-speed Chromium run switched to the second pigeon at about 5 seconds, then shooed the first as it cleared the teapot. The postcard appeared after 45.3 seconds. Breaking the teapot with sound enabled produced a measurable Web Audio clink signal.
- The scripted rounds used Playwright's clock and reported zero uncaught page errors. Chromium's initial localhost load logged a 404 for `/favicon.ico`. Mobile input used emulation and audio was measured in the browser.
- Manual reload passed with mouse in Chromium at 1280 × 720 and WebKit at 393 px, and with browser-generated touch dragging in Chromium at 320 px. The playtest covered misses, valid drops, empty and full ammo, keyboard reload, timer progression during a drag, canceling a pending drag at sunset, and replay. A scripted desktop round shooed all 15 pigeons with 12 reloads, zero splats, and zero breaks.

## Rerun the browser playtest

Run the server from the repository root, then open the two Playwright CLI sessions. The CLI requires an HTTP URL for this playtest.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

```sh
playwright-cli -s=hato-desktop open http://127.0.0.1:8765/ --browser=chromium
playwright-cli -s=hato-mobile open http://127.0.0.1:8765/ --browser=webkit --device='iPhone 15'
```
