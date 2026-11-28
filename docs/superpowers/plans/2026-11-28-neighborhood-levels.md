# Neighborhood Levels Implementation Plan

- [x] Define the three level configurations in `levels.js`. Keep the original Veranda schedule and use one round loop for all scenes. Group each scene's backdrop and breakable props so drawing and hit detection use the same data.
- [x] Draw the Shopping Street and Hilltop Shrine in `locations.js`. Add the dash crouch and sprint and the caller's visible coo. Wire Next level, Retry, and Back to Veranda through the existing overlays.
- [x] Run JavaScript syntax checks and Playwright CLI rounds. Verify progression after a messy finish, retries and resets, prop damage, both new pigeon behaviors, clean finishes, and mobile layout.
