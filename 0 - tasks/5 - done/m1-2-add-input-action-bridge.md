# M1.2: Add Input Action Bridge

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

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

---

## Completion Notes

- Not completed in this task file yet.

## Tests Run

- [ ] npm test
- [ ] npm run build
- [ ] npm run test:e2e

## Manual Checks For Becci

- [ ] Add task-specific manual checks before or during implementation.
