# M1.5: Add Browser Smoke Tests With Playwright

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

### [x] Story M1.5: Add Browser Smoke Tests With Playwright

Goal:
Automate the repeated browser checks used after Phaser changes.

Scope:
- Add Playwright for browser smoke testing.
- Start the Vite dev server during tests.
- Verify the Phaser page loads.
- Verify the player/HUD appears.
- Verify movement input changes player position.
- Verify Esc toggles pause.
- Verify R restarts the scene.
- Do not test complex game mechanics yet.
- Do not replace pure JS unit tests.

Acceptance Criteria:
- `npm run test:e2e` runs Playwright tests.
- Test confirms the Phaser page can load.
- Test confirms basic movement works.
- Test confirms pause/restart controls work.
- Existing `npm test`, `npm run dev`, and `npm run build` still work.

## Milestone 2: Room And Run Structure

---

## Completion Notes

- Not completed in this task file yet.

## Tests Run

- [ ] npm test
- [ ] npm run build
- [ ] npm run test:e2e

## Manual Checks For Becci

- [ ] Add task-specific manual checks before or during implementation.
