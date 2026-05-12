## Completed Summary

- Phaser parallel app exists and does not replace the original prototype.
- Input bridge, pause/restart, unit tests, and Playwright smoke tests exist.
- Room sequence, timers, doors, and room progression are implemented.
- Mannequin spawning, chase, separation, transformation, mannequin timer, and healing are implemented.
- Shooting, push-away, grenades, explosion effects, pickups, and damage indicators are implemented.
- Full Phaser HUD bridge is implemented.

### [x] Story M0.1: Create Phaser + Vite Parallel App

Goal:
Create a tiny Phaser + Vite app beside the existing prototype.

Scope:
- Add package/Vite setup if needed.
- Add a separate Phaser HTML entry.
- Add a minimal Phaser boot file.
- Add one simple Phaser scene.
- Do not alter existing prototype gameplay.

Acceptance Criteria:
- Existing prototype still runs.
- Phaser page loads through Vite.
- Phaser scene displays a blank or simple test scene.
- No gameplay has been ported yet.

Files likely to be touched:
- `package.json`
- `vite.config.js`
- `phaser.html`
- `src-phaser/main.js`
- `src-phaser/scenes/RunScene.js`

Notes/Risks:
Avoid replacing the current `index.html` or `src/game.js`.

### [x] Story M0.2: Add Player Placeholder Movement

Goal:
Add a simple controllable player placeholder to the Phaser scene.

Scope:
- Fixed 960x540 play area.
- Player placeholder shape or generated texture.
- WASD/arrow movement.
- Room bounds.

Acceptance Criteria:
- Player moves in the Phaser scene.
- Player cannot leave the room.
- Movement feels broadly similar to the existing prototype.

Files likely to be touched:
- `src-phaser/scenes/RunScene.js`
- `src-phaser/config/constants.js`

Notes/Risks:
Keep this as a movement spike only. Do not add combat, rooms, transformation, or pickups.

### [x] Story M0.3: Add One Mannequin Placeholder And Contact HUD

Goal:
Add one mannequin placeholder and show contact state in a minimal HUD.

Scope:
- Static mannequin placeholder.
- Collision or overlap with player.
- Minimal DOM HUD showing Phaser status, player position, and contact state.

Acceptance Criteria:
- Mannequin appears in the room.
- Player can collide or overlap with the mannequin.
- HUD updates when contact occurs.
- Existing prototype remains untouched.

Files likely to be touched:
- `phaser.html`
- `src-phaser/scenes/RunScene.js`
- `src-phaser/ui/HudBridge.js`

Notes/Risks:
This story proves Phaser physics/HUD integration only. Do not port mannequin AI or transformation logic yet.

## Milestone 1: Phaser App Foundation

### [x] Story M1.1: Establish Phaser Folder Structure

Goal:
Create the long-term Phaser project structure before porting mechanics.

Scope:
- Add folders for scenes, config, content, simulation, input, UI, and assets.
- Add placeholder modules where useful.
- Keep modules small and named by responsibility.

Acceptance Criteria:
- Phaser app still loads.
- Folder structure clearly separates scene code from gameplay systems.
- No major mechanics are ported in this story.

Files likely to be touched:
- `src-phaser/config/`
- `src-phaser/content/`
- `src-phaser/simulation/`
- `src-phaser/input/`
- `src-phaser/ui/`
- `src-phaser/scenes/`

Notes/Risks:
Avoid creating too much empty architecture. Add only the folders/files needed for the next few stories.

### [x] Story M1.2: Add Input Action Bridge

Goal:
Convert raw keyboard/pointer input into named game actions.

Scope:
- Track movement axes.
- Track pointer position.
- Track primary fire intent.
- Track future action keys for push-away, grenade, pause, and restart.

Acceptance Criteria:
- Player movement still works through the action bridge.
- Pointer position is available to the scene or simulation.
- Input code is no longer mixed directly into scene update logic.

Files likely to be touched:
- `src-phaser/input/actions.js`
- `src-phaser/input/bindings.js`
- `src-phaser/scenes/RunScene.js`

Notes/Risks:
Do not implement shooting or grenades yet unless needed as no-op actions.

### [x] Story M1.3: Add Minimal Pause And Restart

Goal:
Add basic Phaser-side pause and restart controls.

