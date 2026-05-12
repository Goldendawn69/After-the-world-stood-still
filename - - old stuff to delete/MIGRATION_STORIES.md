[x] = Completed | [] = to do

# IMPORTANT OVERALL INSTRUCTIONS
- Always run both the NPM test and Playwright tests at the end of each change
- Always give a report of the change completed
- Always give a list of tests the user should complete (should not be replicating the Playwright/NPM tests)
- After completing each story, Codex must run npm test, npm run build, and npm run test:e2e before reporting the story done.
- Gameplay state and content definitions must be renderer-neutral. The Phaser view may display placeholders now, sprites later, and other renderers in future experiments without changing core simulation rules.

# Phaser Migration Stories

## Purpose

This file tracks the phased migration from the current plain JavaScript prototype to a Phaser 3 + JavaScript + Vite version.

The migration must happen in small, safe stories. The existing prototype remains the playable reference until the Phaser version reaches mechanics parity.

## Migration Rules

- Keep the existing prototype working.
- Build the Phaser version in parallel.
- Do not port everything at once.
- Each story should be independently testable.
- Prefer small commits and clear acceptance criteria.
- Use placeholder graphics until mechanics parity is reached.
- Keep gameplay rules in plain JS systems where practical.
- Use Phaser mainly for scenes, input, rendering, physics, sprites, effects, and lifecycle.
- Do not replace `index.html`, `styles.css`, or `src/game.js` until the Phaser version is ready.
- After completing each story, Codex should run the relevant verification before reporting it done. The default check is `npm test` followed by `npm run build`. For browser-visible stories, also provide a short manual test checklist for `phaser.html`.

---

# Completed
Status: Completed. Full story details archived in `Completed_Migration_Stories.md`.

- Framework Development
    - [x] Story M0.1: Create Phaser + Vite Parallel App
    - [x] Story M0.2: Add Player Placeholder Movement
    - [x] Story M0.3: Add One Mannequin Placeholder And Contact HUD
- Milestone 1: Phaser App Foundation
    - [x] Story M1.1: Establish Phaser Folder Structure
    - [x] Story M1.2: Add Input Action Bridge
    - [x] Story M1.3: Add Minimal Pause And Restart
    - [x] Story M1.4: Add Basic Test Framework
    - [x] Story M1.5: Add Browser Smoke Tests With Playwright
- Milestone 2: Room And Run Structure
    - [x] Story M2.1: Port World Constants And Room Data
    - [x] Story M2.2: Add Generated Room Shell And Door Placeholders
    - [x] Story M2.3: Add Room Timer And Exit Unlock
    - [x] Story M2.4: Add Room Sequence Progression
- Milestone 3: Mannequin And Transformation Parity
    - [x] Story M3.1: Add Mannequin Spawn System
    - [x] Story M3.2: Add Basic Mannequin Chase And Separation
    - [x] Story M3.3: Port Transformation On Contact
    - [x] Story M3.4: Port Mannequin Timer And Healing Bottle
- Milestone 4: Combat And Tools Parity
    - [x] Story M4.1: Port Shooting And Bullet Hits
    - [x] Story M4.2: Port Push-Away Tool
    - [x] Story M4.3: Port Charged Grenade Throw
    - [x] Story M4.4: Port Grenade Explosion Effects And Pickup
    - [x] Story M4.5: Show Mannequin Damage State

---

## Milestone 5: HUD, Outcomes, And Parity Finish

### [x] Story M5.1: Build Full Phaser HUD Bridge

Goal:
Bring the Phaser HUD up to current prototype readability.

Scope:
- Room timer/name/objective.
- Identity and transformation values.
- Body status bars.
- Current penalties.
- Transformation log.
- Tool/pickup statuses.
- Toast messages.

Acceptance Criteria:
- HUD communicates all current run-critical state.
- Transformation log preserves newest-first behavior.
- Penalty text uses body-part impacts.
- HUD remains DOM-based.

Files likely to be touched:
- `phaser.html`
- `src-phaser/ui/HudBridge.js`
- `src-phaser/ui/hudSelectors.js`
- Phaser HUD stylesheet if added

Notes/Risks:
Avoid making dense HUD text inside Phaser canvas.
Testing:
Make sure to tell user how to test this

### [ ] Story M5.2: Add Outcome Overlay And Run Summary

