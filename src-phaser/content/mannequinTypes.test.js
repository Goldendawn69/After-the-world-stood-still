import test from "node:test";
import assert from "node:assert/strict";
import { MANNEQUIN_INTELLIGENCE, MANNEQUIN_TYPES, selectMannequinType } from "./mannequinTypes.js";

test("MANNEQUIN_TYPES defines the initial data-driven mannequin variants", () => {
  assert.deepEqual(
    MANNEQUIN_TYPES.map((type) => ({
      id: type.id,
      label: type.label,
      hp: type.hp,
      speedMultiplier: type.speedMultiplier,
      spawnWeight: type.spawnWeight,
      intelligence: type.intelligence,
    })),
    [
      { id: "standard", label: "Standard", hp: 3, speedMultiplier: 1, spawnWeight: 30, intelligence: "normal" },
      { id: "lighter", label: "Lighter", hp: 2, speedMultiplier: 1.5, spawnWeight: 30, intelligence: "normal" },
      { id: "quick", label: "Quick", hp: 1, speedMultiplier: 2, spawnWeight: 11, intelligence: "intelligent" },
      { id: "tank", label: "Tank", hp: 4, speedMultiplier: 0.75, spawnWeight: 11, intelligence: "dull" },
      { id: "mega_tank", label: "Mega Tank", hp: 5, speedMultiplier: 0.5, spawnWeight: 7, intelligence: "dull" },
    ]
  );
});

test("MANNEQUIN_INTELLIGENCE defines movement decision tiers", () => {
  assert.deepEqual(Object.keys(MANNEQUIN_INTELLIGENCE), ["dull", "normal", "intelligent", "super_intelligent"]);
  assert.equal(MANNEQUIN_INTELLIGENCE.dull.obstacleAvoidanceWeight, 0);
  assert.equal(MANNEQUIN_INTELLIGENCE.dull.stuckRecovery, false);
  assert.equal(MANNEQUIN_INTELLIGENCE.dull.roomPlanning, false);
  assert.equal(MANNEQUIN_INTELLIGENCE.normal.roomPlanning, true);
  assert.equal(MANNEQUIN_INTELLIGENCE.normal.stuckRecovery, true);
  assert.equal(MANNEQUIN_INTELLIGENCE.intelligent.roomPlanning, true);
  assert.equal(MANNEQUIN_INTELLIGENCE.intelligent.stuckRecovery, true);
  assert.equal(MANNEQUIN_INTELLIGENCE.super_intelligent.roomPlanning, true);
});

test("selectMannequinType uses weighted random selection boundaries", () => {
  assert.equal(selectMannequinType(() => 0).id, "standard");
  assert.equal(selectMannequinType(() => 30 / 89).id, "lighter");
  assert.equal(selectMannequinType(() => 60 / 89).id, "quick");
  assert.equal(selectMannequinType(() => 71 / 89).id, "tank");
  assert.equal(selectMannequinType(() => 82 / 89).id, "mega_tank");
});

test("selectMannequinType skips zero-weight types", () => {
  const types = [
    { id: "disabled", spawnWeight: 0 },
    { id: "enabled", spawnWeight: 1 },
  ];

  assert.equal(selectMannequinType(() => 0, types).id, "enabled");
});
