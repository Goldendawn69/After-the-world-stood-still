# M4.3: Port Charged Grenade Throw

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

### [x] Story M4.3: Port Charged Grenade Throw

Goal:
Add charged grenade throw behavior.

Scope:
- Hold/release grenade input.
- Charge-based travel distance.
- Grenade projectile.
- Fuse, range, and enemy-impact detonation.

Acceptance Criteria:
- Holding grenade input increases throw distance.
- Releasing throws toward aim point.
- Grenade detonates on enemy, max range, or fuse expiry.
- Grenade count decreases correctly.

Files likely to be touched:
- `src-phaser/simulation/systems/grenadeSystem.js`
- `src-phaser/simulation/entities/grenade.js`
- `src-phaser/view/GrenadeView.js`
- `src-phaser/input/actions.js`

Notes/Risks:
Do not add new grenade types yet.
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
