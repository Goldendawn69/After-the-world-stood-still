# M5.5.1: Audit Hardcoded Gameplay State And Content

Status: Implemented
Source: `MIGRATION_STORIES.md`

---

### [x] Story M5.5.1: Audit Hardcoded Gameplay State And Content

Goal:
Identify gameplay rules, content values, and state transitions that are currently hardcoded inside scenes, UI code, or individual systems.

Scope:
- Review Phaser-side code for hardcoded:
  - room names, timings, objectives, and exits
  - enemy spawn values
  - mannequin health, speed, and behaviour values
  - transformation stages, body parts, penalties, and timer rules
  - player tool values such as push-away, healing, grenades, and shooting
  - pickup types and pickup limits
  - outcome/game-over reasons
- Create a short migration note listing what should become data-driven.
- Do not change behaviour in this story unless a tiny extraction is safe.

Acceptance Criteria:
- A clear list exists of hardcoded values/rules that should move into content or state modules.
- Each item is grouped by likely future module.
- No gameplay behaviour is intentionally changed.
- Existing prototype remains untouched.
- `npm test`, `npm run build`, and `npm run test:e2e` pass.

Files likely to be touched:
- `MIGRATION_STORIES.md`
- Possibly `docs/phaser-data-audit.md` or `src-phaser/content/README.md`

Notes/Risks:
This is an audit story, not a refactor story. Keep it small so Codex does not rewrite systems too early.

---

## Completion Notes

- Audited Phaser-side content, config, simulation systems, scene glue, UI overlays, HUD assumptions, and placeholder rendering.
- No gameplay behaviour was intentionally changed.
- Added the detailed audit report below so future data-driven refactor stories can choose what to keep, remove, or move into data.

## Files Changed

- `0 - tasks/3 - doing/m5-5-1-audit-hardcoded-gameplay-state-and-content.md`

## Tests Run

- [x] npm test
- [x] npm run build
- [x] npm run test:e2e

## Manual Checks For Becci

- [ ] Review the audit table and mark any Keep / Remove / Unsure decisions that should change before implementation stories begin.
- [ ] Confirm whether the next data-driven slice should start with rooms, spawn pressure, player tools, or visual assumptions.

## Audit Report

### Summary

This audit reviewed the current Phaser-side code under `src-phaser`, the Phaser shell in `phaser.html`, and the browser smoke tests. The code already has some renderer-neutral data modules for rooms, body parts, mannequin types, and transformation text/effects. The highest concentration of remaining hardcoded behaviour is in the scene orchestration, spawn pressure formulas, transformation thresholds, tool/combat tuning, pickup placement, HUD formatting, and placeholder view styling.

### Audit Table

