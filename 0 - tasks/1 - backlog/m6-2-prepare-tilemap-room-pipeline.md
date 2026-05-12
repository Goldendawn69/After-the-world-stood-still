# M6.2: Prepare Tilemap Room Pipeline

Status: Todo
Source: `MIGRATION_STORIES.md`

---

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

---

## Completion Notes

- Not completed in this task file yet.

## Tests Run

- [ ] npm test
- [ ] npm run build
- [ ] npm run test:e2e

## Manual Checks For Becci

- [ ] Add task-specific manual checks before or during implementation.
