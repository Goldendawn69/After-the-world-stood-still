# M6.1: Introduce Sprite Asset Manifest

Status: Todo
Source: `MIGRATION_STORIES.md`

---

### [ ] Story M6.1: Introduce Sprite Asset Manifest

Goal:
Prepare for real sprites without changing gameplay behavior.


Scope:
- Add stable asset keys.
- Add placeholder sprite manifest.
- Route scene asset loading through manifest keys.

Acceptance Criteria:
- Phaser build still uses placeholders.
- Asset keys are centralized.
- Replacing placeholders later does not require gameplay system edits.

Files likely to be touched:
- `src-phaser/assets/manifest.js`
- `src-phaser/scenes/BootScene.js`
- `src-phaser/view/`

Notes/Risks:
No real art pass required yet.
This story should consume renderer-neutral visual keys from the content/state layer. Do not hardcode asset decisions directly into gameplay systems.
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