| Area | Variable / Rule | Current Value / Behaviour | Where It Is Defined | Hardcoded? | Should Become Data? | Keep / Remove / Unsure | Notes |
|---|---|---|---|---|---|---|---|
| World | Canvas/world size | 960 x 540 | `src-phaser/config/constants.js` | Partly | Maybe | Keep | Centralised in constants, but future renderers or responsive layouts may need a display/profile layer. |
| World | Physics/render background | Phaser canvas, `#101820`, Arcade debug false | `src-phaser/main.js` | Yes | Maybe | Keep | Rendering setup, not gameplay data, but useful for renderer experiments. |
| World | Room bounds inset | `roomInset: 14` around the world | `src-phaser/config/constants.js`, `src-phaser/simulation/roomLayout.js` | Partly | Yes | Keep | Should likely become room/layout template data. |
| World | Wall thickness | `wallThickness: 28` | `src-phaser/config/constants.js`, `RoomView`, `roomLayout` | Partly | Yes | Keep | Affects both collision layout and placeholder rendering. |
| World | Opening width | `openingHalfWidth: 56` | `src-phaser/config/constants.js`, `roomLayout`, `RunScene.isPlayerAtExit` | Partly | Yes | Keep | Coupled to exit detection and door rendering. |
| World | Exit depth | `exitDepth: 26` | `src-phaser/config/constants.js` | Yes | Maybe | Unsure | Appears unused in current Phaser code. Decide before moving it into data. |
| World | Extraction zone rectangle | `x: width - 120`, `y: height / 2 - 85`, `width: 72`, `height: 170` | `src-phaser/config/constants.js` | Yes | Maybe | Unsure | Appears unused now; finale uses exit-door proximity instead. |
| Rooms | Room list and order | `room_1`, `room_2`, `finale` | `src-phaser/content/rooms.js` | No | No | Keep | Already data-driven enough for current migration stage. |
| Rooms | Room names/objective copy | `Showroom Breach`, `Display Gauntlet`, `Extraction Atrium`; authored objective strings | `src-phaser/content/rooms.js` | No | No | Keep | Already content data. |
| Rooms | Room timers | 70s, 85s, finale `null` | `src-phaser/content/rooms.js` | No | No | Keep | Already room data. |
| Rooms | Timed exit unlock message | `"The timer is done. The exit door is open."` | `src-phaser/simulation/systems/roomSystem.js` | Yes | Yes | Keep | Should become objective/status copy data. |
| Rooms | Finale timer display | `null` formats as `"Finale"` | `src-phaser/simulation/systems/roomSystem.js` | Yes | Maybe | Keep | UI copy and semantic no-timer state are mixed. |
| Rooms | Objective HUD text | Before unlock always `"Survive until exit opens."`; after unlock `"Exit is open."` or `"Extraction ready."` | `src-phaser/scenes/RunScene.js` | Yes | Yes | Keep | Ignores room-specific objective copy in HUD. Good early target. |
| Rooms | Room progression | Sequential array index, reset/advance by index | `src-phaser/simulation/systems/roomSystem.js`, `RunScene.resetToRoom` | Partly | Yes | Keep | Fine for prototype, but authored branches/objectives need data. |
| Rooms | Spawn doors | Always top at `WORLD.width * 0.28` and bottom at `WORLD.width * 0.68` | `src-phaser/simulation/roomLayout.js` | Yes | Yes | Keep | Important to move into room/layout templates. |
| Rooms | Exit door | Always right side, center `WORLD.height / 2` | `src-phaser/simulation/roomLayout.js` | Yes | Yes | Keep | Blocks authored rooms with alternate exits. |
| Rooms | Spawn position offset | `wallThickness + mannequinPlaceholderRadius + 8` | `src-phaser/simulation/systems/spawnSystem.js` | Yes | Yes | Keep | Should be spawn-door or enemy collision margin data. |
| Rooms | Player spawn | Room-specific x, y uses `WORLD.height / 2` | `src-phaser/content/rooms.js` | Partly | No | Keep | Data-driven, but still tied to fixed world dimensions. |
| Rooms | Initial enemies | Room data has 5, 7, 6 | `src-phaser/content/rooms.js` | No | Maybe | Unsure | Currently unused by `SpawnSystem`. Decide whether to implement or remove. |
| Spawning | Spawn interval | Room data ranges: 0.92-1.42, 0.72-1.16, 0.54-0.9 | `src-phaser/content/rooms.js` | No | No | Keep | Already data, but current swarm model may be redesigned by later stealth/noise story. |
| Spawning | Desired enemy count | `desiredEnemiesBase + floor(elapsed / 26) * desiredEnemyRamp` | `src-phaser/simulation/systems/spawnSystem.js` | Yes | Yes | Keep | Ramp interval 26s is buried in system code. High-impact balance value. |
| Spawning | Desired enemy base/ramp | Base 6/8/8 and ramp 2/3/2 | `src-phaser/content/rooms.js` | No | No | Keep | Already room data. |
| Spawning | Room enemy boost | 0, 12, 16 | `src-phaser/content/rooms.js` | No | No | Keep | Already room data, but exact meaning is implicit. |
| Spawning | Finale speed boost | Adds 10 if `room.extractionActive` | `src-phaser/simulation/systems/spawnSystem.js` | Yes | Yes | Unsure | Could be replaced by room pressure profile. |
| Spawning | Random door choice | Uniform random among spawn doors | `src-phaser/simulation/systems/spawnSystem.js` | Yes | Yes | Keep | Door weights may matter for authored rooms. |
| Spawning | Random type choice | Weighted by mannequin type spawn weights | `src-phaser/content/mannequinTypes.js` | No | No | Keep | Already data-driven. |
| Mannequin Types | Type stats | Standard 3hp 1x 30; Lighter 2hp 1.5x 30; Quick 1hp 2x 11; Tank 4hp 0.75x 11; Mega Tank 5hp 0.5x 7 | `src-phaser/content/mannequinTypes.js` | No | No | Keep | Good current example for data-driven tuning. |
| Mannequin Types | Default enemy role | `"stalker"` | `src-phaser/simulation/entities/enemy.js` | Yes | Yes | Keep | Should become type or role data when enemy roles expand. |
| Mannequin Types | Default enemy speed before spawn override | `speed: 52` | `src-phaser/simulation/entities/enemy.js` | Yes | Maybe | Unsure | Spawn currently replaces speed; this fallback may be confusing. |
| Mannequin Movement | Base speed formula | `52 + elapsedFactor * 18 + roomFactor * 12 + random * 10 + room.enemyBoost + finaleBoost` | `src-phaser/simulation/systems/spawnSystem.js` | Yes | Yes | Keep | High-risk hardcoded balance formula. |
| Mannequin Movement | Elapsed speed caps | `min(1.15, elapsed / 300)` and `min(1, elapsed / 45)` | `src-phaser/simulation/systems/spawnSystem.js` | Yes | Yes | Keep | Hidden progression curve. |
| Mannequin Movement | Chase behaviour | Directly moves toward player every update | `src-phaser/simulation/systems/enemySystem.js` | Yes | Yes | Keep | Should become role AI behaviour data or strategy. |
| Mannequin Movement | Wobble movement | `wobble += dt * 4`, x wobble `cos * 4`, y wobble `sin(wobble * 0.8) * 4` | `src-phaser/simulation/systems/enemySystem.js` | Yes | Maybe | Unsure | Visual/feel behaviour mixed into movement simulation. |
| Mannequin Movement | Knockback decay | Multiplies velocity by `max(0, 1 - dt * 6.5)` | `src-phaser/simulation/systems/enemySystem.js` | Yes | Yes | Keep | Tool/grenade feel tuning should be centralised. |
| Mannequin Movement | Stun movement separation | Player/enemy separation weights `0.25/0.75` while stunned | `src-phaser/simulation/systems/enemySystem.js` | Yes | Maybe | Keep | Collision feel tuning. |
| Mannequin Movement | Active movement separation | Player/enemy weights `0.18/0.82`; enemy/enemy weights `0.5/0.5` | `src-phaser/simulation/systems/enemySystem.js` | Yes | Maybe | Keep | Important for touch fairness and crowd pressure. |
| Mannequin Health | Type HP/max HP | Comes from mannequin type | `src-phaser/content/mannequinTypes.js`, `enemy.js` | No | No | Keep | Already data-driven. |
| Mannequin Health | Projectile damage | Always 1 damage | `src-phaser/simulation/systems/combatSystem.js` | Yes | Yes | Keep | Should move into weapon/projectile data. |
| Mannequin Health | Grenade outer damage | `WORLD.grenadeDamage`, currently 2 | `src-phaser/config/constants.js`, `grenadeSystem.js` | Partly | Yes | Keep | Centralised constant, but should belong to grenade type data. |
| Mannequin Health | Grenade core hit | Core blast sets damage to current enemy hp and kills instantly | `src-phaser/simulation/systems/grenadeSystem.js` | Yes | Yes | Keep | Behaviour rule should be explicit grenade effect data. |
| Mannequin Health | Death rule | `hp <= 0` sets `dead`, then arrays filter dead enemies | `combatSystem.js`, `grenadeSystem.js` | Partly | Maybe | Keep | Core rule can stay in system, but death effects/rewards should become data later. |
| Transformation | Feminisation stages | Four touches: +0.25 each until 1.0 | `src-phaser/simulation/systems/transformationSystem.js` | Yes | Yes | Keep | High-risk hardcoded progression. Text is data, thresholds are partly duplicated in JSON. |
| Transformation | Feminisation stage text | Entries at 0.25, 0.5, 0.75, 1.0 | `src-phaser/config/transformationRules.json` | No | No | Keep | Already data-driven. |
| Transformation | Mannequin part list | leftLeg, rightLeg, leftArm, rightArm, torso, face with labels/messages/impacts | `src-phaser/content/bodyParts.js` | No | Maybe | Keep | Data-driven, but overlaps with transformationRules JSON. |
| Transformation | Mannequin part narrative/effects | Per-part entries and effects in JSON | `src-phaser/config/transformationRules.json` | No | No | Keep | Better source of truth for effects than `bodyParts.js`. |
| Transformation | Body part effect defaults | canMove true, multipliers 1, spread 0 | `src-phaser/simulation/systems/transformationRules.js` | Yes | Maybe | Keep | Default schema policy can stay code, but should be documented. |
| Transformation | Combined effects | Both legs stop movement; both arms add shooting/throwing penalties; torso combos add extra penalties | `src-phaser/config/transformationRules.json` | No | No | Keep | Already data-driven. |
| Transformation | Part selection | Random among parts not already active | `src-phaser/simulation/systems/transformationSystem.js` | Yes | Yes | Keep | Future authored sequences/weighted parts need data. |
| Transformation | Touch cooldown | 1 second after a transformation touch | `src-phaser/simulation/systems/transformationSystem.js` | Yes | Yes | Keep | Important fairness value. |
| Transformation | Mannequin timer | 60 seconds after any mannequin part; full timer conversion on expiry | `src-phaser/config/constants.js`, `transformationSystem.js` | Partly | Yes | Keep | Centralised duration, hardcoded trigger and outcome. |
| Transformation | Transform percent weighting | Feminisation contributes 40%, mannequin stage contributes 60% | `src-phaser/simulation/systems/transformationSystem.js` | Yes | Maybe | Keep | HUD/progression display assumption. |
| Transformation | Identity labels | Male, Changing, Female, Mannequin | `src-phaser/simulation/systems/transformationSystem.js` | Yes | Yes | Keep | Player-state labels should be content/localisation data later. |
| Transformation | Transformation log order | Newest entries unshifted to front | `src-phaser/simulation/systems/transformationSystem.js` | Partly | No | Keep | Useful model-level convention. |
| Healing | Heal pickup appears | Heal bottle exists whenever mannequinStage > 0 | `src-phaser/simulation/systems/pickupSystem.js` | Yes | Yes | Keep | Healing availability is a major balance rule. |
| Healing | Heal pickup collection | Touching bottle returns `collectedHealBottle`; scene calls `healMannequinPart` | `pickupSystem.js`, `RunScene.updatePickups` | Partly | Maybe | Keep | Rule is split between pickup and transformation systems. |
| Healing | Heal effect | Removes last mannequin part, resets timer, does not reverse feminisation | `src-phaser/simulation/systems/transformationSystem.js` | Yes | Yes | Keep | Should be item/effect data eventually. |
| Healing | Heal failure text | `"The serum can only reverse mannequin changes."` | `src-phaser/simulation/systems/transformationSystem.js` | Yes | Yes | Keep | Content copy in system code. |
| Player | Base movement speed | `playerBaseSpeed: 210` | `src-phaser/config/constants.js`, `RunScene.updatePlayerMovement` | Partly | Yes | Keep | Should move into player/loadout data. |
| Player | Player radius | `playerRadius: 16` | `src-phaser/config/constants.js`, `RunScene` | Partly | Yes | Keep | Gameplay collision plus placeholder visual assumption. |
| Player | Movement stop condition | `effects.canMove === false` sets velocity to zero | `src-phaser/scenes/RunScene.js` | Partly | Maybe | Keep | Effect schema already exists, but scene applies it directly. |
| Input | Keybindings | WASD/arrows, Space or pointer fire, Q push, E grenade, Esc pause, Delete restart | `src-phaser/input/bindings.js` | Yes | Yes | Keep | Should become bindable input data/settings. |
| Shooting | Fire input | Pointer down or Space fires | `src-phaser/input/bindings.js` | Yes | Maybe | Keep | Could stay input mapping, but weapon action should be data-aware. |
| Shooting | Projectile spawn offset | 20px from player toward pointer | `src-phaser/simulation/systems/combatSystem.js` | Yes | Yes | Keep | Weapon muzzle offset. |
| Shooting | Projectile speed/life | Speed 520, life 1.2s | `src-phaser/simulation/entities/projectile.js` | Yes | Yes | Keep | Should become weapon/projectile data. |
| Shooting | Bullet radius | `bulletRadius: 4` | `src-phaser/config/constants.js`, `projectile.js` | Partly | Yes | Keep | Projectile collision data. |
| Shooting | Magazine size | `bulletMagazineSize: 6` | `src-phaser/config/constants.js`, `combatSystem.js`, `runState.js` | Partly | Yes | Keep | Should become weapon/loadout data. |
| Shooting | Reload behaviour | If ammo is <= 0, next shot resets magazine automatically | `src-phaser/simulation/systems/combatSystem.js` | Yes | Yes | Unsure | Prototype convenience; likely redesign or remove. |
| Shooting | Fire cooldown | `0.26 / rateMultiplier`, minimum rate multiplier 0.1 | `src-phaser/simulation/systems/combatSystem.js` | Yes | Yes | Keep | Core weapon tuning. |
| Shooting | Spread formula | `(random * 2 - 1) * spreadRadians` | `combatSystem.js`, `grenadeSystem.js` | Yes | Maybe | Keep | Shared spread model could become helper/config. |
| Shooting | Projectile world cull margin | Bounds plus/minus 20px | `src-phaser/simulation/systems/combatSystem.js` | Yes | Maybe | Keep | Technical tuning, not content-critical. |
| Grenades | Starting grenade count | 2 | `src-phaser/simulation/runState.js`, `RunScene.resetToRoom` | Yes | Yes | Keep | Should use `WORLD.grenadeMax` or loadout data rather than duplicate literal. |
| Grenades | Grenade max | `grenadeMax: 2` | `src-phaser/config/constants.js` | Partly | Yes | Keep | Loadout/item data later. |
| Grenades | Charge time | `grenadeChargeTime: 1.1` | `src-phaser/config/constants.js`, `grenadeSystem.js` | Partly | Yes | Keep | Grenade type tuning. |
| Grenades | Min/max travel | 150 to `GAME_CONFIG.width - 96` | `src-phaser/config/constants.js`, `grenade.js` | Partly | Yes | Keep | Should be grenade type or throw profile data. |
| Grenades | Throw speed | 430 | `src-phaser/simulation/entities/grenade.js` | Yes | Yes | Keep | Hardcoded in entity factory. |
| Grenades | Throw spawn offset | 20px from player | `src-phaser/simulation/systems/grenadeSystem.js` | Yes | Yes | Keep | Tool/weapon data. |
| Grenades | Fuse | `grenadeFuse: 0.7` | `src-phaser/config/constants.js`, `grenade.js` | Partly | Yes | Keep | Grenade type data. |
| Grenades | Grenade radius | 8 | `src-phaser/simulation/entities/grenade.js` | Yes | Yes | Keep | Collision/visual size. |
| Grenades | Friction/drag | Velocity multiplied by 0.985 each update | `src-phaser/simulation/systems/grenadeSystem.js` | Yes | Yes | Keep | Throw feel tuning. |
| Grenades | Detonation triggers | Enemy contact, max travel, or fuse expiry | `src-phaser/simulation/systems/grenadeSystem.js` | Yes | Yes | Keep | Should become grenade behaviour profile. |
| Grenades | Blast radii | Outer 96, core 30 | `src-phaser/config/constants.js`, `grenadeSystem.js` | Partly | Yes | Keep | Grenade type data. |
| Grenades | Blast knockback | `pushAwayForce * 1.4 * falloff`; stun `pushAwayStunDuration * 0.75` | `src-phaser/simulation/systems/grenadeSystem.js` | Yes | Yes | Keep | Coupled to push-away constants in a hidden way. |
| Push-away | Cooldown/radius/force/stun | 8s, 92px, 88 force, 1.1s stun | `src-phaser/config/constants.js`, `toolSystem.js` | Partly | Yes | Keep | Tool data. |
| Push-away | Immediate displacement | `min(42, force * 0.16)` | `src-phaser/simulation/systems/toolSystem.js` | Yes | Yes | Keep | Hardcoded feel tuning. |
| Push-away | Safe distance | Minimum distance 0.001 | `src-phaser/simulation/systems/toolSystem.js` | Yes | No | Keep | Numeric guard can stay code. |
| Pickups | Grenade pickup interval | 32s when below max and no pickup exists | `src-phaser/config/constants.js`, `pickupSystem.js` | Partly | Yes | Keep | Pickup pacing should become room/item data. |
| Pickups | Pickup placement candidates | Four room-quarter points; farthest from player chosen | `src-phaser/simulation/systems/pickupSystem.js` | Yes | Yes | Keep | High-impact authored-room blocker. |
| Pickups | Heal bottle radius | `bottleRadius: 14` | `src-phaser/config/constants.js`, `pickupSystem.js` | Partly | Yes | Keep | Pickup item data. |
| Pickups | Grenade pickup radius | `WORLD.bottleRadius - 2` | `src-phaser/simulation/systems/pickupSystem.js` | Yes | Yes | Keep | Should be explicit item data. |
| Pickups | Pickup types | String types `"healBottle"` and `"grenade"` | `src-phaser/simulation/systems/pickupSystem.js`, `runState.js` | Yes | Yes | Keep | Should become item ids/schema. |
| Outcomes | Phase values | `"running"`, `"ended"` | `src-phaser/simulation/runState.js`, systems | Yes | Maybe | Keep | Small enum-like set should be centralised. |
| Outcomes | Outcome reasons | `escaped`, `timer_conversion`, `full_conversion` | `RunScene`, `transformationSystem.js`, `RunSummaryOverlay.js` | Yes | Yes | Keep | High-risk because logic and presentation are scattered. |
| Outcomes | Outcome copy | Escape/timer/conversion titles and messages | `src-phaser/ui/RunSummaryOverlay.js` | Yes | Yes | Keep | Should become outcome content data. |
| Outcomes | Run summary stats | Kills, transformations, bullets, grenades | `src-phaser/ui/RunSummaryOverlay.js`, `RunScene.getRunSummaryStats` | Yes | Maybe | Keep | Summary fields should follow outcome/stat schema. |
| HUD | DOM selector ids | Fixed ids for HUD fields | `phaser.html`, `src-phaser/ui/hudSelectors.js` | Partly | Maybe | Keep | View contract is okay, but brittle if UI variants grow. |
| HUD | Tool display mapping | Heal count from `"Available"`, grenade count parsed/extracted, ammo shown as shots slot | `src-phaser/ui/HudBridge.js` | Yes | Yes | Keep | UI derives from strings rather than structured tool state. |
| HUD | Nanite display | Shows `Safe`, countdown, or `Locked`; urgent if active and not Safe | `src-phaser/ui/HudBridge.js`, `RunScene.formatMannequinTime` | Yes | Maybe | Keep | Presentation rules can stay UI-side but should use structured state. |
| HUD | Transformation log live limit | Live HUD shows first 5 entries | `src-phaser/ui/HudBridge.js` | Yes | Maybe | Keep | UI display preference. |
| HUD | Pause/outcome log empty text | `"No transformation events recorded."` | `PauseMenuOverlay.js`, `RunSummaryOverlay.js` | Yes | Yes | Keep | Duplicate copy should be shared later. |
| HUD | Identity notes | Hardcoded notes for Male/Changing/Female/Mannequin | `src-phaser/ui/HudBridge.js` | Yes | Yes | Keep | Content/localisation data. |
| HUD | Toast shortening | Message substring matching to short labels | `src-phaser/ui/HudBridge.js` | Yes | Yes | Unsure | Brittle and currently live toast is always cleared. Consider removing or replacing with event ids. |
| HUD | Objective/status labels | Paused, Running, Escaped, Timer Expired, Converted | `RunScene.js`, `HudBridge.js` | Yes | Yes | Keep | Should centralise status labels. |
| Visuals | Player placeholder | Circle, radius 16, fill `0x74d5ff`, stroke `0xd9f5ff` | `src-phaser/scenes/RunScene.js` | Yes | Yes | Keep | Placeholder visual should move to view/skin data before sprites/WebGL. |
| Visuals | Enemy placeholder | Circle using type color, stroke `0xffd1c5` | `src-phaser/view/EnemyView.js`, `mannequinTypes.js` | Partly | Yes | Keep | Fill is data, stroke/shape still hardcoded. |
| Visuals | Enemy health blocks | 5px blocks, 2px gap, y `-radius - 8`, colors `0xfff0a3` and `0x4a2c27` | `src-phaser/view/EnemyView.js` | Yes | Maybe | Keep | View assumption, likely replace with sprite/UI later. |
| Visuals | Enemy hit reaction | Alpha 0.45, scale 1.1 or 1.2, duration 55, repeat 1 or 2 | `src-phaser/view/EnemyView.js` | Yes | Maybe | Keep | VFX tuning data later. |
| Visuals | Room placeholder colors/labels | Floor/walls, spawn door `"SPAWN"`, locked/exit labels, colors | `src-phaser/view/RoomView.js` | Yes | Yes | Keep | Should become room skin/display data. |
| Visuals | Projectile placeholder | Circle color `0xf6f2ff`, stroke `0x74d5ff` | `src-phaser/view/ProjectileView.js` | Yes | Yes | Keep | Weapon visual data. |
| Visuals | Grenade placeholder | Circle color `0xffd36f`, stroke `0xff9a57` | `src-phaser/view/GrenadeView.js` | Yes | Yes | Keep | Item/projectile visual data. |
| Visuals | Pickup placeholder | Heal green, grenade yellow/orange | `src-phaser/view/PickupView.js` | Yes | Yes | Keep | Item visual data. |
| Visuals | FX timings/radii/colors | Grenade ring radius 96 duration 220; hit flashes 10/18 to 20/34 duration 120/180; player hit alpha 0.45 duration 60 repeat 2 | `src-phaser/view/FxView.js` | Yes | Maybe | Keep | VFX data, not gameplay, but affects feel/readability. |
| Visuals | Body HUD silhouette parts | Fixed DOM nodes for face, arms, torso, legs | `phaser.html`, `hudSelectors.js`, `HudBridge.js` | Partly | Yes | Keep | Coupled to current six body parts. Needs schema-driven rendering if parts change. |
| Visuals | CSS palette and layout | Hardcoded HUD colors, dimensions, icon CSS shapes | `phaser.html` | Yes | Maybe | Keep | UI theme/display data later; not urgent for gameplay state. |

