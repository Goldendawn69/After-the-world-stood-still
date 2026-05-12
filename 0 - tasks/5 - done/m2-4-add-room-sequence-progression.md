# M2.4: Add Room Sequence Progression

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

### [x] Story M2.4: Add Room Sequence Progression

Goal:
Allow the Phaser run to advance through Room 1, Room 2, and Finale.

Scope:
- Track current room index.
- Reset room-local entities on transition.
- Move player to next room spawn.
- Keep player persistent state ready for later systems.

Acceptance Criteria:
- Player can move from Room 1 to Room 2 to Finale.
- HUD shows the correct room name/objective.
- Transition is functional even if visually simple.

Files likely to be touched:
- `src-phaser/simulation/runState.js`
- `src-phaser/simulation/systems/roomSystem.js`
- `src-phaser/content/rooms.js`
- `src-phaser/scenes/RunScene.js`

Notes/Risks:
Avoid adding finale extraction behavior here unless it is trivial and isolated.
Testing:
Make sure to tell user how to test this

## Milestone 3: Mannequin And Transformation Parity

---

## Completion Notes

- Not completed in this task file yet.

## Tests Run

- [ ] npm test
- [ ] npm run build
- [ ] npm run test:e2e

## Manual Checks For Becci

- [ ] Add task-specific manual checks before or during implementation.
