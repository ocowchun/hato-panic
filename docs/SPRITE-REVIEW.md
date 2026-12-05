# Hato Panic sprite review

The tail lift, dash crouch, and caller's coo are the best next clips because they tell players when to act. This ranking weighs how much each visual helps during play, how often it appears, and the effort to draw and verify it. Rendering benefits are estimates from source inspection and need profiling.

## Ranked candidates

| Rank | Candidate | Benefit and tradeoff |
| --- | --- | --- |
| 1 | **Tail lift and held warning** | Very high. The three bird palettes now share a raised-tail silhouette that reads at phone size and stays recognizable behind cover. |
| 2 | **Dash crouch and dash** | Very high. A distinct crouch and first dash stride would make it easier to anticipate the Shopping Street bird's movement. Keep the dash path in the rules and draw the speed streaks separately. |
| 3 | **Caller's coo** | High. Beak and chest motion would identify the calling Shrine bird with sound off or when birds overlap. Keep the call marks separate so they stay legible around the bird. |
| 4 | **Hit reactions and startled run** | High. Double-take, dizzy, and pout are a visible reward for landing a shot. Start with interchangeable head poses on a shared startled body. Reuse the body for the run-off and draw its dust separately. |
| 5 | **Walk, perch, and near-miss strut** | High. A walk cycle with planted feet and a distinct near-miss strut would make frequently seen poses more expressive and distinguish a near miss from a hit. A perch look-around can share the head poses. |
| 6 | **Arrival, hop down, and takeoff** | Medium-high. Wing poses, a landing pose, and a push-off would improve repeated entrances and exits. Share wing frames across arrival and departure and use the existing flight paths. |
| 7 | **Dodge variants** | Medium. The ordinary walking dodge already uses a sprite. Extend it to eligible dash and caller birds. Keep the raised tail or call recognizable through a dodge in those states. |
| 8 | **Breakable props** | Medium. Intact and broken sprites could make damage easier to recognize on the teapot, bonsai, tanuki, planter, bottles, and stone lanterns. Start with the planter or teapot because players aim around them. Preserve foreground draw order and check the silhouettes against the existing collision rectangles. |
| 9 | **Shopping Street curtains** | Medium for atmosphere. Profile this first for rendering performance because the three noren are rebuilt row by row on each frame. Compare cached Canvas poses and an authored sheet while preserving staggered wind motion. |
| 10 | **Splat and satisfied pose** | Medium-low. A short impact animation followed by a persistent decal could make a splat easier to notice in a busy round. A satisfied pose could finish the reaction. The current decal is already readable and inexpensive to draw. |
| 11 | **Shot impact, dust, glints, and shadows** | Low. Consider an impact sprite if hits and misses still feel too similar after the bird reactions improve. The moving pellet, dust, ambient glints, and shadows already use simple procedural shapes. |

[Pigeon poses and scene effects](../src/art/garden.js) · [Curtains and props](../src/art/locations.js) · [Shot effects and draw order](../src/game.js)

## Backdrops and interface

All three static backdrops are already cached as canvases. A full-scene export could help an artist edit a location. Individual sprites for paving, grates, trees, poles, or gates have little benefit today. Keep the sunset tint as a Canvas overlay. Keep the HUD, postcards, reload hint, and reload controls in HTML and CSS for readable text, keyboard focus, and responsive layout. [Scene art](../src/art/) · [Game interface](../index.html) · [Styles](../src/style.css)

## First pass

Pigeon rendering now lives in `src/art/pigeon.js`. The warning sprite selects frames from the existing state and age and uses a shared ground anchor when mirroring. The round rules still control when the warning starts and ends. [Pigeon renderer](../src/art/pigeon.js) · [Round rules](../src/rules/round.ts) · [Tail-lift export](../HANDOVER.md#edit-the-tail-lift-sprite)

Use the dash crouch for the next pass, then decide whether the warning and crouch share enough code for a frame helper. Check each new cue at normal speed on desktop and at 320 px, in both directions and partly behind a prop. [Browser playtest setup](../HANDOVER.md#rerun-the-browser-playtest)