### High-Risk Hardcoded Areas To Address First

1. Spawn pressure, active mannequin limits, and spawn-door layout: `SpawnSystem` and `roomLayout` still decide enemy count ramps, spawn margins, door locations, and speed curves in code. This directly affects the overwhelm problem and blocks authored rooms. This should be the first follow-up area after the audit.
2. Transformation progression thresholds: feminisation increments, touch cooldown, mannequin timer trigger, identity labels, and outcome reasons are scattered across transformation and UI code even though some text/effects are already data-driven.
3. Tool and weapon tuning: shooting, grenades, push-away, pickup pacing, and healing are split between constants, entity factories, and systems. This will make weapon variants and balance passes awkward.
4. Outcome/status presentation: outcome ids, copy, HUD status strings, and summary fields live in multiple places. This should be centralised before adding more game-over or escape variants.
5. Placeholder visual contracts: body part DOM nodes, room labels, hit effects, and shape colors are hardcoded. This is fine for now, but sprites/WebGL experiments will benefit from a data-backed visual mapping.

### Suggested Next Stories

- Move room layout data into room definitions: spawn doors, exit door, room bounds profile, objective HUD copy, and exit-unlock copy.
- Replace timer-only mannequin spawning with a room pressure/noise model that can support sleeping mannequins and authored encounters.
- Create a player tool/weapon data module for shooting, ammo, projectile stats, grenades, push-away, pickups, and healing effects.
- Consolidate transformation schema so stage thresholds, part list, text, effects, timer rules, and identity labels have one source of truth.
- Add an outcome definition module for outcome ids, run-summary fields, HUD status labels, and overlay copy.

