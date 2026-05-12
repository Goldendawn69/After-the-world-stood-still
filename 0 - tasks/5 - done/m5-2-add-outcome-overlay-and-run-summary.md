# M5.2: Add Outcome Overlay And Run Summary

Status: Done
Source: `MIGRATION_STORIES.md`

---

### [x] Story M5.2: Add Outcome Overlay And Run Summary

Goal:
Add reusable success/game-over overlay UI with run summary stats and transformation log.

Scope:
- Show success overlay when the finale escape completes.
- Show game-over overlay for full mannequin conversion.
- Show game-over overlay for mannequin timer expiry.
- Add reusable run summary overlay renderer.
- Include transformation log in the overlay.
- Include stats:
  - mannequins killed
  - transformation events
  - bullets used
  - grenades used
- Restart from overlay using existing restart flow.
- Keep live gameplay HUD compact.

Acceptance Criteria:
- Finale escape shows success overlay.
- Mannequin loss states show game-over overlay.
- Overlay uses one shared summary component/template.
- Summary values match Phaser run state.
- Transformation log appears newest-first.
- Restart starts a fresh run.
- Existing prototype remains untouched.

Files likely to be touched:
- `phaser.html`
  - Add hidden outcome overlay DOM.
  - Add overlay styles.
- `src-phaser/scenes/RunScene.js`
  - Detect success/game-over states.
  - Pass outcome data into overlay.
  - Hide/reset overlay on restart.
- `src-phaser/simulation/runState.js`
  - Add summary counters if needed, such as transformation events and grenades used.
- `src-phaser/simulation/systems/transformationSystem.js`
  - Increment transformation-event summary counter when touches cause changes.
- `src-phaser/simulation/systems/grenadeSystem.js`
  - Increment grenades-used counter when a grenade is thrown.
- `src-phaser/ui/hudSelectors.js`
  - Add overlay element selectors if using the same query helper.
- `tests/phaser-smoke.spec.js`
  - Add browser coverage for overlay visibility/restart if lightweight enough.

New files likely to be created:
- `src-phaser/ui/RunSummaryOverlay.js`
  - Reusable renderer/controller for success and game-over overlays.
- `src-phaser/ui/RunSummaryOverlay.test.js`
  - Unit tests for title, stats, log rendering, and reset/hide behavior.

Notes/Risks:
- `totalShots` already tracks bullets used, even though the live HUD now shows ammo remaining.
- `totalKills` already tracks mannequin kills.
- Transformation events and grenades used may need new explicit counters.
- Keep the overlay DOM-based for readability.
- Do not move old prototype overlay code directly; preserve behavior but fit the Phaser structure.

---

## Completion Notes

- Added a reusable DOM-based run summary overlay for success and game-over outcomes.
- Finale escape now shows a success overlay.
- Full mannequin conversion and mannequin timer expiry now show game-over overlays.
- Overlay summary includes mannequins killed, transformation events, bullets used, and grenades used.
- Overlay includes the full transformation log newest-first.
- Restart button uses the existing Phaser restart flow.
- Existing prototype files remain untouched.

## Tests Run

- [x] npm test
- [x] npm run build
- [x] npm run test:browser

## Manual Checks For Becci

- [x] Confirm outcome overlay appears after escape or conversion.
- [x] Confirm restart from overlay starts a fresh run.
- [x] Confirm live HUD remains compact during gameplay.
