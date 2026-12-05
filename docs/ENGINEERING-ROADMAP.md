# Hato Panic engineering review and roadmap

**Audience** · Agents and developers extending the game.

**Reviewed through** · `6f899d2`

Steps 0–3 are complete, and Step 4's round timing extraction is complete. The game uses Canvas and HTML controls across all three levels. TypeScript rules handle shots, movement, and timing. Pigeon sprites now cover the ordinary walking dodge and the tail lift across all three pigeon types. Start with the [handover for setup and playtesting](../HANDOVER.md).

## Where the code lives

| Area | Owner |
| --- | --- |
| Browser loop and controls | [game.js](../src/game.js) schedules frames, translates input, and handles rendering, the HUD, and sound. |
| Round timing | [round.ts](../src/rules/round.ts) advances arrivals, pigeon movement and state transitions, splats, and shot marks. |
| Shot rules | [shots.ts](../src/rules/shots.ts) resolves ammo, cover, shot outcomes, and scores. Pointer shots and keyboard aim share the same cover rules. |
| Levels and art | [levels.js](../src/levels.js) defines arrivals and copy. [garden.js](../src/art/garden.js) and [locations.js](../src/art/locations.js) supply scene and prop art. Intact prop rectangles also determine what absorbs a shot. |

## 0. Set up Vite and TypeScript checking

**Complete.** Vite serves the game and builds `dist/`. Run `npm run typecheck` separately to check the TypeScript rules alongside the existing JavaScript modules. The production build uses relative asset URLs for the GitHub Pages project path. [Vite config](../vite.config.js) · [TypeScript config](../tsconfig.json)

The Pages workflow runs the Node tests, type checking, and build before publishing `dist/` from `master`. The original Pages rollout verified shooting, drag-to-reload, the postcard, and the transition to Shopping Street on the dev server, the served build, and the live site. [Pages workflow](../.github/workflows/pages.yml)

## 1. Extract and test shot resolution

**Complete.** The rules take the round, logical canvas coordinates, playfield dimensions, and a random source. They return a tagged outcome for the browser to present. The browser rolls for hit expressions separately from gameplay. [Shot rules](../src/rules/shots.ts)

Eight Node tests cover empty shots, prop precedence and broken cover, independent bottles, wide and near misses, the dodge threshold and follow-up, airborne and overlapping targets, and keyboard targeting. An eligible pigeon can dodge once per round on a roll below `0.08`. A dodge spends a pellet and leaves the warning clock running. [Shot tests](../test/shot-rules.test.js)

## 2. Add a small, repeatable browser suite

**Complete.** Eight checked-in Playwright tests run in desktop Chromium and mobile WebKit at 320 px. They cover mouse and keyboard reload, touch aiming, dodges, the tail lift and splat timing, retry, level progression, and the full Shopping Street damage postcard. The mobile postcard test uses touch for aiming and the keyboard for reloading. [Desktop tests](../e2e/desktop.spec.js) · [Mobile tests](../e2e/mobile.spec.js)

Run `npm run test:browser` using the browser setup in the handover. The suite controls time and random rolls for reproducibility. Use normal-speed playtests to judge whether a cue is readable while aiming or reloading. [Browser setup](../HANDOVER.md#rerun-the-browser-playtest)

## 3. Pilot sprite animation on the dodge and grin

**Complete.** The ordinary walking pigeon tucks, hops, lands, and holds a grin. The renderer selects frames from the existing reaction age and mirrors them around a shared ground anchor. It uses the procedural pose if the sprite is still loading. The editable source and PNG export instructions are in the handover. [Dodge renderer](../src/art/sprites/dodge.js) · [Sprite export](../HANDOVER.md#edit-the-dodge-sprite)

Browser checks cover all four poses in both directions, the teapot's draw order, and a follow-up shot during the grin. The production build served locally under `/hato-panic/` loaded and played the clip at normal speed in Chromium and mobile WebKit. [Desktop tests](../e2e/desktop.spec.js)

## 4. Extend the structure when the game needs it

**Round timing extracted.** The browser passes elapsed seconds to `advanceRound()`, which caps each step at 100 ms. Birds and shot marks still advance by the full capped step on the final frame while the clock stops at 45 seconds. The browser shows the postcard when the rules report sunset and plays sound cues emitted during the step. [Round rules](../src/rules/round.ts)

Four Node tests cover a slow frame and its arrival cutoff, a splat at sunset, a caller's effect on a walking partner, and a partner whose warning is already running. The extraction matched the original loop across six rounds on the three levels. At `6f899d2`, all 12 Node tests and seven browser tests passed, along with type checking and the production build. [Timing tests](../test/round-rules.test.js)

## Next work

- **Dash crouch.** The tail lift is complete. Pilot the dash crouch next and preserve movement, timing, hit areas, and cover draw order. Check the cue at normal speed on desktop and phone before moving on to the caller's coo. [Ranked sprite review](SPRITE-REVIEW.md)
- **Typed level data.** When a new level or bird needs more configuration, consider typing the level definitions and replacing extended positional arrival entries with named fields. Add stable level IDs when something outside the browser needs to reference a level.
- **Engine choice.** Revisit Phaser when several features need shared scene management, asset loading, or animation tools. Compare one scene with the Canvas version and reuse the shot tests to check whether aiming and results agree.
