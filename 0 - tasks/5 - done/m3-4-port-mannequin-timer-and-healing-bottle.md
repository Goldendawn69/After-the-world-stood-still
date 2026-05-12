# M3.4: Port Mannequin Timer And Healing Bottle

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

### [x] Story M3.4: Port Mannequin Timer And Healing Bottle

Goal:
Port the mannequin timer and healing bottle behavior.

Scope:
- Timer starts after first mannequin part.
- Timer stops when mannequin parts are fully healed.
- Healing reverses only mannequin parts.
- Healing bottle spawns when needed.

Acceptance Criteria:
- Timer expiry causes mannequin game over.
- Healing removes one mannequin part.
- Healing does not reverse feminization.
- Timer resets after healing.

Files likely to be touched:
- `src-phaser/simulation/systems/transformationSystem.js`
- `src-phaser/simulation/systems/pickupSystem.js`
- `src-phaser/view/PickupView.js`
- `src-phaser/ui/HudBridge.js`

Notes/Risks:
This logic is important to preserve; avoid simplifying it into generic health.
Testing:
Make sure to tell user how to test this

## Milestone 4: Combat And Tools Parity

---

## Completion Notes

- Not completed in this task file yet.

## Tests Run

- [ ] npm test
- [ ] npm run build
- [ ] npm run test:e2e

## Manual Checks For Becci

- [ ] Add task-specific manual checks before or during implementation.
