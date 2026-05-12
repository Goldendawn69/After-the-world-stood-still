# M5.3: Mannequin Types

Status: Implemented
Source: `MIGRATION_STORIES.md`

---

### [x] Story M5.3: Mannequin Types

Goal:
Add configurable mannequin enemy types so mannequins can vary in health, speed, spawn weighting, and visual color.

Scope:
- Add a mannequin type config list.
- Each type defines:
  - id
  - label
  - hp
  - speed multiplier or speed offset
  - spawn weight
  - display color
- Assign a type when a mannequin spawns.
- Enemy movement and health should use the assigned type.
- Enemy rendering should use the assigned type color.
- Keep all values data-driven so they can later move into options/settings.

Initial Types:
- Standard
  - HP: 3
  - Speed: 1.0x default
  - Spawn weight: 30
- Lighter
  - HP: 2
  - Speed: 1.5x default
  - Spawn weight: 30
- Quick
  - HP: 1
  - Speed: 2.0x default
  - Spawn weight: 11
- Tank
  - HP: 4
  - Speed: 0.75x default
  - Spawn weight: 11
- Mega Tank
  - HP: 5
  - Speed: 0.5x default
  - Spawn weight: 7

Acceptance Criteria:
- Spawned mannequins have a type.
- Type affects HP.
- Type affects movement speed.
- Type affects visual color.
- Spawn choice uses weighted random selection.
- Existing enemy collision, damage, death, and health display still work.
- Tests cover weighted type selection and type-applied enemy stats.

Files likely to be touched:
- src-phaser/content/mannequinTypes.js
- src-phaser/simulation/entities/enemy.js
- src-phaser/simulation/systems/spawnSystem.js
- src-phaser/simulation/systems/enemySystem.js
- src-phaser/view/EnemyView.js
- related tests

---

## Completion Notes

- Added data-driven mannequin type definitions with weighted random selection.
- Spawned mannequins now store type metadata, HP, speed multiplier, and display color.
- Spawn speed keeps the existing room/time/random base speed, then applies the selected type multiplier.
- Enemy rendering now uses each mannequin type color while preserving existing health blocks and hit reactions.
- Added a `test:e2e` npm script alias required by the task workflow.

## Files Changed

- `package.json`
- `src-phaser/content/mannequinTypes.js`
- `src-phaser/content/mannequinTypes.test.js`
- `src-phaser/simulation/entities/enemy.js`
- `src-phaser/simulation/systems/spawnSystem.js`
- `src-phaser/simulation/systems/spawnSystem.test.js`
- `src-phaser/view/EnemyView.js`
- `src-phaser/view/EnemyView.test.js`
- `0 - tasks/3 - doing/m5-3-mannequin-types.md`

## Tests Run

- [x] npm test
- [x] npm run build
- [x] npm run test:e2e

## Manual Checks For Becci

- [x] Start `phaser.html` and confirm spawned mannequins appear in multiple colors over time.
- [x] Confirm quicker mannequin types visibly close distance faster than slower tank types.
- [x] Damage mannequins and confirm health blocks still reflect the type-specific max HP.
