# Hato Panic! Neighborhood levels

Keep the Veranda as Level 1. Add the Shopping Street as Level 2 and the Hilltop Shrine as Level 3. Each level has its own pixel-art scene, breakable decorations, and timed pigeon routes. Every round lasts 45 seconds and starts with three pellets. Manual reload, mouse and touch aiming, and Space targeting work across all three levels.

## Level 2 — Shopping Street

Striped awnings and crates of mandarins frame the storefronts. The breakable props are a ceramic tanuki and a glazed planter. Use the planter as cover on the dash route.

Introduce the **dash pigeon** on its own. It crouches visibly for about half a second and then dashes along a short route before resuming its usual walk and tail lift. The crouch and the end of the dash give the player clear shots. Later waves pair dash pigeons with ordinary pigeons so the player can switch targets while the dash pigeon crosses behind the planter. One pellet shoos either type.

## Level 3 — Hilltop Shrine

Stone steps, vermilion gates, and lantern light set the scene at dusk. Two standing stone lanterns are breakable. Their silhouettes double as cover.

Introduce the **calling pigeon** alongside one ordinary partner. The caller gives a visible coo before its tail lift. A completed call brings forward the partner's tail lift. Both birds still get a full tail-lift warning, and a partner already warning keeps its current timing. Shoo the caller during the coo and the partner follows its ordinary schedule. Each call affects its designated partner once. The cue must be readable with sound off.

## Progression and scoring

- The postcard offers **Retry** and **Next level** after any finish on the first two levels. **Next level** opens the next scene's intro, giving the player time to read its one-line pigeon cue before starting.
- The final postcard offers **Retry** and **Back to Veranda**. Retry starts the same level again. Back to Veranda opens the first level's intro.
- Starting, retrying, and advancing start fresh with intact decorations, full ammo, empty scores, and the level's own arrival schedule. The player's sound choice carries forward.
- The postcard shows the current level's shooed, splat, and broken counts and names any broken props. A clean finish requires zero splats and zero broken props.

## Implementation and playtest

- Use one shared round loop with level-specific artwork, prop silhouettes, and timed routes. Draw and test hits against the same prop geometry. Keep ordinary pigeons on both new maps so players can spot and learn the new behaviors in context.
- Give every pigeon a clear shot before it can splat. Arrange the last wave so its warnings resolve before time runs out. Tune reload opportunities around cover and visible crowding.
- Use `playwright-cli` to advance from a messy Veranda finish, retry a new level, and complete the three-level sequence. Verify level-specific prop collisions, an exposed dash pigeon, an interrupted and completed call, and a clean finish on each new map. Check desktop keyboard navigation and the intro, reload tray, and postcard on mobile.