Goal:
Add reusable success/game-over overlay UI with run summary stats and transformation log.

Scope:
- Show success overlay when the finale escape completes.
- Show game-over overlay for full mannequin conversion.
- Show game-over overlay for mannequin timer expiry.
- Add reusable run summary overlay renderer.
- Include transformation log in the overlay.
- Include stats:
  - mannequins killed
  - transformation events
  - bullets used
  - grenades used
- Restart from overlay using existing restart flow.
- Keep live gameplay HUD compact.

Acceptance Criteria:
- Finale escape shows success overlay.
- Mannequin loss states show game-over overlay.
- Overlay uses one shared summary component/template.
- Summary values match Phaser run state.
- Transformation log appears newest-first.
- Restart starts a fresh run.
- Existing prototype remains untouched.

Files likely to be touched:
- `phaser.html`
  - Add hidden outcome overlay DOM.
  - Add overlay styles.
- `src-phaser/scenes/RunScene.js`
  - Detect success/game-over states.
  - Pass outcome data into overlay.
  - Hide/reset overlay on restart.
- `src-phaser/simulation/runState.js`
  - Add summary counters if needed, such as transformation events and grenades used.
- `src-phaser/simulation/systems/transformationSystem.js`
  - Increment transformation-event summary counter when touches cause changes.
- `src-phaser/simulation/systems/grenadeSystem.js`
  - Increment grenades-used counter when a grenade is thrown.
- `src-phaser/ui/hudSelectors.js`
  - Add overlay element selectors if using the same query helper.
- `tests/phaser-smoke.spec.js`
  - Add browser coverage for overlay visibility/restart if lightweight enough.

New files likely to be created:
- `src-phaser/ui/RunSummaryOverlay.js`
  - Reusable renderer/controller for success and game-over overlays.
- `src-phaser/ui/RunSummaryOverlay.test.js`
  - Unit tests for title, stats, log rendering, and reset/hide behavior.

Notes/Risks:
- `totalShots` already tracks bullets used, even though the live HUD now shows ammo remaining.
- `totalKills` already tracks mannequin kills.
- Transformation events and grenades used may need new explicit counters.
- Keep the overlay DOM-based for readability.
- Do not move old prototype overlay code directly; preserve behavior but fit the Phaser structure.

### [ ] Story M5.3: Mannequin Types

Goal:
Add configurable mannequin enemy types so mannequins can vary in health, speed, spawn weighting, and visual color.

Scope:
- Add a mannequin type config list.
- Each type defines:
  - id
  - label
  - hp
  - speed multiplier or speed offset
  - spawn weight
  - display color
- Assign a type when a mannequin spawns.
- Enemy movement and health should use the assigned type.
- Enemy rendering should use the assigned type color.
- Keep all values data-driven so they can later move into options/settings.

Initial Types:
- Standard
  - HP: 3
  - Speed: 1.0x default
  - Spawn weight: 30
- Lighter
  - HP: 2
  - Speed: 1.5x default
  - Spawn weight: 30
- Quick
  - HP: 1
  - Speed: 2.0x default
  - Spawn weight: 11
- Tank
  - HP: 4
  - Speed: 0.75x default
  - Spawn weight: 11
- Mega Tank
  - HP: 5
  - Speed: 0.5x default
  - Spawn weight: 7

Acceptance Criteria:
- Spawned mannequins have a type.
- Type affects HP.
- Type affects movement speed.
- Type affects visual color.
- Spawn choice uses weighted random selection.
- Existing enemy collision, damage, death, and health display still work.
- Tests cover weighted type selection and type-applied enemy stats.

Files likely to be touched:
- src-phaser/content/mannequinTypes.js
- src-phaser/simulation/entities/enemy.js
- src-phaser/simulation/systems/spawnSystem.js
- src-phaser/simulation/systems/enemySystem.js
- src-phaser/view/EnemyView.js
- related tests

### [ ] Story M5.4: Add Pause Menu With Log And Restart

Goal:
Add a simple pause menu overlay that restores the prototype's basic pause-menu utility without expanding into a full settings screen yet.

Scope:
- Show a pause menu when the run is paused.
- Include a transformation log view in the pause menu.
- Show the log newest-first.
- Include a restart action from the pause menu.
- Keep the pause menu minimal so more options can be added later.
- Keep the live gameplay HUD compact.

