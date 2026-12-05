# Hato Panic engineering review and roadmap

**Audience** · Agents and developers extending the game.

**Reviewed at** · `d7815fc`

Keep the current Canvas renderer and HTML controls. Set up Vite and TypeScript checking first, extract shot resolution into a typed module, and then pilot a sprite sheet on one pigeon reaction. Each step below can ship on its own. Treat the steps as proposals, and use [HANDOVER.md](../HANDOVER.md) for the current playtest instructions.

## What to keep and where to improve

| Area | Current design | Recommended change |
| --- | --- | --- |
| Levels | All three levels use one round loop. `levels.js` holds arrivals and copy. `locations.js` supplies the street and shrine art. | Give each level a stable ID when the data needs to be consumed outside the browser. Keep arrivals, routes, and prop positions in level data. Use named fields when adding optional behavior parameters. |
| Shot rules | `fire()` spends ammo, checks cover, rolls a dodge, updates the HUD, plays sound, and records the outcome. | Extract shot resolution first. Give it a round, a point in canvas coordinates, and a source of randomness. Have the browser apply the result to the HUD, sound, and visual effects. |
| Cover | The same intact prop rectangles drive drawing and hit detection. Broken props render differently and stop absorbing shots. | Preserve that agreement as art changes. If a future prop becomes a sprite, keep its collision shape explicit and check it against the visible silhouette. |
| Pigeon animation | `updateBird()` decides behavior. `pigeon()` draws poses from state and age, including facial reactions and the dodge. | Keep movement and gameplay timing in the round rules. Let the renderer choose frames from that state. The same bird should behave identically with its old artwork or a sprite sheet. |
| Verification | The handover records browser playtests. The reviewed commit has no checked-in automated test suite. | Keep the smallest regression tests in Git so later changes can rerun them. Test rules under Node and keep browser tests for actual controls and layout. |

Source tour · [Round loop and browser controls](../src/game.js) · [Level definitions](../src/levels.js) · [Scene and prop art](../src/art/locations.js) · [Pigeon and cover rendering](../src/art/garden.js)

## 0. Set up Vite and TypeScript checking

