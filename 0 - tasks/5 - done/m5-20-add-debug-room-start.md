# M5.20: Add Debug / Cheat Menu

Status: Implemented  
Source: `MIGRATION_STORIES.md`

---

## Story M5.20: Add Debug / Cheat Menu

### Goal

Add a Phaser-side debug menu that allows controlled testing of specific rooms and run states.

This menu is primarily for development and testing. It should remain hidden during normal play and should only open when the player presses the numpad decimal key on the keyboard.

This will become the future cheat/debug menu, so it should be built in a way that allows more options to be added later without rewriting the whole feature.

### Debug Menu Behaviour

Pressing the numpad decimal key should open a popup menu.

The popup should include:

- Room selection
- Action choice:
  - move to selected room
  - restart from selected room
- God mode toggle
- Female mode toggle
- Save / apply button
- Cancel button

Changes should only take effect when the player clicks Save / Apply.

Cancel should close the popup without changing the current run.

### Debug Options

#### Room Selection

The player should be able to select:

- Room 1
- Room 2
- Finale

#### Move To Room

Moves the current run to the selected room while preserving the current run state where practical.

This is useful for quickly testing room transitions, layouts, objectives, and spawn pressure.

#### Restart At Room

Starts a fresh run beginning from the selected room.

This is useful for repeatable testing without needing to play through earlier rooms.

#### God Mode

Adds a debug toggle for invulnerability or safe testing.

For the first version, god mode can be basic. The exact behaviour should be simple and clearly documented, such as preventing transformation loss, timer loss, or player death if those states exist.

#### Female Mode

Adds a debug toggle that starts the run in female mode.

When enabled, each fresh run should begin after the male-to-female transformation stage, so mannequin-part transformation can begin immediately during testing.

This toggle should remain active for new runs until it is turned off in the debug menu.

### Scope

- Add hidden debug menu popup DOM.
- Open the menu with the numpad decimal key.
- Allow room selection.
- Allow move-to-room behaviour.
- Allow restart-at-room behaviour.
- Add god mode toggle state.
- Add female mode toggle state.
- Apply changes only when Save / Apply is clicked.
- Add Cancel behaviour.
- Keep the system expandable for future debug options.
- Add a debug log/toast when a debug action is applied.

### Out of Scope

- Do not build a full settings menu.
- Do not expose the debug menu during normal gameplay UI.
- Do not add inventory cheats yet.
- Do not add transformation-part selection yet.
- Do not add weapon or item spawning yet.
- Do not change the old prototype.
- Do not redesign the HUD.

### Acceptance Criteria

- Pressing the numpad decimal key opens the debug menu.
- The debug menu can be closed with Cancel without changing the run.
- The player can select Room 1, Room 2, or Finale.
- Move To Room moves the current run to the selected room.
- Restart At Room starts a fresh run from the selected room.
- God mode can be toggled and its current state is stored.
- Female mode can be toggled and its current state is stored.
- Female mode causes new runs to start from the female transformation state.
- Debug changes do not apply until Save / Apply is clicked.
- A debug toast/log entry confirms applied actions.
- Existing prototype debug behaviour remains untouched.
- The menu structure can support more options later.

### Files Likely To Be Touched

- `phaser.html`
- `src-phaser/input/actions.js`
- `src-phaser/input/bindings.js`
- `src-phaser/ui/HudBridge.js`
- `src-phaser/ui/hudSelectors.js`
- `src-phaser/simulation/runState.js`
- `src-phaser/scenes/RunScene.js`
- `tests/phaser-smoke.spec.js`

### New Files Possibly Created

- `src-phaser/ui/DebugMenuOverlay.js`
- `src-phaser/ui/DebugMenuOverlay.test.js`

### Notes / Risks

- Keep debug state separate from normal gameplay state where practical.
- Avoid scattering debug checks through unrelated systems.
- God mode should be implemented carefully so it does not hide real gameplay bugs during normal testing.
- Female mode should use existing transformation state structures rather than inventing a separate fake state.
- The debug menu should remain easy to hide, remove, or expand later.

### Required Tests

- `npm test`
- `npm run build`
- `npm run test:e2e`

### Automated Test Expectations

Where practical, add tests for:

- debug menu opens from the numpad decimal key
- Cancel closes the menu without applying changes
- room selection applies correctly
- restart-at-room starts from the selected room
- female mode changes fresh-run starting state
- debug menu does not appear by default

### Manual Checks For Becci

- [x] Open the Phaser version.
- [x] Press the numpad decimal key and confirm the debug menu opens.
- [x] Press Cancel and confirm nothing changes.
- [x] Select Room 2 and use Move To Room.
- [x] Select Finale and use Restart At Room.
- [x] Turn on Female Mode, restart, and confirm the run starts in female mode.
- [x] Turn Female Mode off and confirm a new run starts normally.
- [x] Turn on God Mode and confirm the chosen protection behaviour works.
- [x] Confirm normal gameplay still works when the debug menu is closed.

---

## Completion Notes

- Added a hidden Phaser-side debug menu opened with the numpad decimal key.
- Added room selection for Room 1, Room 2, and Finale.
- Added Move To Room and Restart At Room actions that only apply after Save / Apply.
- Added Cancel behaviour that closes the menu without changing the run.
- Added persistent debug toggles for God Mode and Female Mode.
- Female Mode affects fresh runs and also applies immediately to the current run when saved, starting after feminisation with mannequin-part transformation available immediately.
- God Mode is intentionally simple for v1: it suppresses mannequin touch transformation and mannequin timer loss while active.
- God Mode now shows a small `God` badge in the far bottom-right while active.
- Added a debug toast/log entry whenever debug changes are applied.
- Existing prototype files were not changed.

## Files Changed

- `phaser.html`
- `src-phaser/input/actions.js`
- `src-phaser/input/bindings.js`
- `src-phaser/scenes/RunScene.js`
- `src-phaser/ui/DebugMenuOverlay.js`
- `src-phaser/ui/DebugMenuOverlay.test.js`
- `src-phaser/ui/HudBridge.js`
- `src-phaser/ui/hudSelectors.js`
- `tests/phaser-smoke.spec.js`
- `0 - tasks/3 - doing/m5-20-add-debug-room-start.md`

## Tests Run

- [x] npm test
- [x] npm run build
- [x] npm run test:e2e

## Manual Checks For Becci

- [x] Open the Phaser version.
- [x] Press the numpad decimal key and confirm the debug menu opens.
- [x] Press Cancel and confirm nothing changes.
- [x] Select Room 2 and use Move To Room.
- [x] Select Finale and use Restart At Room.
- [x] Turn on Female Mode, restart, and confirm the run starts in female mode.
- [x] Turn Female Mode off and confirm a new run starts normally.
- [x] Turn on God Mode and confirm mannequin touch/timer transformation loss is suppressed.
- [x] Confirm the small bottom-right `God` badge appears while God Mode is on and hides when it is off.
- [x] Confirm normal gameplay still works when the debug menu is closed.
