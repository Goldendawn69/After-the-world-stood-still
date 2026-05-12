import test from "node:test";
import assert from "node:assert/strict";
import {
  getFeminisationEntry,
  getMannequinPartEntry,
  getTransformationEffects,
} from "./transformationRules.js";

test("getFeminisationEntry picks text from the matching stage", () => {
  const entry = getFeminisationEntry(0.5, () => 0);

  assert.equal(entry.id, "fem_2_001");
  assert.match(entry.text, /changes deepen/);
});

test("getMannequinPartEntry picks text for the transformed body part", () => {
  const entry = getMannequinPartEntry("rightArm", () => 0);

  assert.equal(entry.id, "mannequin_right_arm_001");
  assert.match(entry.text, /gun hand/);
});

test("getTransformationEffects applies part and combined penalties", () => {
  const effects = getTransformationEffects(["leftArm", "rightArm", "leftLeg", "rightLeg"]);

  assert.equal(effects.canMove, false);
  assert.ok(effects.shootRateMultiplier < 0.3);
  assert.ok(effects.shootSpreadAdd > 0.6);
  assert.ok(effects.throwPowerMultiplier < 0.3);
  assert.ok(effects.throwSpreadAdd > 0.8);
});
