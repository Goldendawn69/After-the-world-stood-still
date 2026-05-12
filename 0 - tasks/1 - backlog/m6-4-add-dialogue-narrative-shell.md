# M6.4: Add Dialogue/Narrative Shell

Status: Todo
Source: `MIGRATION_STORIES.md`

---

### [ ] Story M6.4: Add Dialogue/Narrative Shell

Goal:
Prepare for future mission briefings and dialogue without changing combat.

Scope:
- Add a simple dialogue/briefing data shape.
- Add a DOM narrative panel or future scene shell.
- Wire one placeholder mission briefing before run start.

Acceptance Criteria:
- A briefing can be shown before starting a run.
- Dialogue data is separate from scene code.
- Gameplay can still start and restart normally.

Files likely to be touched:
- `src-phaser/content/dialogue.js`
- `src-phaser/ui/DialogueBridge.js`
- `phaser.html`
- `src-phaser/scenes/RunScene.js`

Notes/Risks:
Keep this as infrastructure only. Do not write the full narrative system yet.
Testing:
Make sure to tell user how to test this

### [] Story M6.5: Add Web Build And Shareable Deployment

Goal:
Prepare the Phaser version so other people can play it through a hosted browser link.

Scope:
- Confirm npm run build works.
- Confirm the built dist folder runs correctly.
- Decide target hosting option: itch.io, GitHub Pages, or another static host.
- Add deployment notes to README.
- Do not replace the original prototype until Phaser parity is confirmed.

Acceptance Criteria:
- Production build completes without errors.
- Built Phaser game loads from static files.
- A tester can open a hosted URL and play the current Phaser build.

Testing:
- Always make sure to tell user how to test this
- Always add changes to automatic testing routine

## Archive

Completed stories have been moved to:
- COMPLETED_MIGRATION_STORIES.md

---

## Completion Notes

- Not completed in this task file yet.

## Tests Run

- [ ] npm test
- [ ] npm run build
- [ ] npm run test:e2e

## Manual Checks For Becci

- [ ] Add task-specific manual checks before or during implementation.