Acceptance Criteria:
- Pressing `Esc` pauses the run and shows the pause menu.
- Pressing `Esc` again resumes the run and hides the pause menu.
- Pause menu displays the current transformation log newest-first.
- Pause menu includes a restart action.
- Restart from the pause menu starts a fresh run.
- Existing `Delete` restart shortcut still works.
- Existing prototype remains untouched.

Files likely to be touched:
- `phaser.html`
  - Add hidden pause menu overlay DOM.
  - Add pause menu styles.
- `src-phaser/scenes/RunScene.js`
  - Show/hide the pause menu when pause state changes.
  - Wire restart from the pause menu.
- `src-phaser/ui/hudSelectors.js`
  - Add pause menu selectors if using the shared HUD query helper.
- `tests/phaser-smoke.spec.js`
  - Add lightweight browser coverage for opening/closing the pause menu and restarting.

New files likely to be created:
- `src-phaser/ui/PauseMenuOverlay.js`
  - Reusable pause menu renderer/controller.
- `src-phaser/ui/PauseMenuOverlay.test.js`
  - Unit tests for log rendering, visibility, and restart callback wiring.

Notes/Risks:
- Keep this menu separate from the outcome overlay, but allow both to share a future log-list helper if duplication appears.
- Do not add settings, inventory, keybind editing, or quest UI in this story.
- Restart should use the current fresh-run path and should not duplicate reset logic inside the overlay.
Testing:
Make sure to tell user how to test this

## Milestone 5.5: Data-Driven Game State And Content Foundation

### [ ] Story M5.5.1: Audit Hardcoded Gameplay State And Content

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

### [ ] Story M5.5.2: Define Core Run State Shape

Goal:
Create a clear central run-state shape so rooms, transformation, tools, inventory, outcomes, and future mission systems have one predictable structure.

Scope:
- Define the current run state in one module.
- Include clear sections for:
  - current room
  - player status
  - transformation state
  - active mannequin parts
  - tools and inventory-lite state
  - counters and summary stats
  - outcome state
- Add helper functions for creating a fresh run state and resetting a run.
- Keep the existing gameplay behaviour unchanged.

Acceptance Criteria:
- Fresh run state is created from one clear function.
- Restart uses the same fresh-run path.
- Outcome summary reads from run state rather than scattered scene variables.
- State shape is documented with comments or a small README.
- Tests cover fresh state creation and restart/reset behaviour.
- Existing prototype remains untouched.
- `npm test`, `npm run build`, and `npm run test:e2e` pass.

Files likely to be touched:
- `src-phaser/simulation/runState.js`
- `src-phaser/simulation/runState.test.js`
- `src-phaser/scenes/RunScene.js`

Notes/Risks:
Do not add the full future inventory system here. This story only makes the current run state explicit and ready for future systems.

### [ ] Story M5.5.3: Move Room Objectives Into Data

Goal:
Make room objectives data-driven so future room types can declare timer survival, clear wave, reach exit, switch activation, loot capture, or finale extraction without hardcoded special cases.

Scope:
- Extend room definitions with an `objective` object.
- Support the current existing objective behaviour first.
- Prepare the shape for future objective types without implementing all of them.
- Move room labels, timers, exit rules, and completion metadata out of scene code where practical.

Example objective shapes:
- `{ type: "surviveTimer", durationSeconds: 60 }`
- `{ type: "reachExitAfterUnlock", unlockAfterSeconds: 45 }`
- `{ type: "finaleExtraction", holdSeconds: 10 }`
- Future only: `{ type: "activateSwitches", switchCount: 4, extractionCountdownSeconds: 60 }`

Acceptance Criteria:
- Current rooms declare their objective through room data.
- Room system reads objective data rather than hardcoded room checks.
- HUD still shows correct room name, timer, and objective state.
- Existing room progression still works.
- Tests cover objective data interpretation.
- Existing prototype remains untouched.
- `npm test`, `npm run build`, and `npm run test:e2e` pass.

Files likely to be touched:
- `src-phaser/content/rooms.js`
- `src-phaser/simulation/systems/roomSystem.js`
- `src-phaser/ui/HudBridge.js`
- related tests

Notes/Risks:
Do not implement every future objective type in this story. Add the data shape and support only what the current run needs.

### [ ] Story M5.5.4: Move Transformation Rules Into Data

Goal:
Make transformation stages, mannequin body parts, penalties, threshold events, and timer behaviour data-driven.

