# After the world stood still

A browser survival prototype about escaping a mannequin outbreak while resisting staged transformation. The project is currently being migrated from a plain JavaScript prototype into a Phaser 3 + Vite version.

The old prototype remains available as the design reference. The Phaser version is being built in parallel, one small migration story at a time.

## Current Status

- Original prototype: `index.html`
- Phaser version: `phaser.html`
- Phaser source: `src-phaser/`
- Migration tasks and backlog: `0 - tasks/`
- Transformation narrative and penalty config: `src-phaser/config/transformationRules.json`

The Phaser build currently includes room survival, mannequin spawning, movement, shooting, grenades, transformation stages, mannequin body-part penalties, a compact HUD, hit feedback, and an outcome summary overlay.

## Running The Game

### Plain JavaScript Prototype

Open `index.html` directly in a browser, or use VS Code Live Server.

### Phaser Version

Install dependencies:

```powershell
npm install
```

Start the Vite dev server:

```powershell
npm run dev
```

Then open the Vite URL shown in the terminal. The dev server is configured for the Phaser page.

In VS Code, you can also run the task:

```text
Start Phaser Vite Dev Server
```

## Controls

- `WASD` or arrow keys: move
- Mouse: aim
- Left click or `Space`: shoot
- `E`: hold and release to throw a grenade
- `Q`: push mannequins away
- `Esc`: pause or unpause
- `Delete`: restart

## Tests

Run the JavaScript module tests:

```powershell
npm test
```

Run the production build:

```powershell
npm run build
```

Run the Playwright browser smoke tests:

```powershell
npm run test:browser
```

The browser tests start the Vite dev server automatically.

## Project Structure

```text
.
├── index.html                 Plain JavaScript prototype entry
├── phaser.html                Phaser/Vite entry
├── src/                       Original prototype scripts
├── src-phaser/                Phaser migration source
│   ├── config/                Constants and configurable game data
│   ├── content/               Room and body-part content
│   ├── input/                 Input bindings and action state
│   ├── scenes/                Phaser scenes
│   ├── simulation/            Plain JS gameplay systems
│   ├── ui/                    DOM HUD and overlays
│   └── view/                  Phaser rendering adapters and effects
├── tests/                     Browser smoke tests
└── 0 - tasks/                 Migration backlog and task notes
```

## Design Direction

The goal is a top-down survival game with tense room-based encounters, compact HUD information, readable combat feedback, and transformation pressure that affects both story and mechanics.

Mannequin transformation is intended to be a punishment system:

- feminisation happens in staged narrative steps first
- mannequin body parts transform afterwards
- transformed parts apply gameplay penalties
- combined transformed parts can create harsher effects
- recovery items can reverse mannequin parts before the final lock

The current transformation text and penalty values live in:

```text
src-phaser/config/transformationRules.json
```

That file is intended to become the main tuning point for narrative variants and balance.

## Story Concept
[Story concept and 'sale pitch'](.\StoryIdea.md)
