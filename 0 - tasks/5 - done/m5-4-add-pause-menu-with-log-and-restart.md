# M5.4: Add Pause Menu With Log And Restart

Status: Implemented
Source: `MIGRATION_STORIES.md`

---

### [x] Story M5.4: Add Pause Menu With Log And Restart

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

---

## Completion Notes

- Added a minimal DOM pause menu overlay with transformation log, resume, and restart actions.
- Wired `Esc` pause/resume to show and hide the pause menu while keeping the gameplay HUD compact.
- Restart from the pause menu uses the existing fresh-run reset path.
- Kept the outcome overlay separate from the pause menu.

## Files Changed

- `phaser.html`
- `src-phaser/scenes/RunScene.js`
- `src-phaser/ui/PauseMenuOverlay.js`
- `src-phaser/ui/PauseMenuOverlay.test.js`
- `tests/phaser-smoke.spec.js`
- `0 - tasks/3 - doing/m5-4-add-pause-menu-with-log-and-restart.md`

## Tests Run

- [x] npm test
- [x] npm run build
- [x] npm run test:e2e

## Manual Checks For Becci

- [x] Open `phaser.html`, press `Esc`, and confirm the pause menu appears.
- [x] Press `Esc` again or click Resume and confirm the run continues.
- [x] Trigger at least one transformation event, pause, and confirm the log shows newest-first.
- [x] Move away from spawn, pause, click Restart, and confirm the player returns to the fresh run start.
- [x] Press `Delete` during normal play and confirm the existing restart shortcut still works.