### Decision Review Updates

After reviewing the audit, the following `Should Become Data?` decisions should be treated as updated before follow-up implementation stories are created.

| Area | Variable / Rule | Original Decision | Updated Decision | Reason |
|---|---|---|---|---|
| World | Canvas/world size | Maybe | Yes, eventually | Not urgent, but future screen scaling, tilemaps, responsive layout, or renderer experiments will need this separated into display/profile data. |
| Rooms | Finale timer display | Maybe | Yes | `"Finale"` is presentation text. The room/objective should define how it is displayed instead of UI code inferring text from a `null` timer. |
| Rooms | Initial enemies | Maybe | Yes or Remove | Unused room data is confusing. Either implement it as part of room pressure or delete it before it becomes misleading. |
| Mannequin Movement | Wobble movement | Maybe | Yes | Movement feel is a tuning value and should not stay buried inside enemy movement logic. |
| Mannequin Movement | Stun movement separation | Maybe | Yes | Separation values affect fairness, crowd pressure, and how trapped the player feels. These should become balance data. |
| Mannequin Movement | Active movement separation | Maybe | Yes | These values directly affect overcrowding and mannequin pressure, so they should be tuneable. |
| Transformation | Transform percent weighting | Maybe | Yes | This controls how transformation progress is communicated and should be part of the transformation/display model. |
| Shooting | Spread formula | Maybe | Yes | The formula can stay in code, but spread profiles and values should become weapon/tool data. |
| Outcomes | Run summary stats | Maybe | Yes | End-of-run stats will grow as mission loot, rescued NPCs, ammo, transformation outcomes, and other systems are added. |
| Input | Keybindings | Yes | Maybe | Keybindings may become configurable later, but this is not part of the immediate renderer-neutral/data-driven foundation. |
| World | Physics/render background | Maybe | Maybe | This is renderer setup rather than gameplay data. It may become renderer config later, but is not urgent. |
| Visuals | CSS palette and layout | Maybe | Maybe | This is UI theme/view work rather than core gameplay data. Useful later, but not a priority for the next data-driven stories. |

### Data Category Notes

For future refactor stories, avoid treating all data as one category. The audit items should be grouped into three rough types:

| Category | Meaning | Examples |
|---|---|---|
| Gameplay data | Values that affect rules, balance, difficulty, or player behaviour. | spawn limits, grenade fuse, bullet damage, touch cooldown, movement speed, pickup timing |
| Renderer/view data | Values that affect how state is displayed without changing the simulation. | sprite keys, icon keys, placeholder colours, hit flash timing, HUD labels, body panel mappings |
| Technical constants | Low-level implementation guards or engine setup values that do not need to become content. | tiny divide-by-zero guards, Arcade debug flag, internal fallback values |

Priority should go to gameplay data first, then renderer/view data where it helps future sprites/WebGL work. Technical constants can usually stay in code unless they are causing confusion.

