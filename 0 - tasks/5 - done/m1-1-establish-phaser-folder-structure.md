# M1.1: Establish Phaser Folder Structure

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

### [x] Story M1.1: Establish Phaser Folder Structure

Goal:
Create the long-term Phaser project structure before porting mechanics.

Scope:
- Add folders for scenes, config, content, simulation, input, UI, and assets.
- Add placeholder modules where useful.
- Keep modules small and named by responsibility.

Acceptance Criteria:
- Phaser app still loads.
- Folder structure clearly separates scene code from gameplay systems.
- No major mechanics are ported in this story.

Files likely to be touched:
- `src-phaser/config/`
- `src-phaser/content/`
- `src-phaser/simulation/`
- `src-phaser/input/`
- `src-phaser/ui/`
- `src-phaser/scenes/`

Notes/Risks:
Avoid creating too much empty architecture. Add only the folders/files needed for the next few stories.

---

## Completion Notes

- Not completed in this task file yet.

## Tests Run

- [ ] npm test
- [ ] npm run build
- [ ] npm run test:e2e

## Manual Checks For Becci

- [ ] Add task-specific manual checks before or during implementation.
