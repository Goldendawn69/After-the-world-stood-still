# M2.1: Port World Constants And Room Data

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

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

---

## Completion Notes

- Not completed in this task file yet.

## Tests Run

- [ ] npm test
- [ ] npm run build
- [ ] npm run test:e2e

## Manual Checks For Becci

- [ ] Add task-specific manual checks before or during implementation.
