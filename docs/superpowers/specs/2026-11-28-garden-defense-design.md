# Hato Panic! Garden defense

The player has 45 seconds to shoo the pigeons, keep the garden free of splats, and protect the decorations. Overlapping arrivals give the player another target to watch while a pigeon is behind cover.

## Round flow

- Open with a single pigeon passing the teapot. Give the player a clear shot before and after it passes behind the pot. A second pigeon arrives while the first can still be active.
- Send staggered pairs to opposite sides of the garden. Time the waves so a bird in the open can raise its tail while another is partly hidden. A player who clears a wave early earns a short breather.
- End with a three-bird sunset flock. Keep the existing movement speed and tail-lift duration. Give every bird a visible, safe shot before its splat, including the last arrivals before the timer ends.

## Shots and decorations

- The first two breakable decorations are a teapot on the veranda and a potted bonsai by the gravel. Both need clear silhouettes and intact and broken sprites. In the first round, the intro names the decorations and tells the player to protect them.
- Use the click or tap position in canvas coordinates. If it lands on the visible silhouette of an intact decoration, the decoration breaks and absorbs that shot. Otherwise, resolve the shot against any exposed pigeon at that position. A partly hidden pigeon can still be shooed by aiming at its exposed body.
- Space picks the most urgent pigeon with an exposed aim point. If none is available, Space leaves the garden as it is.
- A break counts once, gives immediate visual feedback, and plays a clink when sound is enabled. The broken sprite stays in the garden and no longer blocks shots. The round continues.

## Results and replay

- A clean verdict requires zero splats and zero broken decorations. One break costs the clean verdict even when the gravel is spotless.
- Show shooed pigeons, splats, and broken decorations on the postcard. Name the broken decorations so the player can see what cost them a clean round.
- Replay resets the timer, arrivals, scores, and decoration state.

## Build and playtest

- Define the timed routes and round state in `game.js`. Keep the decoration artwork in `garden.js` and share its silhouette geometry with shot detection so the visible cover matches the hit area. Fit the intro and postcard copy into the existing overlays in `index.html`.
- Use `playwright-cli` to check a full round in desktop Chromium and mobile WebKit. Cover a shot on an exposed bird, a shot that breaks each prop, keyboard selection when the most urgent bird is covered, verdicts with and without damage, and replay restoring both props. Verify that the mobile postcard fits with both props named.
- In a real-time playtest, watch whether players switch to another pigeon during cover and return when the shot clears. Check that they can see what broke and understand why the clean verdict was lost.
