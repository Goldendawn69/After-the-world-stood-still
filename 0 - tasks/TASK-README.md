# Task Workflow

This folder is the working task system for Codex.

## Folder Meaning

- `1 - backlog`: future ideas and lower-priority tasks.
- `2 - todo`: approved tasks, not currently active.
- `3 - doing`: the single active task. Keep only one task file here.
- `4 - blocked`: tasks that cannot continue yet.
- `5 - done`: completed task files, kept for history.

## Codex Rules

When working on this project:

1. Read this TASK-README first.
2. Read only the single task file inside `3 - doing`.
3. Do not scan `1 - backlog`, `2 - todo`, or `5 - done` unless the active task explicitly says to.
4. Complete only the active task.
5. Do not start another task after finishing.
6. Run `npm test`, `npm run build`, and `npm run test:e2e` before reporting done.
7. Update the task file with completion notes, files changed, tests run, and manual checks for Becci.
8. Do NOT move the completed task to `5 - done` - Becci will do so when she is happy.

## Reminder

Gameplay state and content definitions should remain renderer-neutral. Phaser may display placeholders now, sprites later, and other renderers in future experiments without changing core simulation rules.