# M3.2: Add Basic Mannequin Chase And Separation

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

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

---

## Completion Notes

- Not completed in this task file yet.

## Tests Run

- [ ] npm test
- [ ] npm run build
- [ ] npm run test:e2e

## Manual Checks For Becci

- [ ] Add task-specific manual checks before or during implementation.
