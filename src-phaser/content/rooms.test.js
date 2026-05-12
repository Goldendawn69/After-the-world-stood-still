import test from "node:test";
import assert from "node:assert/strict";
import { WORLD } from "../config/constants.js";
import { createRoomLayout, getObstacleCoverage } from "../simulation/roomLayout.js";
import { getRoomDefinition, ROOM_DEFINITIONS, ROOM_SEQUENCE, ROOM_SIDES } from "./rooms.js";

test("room sequence keeps the expected prototype room order", () => {
  assert.deepEqual(
    ROOM_SEQUENCE.map((room) => room.id),
    ["room_1", "room_2", "finale"]
  );
});

test("room definitions expose the expected room sequence", () => {
  assert.deepEqual(Object.keys(ROOM_DEFINITIONS), ["room_1", "room_2", "finale"]);
});

test("getRoomDefinition returns known rooms and rejects unknown ids", () => {
  assert.equal(getRoomDefinition("room_1").id, "room_1");
  assert.throws(() => getRoomDefinition("missing-room"), /Unknown room definition: missing-room/);
});

test("room data has layout player spawns inside the world bounds", () => {
  for (const room of ROOM_SEQUENCE) {
    const spawn = createRoomLayout(room).playerSpawn;
    assert.ok(spawn.x > 0, `${room.id} spawn x should be inside the room`);
    assert.ok(spawn.x < WORLD.width, `${room.id} spawn x should be inside the room`);
    assert.ok(spawn.y > 0, `${room.id} spawn y should be inside the room`);
    assert.ok(spawn.y < WORLD.height, `${room.id} spawn y should be inside the room`);
  }
});

test("room side constants match the four expected wall sides", () => {
  assert.deepEqual(ROOM_SIDES, ["top", "right", "bottom", "left"]);
});

test("rooms define spawn pressure data instead of legacy pressure fields", () => {
  for (const room of ROOM_SEQUENCE) {
    assert.equal("desiredEnemiesBase" in room, false, `${room.id} should not use legacy desiredEnemiesBase`);
    assert.equal("desiredEnemyRamp" in room, false, `${room.id} should not use legacy desiredEnemyRamp`);
    assert.equal("enemyBoost" in room, false, `${room.id} should not use legacy enemyBoost`);
    assert.ok(room.spawnPressure, `${room.id} should define spawnPressure`);
    assert.ok(room.spawnPressure.maxActive >= room.spawnPressure.desiredBase, `${room.id} maxActive should support desiredBase`);
    assert.ok(room.spawnPressure.rampEverySeconds > 0, `${room.id} should define a positive ramp interval`);
  }
});

test("rooms define layout data instead of legacy top-level player spawns", () => {
  for (const room of ROOM_SEQUENCE) {
    assert.equal("playerSpawn" in room, false, `${room.id} should not use legacy top-level playerSpawn`);
    assert.equal(room.layout.shape.type, "rectangle", `${room.id} should define rectangle layout shape`);
    assert.ok(room.layout.entranceDoor, `${room.id} should define an entrance door`);
    assert.ok(room.layout.exitDoors.length > 0, `${room.id} should define at least one exit door`);
    assert.ok(room.layout.spawnDoors.length > 0, `${room.id} should define mannequin spawn doors`);
  }
});

test("rooms include sparse obstacle placeholders for future furniture", () => {
  for (const room of ROOM_SEQUENCE) {
    assert.deepEqual(room.obstacleCountRange, [2, 5], `${room.id} should request sparse random obstacles`);
    assert.equal(room.obstacleCoverageMax, 0.3, `${room.id} should cap obstacle coverage`);
  }
});

test("generated room obstacles stay clear of spawn and exit doors", () => {
  for (const room of ROOM_SEQUENCE) {
    const layout = createRoomLayout(room, { random: createSeededRandom(12) });
    const doorClearZones = [...layout.spawnDoors, layout.exitDoor].map((door) => ({
      id: door.id,
      ...inflateRect(door.rect, 28),
    }));

    for (const obstacle of layout.obstacles) {
      for (const clearZone of doorClearZones) {
        assert.equal(
          rectsOverlap(obstacle, clearZone),
          false,
          `${obstacle.id} should not be in front of ${clearZone.id}`
        );
      }
    }
  }
});

test("generated room obstacles respect the room coverage cap", () => {
  for (const room of ROOM_SEQUENCE) {
    const layout = createRoomLayout(room, { random: createSeededRandom(25) });

    assert.ok(layout.obstacles.length >= 2, `${room.id} should generate at least two obstacles`);
    assert.ok(layout.obstacles.length <= 5, `${room.id} should generate at most five obstacles`);
    assert.ok(getObstacleCoverage(layout.obstacles, layout.bounds) <= room.obstacleCoverageMax);
  }
});

test("generated room obstacles stay clear of player spawns", () => {
  for (const room of ROOM_SEQUENCE) {
    const layout = createRoomLayout(room, { random: createSeededRandom(36) });
    const spawn = layout.playerSpawn;
    const playerClearZone = inflateRect({
      x: spawn.x - WORLD.playerRadius,
      y: spawn.y - WORLD.playerRadius,
      width: WORLD.playerRadius * 2,
      height: WORLD.playerRadius * 2,
    }, 52);

    for (const obstacle of layout.obstacles) {
      assert.equal(rectsOverlap(obstacle, playerClearZone), false, `${obstacle.id} should not block the player spawn`);
    }
  }
});

function inflateRect(rect, amount) {
  return {
    x: rect.x - amount,
    y: rect.y - amount,
    width: rect.width + amount * 2,
    height: rect.height + amount * 2,
  };
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.width
    && a.x + a.width > b.x
    && a.y < b.y + b.height
    && a.y + a.height > b.y;
}

function createSeededRandom(seed) {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}
