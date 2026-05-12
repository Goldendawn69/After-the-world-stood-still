import test from "node:test";
import assert from "node:assert/strict";
import { WORLD } from "../../config/constants.js";
import { ROOM_SEQUENCE } from "../../content/rooms.js";
import { createRunState } from "../runState.js";
import { ToolSystem } from "./toolSystem.js";

test("ToolSystem push-away stuns and shoves nearby enemies", () => {
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new ToolSystem();
  const enemy = {
    id: "enemy_1",
    x: 150,
    y: 100,
    radius: 18,
    stunRemaining: 0,
    knockbackVX: 0,
    knockbackVY: 0,
  };

  const result = system.update(0.1, {
    actions: { pushAwayPressed: true },
    runState,
    player: { x: 100, y: 100, radius: WORLD.playerRadius },
    enemies: [enemy],
  });

  assert.equal(result.affected, 1);
  assert.equal(enemy.stunRemaining, WORLD.pushAwayStunDuration);
  assert.ok(enemy.x > 150);
  assert.ok(enemy.knockbackVX > 0);
  assert.equal(runState.player.pushAwayCooldownRemaining, WORLD.pushAwayCooldown);
});

test("ToolSystem does not affect enemies outside push radius", () => {
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new ToolSystem();
  const enemy = {
    id: "enemy_1",
    x: 300,
    y: 100,
    radius: 18,
    stunRemaining: 0,
    knockbackVX: 0,
    knockbackVY: 0,
  };

  const result = system.update(0.1, {
    actions: { pushAwayPressed: true },
    runState,
    player: { x: 100, y: 100, radius: WORLD.playerRadius },
    enemies: [enemy],
  });

  assert.equal(result.affected, 0);
  assert.equal(enemy.stunRemaining, 0);
  assert.equal(runState.player.pushAwayCooldownRemaining, WORLD.pushAwayCooldown);
});

test("ToolSystem cooldown prevents repeated push-away spam", () => {
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new ToolSystem();
  const enemy = {
    id: "enemy_1",
    x: 150,
    y: 100,
    radius: 18,
    stunRemaining: 0,
    knockbackVX: 0,
    knockbackVY: 0,
  };

  system.update(0.1, {
    actions: { pushAwayPressed: true },
    runState,
    player: { x: 100, y: 100, radius: WORLD.playerRadius },
    enemies: [enemy],
  });
  const afterFirstPushX = enemy.x;

  const result = system.update(0.1, {
    actions: { pushAwayPressed: true },
    runState,
    player: { x: 100, y: 100, radius: WORLD.playerRadius },
    enemies: [enemy],
  });

  assert.equal(result.affected, 0);
  assert.equal(enemy.x, afterFirstPushX);
  assert.ok(runState.player.pushAwayCooldownRemaining > 0);
});
