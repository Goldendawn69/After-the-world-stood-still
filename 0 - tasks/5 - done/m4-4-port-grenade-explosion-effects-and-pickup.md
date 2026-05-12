# M4.4: Port Grenade Explosion Effects And Pickup

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

### [x] Story M4.4: Port Grenade Explosion Effects And Pickup

Goal:
Complete current grenade behavior parity.

Scope:
- Core lethal radius.
- Outer blast damage.
- Knockback.
- One-time collision splash damage.
- Grenade pickup spawning.

Acceptance Criteria:
- Core blast kills enemies.
- Outer blast damages and shoves enemies.
- Grenade pickups restore inventory up to max.
- HUD shows grenade count and charge/pickup notes.

Files likely to be touched:
- `src-phaser/simulation/systems/grenadeSystem.js`
- `src-phaser/simulation/systems/pickupSystem.js`
- `src-phaser/view/FxView.js`
- `src-phaser/ui/HudBridge.js`

Notes/Risks:
Current grenade behavior has several edge cases; port from behavior, not memory.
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
