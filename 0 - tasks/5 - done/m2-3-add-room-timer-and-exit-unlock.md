# M2.3: Add Room Timer And Exit Unlock

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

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

---

## Completion Notes

- Not completed in this task file yet.

## Tests Run

- [ ] npm test
- [ ] npm run build
- [ ] npm run test:e2e

## Manual Checks For Becci

- [ ] Add task-specific manual checks before or during implementation.
