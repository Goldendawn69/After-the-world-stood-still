# Mannequin Escape Backlog

This file tracks the larger gameplay, room, UI, and presentation work as a checklist of epics and stories.

## Epic 1: Short Room-Based Run

- [x] Story 1.1: Add a room sequence controller so the run can move from Room 1 to Room 2 to a finale.
    - Replace the single continuous arena flow with a controller that can load and advance through a list of rooms.
    - Success: run can move from Room 1 to Room 2 to finale without using the old 15-minute arena loop.
- [ ] Story 1.2: Define room data cleanly so pacing, spawn rules, and room identity can be tuned without hardcoded special cases.
    - Define room types, transitions, spawn rules, and objective metadata in data/config instead of hardcoding one arena.
    - Success: at least 3 room definitions exist and can be selected by the controller.
- [ ] Story 1.3: Add per-room objective support beyond timer survival.
    - Add room completion conditions such as survive timer, clear wave, reach exit, or unlock door.
    - Success: each room can declare its own completion rule and advance correctly.
- [x] Story 1.4: Make the finale a dedicated final room instead of a long arena timeout.
    - Move extraction into a dedicated final room/finale sequence instead of a global timer endpoint.
    - Success: escape is the capstone room, not just the current arena's end condition.
- [ ] Story 1.5: Tune the full room-based run to a clear target length and pressure curve.
    - Short-run pacing pass: Tune the room sequence to land around 5-8 minutes total.
    - Success: one full run reliably fits the new shorter-session goal.
- [ ] Story 1.6: Redesign Finale Objective (Switch Activation).
    - Replace the "hold exit" mechanic with a more interactive objective: activate four randomly placed switches around the room walls.
    - Once all switches are activated, trigger a 1-minute countdown before the extraction door opens and the mission ends.
    - Success: provides a high-pressure, interactive climax that is achievable within the mannequin horde density.
- [ ] Story 1.7: Mission Briefing/Intro System.
    - Add a mission "intro" screen/sequence for each new mission.
    - Include narrative context (what the player is doing), mission duration (helicopter arrival time), and identification of the required mission loot.
    - Success: players receive clear objectives and stakes before the run begins.
    
## Epic 2: Room Variety And Encounter Design

- [x] Story 2.1: Give rooms visible wall doors and a dedicated exit door.
- [x] Story 2.2: Add separate mannequin spawn doors and a permanent room escape door.
- [x] Story 2.3: Make spawn doors open over time instead of using one permanent funnel.
- [ ] Story 2.4: Add a true combat-room template with its own pacing and layout.
    - Add a room tuned around direct combat and sustained pressure.
    - Success: distinct from the current generic arena feel.
- [ ] Story 2.5: Add an ambush-room template with reactive entry pressure.
    - Add a room where mannequins enter from constrained directions or trigger on entry.
    - Success: player must react to setup, not just circle-strafe.
- [ ] Story 2.6: Add a recovery or resource-room template with lower pressure.
    - Add a lower-pressure room focused on heal/grenade/pickup decisions.
    - Success: gives runs pacing contrast and recovery windows.
- [ ] Story 2.7: Add a transformation-pressure room template that leans into the TF mechanics.
    - Add a room whose identity is transformation pressure rather than pure combat.
    - Success: the room reinforces the TF theme directly.
- [ ] Story 2.8: Add cleaner room transitions between spaces.
    - Add a clean transition between rooms: door unlock, fade, move to next chamber, or similar.
    - Success: progression feels intentional rather than like a permutation hack.
- [ ] Story 2.9: Fix mannequin collision so they cannot pass through walls/doors when spawning.
    - Ensure mannequins are properly constrained by room boundaries and door physics upon entry.
    - Success: mannequins enter via doors and stay within the intended room area without clipping through walls.
### Loot & Objectives
- [ ] Story 2.10: Add "Mission Loot" that must be captured in a random room to complete the mission.
- [ ] Story 2.11: Add small amounts of room loot that provide combat or protection buffs (not every room).

### Searchable Items
- [ ] Story 2.12: Add searchable containers/items in rooms that take time (1-5s) to search and yield random items.

### Room Exit Mechanics
- [ ] Story 2.13: Implement "Closing Doors" mechanic: Once the main exit opens, all other doors close, leaving a small window (10-30s) to grab extra loot before being locked out.

### NPC Rescue & Base Growth
- [ ] Story 2.14: Add NPC rescue mechanics during extraction missions.
    - Encounter NPCs in mission zones that can be protected/rescued.
    - Successfully bringing them back to the base unlocks their services (e.g., Cooking for health, Weapon Upgrades).

## Epic 3: Enemy Role Expansion

