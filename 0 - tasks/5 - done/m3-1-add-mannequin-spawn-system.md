# M3.1: Add Mannequin Spawn System

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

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

---

## Completion Notes

- Not completed in this task file yet.

## Tests Run

- [ ] npm test
- [ ] npm run build
- [ ] npm run test:e2e

## Manual Checks For Becci

- [ ] Add task-specific manual checks before or during implementation.