Scope:
- Define transformation stage data separately from transformation system logic.
- Define mannequin part data separately from transformation system logic.
- Include:
  - part id
  - display label
  - gameplay penalties
  - whether it can be healed
  - HUD/body-panel display metadata
  - future visual key placeholder
- Add threshold event definitions for future story beats, but only trigger currently supported ones if safe.
- Keep current male-to-female then mannequin-part behaviour unchanged.

Acceptance Criteria:
- Transformation system reads body part definitions from content data.
- Penalty text is generated from transformation data, not hardcoded strings where practical.
- Healing still only removes mannequin parts.
- Mannequin timer still starts/stops according to current rules.
- Tests cover non-repeating part selection and healable/non-healable rules.
- Existing prototype remains untouched.
- `npm test`, `npm run build`, and `npm run test:e2e` pass.

Files likely to be touched:
- `src-phaser/content/bodyParts.js`
- `src-phaser/content/transformationStages.js`
- `src-phaser/simulation/systems/transformationSystem.js`
- related tests

Notes/Risks:
Do not redesign transformation balance here. This is a data extraction story.

### [ ] Story M5.5.5: Add Renderer-Neutral Visual State Keys

Goal:
Ensure transformation, enemies, tools, pickups, and room states expose visual keys instead of hardcoded placeholder drawing assumptions.

Scope:
- Add optional visual metadata to content definitions, such as:
  - `spriteKey`
  - `iconKey`
  - `materialKey`
  - `effectKey`
  - `hudKey`
- Use these keys in the view layer where practical.
- Keep placeholder rendering working.
- Do not add final art assets yet.
- Do not require 3D or WebGL rendering.

Acceptance Criteria:
- Player/transformation state can describe what should be shown without directly depending on the current circle placeholder.
- Enemy definitions can expose visual keys.
- Pickup/tool definitions can expose icon keys.
- Placeholder view still renders correctly when real assets are missing.
- Future sprite, layered 2D, or 3D experiments can map from the same state keys.
- Existing prototype remains untouched.
- `npm test`, `npm run build`, and `npm run test:e2e` pass.

Files likely to be touched:
- `src-phaser/content/bodyParts.js`
- `src-phaser/content/mannequinTypes.js`
- `src-phaser/content/tools.js`
- `src-phaser/view/EnemyView.js`
- `src-phaser/view/PickupView.js`
- `src-phaser/ui/HudBridge.js`

Notes/Risks:
This story protects the project from being locked into simple placeholder graphics. It should not become an art pass.

### [ ] Story M5.5.6: Document Content Data Versus Runtime State

Goal:
Create a small project note explaining which files define static game content and which files hold runtime state.

Scope:
- Document the difference between:
  - static content data
  - runtime run state
  - simulation systems
  - view/rendering layer
  - DOM HUD layer
- Include examples of where future features should go.
- Clarify that content may be stored as JavaScript modules first, with JSON as a future option if needed.

Acceptance Criteria:
- A developer can tell where to add a new room, enemy type, body part, pickup, or objective.
- A developer can tell where runtime state belongs.
- A developer can tell what should not be hardcoded in `RunScene.js`.
- Existing prototype remains untouched.
- `npm test`, `npm run build`, and `npm run test:e2e` pass.

Files likely to be touched:
- `docs/phaser-architecture.md`
- or `src-phaser/README.md`

Notes/Risks:
Keep this practical and short. It should guide future Codex changes, not become a design essay.








### [ ] Story M5.20: Add Debug Room Start

Goal:
Recreate the current debug start control for Phaser.

Scope:
- Room selector.
- Restart from selected room.
- Debug-start log/toast.

Acceptance Criteria:
- User can choose Room 1, Room 2, or Finale.
- Restart begins in selected room.
- Existing prototype debug behavior remains untouched.

Files likely to be touched:
- `phaser.html`
- `src-phaser/ui/HudBridge.js`
- `src-phaser/simulation/runState.js`
- `src-phaser/scenes/RunScene.js`

Notes/Risks:
Debug controls should remain easy to remove or hide later.
Testing:
Make sure to tell user how to test this

### [ ] Story M5.21: Phaser Parity Review

Goal:
Compare the Phaser version against the current prototype and close obvious parity gaps.

