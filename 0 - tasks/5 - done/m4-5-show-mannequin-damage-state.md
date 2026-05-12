# M4.5: Show Mannequin Damage State

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

### [x] Story M4.5: Show Mannequin Damage State

Goal:
Make damaged mannequins visibly show their current health state.

Scope:
- Add a simple damage indicator to mannequin placeholders.
- Keep the indicator readable during movement and knockback.
- Derive the visual state from existing enemy health.
- Do not change combat damage rules.
- Do not add final sprite art yet.

Acceptance Criteria:
- Damaged mannequins show visible damage feedback.
- The indicator updates when mannequin HP changes.
- Dead mannequins are removed as they are today.
- The indicator works with bullets and grenade damage once M4.4 exists.
- The implementation can later be replaced by sprite animation, tinting, overlays, or particle effects.

Files likely to be touched:
- `src-phaser/view/EnemyView.js`
- `src-phaser/simulation/entities/enemy.js`
- `src-phaser/simulation/systems/combatSystem.js`
- `src-phaser/simulation/systems/grenadeSystem.js`

Notes/Risks:
The original prototype used small squares over the mannequin as a proof-of-concept health display. Start with a similarly simple readable placeholder, but keep it isolated in the view layer so future sprite art can replace it cleanly.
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
