# M5.1: Build Full Phaser HUD Bridge

Status: Done
Source: `MIGRATION_STORIES.md`

---

### [x] Story M5.1: Build Full Phaser HUD Bridge

Goal:
Bring the Phaser HUD up to current prototype readability.

Scope:
- Room timer/name/objective.
- Identity and transformation values.
- Body status bars.
- Current penalties.
- Transformation log.
- Tool/pickup statuses.
- Toast messages.

Acceptance Criteria:
- HUD communicates all current run-critical state.
- Transformation log preserves newest-first behavior.
- Penalty text uses body-part impacts.
- HUD remains DOM-based.

Files likely to be touched:
- `phaser.html`
- `src-phaser/ui/HudBridge.js`
- `src-phaser/ui/hudSelectors.js`
- Phaser HUD stylesheet if added

Notes/Risks:
Avoid making dense HUD text inside Phaser canvas.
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