Scope:
- `Esc` toggles pause.
- Restart resets the spike scene.
- Minimal pause HUD state.

Acceptance Criteria:
- Pausing stops player movement/update.
- Restart returns player and mannequin to initial positions.
- HUD reflects paused/running state.

Files likely to be touched:
- `src-phaser/scenes/RunScene.js`
- `src-phaser/ui/HudBridge.js`
- `src-phaser/input/actions.js`

Notes/Risks:
Keep this minimal. Do not port the full outcome overlay yet.

### [x] Story M1.4: Add Basic Test Framework

Goal:
Add a lightweight test setup for Phaser-side plain JavaScript systems before room data and run logic grow larger.

Scope:
- Add a JavaScript test runner.
- Add a simple npm test script.
- Add one or two smoke tests for config/data helpers or pure simulation functions.
- Do not try to test Phaser rendering or browser behaviour yet.
- Do not touch the old prototype files.

Acceptance Criteria:
- `npm test` runs successfully.
- At least one Phaser-side non-rendering module has a passing test.
- Test files live beside or near the Phaser source in a predictable place.
- Existing `npm run dev` still works.
- Existing `npm run build` still works.

Files likely to be touched:
- `package.json`
- `src-phaser/**/*.test.js` or `tests/`
- Possibly a small pure helper module if needed

Notes/Risks:
Keep this focused on plain JavaScript logic. Do not overbuild browser automation yet.

Testing:
Make sure to tell user how to test this

### [x] Story M1.5: Add Browser Smoke Tests With Playwright

Goal:
Automate the repeated browser checks used after Phaser changes.

Scope:
- Add Playwright for browser smoke testing.
- Start the Vite dev server during tests.
- Verify the Phaser page loads.
- Verify the player/HUD appears.
- Verify movement input changes player position.
- Verify Esc toggles pause.
- Verify R restarts the scene.
- Do not test complex game mechanics yet.
- Do not replace pure JS unit tests.

Acceptance Criteria:
- `npm run test:e2e` runs Playwright tests.
- Test confirms the Phaser page can load.
- Test confirms basic movement works.
- Test confirms pause/restart controls work.
- Existing `npm test`, `npm run dev`, and `npm run build` still work.

## Milestone 2: Room And Run Structure

### [x] Story M2.1: Port World Constants And Room Data

Goal:
Move current world constants and room definitions into Phaser-side config/data modules.

Scope:
- Define world size, player radius/speed, room timings, and room sequence.
- Copy current room design values as data, not behavior.
- Keep data readable and easy to tune.

Acceptance Criteria:
- Phaser app reads room/world data from config modules.
- No hardcoded room constants remain in `RunScene`.
- Existing prototype remains unchanged.

Files likely to be touched:
- `src-phaser/config/constants.js`
- `src-phaser/content/rooms.js`
- `src-phaser/scenes/RunScene.js`

Notes/Risks:
This is data migration only. Do not port full room progression yet.

Testing:
Make sure to tell user how to test this

### [x] Story M2.2: Add Generated Room Shell And Door Placeholders

Goal:
Render the current room shell concept in Phaser.

Scope:
- Draw room bounds.
- Draw spawn door placeholders.
- Draw exit door placeholder.
- Generate one room layout from room data.

Acceptance Criteria:
- Current room has visible walls and doors.
- Player remains constrained by room bounds.
- Door visuals are placeholders but readable.

Files likely to be touched:
- `src-phaser/scenes/RunScene.js`
- `src-phaser/view/RoomView.js`
- `src-phaser/simulation/roomLayout.js`

Notes/Risks:
Do not add multi-room progression in this story.
Testing:
Make sure to tell user how to test this

### [x] Story M2.3: Add Room Timer And Exit Unlock

Goal:
Implement one timed room objective in Phaser.

Scope:
- Room elapsed timer.
- Exit locked until timer completes.
- HUD shows current room and time remaining.

Acceptance Criteria:
- Timer counts down.
- Exit unlocks when timer completes.
- HUD updates room objective state.

Files likely to be touched:
- `src-phaser/simulation/runState.js`
- `src-phaser/simulation/systems/roomSystem.js`
- `src-phaser/ui/HudBridge.js`
- `src-phaser/scenes/RunScene.js`