- [x] Story 3.1: Separate mannequin spawn entries from room exits.
- [ ] Story 3.2: Refactor enemies so different mannequin roles can be added safely.
    - Baseline enemy refactor: Refactor enemy logic so multiple roles can exist cleanly instead of one chase behavior.
    - Success: existing stalker remains stable after refactor.
- [ ] Story 3.3: Add a faster fragile mannequin variant.
    - Runner mannequin: Add a fast, fragile enemy that creates panic and forces accuracy.
    - Success: clearly different from the base stalker.
- [ ] Story 3.4: Add a grappler or pinning mannequin variant.
    - Grappler mannequin: Add an enemy that pressures positioning and can pin the player briefly.
    - Success: creates danger beyond simple HP contact.
- [ ] Story 3.5: Add a support or pressure-shaping mannequin variant.
    - Support/curator mannequin: Add a backline enemy that alters room pressure indirectly.
    - Success: player must prioritize targets instead of only kiting.
- [ ] Story 3.6: Tune encounter composition by room and run stage.
    - Encounter composition rules: Add logic for mixing enemy roles by room type and run $\text{run}$ stage.
    - Success: role combinations feel deliberate, not random spam.

## Epic 4: Transformation System Upgrade

- [x] Story 4.1: Keep male to female conversion separate from mannequin-part conversion.
- [x] Story 4.2: Make mannequin-part selection random without repeating currently active parts.
- [x] Story 4.3: Restrict healing so it only removes mannequin-part transformations.
- [x] Story 4.4: Stop the mannequin timer when all mannequin parts have been healed away.
- [x] Story 4.5: Show current penalties with readable gameplay impacts.
- [ ] Story 4.6: Add stronger threshold events across the transformation arc.
    - Transformation threshold events: Add stage milestones such as first corruption, female lock-in, first mannequin part, near-final conversion.
    - Success: the transformation arc has memorable beats.
- [ ] Story 4.7: Add mixed downside plus side-effect transformation rules.
    - Dual-effect transformation definitions: Expand each body- part change to include downside plus situational side-effect.
    - Success: transformations alter playstyle, not just reduce stats.
- [ ] Story 4.8: Rebalance healing around the expanded transformation system.
    - Player-side transformation effect hooks: Support effects beyond speed/fire rate, such as shove power, perception changes, pickup visibility, resistances, or weapon behavior.
    - Success: system can express interesting tradeoffs.
    - Randomized transformation balancing: Keep random body-part assignment but ensure it stays fair, readable, and non-repetitive.
    - Success: runs feel varied without creating nonsense combinations.
    - Healing/rollback pass: Re-tune healing around the upgraded transformation system.
    - Success: healing remains useful and understandable with side-effect transformations.

## Epic 5: Combat Feel And Player Tools

- [x] Story 5.1: Improve extraction so the finale requires a hold instead of a passive timeout.
- [x] Story 5.2: Add push-away as an escape tool.
- [x] enough: Add a short stun after push-away.
- [x] Story 5.4: Add grenades with pickups and limited inventory.
- [x] Story 5.5: Add a better explosion effect and separate lethal core vs outer shockwave.
- [x] Story 5.6: Make grenade survivors get thrown backward.
- [x] Story 5.7: Make grenade knockback damage nearby mannequins once without cascading.
- [x] Story 5.8: Make grenade throws charge with held input and detonate on mannequin impact.
- [ ] Story 5.9: Improve basic weapon hit feel, shatter feedback, and enemy reaction.
    - Weapon feel pass: Improve shooting feel with stronger hit feedback, shatter feedback, and better readability.
    - Success: firing at mannequins feels satisfying enough to carry runs.
- [ ] Story 5.10: Add more physical feedback to collisions and blasts.
    - Push-away tuning: Rebalance cooldown, stun, force, and UI feedback against new room/enemy structure.
    - Success: stays an escape tool, not a dominant strategy.
    - Grenade tuning: Rebalance grenade spawn rate, blast zones, fuse, and inventory against short runs.
    - Success: grenades feel rare and powerful without trivializing rooms.
    - Tool/pickup placement by room: Make pickups room-aware instead of purely timer-based.
    - Success: resource placement supports encounter design.
### Weaponry & Upgrades
- [ ] Story 5.10: Add multiple weapon types (e.g., different damage, fire rate, and spread).
- [ ] Story 5.11: Implement an upgrade system for weapons and armor/protection items.
- [ ] Story 5.12: Add various grenade types (e.g., Explosive, Fire/Burn, Ice/Freeze).

