# Hato Panic! handover

## Start here

Use an up-to-date Node.js 22 release to match the [GitHub Pages workflow](.github/workflows/pages.yml). Install the development tools and start the local server, then open the URL Vite prints and select **Start afternoon**.

```sh
npm ci
npm run dev
```

The game uses Canvas, HTML, CSS, and JavaScript. Vite serves and builds it, and TypeScript is configured for new rules modules.

For proposed improvements to the game rules, testing, and sprite animation, see the [engineering review and roadmap](docs/ENGINEERING-ROADMAP.md).

## Approved design

- Three locations in order. The **Veranda** introduces cover, **Shopping Street** adds a pigeon that crouches and dashes behind a planter, and **Hilltop Shrine** adds a calling pigeon that can bring forward its partner's tail lift. The latter two locations have their own breakable decorations.
- Shopping Street stays in daylight throughout the round. The named storefronts have tiled eaves, lattice windows, and noren that move in the breeze. Two drain grates and a utility pole line the street. Its three beer bottles break separately and appear as a group on the postcard.
- A cozy, lived-in Japanese backyard seen from the veranda. The pixel-art scene includes tea, a crooked broom, terracotta pots, raked gravel, and a persimmon tree.
- One 45-second afternoon. Pigeons land, check their surroundings, hop down, and strut. The tail lift warns that a splat is coming. Click or tap to startle an exposed pigeon with a cartoon BB. Space targets the most urgent pigeon with a clear shot.
- Start with three pellets. Every shot spends one. Drag a pellet from the **Ammo box** into the **Reload slot** to load one while the timer runs. An outside drop leaves the count as it was. With the keyboard, activate the ammo box, then activate the reload slot. Escape cancels a pickup.
- Staggered pairs and a three-bird sunset flock keep several pigeons active. The teapot and bonsai can shield pigeons. A shot on an intact decoration breaks it, and the broken artwork stays through the end of the round.
- The postcard shows the shooed, splat, and broken counts and names any broken decorations. A clean round requires zero splats and zero breaks. **Retry** resets the current level. **Next level** advances after any finish, and **Back to Veranda** returns from the final postcard. Sound starts off and carries between levels.

## Source files

| File | Responsibility |
| --- | --- |
| [index.html](index.html) | Page, game canvas, score display, and start and end overlays |
| [src/style.css](src/style.css) | Responsive layout, typography, buttons, and pixel scaling |
| [src/art/garden.js](src/art/garden.js) | Veranda artwork, shared backdrop rendering, and prop drawing |
| [src/art/pigeon.js](src/art/pigeon.js) | Pigeon poses, mirroring, shadows, and sprite selection |
| [src/art/locations.js](src/art/locations.js) | Shopping Street and Hilltop Shrine artwork and props |
| [src/levels.js](src/levels.js) | Level order, arrival schedules, pigeon routes, and postcard copy |
| [src/game.js](src/game.js) | Animation frames, rendering, controls, level navigation, scores, and sound |
| [src/rules/round.ts](src/rules/round.ts) | Round and arrival timing, bird movement and transitions, splats, and shot mark lifetime |
| [src/rules/shots.ts](src/rules/shots.ts) | Shot outcomes, ammo, cover, dodge rules, and keyboard aiming |
| [src/art/sprites/dodge.js](src/art/sprites/dodge.js) | Frame selection and drawing for the ordinary walking pigeon's dodge |

## Edit the dodge sprite

Edit [dodge.xpm](src/art/sprites/dodge.xpm), then export the transparent PNG with ImageMagick from the repo root.

```sh
magick src/art/sprites/dodge.xpm -strip PNG32:src/art/sprites/dodge.png
```

The four 40 × 32 cells show the tuck, hop, landing, and grin in that order. Each cell uses the same ground anchor at (20, 27). Keep that anchor when editing poses so the pigeon stays aligned in both directions.

## Edit the tail-lift sprite

Edit [warning.xpm](src/art/sprites/warning.xpm), then export it from the repo root.

```sh
magick src/art/sprites/warning.xpm -strip PNG32:src/art/sprites/warning.png
```

Rows are ordinary, dash, and caller. Each row has three 40 × 32 cells for the lift, peak, and held warning. They share the dodge sprite's ground anchor. The held pose starts at 150 ms and lasts until the bird leaves the warning state. Pigeons reacting to shots during the warning use the procedural raised-tail pose so the dodge or near-miss reaction stays visible.

## Verification

