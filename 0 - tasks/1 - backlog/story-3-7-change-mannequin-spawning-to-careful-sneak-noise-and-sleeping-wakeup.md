# Story 3.7: Change mannequin spawning to careful sneak, noise, and sleeping wakeup.

Status: Backlog
Epic: Epic 3: Enemy Role Expansion
Source: Becci request

---

- [ ] Story 3.7: Change mannequin spawning to careful sneak, noise, and sleeping wakeup.
    - Goal: Replace constant ambient mannequin spawning with a more deliberate stealth-pressure model.
    - Spawning should feel tied to player risk decisions, especially loud actions such as shooting or other future noisy tools.
    - Rooms may contain sleeping mannequins that are visible or discoverable before they become active.
    - Sleeping mannequins should wake when disturbed, approached too carelessly, or triggered by loud noise.
    - Success: early levels feel less like instant swarm pressure and more like careful movement, noise discipline, and tactical wakeup risk.

---

## Task Notes

- Current mannequin spawning can overwhelm the player quickly, especially after mannequin type variety increased enemy pressure.
- This should become a gameplay redesign, not just lower spawn numbers.
- Consider adding a noise/event layer that combat and tools can emit into, while keeping simulation rules renderer-neutral.
- Refine before moving to `2 - todo` or `3 - doing`.

## Acceptance Criteria

- Active mannequins no longer spawn only from a simple timer/count loop.
- Loud player actions can attract or spawn/wake mannequin threats.
- Sleeping mannequins can exist in room state before becoming active enemies.
- Waking a sleeping mannequin creates an active mannequin using the normal mannequin type/stat system.
- Room pacing supports stealthy play where avoiding unnecessary noise reduces immediate pressure.
- Existing combat, enemy movement, transformation touch rules, and enemy rendering continue to work for active mannequins.

## Tests Run

- [ ] npm test
- [ ] npm run build
- [ ] npm run test:e2e

## Manual Checks For Becci

- [ ] Add task-specific manual checks before implementation.
