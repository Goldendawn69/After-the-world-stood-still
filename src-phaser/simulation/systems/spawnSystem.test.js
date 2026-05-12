import test from "node:test";
import assert from "node:assert/strict";
import { WORLD } from "../../config/constants.js";
import { MANNEQUIN_TYPES } from "../../content/mannequinTypes.js";
import { ROOM_SEQUENCE } from "../../content/rooms.js";
import { circleIntersectsRect } from "../math.js";
import { createRoomLayout } from "../roomLayout.js";
import { getDesiredEnemyCount, getEnemySpeed, getSpawnPosition, getSpawnPositionAvoidingObstacles, getSpawnPressure, SpawnSystem } from "./spawnSystem.js";

test("getDesiredEnemyCount follows room spawn pressure data", () => {
  const room = ROOM_SEQUENCE[0];
  const pressure = getSpawnPressure(room);

  assert.equal(getDesiredEnemyCount(room, 0), pressure.desiredBase);
  assert.equal(getDesiredEnemyCount(room, pressure.rampEverySeconds), pressure.desiredBase + pressure.desiredRamp);
  assert.equal(getDesiredEnemyCount(room, pressure.rampEverySeconds * 10), pressure.maxActive);
});

test("getSpawnPressure provides defaults for older room data", () => {
  assert.deepEqual(getSpawnPressure({}), {
    maxActive: 6,
    desiredBase: 4,
    desiredRamp: 1,
    rampEverySeconds: 26,
    speedBoost: 0,
    extractionSpeedBoost: 0,
  });
});

test("getSpawnPosition places top-door enemies just inside the room", () => {
  const layout = createRoomLayout(ROOM_SEQUENCE[0]);
  const topDoor = layout.spawnDoors.find((door) => door.side === "top");
  const position = getSpawnPosition(topDoor);

  assert.equal(position.x, topDoor.rect.x + topDoor.rect.width / 2);
  assert.equal(position.y, WORLD.wallThickness + WORLD.mannequinPlaceholderRadius + 8);
});

test("getSpawnPositionAvoidingObstacles picks a clear point when the door center is blocked", () => {
  const layout = createRoomLayout(ROOM_SEQUENCE[0]);
  const topDoor = layout.spawnDoors.find((door) => door.side === "top");
  const centerPosition = getSpawnPosition(topDoor);
  const obstacle = {
    id: "bad_box",
    x: centerPosition.x - 24,
    y: centerPosition.y - 24,
    width: 48,
    height: 48,
  };
  const position = getSpawnPositionAvoidingObstacles(topDoor, {
    ...layout,
    obstacles: [obstacle],
  });

  assert.notDeepEqual(position, centerPosition);
  assert.equal(
    circleIntersectsRect({ ...position, radius: WORLD.mannequinPlaceholderRadius }, obstacle),
    false
  );
});

test("SpawnSystem spawns one enemy when below desired count and cooldown is ready", () => {
  const room = ROOM_SEQUENCE[0];
  const roomLayout = createRoomLayout(room);
  const randomValues = [0, 0, 0, 0];
  const system = new SpawnSystem({ random: () => randomValues.shift() ?? 0 });

  const result = system.update(1, {
    room,
    roomStatus: { elapsedSeconds: 0 },
    roomLayout,
    enemies: [],
  });

  assert.equal(result.enemies.length, 1);
  assert.equal(result.spawned.length, 1);
  assert.equal(result.enemies[0].id, "enemy_1");
  assert.equal(result.enemies[0].typeId, "standard");
  assert.equal(result.enemies[0].hp, 3);
  assert.equal(result.enemies[0].maxHp, 3);
  assert.equal(result.enemies[0].displayColor, MANNEQUIN_TYPES[0].displayColor);
  assert.equal(result.desiredEnemyCount, room.spawnPressure.desiredBase);
});

test("SpawnSystem applies selected mannequin type stats to spawned enemies", () => {
  const room = ROOM_SEQUENCE[0];
  const roomLayout = createRoomLayout(room);
  const randomValues = [
    0,
    0.68,
    0,
    0,
  ];
  const system = new SpawnSystem({ random: () => randomValues.shift() ?? 0 });

  const enemy = system.spawnEnemy(room, { elapsedSeconds: 0 }, roomLayout);

  assert.equal(enemy.typeId, "quick");
  assert.equal(enemy.typeLabel, "Quick");
  assert.equal(enemy.hp, 1);
  assert.equal(enemy.maxHp, 1);
  assert.equal(enemy.speedMultiplier, 2);
  assert.equal(enemy.speed, 104);
});

test("SpawnSystem does not spawn while on cooldown or when desired count is met", () => {
  const room = ROOM_SEQUENCE[0];
  const roomLayout = createRoomLayout(room);
  const system = new SpawnSystem({ random: () => 0 });
  const first = system.update(1, {
    room,
    roomStatus: { elapsedSeconds: 0 },
    roomLayout,
    enemies: [],
  });

  const cooldownResult = system.update(0.1, {
    room,
    roomStatus: { elapsedSeconds: 0 },
    roomLayout,
    enemies: first.enemies,
  });

  assert.equal(cooldownResult.spawned.length, 0);

  const fullEnemies = Array.from({ length: room.spawnPressure.maxActive }, (_, index) => ({
    id: `existing_${index}`,
  }));
  system.reset();
  const fullResult = system.update(1, {
    room,
    roomStatus: { elapsedSeconds: 0 },
    roomLayout,
    enemies: fullEnemies,
  });

  assert.equal(fullResult.spawned.length, 0);
});

test("getEnemySpeed applies room pressure factors without random drift when random is fixed", () => {
  const room = ROOM_SEQUENCE[1];
  const speed = getEnemySpeed(room, 45, () => 0);

  assert.equal(speed, 52 + (45 / 300) * 18 + 12 + room.spawnPressure.speedBoost);
});

test("getEnemySpeed applies extraction speed boost only in extraction rooms", () => {
  const finale = ROOM_SEQUENCE[2];
  const room = ROOM_SEQUENCE[1];

  assert.equal(
    getEnemySpeed(finale, 0, () => 0),
    52 + finale.spawnPressure.speedBoost + finale.spawnPressure.extractionSpeedBoost
  );
  assert.equal(
    getEnemySpeed(room, 0, () => 0),
    52 + room.spawnPressure.speedBoost
  );
});
