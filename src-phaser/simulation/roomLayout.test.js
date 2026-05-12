import test from "node:test";
import assert from "node:assert/strict";
import { WORLD } from "../config/constants.js";
import { ROOM_SEQUENCE } from "../content/rooms.js";
import { createRoomLayout, getObstacleCoverage, getOpeningRect } from "./roomLayout.js";

test("createRoomLayout returns spawn doors and one exit door for a room", () => {
  const layout = createRoomLayout(ROOM_SEQUENCE[0]);

  assert.equal(layout.roomId, "room_1");
  assert.equal(layout.spawnDoors.length, 2);
  assert.equal(layout.entranceDoor.type, "entrance");
  assert.equal(layout.exitDoors.length, 1);
  assert.equal(layout.exitDoor.type, "exit");
  assert.equal(layout.exitDoor.side, "right");
  assert.equal(layout.exitDoor, layout.exitDoors[0]);
});

test("createRoomLayout resolves world bounds from room layout data", () => {
  const layout = createRoomLayout(ROOM_SEQUENCE[0]);

  assert.deepEqual(layout.bounds, {
    x: WORLD.roomInset,
    y: WORLD.roomInset,
    width: WORLD.width - WORLD.roomInset * 2,
    height: WORLD.height - WORLD.roomInset * 2,
  });
  assert.equal(layout.width, WORLD.width);
  assert.equal(layout.height, WORLD.height);
  assert.deepEqual(layout.shape, { type: "rectangle" });
});

test("createRoomLayout resolves player spawn center values from layout data", () => {
  const layout = createRoomLayout(ROOM_SEQUENCE[0]);

  assert.deepEqual(layout.playerSpawn, { x: 120, y: WORLD.height / 2, facing: "right" });
});

test("createRoomLayout resolves spawn and exit door positions from ratios", () => {
  const layout = createRoomLayout(ROOM_SEQUENCE[0]);
  const topDoor = layout.spawnDoors.find((door) => door.side === "top");
  const bottomDoor = layout.spawnDoors.find((door) => door.side === "bottom");

  assert.equal(topDoor.center, WORLD.width * 0.28);
  assert.equal(bottomDoor.center, WORLD.width * 0.68);
  assert.equal(layout.exitDoor.center, WORLD.height * 0.5);
  assert.deepEqual(layout.exitDoor.rect, getOpeningRect({
    side: "right",
    center: WORLD.height * 0.5,
    width: WORLD.width,
    height: WORLD.height,
    wallThickness: WORLD.wallThickness,
    openingHalfWidth: WORLD.openingHalfWidth,
  }));
});

test("createRoomLayout carries static obstacles from room data", () => {
  const layout = createRoomLayout({
    ...ROOM_SEQUENCE[0],
    obstacles: [{ id: "display_case", x: 200, y: 120, width: 60, height: 40 }],
  });

  assert.deepEqual(layout.obstacles, [{ id: "display_case", x: 200, y: 120, width: 60, height: 40 }]);
});

test("createRoomLayout generates a sparse random obstacle set for authored rooms", () => {
  const layout = createRoomLayout(ROOM_SEQUENCE[0], { random: createSeededRandom(4) });

  assert.ok(layout.obstacles.length >= 2);
  assert.ok(layout.obstacles.length <= 5);
  assert.ok(getObstacleCoverage(layout.obstacles, layout.bounds) <= 0.3);
});

test("createRoomLayout changes generated obstacle placement with different random streams", () => {
  const first = createRoomLayout(ROOM_SEQUENCE[0], { random: createSeededRandom(2) });
  const second = createRoomLayout(ROOM_SEQUENCE[0], { random: createSeededRandom(8) });

  assert.notDeepEqual(
    first.obstacles.map((obstacle) => ({ x: Math.round(obstacle.x), y: Math.round(obstacle.y), kind: obstacle.kind })),
    second.obstacles.map((obstacle) => ({ x: Math.round(obstacle.x), y: Math.round(obstacle.y), kind: obstacle.kind }))
  );
});

test("getOpeningRect returns a wall-aligned opening rectangle", () => {
  assert.deepEqual(getOpeningRect({ side: "right", center: WORLD.height / 2 }), {
    x: WORLD.width - WORLD.wallThickness,
    y: WORLD.height / 2 - WORLD.openingHalfWidth,
    width: WORLD.wallThickness,
    height: WORLD.openingHalfWidth * 2,
  });
});

function createSeededRandom(seed) {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}