Notes/Risks:
Only one room needs to work here.
Testing:
Make sure to tell user how to test this

### [x] Story M2.4: Add Room Sequence Progression

Goal:
Allow the Phaser run to advance through Room 1, Room 2, and Finale.

Scope:
- Track current room index.
- Reset room-local entities on transition.
- Move player to next room spawn.
- Keep player persistent state ready for later systems.

Acceptance Criteria:
- Player can move from Room 1 to Room 2 to Finale.
- HUD shows the correct room name/objective.
- Transition is functional even if visually simple.

Files likely to be touched:
- `src-phaser/simulation/runState.js`
- `src-phaser/simulation/systems/roomSystem.js`
- `src-phaser/content/rooms.js`
- `src-phaser/scenes/RunScene.js`

Notes/Risks:
Avoid adding finale extraction behavior here unless it is trivial and isolated.
Testing:
Make sure to tell user how to test this

## Milestone 3: Mannequin And Transformation Parity

### [x] Story M3.1: Add Mannequin Spawn System

Goal:
Spawn mannequins from room spawn doors using current pacing data.

Scope:
- Desired enemy count.
- Spawn cooldown.
- Spawn locations from open doors.
- Placeholder mannequin visuals.

Acceptance Criteria:
- Mannequins spawn over time.
- Spawn count roughly follows room pressure.
- Mannequins originate from spawn doors.

Files likely to be touched:
- `src-phaser/simulation/systems/spawnSystem.js`
- `src-phaser/simulation/entities/enemy.js`
- `src-phaser/scenes/RunScene.js`
- `src-phaser/view/EnemyView.js`

Notes/Risks:
Do not add enemy variants yet.
Testing:
Make sure to tell user how to test this

### [x] Story M3.2: Add Basic Mannequin Chase And Separation

Goal:
Port the current base mannequin chase behavior.

Scope:
- Mannequins move toward player.
- Stiff/wobble movement feel.
- Player/enemy and enemy/enemy separation.
- Room bounds.

Acceptance Criteria:
- Mannequins chase the player.
- Entities do not collapse into one blob.
- Movement resembles the current prototype closely enough for parity.

Files likely to be touched:
- `src-phaser/simulation/systems/enemySystem.js`
- `src-phaser/simulation/math.js`
- `src-phaser/scenes/RunScene.js`

Notes/Risks:
Keep this as base mannequin behavior only.
Testing:
Make sure to tell user how to test this

### [x] Story M3.3: Port Transformation On Contact

Goal:
Port the current touch transformation rules.

Scope:
- Touch cooldown.
- Feminization before mannequin parts.
- Non-repeating mannequin body parts.
- Transformation log events.
- Full conversion loss condition.

Acceptance Criteria:
- Contact first progresses feminization.
- Later contacts add mannequin parts.
- Parts do not repeat while active.
- Full mannequin conversion ends the run.

Files likely to be touched:
- `src-phaser/content/bodyParts.js`
- `src-phaser/simulation/systems/transformationSystem.js`
- `src-phaser/simulation/runState.js`
- `src-phaser/ui/HudBridge.js`

Notes/Risks:
Preserve the existing two-stage transformation behavior exactly.
Testing:
Make sure to tell user how to test this

### [x] Story M3.4: Port Mannequin Timer And Healing Bottle

Goal:
Port the mannequin timer and healing bottle behavior.

Scope:
- Timer starts after first mannequin part.
- Timer stops when mannequin parts are fully healed.
- Healing reverses only mannequin parts.
- Healing bottle spawns when needed.

Acceptance Criteria:
- Timer expiry causes mannequin game over.
- Healing removes one mannequin part.
- Healing does not reverse feminization.
- Timer resets after healing.

Files likely to be touched:
- `src-phaser/simulation/systems/transformationSystem.js`
- `src-phaser/simulation/systems/pickupSystem.js`
- `src-phaser/view/PickupView.js`
- `src-phaser/ui/HudBridge.js`

Notes/Risks:
This logic is important to preserve; avoid simplifying it into generic health.
Testing:
Make sure to tell user how to test this

## Milestone 4: Combat And Tools Parity

### [x] Story M4.1: Port Shooting And Bullet Hits

Goal:
Add basic shooting and enemy damage.