Scope:
- Manual playthrough of both versions.
- Fix small parity bugs.
- Confirm mechanics, timings, and HUD behavior.
- Update migration stories if needed.

Acceptance Criteria:
- Phaser version supports the same core run loop as the prototype.
- Known parity gaps are documented or fixed.
- Existing prototype still runs.
- Phaser version is ready for visual/audio/tilemap work.

Files likely to be touched:
- Any `src-phaser/` files needed for small parity fixes
- `MIGRATION_STORIES.md`

Notes/Risks:
Do not start visual overhaul in this story. This is a stabilization checkpoint.
Testing:
Make sure to tell user how to test this













## Milestone 6: Phaser-Native Expansion After Parity

### [ ] Story M6.1: Introduce Sprite Asset Manifest

Goal:
Prepare for real sprites without changing gameplay behavior.


Scope:
- Add stable asset keys.
- Add placeholder sprite manifest.
- Route scene asset loading through manifest keys.

Acceptance Criteria:
- Phaser build still uses placeholders.
- Asset keys are centralized.
- Replacing placeholders later does not require gameplay system edits.

Files likely to be touched:
- `src-phaser/assets/manifest.js`
- `src-phaser/scenes/BootScene.js`
- `src-phaser/view/`

Notes/Risks:
No real art pass required yet.
This story should consume renderer-neutral visual keys from the content/state layer. Do not hardcode asset decisions directly into gameplay systems.
Testing:
Make sure to tell user how to test this

### [ ] Story M6.2: Prepare Tilemap Room Pipeline

Goal:
Create the path for Phaser tilemap rooms after parity.

Scope:
- Add tilemap loading convention.
- Define how room data maps to tilemap keys.
- Keep generated room fallback.

Acceptance Criteria:
- One test tilemap can load or be stubbed.
- Existing generated rooms still work.
- Room system is ready for authored maps.

Files likely to be touched:
- `src-phaser/assets/manifest.js`
- `src-phaser/content/rooms.js`
- `src-phaser/view/RoomView.js`
- `src-phaser/scenes/BootScene.js`

Notes/Risks:
Do not require final tilesets or full map art yet.
Testing:
Make sure to tell user how to test this

### [ ] Story M6.3: Add Sound Hooks

Goal:
Add sound integration points without requiring final audio.

Scope:
- Centralize sound keys.
- Trigger placeholder/no-op sound events for shooting, hit, explosion, pickup, transformation, door open, and outcome.
- Keep game playable without audio files.

Acceptance Criteria:
- Sound event calls exist at important gameplay moments.
- Missing assets do not break the game.
- Future audio files can be added through the manifest.

Files likely to be touched:
- `src-phaser/assets/manifest.js`
- `src-phaser/audio/SoundBridge.js`
- Relevant simulation/view bridge modules

Notes/Risks:
Avoid scattering direct sound calls through simulation logic.
Testing:
Make sure to tell user how to test this

### [ ] Story M6.4: Add Dialogue/Narrative Shell

Goal:
Prepare for future mission briefings and dialogue without changing combat.

Scope:
- Add a simple dialogue/briefing data shape.
- Add a DOM narrative panel or future scene shell.
- Wire one placeholder mission briefing before run start.

Acceptance Criteria:
- A briefing can be shown before starting a run.
- Dialogue data is separate from scene code.
- Gameplay can still start and restart normally.

Files likely to be touched:
- `src-phaser/content/dialogue.js`
- `src-phaser/ui/DialogueBridge.js`
- `phaser.html`
- `src-phaser/scenes/RunScene.js`

Notes/Risks:
Keep this as infrastructure only. Do not write the full narrative system yet.
Testing:
Make sure to tell user how to test this

### [] Story M6.5: Add Web Build And Shareable Deployment

Goal:
Prepare the Phaser version so other people can play it through a hosted browser link.

Scope:
- Confirm npm run build works.
- Confirm the built dist folder runs correctly.
- Decide target hosting option: itch.io, GitHub Pages, or another static host.
- Add deployment notes to README.
- Do not replace the original prototype until Phaser parity is confirmed.

Acceptance Criteria:
- Production build completes without errors.
- Built Phaser game loads from static files.
- A tester can open a hosted URL and play the current Phaser build.

Testing:
- Always make sure to tell user how to test this
- Always add changes to automatic testing routine

## Archive

Completed stories have been moved to:
- COMPLETED_MIGRATION_STORIES.md