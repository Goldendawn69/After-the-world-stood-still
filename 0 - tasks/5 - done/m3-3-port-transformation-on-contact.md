# M3.3: Port Transformation On Contact

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

### [x] Story M3.3: Port Transformation On Contact

Goal:
Port the current touch transformation rules.

Scope:
- Touch cooldown.
- Feminization before mannequin parts.
- Non-repeating mannequin body parts.
- Transformation log events.
- Full conversion loss condition.

Acceptance Criteria:
- Contact first progresses feminization.
- Later contacts add mannequin parts.
- Parts do not repeat while active.
- Full mannequin conversion ends the run.

Files likely to be touched:
- `src-phaser/content/bodyParts.js`
- `src-phaser/simulation/systems/transformationSystem.js`
- `src-phaser/simulation/runState.js`
- `src-phaser/ui/HudBridge.js`

Notes/Risks:
Preserve the existing two-stage transformation behavior exactly.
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