Scope:
- Pointer aim.
- Click/Space firing.
- Bullet projectiles.
- Enemy HP and death.
- Total shots/kills tracking.

Acceptance Criteria:
- Player can shoot toward pointer.
- Bullets damage mannequins.
- Mannequins are removed when HP reaches zero.
- HUD/summary tracking has shots and kills available.

Files likely to be touched:
- `src-phaser/simulation/systems/combatSystem.js`
- `src-phaser/simulation/entities/projectile.js`
- `src-phaser/view/ProjectileView.js`
- `src-phaser/scenes/RunScene.js`

Notes/Risks:
Preserve current fire rate/spread hooks for transformation penalties.
Testing:
Make sure to tell user how to test this

### [x] Story M4.2: Port Push-Away Tool

Goal:
Add the current push-away escape tool.

Scope:
- `Q` input and optional HUD button.
- Radius check.
- Enemy shove/knockback.
- Stun duration.
- Cooldown.

Acceptance Criteria:
- Push-away repels nearby mannequins.
- Affected mannequins are briefly stunned.
- Cooldown prevents repeated spam.
- HUD shows ready/cooldown state.

Files likely to be touched:
- `src-phaser/simulation/systems/toolSystem.js`
- `src-phaser/simulation/systems/enemySystem.js`
- `src-phaser/ui/HudBridge.js`
- `src-phaser/input/actions.js`

Notes/Risks:
Keep it an escape tool, not a general damage tool.
Testing:
Make sure to tell user how to test this

### [x] Story M4.3: Port Charged Grenade Throw

Goal:
Add charged grenade throw behavior.

Scope:
- Hold/release grenade input.
- Charge-based travel distance.
- Grenade projectile.
- Fuse, range, and enemy-impact detonation.

Acceptance Criteria:
- Holding grenade input increases throw distance.
- Releasing throws toward aim point.
- Grenade detonates on enemy, max range, or fuse expiry.
- Grenade count decreases correctly.

Files likely to be touched:
- `src-phaser/simulation/systems/grenadeSystem.js`
- `src-phaser/simulation/entities/grenade.js`
- `src-phaser/view/GrenadeView.js`
- `src-phaser/input/actions.js`

Notes/Risks:
Do not add new grenade types yet.
Testing:
Make sure to tell user how to test this

### [x] Story M4.4: Port Grenade Explosion Effects And Pickup

Goal:
Complete current grenade behavior parity.

Scope:
- Core lethal radius.
- Outer blast damage.
- Knockback.
- One-time collision splash damage.
- Grenade pickup spawning.

Acceptance Criteria:
- Core blast kills enemies.
- Outer blast damages and shoves enemies.
- Grenade pickups restore inventory up to max.
- HUD shows grenade count and charge/pickup notes.

Files likely to be touched:
- `src-phaser/simulation/systems/grenadeSystem.js`
- `src-phaser/simulation/systems/pickupSystem.js`
- `src-phaser/view/FxView.js`
- `src-phaser/ui/HudBridge.js`

Notes/Risks:
Current grenade behavior has several edge cases; port from behavior, not memory.
Testing:
Make sure to tell user how to test this

### [x] Story M4.5: Show Mannequin Damage State

Goal:
Make damaged mannequins visibly show their current health state.

Scope:
- Add a simple damage indicator to mannequin placeholders.
- Keep the indicator readable during movement and knockback.
- Derive the visual state from existing enemy health.
- Do not change combat damage rules.
- Do not add final sprite art yet.

Acceptance Criteria:
- Damaged mannequins show visible damage feedback.
- The indicator updates when mannequin HP changes.
- Dead mannequins are removed as they are today.
- The indicator works with bullets and grenade damage once M4.4 exists.
- The implementation can later be replaced by sprite animation, tinting, overlays, or particle effects.

Files likely to be touched:
- `src-phaser/view/EnemyView.js`
- `src-phaser/simulation/entities/enemy.js`
- `src-phaser/simulation/systems/combatSystem.js`
- `src-phaser/simulation/systems/grenadeSystem.js`

Notes/Risks:
The original prototype used small squares over the mannequin as a proof-of-concept health display. Start with a similarly simple readable placeholder, but keep it isolated in the view layer so future sprite art can replace it cleanly.
Testing:
Make sure to tell user how to test this