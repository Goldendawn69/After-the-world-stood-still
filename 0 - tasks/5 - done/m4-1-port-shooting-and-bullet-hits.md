# M4.1: Port Shooting And Bullet Hits

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

### [x] Story M4.1: Port Shooting And Bullet Hits

Goal:
Add basic shooting and enemy damage.

Scope:
- Pointer aim.
- Click/Space firing.
- Bullet projectiles.
- Enemy HP and death.
- Total shots/kills tracking.

Acceptance Criteria:
- Player can shoot toward pointer.
- Bullets damage mannequins.
- Mannequins are removed when HP reaches zero.
- HUD/summary tracking has shots and kills available.

Files likely to be touched:
- `src-phaser/simulation/systems/combatSystem.js`
- `src-phaser/simulation/entities/projectile.js`
- `src-phaser/view/ProjectileView.js`
- `src-phaser/scenes/RunScene.js`

Notes/Risks:
Preserve current fire rate/spread hooks for transformation penalties.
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
