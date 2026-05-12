# M1.3: Add Minimal Pause And Restart

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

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

---

## Completion Notes

- Not completed in this task file yet.

## Tests Run

- [ ] npm test
- [ ] npm run build
- [ ] npm run test:e2e

## Manual Checks For Becci

- [ ] Add task-specific manual checks before or during implementation.
