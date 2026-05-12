import test from "node:test";
import assert from "node:assert/strict";
import { EnemySystem, findPath, getAvoidanceVector, getMoveVector, getPathfindingVector } from "./enemySystem.js";

const ROOM_LAYOUT = {
  bounds: { x: 0, y: 0, width: 400, height: 300 },
};

test("EnemySystem moves enemies toward the player", () => {
  const system = new EnemySystem();
  const enemy = { id: "enemy_1", x: 300, y: 150, radius: 18, speed: 60, wobble: 0 };
  const player = { x: 100, y: 150, radius: 16 };

  system.update(1, { enemies: [enemy], player, roomLayout: ROOM_LAYOUT });

  assert.ok(enemy.x < 300, "enemy should move left toward the player");
});

test("EnemySystem separates overlapping player and enemy circles", () => {
  const system = new EnemySystem();
  const enemy = { id: "enemy_1", x: 110, y: 150, radius: 18, speed: 0, wobble: 0 };
  const player = { x: 100, y: 150, radius: 16 };

  system.update(0, { enemies: [enemy], player, roomLayout: ROOM_LAYOUT });

  assert.ok(enemy.x - player.x >= enemy.radius + player.radius - 0.001);
});

test("EnemySystem separates overlapping enemies from each other", () => {
  const system = new EnemySystem();
  const enemies = [
    { id: "enemy_1", x: 150, y: 150, radius: 18, speed: 0, wobble: 0 },
    { id: "enemy_2", x: 160, y: 150, radius: 18, speed: 0, wobble: 0 },
  ];
  const player = { x: 40, y: 40, radius: 16 };

  system.update(0, { enemies, player, roomLayout: ROOM_LAYOUT });

  assert.ok(enemies[1].x - enemies[0].x >= enemies[0].radius + enemies[1].radius - 0.001);
});

test("EnemySystem applies knockback and skips chase while stunned", () => {
  const system = new EnemySystem();
  const enemy = {
    id: "enemy_1",
    x: 300,
    y: 150,
    radius: 18,
    speed: 60,
    wobble: 0,
    stunRemaining: 1,
    knockbackVX: 100,
    knockbackVY: 0,
  };
  const player = { x: 100, y: 150, radius: 16 };

  system.update(0.1, { enemies: [enemy], player, roomLayout: ROOM_LAYOUT });

  assert.ok(enemy.x > 300, "stunned enemy should drift with knockback instead of chasing left");
  assert.ok(enemy.stunRemaining < 1);
});

test("EnemySystem steers around mannequins blocking the direct chase path", () => {
  const system = new EnemySystem();
  const enemies = [
    { id: "enemy_1", x: 300, y: 150, radius: 18, speed: 60, wobble: 0 },
    { id: "enemy_2", x: 250, y: 150, radius: 18, speed: 0, wobble: 0 },
  ];
  const player = { x: 100, y: 150, radius: 16 };

  system.update(0.5, { enemies, player, roomLayout: ROOM_LAYOUT, separateFromPlayer: false });

  assert.ok(enemies[0].x < 300, "enemy should still chase toward the player");
  assert.notEqual(Math.round(enemies[0].y), 150, "enemy should sidestep around the blocker");
});

test("getAvoidanceVector steers around static obstacles ahead", () => {
  const enemy = { id: "enemy_1", x: 300, y: 150, radius: 18 };
  const player = { x: 100, y: 150, radius: 16 };
  const obstacles = [{ id: "display_case", x: 230, y: 130, width: 40, height: 40 }];
  const avoidance = getAvoidanceVector(enemy, 0, player, [enemy], obstacles);

  assert.ok(avoidance.y !== 0, "obstacle should create a vertical steering component");
});

test("getAvoidanceVector gives dull mannequins no obstacle steering", () => {
  const enemy = { id: "enemy_1", x: 300, y: 150, radius: 18, intelligence: "dull" };
  const player = { x: 100, y: 150, radius: 16 };
  const obstacles = [{ id: "display_case", x: 230, y: 130, width: 40, height: 40 }];
  const avoidance = getAvoidanceVector(enemy, 0, player, [enemy], obstacles);

  assert.deepEqual(avoidance, { x: 0, y: 0 });
});

test("findPath routes around a wide obstacle between mannequin and player", () => {
  const roomLayout = {
    bounds: { x: 0, y: 0, width: 400, height: 300 },
    obstacles: [{ id: "wide_counter", x: 90, y: 95, width: 190, height: 42 }],
  };
  const path = findPath(
    { x: 185, y: 205, radius: 18 },
    { x: 185, y: 45, radius: 16 },
    roomLayout
  );

  assert.ok(path.length > 2, "path should include an intermediate route around the obstacle");
  assert.ok(path.some((point) => point.x < 90 || point.x > 280), "path should route around one side of the obstacle");
});