- Passed `node --check src/art/garden.js` and `node --check src/game.js`.
- Passed the Playwright CLI desktop playtest at 1280 × 720 and the mobile WebKit playtest with iPhone 15 emulation. On both, a clear round ended at 15 shooed, zero splats, and zero breaks. A separate spotless-gravel round with both decorations broken lost the clean verdict and named both decorations. Replay restored the timer, scores, and intact props.
- Desktop Space skipped a warning pigeon fully behind the bonsai and shooed the exposed bird. Mobile received trusted touch input and both overlays fit at 393 px and 320 px. The tests also checked overlap during the opening, the three-bird sunset flock, and splats from unattended pigeons.
- A normal-speed Chromium run switched to the second pigeon at about 5 seconds, then shooed the first as it cleared the teapot. The postcard appeared after 45.3 seconds. Breaking the teapot with sound enabled produced a measurable Web Audio clink signal.
- The scripted rounds used Playwright's clock and reported zero uncaught page errors. Chromium's initial localhost load logged a 404 for `/favicon.ico`. Mobile input used emulation and audio was measured in the browser.
- Manual reload passed with mouse in Chromium at 1280 × 720 and WebKit at 393 px, and with browser-generated touch dragging in Chromium at 320 px. The playtest covered misses, valid drops, empty and full ammo, keyboard reload, timer progression during a drag, canceling a pending drag at sunset, and replay. A scripted desktop round shooed all 15 pigeons with 12 reloads, zero splats, and zero breaks.
- The three-level sequence passed in Chromium at 1280 × 720 and mobile WebKit. Playwright advanced after a messy Veranda finish, verified all four new breakable props, and cleared 15 pigeons without a splat or break on each new level. It also verified the exposed crouch, dash behind cover, both call outcomes, sound preference, round resets, and the return to Veranda. Mobile intros, damaged postcards, and the reload tray fit at 393 px and 320 px.
- Playwright confirmed that Shopping Street's sky and paving kept their daylight colors through the postcard. Both breakable props and the dash route still worked, and the Veranda and shrine retained their sunset tint.
- Chromium and mobile WebKit verified the moving noren hems, all three individual bottle hits, and the five-prop postcard. At 320 px the full damage list fit inside the scene, and Retry restored intact bottles.

## Rerun the browser playtest

To run the checked-in Playwright suite from a fresh checkout, install the dependencies and browsers, then run the suite. It starts and stops its own Vite server on port 8765.

```sh
npm ci
npx playwright install chromium webkit
npm run test:browser
```

Desktop Chromium covers mouse drag-to-reload, keyboard reload, both dodge directions, retry, and level progression. Mobile WebKit uses emulated touch taps to check aiming and the full damage postcard at 320 px. The mobile postcard test reloads through the keyboard controls. Play a normal-speed round when reviewing game feel.

For an exploratory Playwright CLI session, start Vite yourself from the repository root.

```sh
npm run dev -- --host 127.0.0.1 --port 8765 --strictPort
```

```sh
playwright-cli -s=hato-desktop open http://127.0.0.1:8765/ --browser=chromium
playwright-cli -s=hato-mobile open http://127.0.0.1:8765/ --browser=webkit --device='iPhone 15'
```

## Check and build

```sh
npm test
npm run typecheck
npm run build
npm run preview
```

The build uses relative asset paths so it can run at the site root or under `/hato-panic/`. The [Pages workflow](.github/workflows/pages.yml) runs the shot tests, type-checks, builds, and publishes `dist/` on pushes to `master`. Set **Settings → Pages → Source** to **GitHub Actions** to activate this deployment path. After the first deployment, check that the [live game](https://ocowchun.github.io/hato-panic/) starts, reloads, and advances to Shopping Street.

## Clockwork ammo box and debug controls

A successful shoo has a 15% chance to drop a clockwork ammo box when no box or refill is active. Tap or click the box, or press **E**, within three seconds. Collection loads one pellet immediately and another each second for five seconds, up to three pellets.

Append `?debug=1` to the game URL to show the debug controls beneath the reload tray. Select a level and choose **Start selected level** to begin a fresh round. **Force next eligible drop** guarantees a box on the next qualifying shoo. Use **Empty magazine** before collecting it to watch the magazine fill.

## Postcard and personal best

The postcard shows the round totals, names damaged props, and adds a joke based on the result. Each location saves its best in the current browser. Clean rounds rank first, then more pigeons shooed, fewer broken props, and fewer splats. Debug rounds get a postcard and leave records untouched. If browser storage is unavailable, records last until the page reloads.

The Pigeon Press turns round results into a tabloid front page. The large pigeon portrait sits beside the headline on desktop and above it on phones. The roughly two-second reveal counts up the scores while the pigeon reacts to a clean round, damaged props, a new personal best, or a messy round. Retry and Next level are available as soon as the postcard opens. Reduced motion shows the final totals and pose immediately.