### Inventory & Equipment
- [ ] Story 5.13: Add an inventory screen showing character stats, backpack items, and equipped items.
- [ ] Story 5.14: Implement item upgrading to make weapons or armor more powerful/quicker.

## Epic 6: Movement, Collision, And Fairness

- [x] Story 6.1: Stop mannequins and the player from merging into one blob.
- [x] Story 6.2: Slow mannequin movement so they feel stiffer and less human.
- [ ] Story 6.3: Add more mannequin-like movement cadence rather than only lower speed.
- [ ] Story 6.4: Revisit touch fairness so being trapped feels dangerous but escapable.

## Epic 7: UI, HUD, And Debugging

- [x] Story 7.1: Rework the HUD for room-based progression.
- [x] Story 7.2: Move penalties and transformation log out of the main play area.
- [x] Story 7.3: Add a debug start control so specific rooms can be tested directly.
- [x] Story 7.4: Add a real pause system with `Esc`.
- [ ] Story 7.5: Continue tightening the left HUD so it wastes less space on large monitors.
- [ ] Story 7.6: Add more debug options for transformation state and equipment.

## Epic 8: Visual Presentation

- [x] Story 8.1: Add visible room shell walls and doors.
- [x] enough: Make doors look like sliding split doors.
/Story 8.3: Make the finale use the same door language as earlier rooms.
- [ ] Story 8.4: Add stronger environment dressing so rooms feel distinct.
    - Room dressing pass: Add showroom props, mannequin remains, corruption decals, and themed set dressing.
    - Success: rooms gain identity and atmosphere.
- [ ] Story 8.5: Improve player transformation visuals beyond HUD text.
    - Player transformation visuals: Make the player model/silhouette change more meaningfully across transformation stages.
    - Success: transformation is seen, not only read in the HUD.
- [ ] Story 8.6: Add more readable mannequin hit, stun, and death feedback.
    - Transformation VFX pass: Add stronger effects for touch, first female lock-in, first mannequin part, and final conversion.
    - Success: major state changes feel dramatic.
    - Enemy readability pass: Ensure new visuals and room mood do not make enemies, pickups, or exits hard to parse.
    - Success: horror style improves tone without hurting play.
- [ ] Story 8.7: Add run-stage visual escalation across early, mid, and late rooms.
    - Run-stage environment palette: Add early/mid/late run visual states for rooms and overall presentation.
    - Success: the world visibly degrades over a run.
- [ ] Story 8.8: Move beyond simple shapes for characters.
    - Entity Sprite/Model Pass: Replace generic circles with more detailed, moving figures (sprites or simple 2D models) to provide a modern game feel.
    - Success: player and mannequins have recognizable, non-circle silhouettes that animate during movement.

## Epic 9: Meta Progression And Replay

- [ ] Story 9.1: Track run outcomes across escapes, partial transformations, and full mannequin losses.
    - Run result persistence: Save outcome data between runs: escaped male/female/partial mannequin/full mannequin, room reached, etc.
    - Success: game can remember and categorize runs.
- [ ] Story 9.2: Add a simple unlock framework.
    - Unlock framework: Add a minimal persistent unlock system with categories and requirements.
    - Success: future unlocks can be defined cleanly.
- [ ] Story 9.3: Add persistent starting loadout upgrades.
    - Starting loadout unlocks: Add persistent unlocks for starting tools/perint/loadout variations.
    - Success: replay has tangible early rewards.
- [ ] Story 9.4: Add transformation-related unlock branches.
    - Transformation branch unlocks: Add unlockable mutation variants or responses tied to previous run outcomes.
    - Success: heavy meta progression connects to the TF theme.
- [ ] Story 9.5: Add a between-run menu or hub.
    - Between-run menu: Add a light hub/menu where the player views unlocks and starts the next run.
    - Success: replay loop feels intentional.

## Epic 10: Narrative & World Depth (New)

- [ ] Story 10.1: Introduce Non-Player Characters (NPCs).
    - Implement "Safe Zone" or "Hub" NPCs that provide context, dialogue, or mission briefings.
    - Success: the world feels inhabited and has a sense of history/purpose beyond survival.
- [ ] Story 10.2: Environmental Storytelling Pass.
    - Use room dressing (from Epic 8) to tell stories about what happened during previous "breaches."
    - Success: players can infer narrative beats from the environment itself.
- [ ] Story 10.3: Narrative progression tied to transformation.
    - As the player transforms, unlock new dialogue options or unique interactions with certain NPCs/items.
    - Success: gameplay mechanics and story are inextricably linked.



