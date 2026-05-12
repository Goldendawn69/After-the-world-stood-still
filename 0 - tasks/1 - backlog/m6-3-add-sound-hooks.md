# M6.3: Add Sound Hooks

Status: Todo
Source: `MIGRATION_STORIES.md`

---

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

---

## Completion Notes

- Not completed in this task file yet.

## Tests Run

- [ ] npm test
- [ ] npm run build
- [ ] npm run test:e2e

## Manual Checks For Becci

- [ ] Add task-specific manual checks before or during implementation.