Make the tooling change on its own. Keep the existing game code in JavaScript, using explicit module imports where needed for the build. Add the Vite dev server and production build, and run `tsc --noEmit` separately through `npm run typecheck`. Configure TypeScript to allow the existing JavaScript files so new rules modules can move to TypeScript one at a time. [Vite TypeScript support](https://vite.dev/guide/features.html#typescript) · [TypeScript `allowJs`](https://www.typescriptlang.org/tsconfig/allowJs.html)

**Done when** the game plays the same on the dev server and from a served `dist/` build, including the reload controls and level progression. Update the handover to use `npm run dev` for local development. Verify the built site under the intended GitHub Pages base path before switching Pages to publish the build artifact. [Vite GitHub Pages deployment](https://vite.dev/guide/static-deploy.html#github-pages)

**Verified** · Type checking and the production build passed. Playwright verified shooting, drag-to-reload, the postcard, and the move to Shopping Street on the dev server and on the built site. The [live GitHub Pages site](https://ocowchun.github.io/hato-panic/) serves the Vite build under `/hato-panic/` and passed the same checks.

## 1. Extract and test shot resolution

Write the shot module in TypeScript. Have it accept the round, the aim point in logical canvas coordinates, plain collision data, and controlled random inputs. It owns the full gameplay result of a shot, including ammo, prop damage, reactions, and scoring. Return a tagged outcome such as a miss, near miss, dodge, shoo, or prop break so the browser can update the HUD and play the appropriate effects. Keep the module independent of the DOM, canvas, Web Audio, and animation frames. Preserve the current aim geometry, ordering for overlapping birds, and prop precedence.

Use controlled random values in tests. A dodge roll just below `0.08` can dodge when eligible. A roll of `0.08` follows the ordinary hit path. A successful dodge spends a pellet, leaves the shoo count alone, and can occur once per bird per round. Give cosmetic face selection its own random source so changing the number of facial expressions leaves gameplay odds independent. Run `npm test` on Node.js 22 to invoke the built-in test runner with TypeScript support. [Node test runner](https://nodejs.org/api/test.html)

**Done when** the checked-in tests cover these cases:

- An empty shot leaves ammo at zero and produces no hit or damage. A valid shot spends exactly one pellet.
- An intact prop absorbs a shot ahead of a pigeon. After it breaks, that prop stops absorbing shots. Identical bottles still break independently.
- A wide miss leaves the bird alone. A near miss makes an eligible bird sidestep without increasing `shooed` or restarting its warning. A close hit shoos exactly once.
- An eligible bird dodges once, can be shooed by a second close shot, and keeps its warning clock during the dodge. An ineligible bird follows the usual hit path even with a low roll.

**Verified** · [The shot rules](../src/rules/shots.ts) run outside the browser, and `npm test` runs eight regression cases. Playwright verified a dodge and follow-up hit, drag-to-reload, and level progression on the dev server and in the production build, including the [live GitHub Pages site](https://ocowchun.github.io/hato-panic/).

## 2. Add a small, repeatable browser suite

Promote a few existing Playwright CLI scenarios to checked-in Playwright Test specs. Use the same controls a player uses. Keep the 45-second timer in production and advance animation frames with `page.clock.runFor()` in the test. Supply deterministic random values for scenarios that expect a clean round. Put the rules tests and browser suite behind documented commands. [Playwright Clock](https://playwright.dev/docs/clock)

| Flow | Check |
| --- | --- |
| Ammo and reload | Spend the last pellet, see the empty hint, miss the slot, and then load exactly one pellet. Check keyboard pickup, cancellation, and placement. |
| Mobile targeting | Confirm a tap near the center of a visible bird lands correctly after canvas scaling. Check the reload tray and the longest damage postcard at 320 px. Identify whether a drag test uses emulated touch or mouse input in a mobile viewport. |
| Results and progression | Finish a messy Veranda round and advance. Retry a level to restore ammo, props, scores, and timing. Confirm the final postcard can return to the Veranda. |

**Done when** another agent can run the same checks from a clean checkout without a temporary script. Keep a normal-speed playthrough for judging the feel of cues and motion. Simulated time is useful for repeatability, and real time shows whether a player can read the animations while aiming or reloading.

**Verified locally** · `npm run test:browser` runs five checked-in Playwright tests across desktop Chromium and 320 px mobile WebKit. They cover ammo and reload, touch aiming, the full Shopping Street damage postcard, retry, and level progression. The desktop reload test uses mouse drag. The mobile postcard test uses touch aiming and keyboard reload. See [setup and commands](../HANDOVER.md#rerun-the-browser-playtest).

## 3. Pilot sprite animation on the dodge and grin

**Implemented and verified locally.** The ordinary walking pigeon uses four sprite poses for its dodge. The browser suite checks the frame sequence and mirroring in both directions, the teapot's draw order, and a follow-up shot during the grin. The PNG loads and animates at normal speed in the production build served under `/hato-panic/`. The [handover](../HANDOVER.md#edit-the-dodge-sprite) records how to edit and export the sheet.

This is a self-contained art change with an existing gameplay test. Draw a compact sequence with an anticipation pose, a hop, a landing, and a held grin. Use Aseprite or another pixel editor that can export a PNG sprite sheet. Start with equal-size cells and one shared ground anchor under the feet. Keep the editable art source with the export, or document where to find it and how to regenerate the PNG. [Aseprite sprite sheets](https://aseprite.org/docs/sprite-sheet/)

- Add a small frame lookup for this clip. Use the existing reaction age to select frames and keep the grin visible after the hop. Keep round timing, movement, dodge chance, and hit rectangles in the rules.
- Mirror the sprite around its ground anchor, use integer positions at the logical 480 × 300 resolution, and check its appearance at desktop and phone sizes. Keep the artwork near the existing hit area. If you decide to change the hit area, make that a separate gameplay change with its own tests.
- Keep the prop draw order. Import the sprite asset and verify that it loads on the dev server and in the production build under the site’s base path. Ensure the sprite is ready before the first round or use the current drawn pose while the asset loads. [Vite asset handling](https://vite.dev/guide/assets.html)
- Capture the hop and grin at controlled times in the browser. Check both facing directions, both sides of a prop, and a follow-up shot during the grin. Use screenshots to inspect meaningful poses, with rule assertions for the rest.

**Done when** the dodge looks better at normal game speed and the shot tests still pass unchanged. Use the same approach for the tail lift and dash crouch next. Those cues affect aiming decisions. Then add fuller walk, takeoff, and facial reaction clips as the art warrants them.

## 4. Extend the structure when the game needs it

**Round timing extracted.** The browser loop passes elapsed seconds to `advanceRound()`, which caps each step at 100 ms. The final frame still advances birds and shot marks by the full capped step while the clock stops at 45 seconds. The browser loop uses the result to show the postcard and plays sound cues from the rules. [Round rules](../src/rules/round.ts)

The timing tests cover late arrivals during a slow frame, splats at sunset, and calls to walking partners or partners already warning. [Timing tests](../test/round-rules.test.js)

Convert more modules to TypeScript as their boundaries become clear. Round state, pigeon behavior, and level data are good next candidates. Revisit Phaser when several features need reusable scene management, asset loading, or animation tooling. If that point comes, compare one Phaser scene with the Canvas version and reuse the shot tests to check that aiming and results agree. [TypeScript narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) · [Phaser animations](https://docs.phaser.io/phaser/concepts/animations)