## NOTES TO SORT
- Want to turn the mannequin healing to you take 1 or 2 bottles with you. It restores fully. But you only have a limited stock at the base, so you have to be doing missions to get more - otherwise you run the risk, if you are hit by the mannequin transformation part, your body will change and you can't reverse. 
- Push is through gloves the player wears, they need time to charge up - but also there is a "limit" for how many times it can be used.
    - Could have it that you need to recharge each time back at the base
    - Maybe there is also a way to recharge when on a mission (maybe it can draw energy from power sockets - but takes time)
- Want to move the game away from just being a room by room horde attack - maybe make it that you have to be "quit" and you have to take out mannequins quietly - however - if you make a noise, or make the mannequin come after you - it creates the horde because now all mannequins know you are there.
- Want to make it that there is a overworld where you can go to cities, and in the streets you can in fact go through rooms. I was thinking something simular to Project Zomboid.
- Want to add that when player has been fully changed, the mannequins spread out, and pose, as does the player - now just another mannequin.
- Room needs to be random based on the building you are in... and there might be multiple rooms to go into with multiple doors instead of just one exit/entrance.
- Change the heal so that instead of it appearing you can use a button to use one of the health potions you have which restores you totally, but you only can have two max and it doesn't renew at this time.
    - maybe in the future we can have infield crafting that allows you to build your own??
- Crafting.
- Setup bullet count. Have it start with 6 bullets, and you have to reload (pressing R). At this time we will not worry about Ammo count in backpack or anything
    Different weapons could have different bullets
- Inventory system
- want to have it that a log of your transformations can be seen in your Pause menu - doesn't get shown on the screen
- when you are hit - want to have it that there is a little flash or something that shows the hit - right now you don't really know
- Character setup page, which includes characters stats, right handed, gender, etc
- If you start as male it is seen as the "easier" mode, however if you start as female it is seen as harder - need to maybe add some benefits for starting as female?
- When transformed from Male to Female, it should have some NPC interactions
- Maybe NPC romance depending on sex/gender?
- Reversing Gender Change should be something they can do back at base, but again would require materials.
    - how do we do show cut scenes if someone is partily changed?
    - partical change is whole body - not individual parts
- Grenades need a behaviour pass
    - Grenades should be throwable over the heads of mannequins rather than always colliding with the first enemy in the path.
    - Grenades should be able to bounce off walls, doors, props, and possibly larger obstacles.
    - Grenades should use a fuse timer rather than a simple travel-distance rule.
        - Holding the throw button charges the throw distance.
        - A longer charge throws the grenade further.
        - A longer charge also burns down more of the fuse before release.
        - This creates a risk/reward choice between safe short throws and dangerous long throws.
    - If the player holds a grenade for too long, it should detonate in their hand.
        - This should heavily damage or instantly kill the player.
        - This could also cause an emergency transformation event if that fits the tone better than instant death.
    - Grenades should not explode on mannequin contact by default.
        - A grenade can land, roll, bounce, or slide while mannequins move around it.
        - Mannequins may walk past a grenade before it detonates.
        - This creates timing-based gameplay rather than simple impact damage.
    - Different grenade types could have different fuse lengths, bounce behaviour, damage zones, and special effects.
        - Standard Grenade: balanced fuse, blast damage, and knockback.
        - Shatter Grenade: high damage against mannequins, smaller blast radius.
        - Pulse Grenade: low damage but strong shove/stun effect.
        - Glue Grenade: slows mannequins caught in the blast area.
        - Flash Grenade: briefly blinds or freezes mannequins.
        - Corruption Grenade: damages mannequins but may worsen transformation risk if used too close.
        - Decoy Grenade: makes noise and draws mannequins toward the landing point before detonation.
    - Grenades could have clearer danger feedback.
        - Visible fuse blink.
        - Faster blinking near detonation.
        - Warning sound or HUD warning when overcharged.
        - Red danger ring when the grenade is about to explode.
    - Grenades should create more tactical choices.
        - Throw behind mannequins to catch the horde as it follows.
        - Bounce around corners.
        - Drop one while retreating.
        - Risk holding longer for a far throw.
        - Use noisy grenades to intentionally manipulate mannequin movement.


## Add to other screens
### Pause Menu
- Quest/Mission details
### End of Mission
- How many kills and stats
### Game Over
- How many kills and stats

## Milestone X: Inventory And Survival UI Direction
- Add item data model and categories
- Add inventory state separate from pickups
- Add equipment slots
- Add body/transformation panel
- Add nearby loot/container panel
- Add item pickup/use/drop actions
- Add keyboard/mouse window toggles
- Keep panels DOM-based over/around Phaser canvas

## Notes

- `x` means already implemented in the prototype.
- unchecked stories are still to do.
- this file should be updated as slices are finished so it stays useful as a working backlog.