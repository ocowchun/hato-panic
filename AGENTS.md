# Developing Hato Panic!

Start with [HANDOVER.md](HANDOVER.md) for the current game, controls, and browser playtest instructions. Use the [engineering roadmap](docs/ENGINEERING-ROADMAP.md) when improving the rules, test coverage, or sprite pipeline.

## Design for the player

- **Start with the decision you want the player to make.** In Hato Panic, that might be switching targets as a pigeon ducks behind a planter or reloading before a caller sets off its partner. Prototype one situation where the decision comes up, then play it at normal speed.
- **Make consequences readable.** Give threats a visible cue and give shots a distinct result. The player should be able to tell whether a shot shooed a bird, broke a prop, or was dodged, even with sound off. Use randomness for surprise and keep a meaningful way to respond.
- **Spend animation where players look.** Prioritize silhouettes, anticipation, and reaction poses that read while the player is aiming. Check them at phone size. Start a new sprite workflow with one clip and learn from it before converting a whole bird or level.

## Code structure

- [index.html](index.html) and [src/style.css](src/style.css) own the canvas, controls, overlays, and responsive layout. Keep buttons, focus, and live status in HTML.
- [src/levels.js](src/levels.js) owns level order, arrival schedules, pigeon routes, and copy.
- [src/art/](src/art/) owns the location artwork, props, and shared canvas drawing, including pigeon poses. Intact prop geometry also determines what absorbs a shot.
- [src/game.js](src/game.js) schedules animation frames and handles input, rendering, HUD, and sound. [src/rules/round.ts](src/rules/round.ts) advances time, bird behavior, and temporary shot marks. [src/rules/shots.ts](src/rules/shots.ts) owns shot resolution and keyboard targeting. Extract one gameplay responsibility at a time into `src/rules/` when it makes a change easier to test or reuse.

### Keep responsibilities clear

- **One round loop across levels.** Add a new setting through level data and artwork. Add shared behavior when a new bird introduces a rule. Give optional level and behavior fields explicit names as their use grows.
- **Give gameplay state one owner.** The rules decide timing, movement, ammo, hits, and scores. Renderers read that state and choose how to show it. Keep round state local to the round so retry and advance can start cleanly. Keep session preferences such as sound outside the round.
- **Keep browser details at the boundary.** Convert mouse and touch positions to the canvas's logical coordinates and send the intended action to the rules. Keyboard aiming should follow the same shot and cover rules. As rules move out of `game.js`, pass them plain data, elapsed time, and a source of randomness. Keep cosmetic random choices independent of gameplay rolls.
- **Keep art, timing, and collision aligned.** Use the same prop geometry for visible cover and shot checks wherever possible. Select animation frames from gameplay state and age. Use a consistent sprite anchor so adding or replacing frames preserves the bird's position and where the player can aim.

## Development workflow

1. **Establish a baseline.** Play the affected sequence in the current version. Pick an observable result, such as a warning that remains readable during a reload or a retry that restores the props. Reproduce a reported bug before fixing it when possible.
2. **Change the smallest playable slice.** Reuse the existing paths and preserve the behavior other levels rely on. Keep art, balance, and structural changes separate when practical so a playtest can tell you what made the difference.
3. **Verify the rule and the player experience.** Run the smallest relevant check first. For rules, control time and random rolls and assert on outcomes such as ammo spent, props broken, or birds shooed. Keep regression checks that future agents need to rerun in the repository. Use Playwright for the affected mouse, touch, or keyboard path, and play the changed sequence at normal speed when judging timing or visuals. Check narrow layouts, retry, and level transitions when the change affects them.
4. **Leave a clear handoff.** Record what changed, what you verified, and any remaining uncertainty. Update the handover when controls, level rules, or test instructions change.

## Performance

- **Measure a representative scene.** For a change that could affect animation or input, use a crowded part of a round and compare the same scene, viewport, and device or browser settings before and after. Use the browser's Performance panel to see whether time goes to simulation, canvas drawing, or layout.
- **Keep frame work proportional to what changes.** Reuse the cached static backdrops and draw animated layers separately. Keep simulation and rendering coordinated through the existing animation loop. When touching a HUD update, write to the DOM when its displayed value changes. Prepare sprites before they are needed in play.
- **Check the visible result.** Watch for stutter during volleys, delays while aiming or reloading, and a slower start after adding artwork. Fix measured bottlenecks with the smallest change and recheck that input and timing behave as expected.

Keep the static game easy to open, test, and publish. Add an engine, editor, or build step when it solves a concrete problem in the work at hand.
