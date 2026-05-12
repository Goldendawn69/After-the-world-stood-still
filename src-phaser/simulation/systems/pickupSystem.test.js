import test from "node:test";
import assert from "node:assert/strict";
import { WORLD } from "../../config/constants.js";
import { ROOM_SEQUENCE } from "../../content/rooms.js";
import { createRoomLayout } from "../roomLayout.js";
import { createRunState } from "../runState.js";
import { PickupSystem, selectPickupCandidate } from "./pickupSystem.js";

test("PickupSystem spawns a heal bottle when mannequin parts are active", () => {
  const roomLayout = createRoomLayout(ROOM_SEQUENCE[0]);
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new PickupSystem();
  runState.player.mannequinStage = 1;
  runState.player.parts = ["leftLeg"];

  const result = system.update({
    runState,
    player: { x: 120, y: 270, radius: 16 },
    roomLayout,
  });

  assert.equal(result.collectedHealBottle, false);
  assert.equal(runState.pickups.healBottle.type, "healBottle");
});

test("PickupSystem removes heal bottle when mannequin parts are gone", () => {
  const roomLayout = createRoomLayout(ROOM_SEQUENCE[0]);
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new PickupSystem();
  runState.pickups.healBottle = { type: "healBottle", x: 100, y: 100, radius: 14 };

  system.update({
    runState,
    player: { x: 120, y: 270, radius: 16 },
    roomLayout,
  });

  assert.equal(runState.pickups.healBottle, null);
});

test("PickupSystem reports collection when player overlaps heal bottle", () => {
  const roomLayout = createRoomLayout(ROOM_SEQUENCE[0]);
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new PickupSystem();
  runState.player.mannequinStage = 1;
  runState.player.parts = ["leftLeg"];
  runState.pickups.healBottle = { type: "healBottle", x: 120, y: 270, radius: 14 };

  const result = system.update({
    runState,
    player: { x: 120, y: 270, radius: 16 },
    roomLayout,
  });

  assert.equal(result.collectedHealBottle, true);
  assert.equal(runState.pickups.healBottle, null);
});

test("PickupSystem spawns a grenade pickup when grenade inventory is below max", () => {
  const roomLayout = createRoomLayout(ROOM_SEQUENCE[0]);
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new PickupSystem();
  runState.player.grenadeCount = WORLD.grenadeMax - 1;

  const result = system.update({
    dtSeconds: WORLD.grenadePickupInterval,
    runState,
    player: { x: 120, y: 270, radius: 16 },
    roomLayout,
  });

  assert.equal(result.collectedGrenade, false);
  assert.equal(runState.pickups.grenade.type, "grenade");
});

test("PickupSystem does not spawn heal bottles inside obstacles", () => {
  const roomLayout = {
    bounds: { x: 0, y: 0, width: 400, height: 300 },
    obstacles: [{ id: "box", x: 290, y: 65, width: 40, height: 40 }],
  };
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new PickupSystem();
  runState.player.mannequinStage = 1;
  runState.player.parts = ["leftLeg"];

  system.update({
    runState,
    player: { x: 20, y: 280, radius: 16 },
    roomLayout,
  });

  assert.notDeepEqual(
    { x: runState.pickups.healBottle.x, y: runState.pickups.healBottle.y },
    { x: 300, y: 75 }
  );
});

test("PickupSystem does not spawn grenade pickups inside obstacles", () => {
  const roomLayout = {
    bounds: { x: 0, y: 0, width: 400, height: 300 },
    obstacles: [{ id: "box", x: 290, y: 65, width: 40, height: 40 }],
  };
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new PickupSystem();
  runState.player.grenadeCount = WORLD.grenadeMax - 1;

  system.update({
    dtSeconds: WORLD.grenadePickupInterval,
    runState,
    player: { x: 20, y: 280, radius: 16 },
    roomLayout,
  });

  assert.notDeepEqual(
    { x: runState.pickups.grenade.x, y: runState.pickups.grenade.y },
    { x: 300, y: 75 }
  );
});

test("selectPickupCandidate chooses the farthest clear pickup point", () => {
  const candidates = [
    { x: 100, y: 100 },
    { x: 300, y: 100 },
  ];

  const candidate = selectPickupCandidate(
    candidates,
    { x: 0, y: 100 },
    [{ id: "box", x: 286, y: 86, width: 28, height: 28 }],
    WORLD.bottleRadius
  );

  assert.deepEqual(candidate, { x: 100, y: 100 });
});

test("current room pickup candidates stay clear of furniture obstacles", () => {
  const system = new PickupSystem();

  for (const room of ROOM_SEQUENCE) {
    const layout = createRoomLayout(room);
    const healBottle = system.createHealBottle({ x: 120, y: 270, radius: 16 }, layout);
    const grenade = system.createGrenadePickup({ x: 120, y: 270, radius: 16 }, layout);

    for (const obstacle of layout.obstacles) {
      assert.equal(
        pickupOverlapsRect(healBottle, obstacle),
        false,
        `${room.id} heal bottle should not overlap ${obstacle.id}`
      );
      assert.equal(
        pickupOverlapsRect(grenade, obstacle),
        false,
        `${room.id} grenade should not overlap ${obstacle.id}`
      );
    }
  }
});

test("PickupSystem collects grenade pickups up to max inventory", () => {
  const roomLayout = createRoomLayout(ROOM_SEQUENCE[0]);
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new PickupSystem();
  runState.player.grenadeCount = WORLD.grenadeMax - 1;
  runState.pickups.grenade = { type: "grenade", x: 120, y: 270, radius: 12 };

  const result = system.update({
    dtSeconds: 0.1,
    runState,
    player: { x: 120, y: 270, radius: 16 },
    roomLayout,
  });

  assert.equal(result.collectedGrenade, true);
  assert.equal(runState.player.grenadeCount, WORLD.grenadeMax);
  assert.equal(runState.pickups.grenade, null);
});

function pickupOverlapsRect(pickup, rect) {
  const closestX = Math.max(rect.x, Math.min(pickup.x, rect.x + rect.width));
  const closestY = Math.max(rect.y, Math.min(pickup.y, rect.y + rect.height));
  const dx = pickup.x - closestX;
  const dy = pickup.y - closestY;

  return dx * dx + dy * dy < pickup.radius * pickup.radius;
}
