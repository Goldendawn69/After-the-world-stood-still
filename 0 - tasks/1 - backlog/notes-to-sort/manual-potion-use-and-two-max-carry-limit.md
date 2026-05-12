# Manual Potion Use And Two-Max Carry Limit

Status: Backlog
Readiness: Rough design note
Source: Converted from `plan-task.md` notes-to-sort section

## Goal
Replace automatic healing pickup behaviour with a manual-use potion carried by the player, likely capped at two.

## Scope / Ideas
- Player has a visible potion count.
- Player chooses when to use a potion.
- Potion restores transformation damage according to the chosen healing rules.
- Carry limit is enforced.

## Out of Scope
- Do not build full backpack UI unless required.
- Do not remove current healing until the replacement is tested.

## Acceptance Criteria
- The design direction is clarified enough to promote this into `2 - todo` later.
- Any implementation task created from this note has clear scope, acceptance criteria, likely files, and required tests.
- Existing prototype remains untouched unless this is deliberately promoted into an active implementation task.

## Notes
This is a rough backlog story created from loose planning notes. It should be refined before Codex implements it.