test("getPathfindingVector sends intelligent mannequins sideways around long obstacles", () => {
  const roomLayout = {
    bounds: { x: 0, y: 0, width: 400, height: 300 },
    obstacles: [{ id: "wide_counter", x: 90, y: 95, width: 190, height: 42 }],
  };
  const vector = getPathfindingVector(
    { x: 185, y: 205, radius: 18 },
    { x: 185, y: 45, radius: 16 },
    roomLayout
  );

  assert.notEqual(Math.round(vector.x * 100) / 100, 0, "first path step should not be straight into the obstacle");
  assert.ok(vector.y < 0, "path should still make progress toward the player");
});

test("getMoveVector uses room-aware pathfinding for intelligent mannequins", () => {
  const roomLayout = {
    bounds: { x: 0, y: 0, width: 400, height: 300 },
    obstacles: [{ id: "wide_counter", x: 90, y: 95, width: 190, height: 42 }],
  };
  const enemy = { id: "enemy_1", x: 185, y: 205, radius: 18, intelligence: "intelligent" };
  const player = { x: 185, y: 45, radius: 16 };
  const vector = getMoveVector(enemy, 0, player, [enemy], roomLayout);

  assert.notEqual(Math.round(vector.x * 100) / 100, 0);
  assert.ok(vector.y < 0);
});

test("getMoveVector uses room-aware pathfinding for normal mannequins blocked by tall furniture", () => {
  const roomLayout = {
    bounds: { x: 0, y: 0, width: 400, height: 300 },
    obstacles: [{ id: "tall_cabinet", x: 180, y: 65, width: 78, height: 180 }],
  };
  const enemy = { id: "enemy_1", x: 154, y: 150, radius: 18, intelligence: "normal" };
  const player = { x: 315, y: 150, radius: 16 };
  const vector = getMoveVector(enemy, 0, player, [enemy], roomLayout);

  assert.ok(vector.x < 0, "normal mannequin should first step away from the obstacle edge");
  assert.notEqual(Math.round(vector.y * 100) / 100, 0, "normal mannequin should pick a vertical route around the furniture");
});

test("EnemySystem keeps mannequins outside static obstacles", () => {
  const system = new EnemySystem();
  const roomLayout = {
    ...ROOM_LAYOUT,
    obstacles: [{ id: "counter", x: 200, y: 120, width: 80, height: 60 }],
  };
  const enemy = { id: "enemy_1", x: 195, y: 150, radius: 18, speed: 0, wobble: 0 };
  const player = { x: 100, y: 150, radius: 16 };

  system.update(0, { enemies: [enemy], player, roomLayout, separateFromPlayer: false });

  assert.ok(enemy.x <= 182, "enemy should be pushed outside the obstacle edge");
});

test("EnemySystem lets normal mannequins notice they are stuck and choose an escape step", () => {
  const system = new EnemySystem();
  const roomLayout = {
    ...ROOM_LAYOUT,
    obstacles: [{ id: "wall", x: 210, y: 0, width: 80, height: 300 }],
  };
  const enemy = {
    id: "enemy_1",
    x: 192,
    y: 150,
    radius: 18,
    speed: 70,
    wobble: 0,
    intelligence: "normal",
  };
  const player = { x: 320, y: 150, radius: 16 };

  for (let step = 0; step < 8; step += 1) {
    system.update(0.1, { enemies: [enemy], player, roomLayout, separateFromPlayer: false });
  }

  assert.ok(enemy.escapeRemaining > 0, "normal mannequin should trigger temporary escape movement");
  assert.notEqual(enemy.escapeVector.y, 0, "escape step should sidestep instead of pressing straight forward");
});

test("EnemySystem does not give dull mannequins stuck recovery", () => {
  const system = new EnemySystem();
  const roomLayout = {
    ...ROOM_LAYOUT,
    obstacles: [{ id: "counter", x: 210, y: 120, width: 80, height: 60 }],
  };
  const enemy = {
    id: "enemy_1",
    x: 192,
    y: 150,
    radius: 18,
    speed: 70,
    wobble: 0,
    intelligence: "dull",
  };
  const player = { x: 320, y: 150, radius: 16 };

  for (let step = 0; step < 14; step += 1) {
    system.update(0.1, { enemies: [enemy], player, roomLayout, separateFromPlayer: false });
  }

  assert.equal(enemy.escapeRemaining || 0, 0);
  assert.deepEqual(enemy.escapeVector || { x: 0, y: 0 }, { x: 0, y: 0 });
});

test("EnemySystem keeps the player outside static obstacles", () => {
  const system = new EnemySystem();
  const roomLayout = {
    ...ROOM_LAYOUT,
    obstacles: [{ id: "counter", x: 200, y: 120, width: 80, height: 60 }],
  };
  const enemy = { id: "enemy_1", x: 360, y: 150, radius: 18, speed: 0, wobble: 0 };
  const player = { x: 205, y: 150, radius: 16 };

  system.update(0, { enemies: [enemy], player, roomLayout, separateFromPlayer: false });

  assert.ok(player.x <= 184, "player should be pushed outside the obstacle edge");
});
