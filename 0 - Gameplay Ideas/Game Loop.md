# Game Loop Vision

## Purpose

This document captures the current high-level game loop and early story flow for Mannequin Escape.

The goal is to define the playable structure before breaking it into milestones and implementation stories.

---

# Core Game Direction

Mannequin Escape is a mission-based survival game built around:

- escaping hostile mannequins
- managing transformation risk
- preparing at a protected base
- scavenging and completing missions
- rescuing or recruiting NPCs
- upgrading equipment
- gathering the resources needed to reverse mannequinisation

The game should avoid heavy exposition where possible. Story should be introduced through short scenes, missions, discoveries, NPCs, environmental clues, and consequences.

---

## Main Game Loop

After the early missions, the main game loop becomes:

### 1. Prepare At Base

At the base, the player can:

- armour up
- choose weapons
- craft items
- build or improve base facilities
- engage with NPCs
- receive missions
- progress storylines
- progress romance options
- heal transformation damage
- reverse feminisation or nanobot changes when the story allows

Reversal should have a cost, but that cost has not been decided yet.

### 2. Choose A Mission

Missions may involve:

- progressing the main story
- helping NPCs
- finding crafting materials
- finding building materials
- rescuing NPCs
- gathering resources
- scavenging freely
- expanding the base
- recovering special equipment

### 3. Use The Overworld Map

The player chooses where to go from the overworld map.

More areas become available as the player:

- progresses the story
- finds new NPCs
- upgrades the base
- discovers new locations
- completes key missions

### 4. Enter A Play Area

The player enters a playable area.

In that area, they can:

- walk around
- scavenge
- enter buildings
- search containers
- avoid mannequins
- fight mannequins if needed
- try not to make too much noise
- complete mission objectives
- find crafting materials
- find armour
- find weapons
- find rare or epic items
- rescue NPCs
- avoid being transformed into a female mannequin

### 5. Extract

The player reaches an extraction point and returns to the base.

The mission result is processed.

The player receives rewards, resources, story progress, NPC progress, or consequences.

The loop then returns to base preparation.

---