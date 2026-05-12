# M1.4: Add Basic Test Framework

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

### [x] Story M1.4: Add Basic Test Framework

Goal:
Add a lightweight test setup for Phaser-side plain JavaScript systems before room data and run logic grow larger.

Scope:
- Add a JavaScript test runner.
- Add a simple npm test script.
- Add one or two smoke tests for config/data helpers or pure simulation functions.
- Do not try to test Phaser rendering or browser behaviour yet.
- Do not touch the old prototype files.

Acceptance Criteria:
- `npm test` runs successfully.
- At least one Phaser-side non-rendering module has a passing test.
- Test files live beside or near the Phaser source in a predictable place.
- Existing `npm run dev` still works.
- Existing `npm run build` still works.

Files likely to be touched:
- `package.json`
- `src-phaser/**/*.test.js` or `tests/`
- Possibly a small pure helper module if needed

Notes/Risks:
Keep this focused on plain JavaScript logic. Do not overbuild browser automation yet.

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
