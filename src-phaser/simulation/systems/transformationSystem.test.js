import test from "node:test";
import assert from "node:assert/strict";
import { BODY_PARTS } from "../../content/bodyParts.js";
import { ROOM_SEQUENCE } from "../../content/rooms.js";
import { createRunState } from "../runState.js";
import { TransformationSystem } from "./transformationSystem.js";

function readyForNextTouch(runState, system) {
  system.update(1, runState);
}

test("enemy contact feminizes the player before adding mannequin parts", () => {
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new TransformationSystem({ random: () => 0 });

  system.applyEnemyTouch(runState);
  assert.equal(runState.player.feminization, 0.25);
  assert.equal(runState.player.mannequinStage, 0);
  assert.equal(runState.totalTransformations, 1);

  readyForNextTouch(runState, system);
  system.applyEnemyTouch(runState);
  readyForNextTouch(runState, system);
  system.applyEnemyTouch(runState);
  readyForNextTouch(runState, system);
  const result = system.applyEnemyTouch(runState);

  assert.equal(result.status.identity, "Female");
  assert.equal(runState.player.feminization, 1);
  assert.deepEqual(runState.player.parts, []);
  assert.equal(runState.totalTransformations, 4);
});

test("after feminization, enemy contact adds non-repeating mannequin parts", () => {
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new TransformationSystem({ random: () => 0 });
  runState.player.feminization = 1;

  system.applyEnemyTouch(runState);
  readyForNextTouch(runState, system);
  system.applyEnemyTouch(runState);

  assert.equal(runState.player.mannequinStage, 2);
  assert.equal(new Set(runState.player.parts).size, 2);
  assert.deepEqual(runState.player.parts, ["leftLeg", "rightLeg"]);
});

test("full mannequin conversion ends the run", () => {
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new TransformationSystem({ random: () => 0 });
  runState.player.feminization = 1;

  for (let index = 0; index < BODY_PARTS.length; index += 1) {
    system.applyEnemyTouch(runState);
    readyForNextTouch(runState, system);
  }

  const status = system.update(0, runState);
  assert.equal(runState.phase, "ended");
  assert.equal(runState.outcome, "full_conversion");
  assert.equal(status.identity, "Mannequin");
  assert.equal(status.transformPercent, 100);
});

test("touch cooldown prevents repeated instant transformation", () => {
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new TransformationSystem({ random: () => 0 });

  system.applyEnemyTouch(runState);
  system.applyEnemyTouch(runState);

  assert.equal(runState.player.feminization, 0.25);
  assert.equal(runState.player.mannequinStage, 0);
});

test("mannequin timer starts after first mannequin part and expires the run", () => {
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new TransformationSystem({ random: () => 0 });
  runState.player.feminization = 1;

  system.applyEnemyTouch(runState);
  let status = system.update(30, runState);
  assert.equal(status.mannequinTimeRemaining, 30);
  assert.equal(runState.phase, "running");

  status = system.update(30, runState);
  assert.equal(status.mannequinTimeRemaining, 0);
  assert.equal(runState.phase, "ended");
  assert.equal(runState.outcome, "timer_conversion");
});

test("healing removes only mannequin parts and resets the mannequin timer", () => {
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new TransformationSystem({ random: () => 0 });
  runState.player.feminization = 1;

  system.applyEnemyTouch(runState);
  system.update(20, runState);
  const result = system.healMannequinPart(runState);

  assert.equal(result.healed, true);
  assert.equal(runState.player.feminization, 1);
  assert.equal(runState.player.mannequinStage, 0);
  assert.equal(runState.player.mannequinElapsed, 0);
  assert.equal(result.status.mannequinTimeRemaining, null);
});

test("transformation log keeps the full mission history", () => {
  const system = new TransformationSystem({ random: () => 0 });
  const runState = createRunState(ROOM_SEQUENCE[0]);

  for (let index = 0; index < 14; index += 1) {
    runState.player.touchCooldown = 0;
    system.applyEnemyTouch(runState);
    if (runState.phase === "ended") {
      runState.phase = "running";
    }
  }

  for (let index = 0; index < 4; index += 1) {
    system.healMannequinPart(runState);
  }

  assert.ok(runState.transformationLog.length > 12);
  assert.match(runState.transformationLog.at(-1).message, /warm pressure/);
});
