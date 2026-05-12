# M0.3: Add One Mannequin Placeholder And Contact HUD

Status: Done
Source: `COMPLETED_MIGRATION_STORIES.md`

---

### [x] Story M0.3: Add One Mannequin Placeholder And Contact HUD

Goal:
Add one mannequin placeholder and show contact state in a minimal HUD.

Scope:
- Static mannequin placeholder.
- Collision or overlap with player.
- Minimal DOM HUD showing Phaser status, player position, and contact state.

Acceptance Criteria:
- Mannequin appears in the room.
- Player can collide or overlap with the mannequin.
- HUD updates when contact occurs.
- Existing prototype remains untouched.

Files likely to be touched:
- `phaser.html`
- `src-phaser/scenes/RunScene.js`
- `src-phaser/ui/HudBridge.js`

Notes/Risks:
This story proves Phaser physics/HUD integration only. Do not port mannequin AI or transformation logic yet.

## Milestone 1: Phaser App Foundation

---

## Completion Notes

- Not completed in this task file yet.

## Tests Run

- [ ] npm test
- [ ] npm run build
- [ ] npm run test:e2e

## Manual Checks For Becci

- [ ] Add task-specific manual checks before or during implementation.
