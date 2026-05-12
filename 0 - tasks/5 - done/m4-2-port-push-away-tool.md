# M4.2: Port Push-Away Tool

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

### [x] Story M4.2: Port Push-Away Tool

Goal:
Add the current push-away escape tool.

Scope:
- `Q` input and optional HUD button.
- Radius check.
- Enemy shove/knockback.
- Stun duration.
- Cooldown.

Acceptance Criteria:
- Push-away repels nearby mannequins.
- Affected mannequins are briefly stunned.
- Cooldown prevents repeated spam.
- HUD shows ready/cooldown state.

Files likely to be touched:
- `src-phaser/simulation/systems/toolSystem.js`
- `src-phaser/simulation/systems/enemySystem.js`
- `src-phaser/ui/HudBridge.js`
- `src-phaser/input/actions.js`

Notes/Risks:
Keep it an escape tool, not a general damage tool.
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
