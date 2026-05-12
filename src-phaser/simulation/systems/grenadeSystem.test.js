import test from "node:test";
import assert from "node:assert/strict";
import { WORLD } from "../../config/constants.js";
import { GrenadeSystem, applyGrenadeBlasts, updateGrenades } from "./grenadeSystem.js";

function createRunState() {
  return {
    totalKills: 0,
    totalGrenadesUsed: 0,
    player: {
      grenadeCount: WORLD.grenadeMax,
      grenadeCharge: 0,
      grenadeCharging: false,
    },
  };
}

const PLAYER = { x: 100, y: 100, radius: WORLD.playerRadius };
const POINTER = { x: 300, y: 100 };

test("GrenadeSystem charges while held and throws on release", () => {
  const system = new GrenadeSystem();
  const runState = createRunState();

  let result = system.update(0.4, {
    actions: { grenadePressed: true, grenadeHeld: true, grenadeReleased: false, pointer: POINTER },
    runState,
    player: PLAYER,
    enemies: [],
    grenades: [],
  });

  assert.equal(result.grenades.length, 0);
  assert.equal(runState.player.grenadeCharging, true);
  assert.equal(runState.player.grenadeCharge, 0.4);

  result = system.update(0, {
    actions: { grenadePressed: false, grenadeHeld: false, grenadeReleased: true, pointer: POINTER },
    runState,
    player: PLAYER,
    enemies: [],
    grenades: result.grenades,
  });

  assert.equal(result.grenades.length, 1);
  assert.equal(runState.player.grenadeCount, WORLD.grenadeMax - 1);
  assert.equal(runState.totalGrenadesUsed, 1);
  assert.equal(runState.player.grenadeCharging, false);
  assert.equal(runState.player.grenadeCharge, 0);
  assert.ok(result.grenades[0].vx > 0);
});

test("GrenadeSystem charge changes throw travel distance", () => {
  const system = new GrenadeSystem();
  const shortRunState = createRunState();
  const longRunState = createRunState();

  const shortThrow = system.update(0, {
    actions: { grenadePressed: false, grenadeHeld: false, grenadeReleased: true, pointer: POINTER },
    runState: {
      player: {
        ...shortRunState.player,
        grenadeCharge: 0,
        grenadeCharging: true,
      },
    },
    player: PLAYER,
    enemies: [],
    grenades: [],
  });

  const longThrow = system.update(0, {
    actions: { grenadePressed: false, grenadeHeld: false, grenadeReleased: true, pointer: POINTER },
    runState: {
      player: {
        ...longRunState.player,
        grenadeCharge: WORLD.grenadeChargeTime,
        grenadeCharging: true,
      },
    },
    player: PLAYER,
    enemies: [],
    grenades: [],
  });

  assert.equal(shortThrow.grenades[0].maxTravelDistance, WORLD.grenadeMinTravel);
  assert.equal(longThrow.grenades[0].maxTravelDistance, WORLD.grenadeMaxTravel);
  assert.ok(longThrow.grenades[0].maxTravelDistance > shortThrow.grenades[0].maxTravelDistance);
});

test("GrenadeSystem applies transformation throw penalties", () => {
  const system = new GrenadeSystem({ random: () => 1 });
  const runState = createRunState();

  const result = system.update(0, {
    actions: { grenadePressed: false, grenadeHeld: false, grenadeReleased: true, pointer: POINTER },
    runState: {
      player: {
        ...runState.player,
        grenadeCharge: WORLD.grenadeChargeTime,
        grenadeCharging: true,
      },
      totalGrenadesUsed: 0,
    },
    player: PLAYER,
    enemies: [],
    grenades: [],
    effects: { throwPowerMultiplier: 0.5, throwSpreadAdd: 0.5 },
  });

  assert.ok(result.grenades[0].maxTravelDistance < WORLD.grenadeMaxTravel);
  assert.ok(result.grenades[0].vy > 0);
});


test("GrenadeSystem will not throw without grenade inventory", () => {
  const system = new GrenadeSystem();
  const runState = createRunState();
  runState.player.grenadeCount = 0;

  const result = system.update(0.2, {
    actions: { grenadePressed: true, grenadeHeld: true, grenadeReleased: true, pointer: POINTER },
    runState,
    player: PLAYER,
    enemies: [],
    grenades: [],
  });

  assert.equal(result.grenades.length, 0);
  assert.equal(runState.player.grenadeCount, 0);
  assert.equal(runState.player.grenadeCharging, false);
});

test("updateGrenades detonates on enemy contact", () => {
  const result = updateGrenades(0.1, [
    {
      id: "grenade_1",
      x: 100,
      y: 100,
      startX: 100,
      startY: 100,
      radius: 8,
      vx: 10,
      vy: 0,
      fuse: WORLD.grenadeFuse,
      maxTravelDistance: WORLD.grenadeMaxTravel,
    },
  ], [
    { id: "enemy_1", x: 103, y: 100, radius: 18, dead: false },
  ]);

  assert.equal(result.grenades.length, 0);
  assert.equal(result.detonations[0].reason, "enemy");
});

test("updateGrenades detonates at max range", () => {
  const result = updateGrenades(0.1, [
    {
      id: "grenade_1",
      x: 100,
      y: 100,
      startX: 100,
      startY: 100,
      radius: 8,
      vx: 200,
      vy: 0,
      fuse: WORLD.grenadeFuse,
      maxTravelDistance: 10,
    },
  ], []);

  assert.equal(result.grenades.length, 0);
  assert.equal(result.detonations[0].reason, "range");
});

test("updateGrenades detonates when fuse expires", () => {
  const result = updateGrenades(0.2, [
    {
      id: "grenade_1",
      x: 100,
      y: 100,
      startX: 100,
      startY: 100,
      radius: 8,
      vx: 10,
      vy: 0,
      fuse: 0.1,
      maxTravelDistance: WORLD.grenadeMaxTravel,
    },
  ], []);

  assert.equal(result.grenades.length, 0);
  assert.equal(result.detonations[0].reason, "fuse");
});

test("applyGrenadeBlasts kills enemies inside the core radius", () => {
  const result = applyGrenadeBlasts(
    [{ x: 100, y: 100, reason: "fuse" }],
    [{ id: "enemy_1", x: 108, y: 100, radius: 18, hp: 3, dead: false }]
  );

  assert.equal(result.enemies.length, 0);
  assert.equal(result.kills, 1);
  assert.deepEqual(result.hitEvents, [{
    id: "enemy_1",
    x: 108,
    y: 100,
    damage: 3,
    killed: true,
    source: "grenade",
  }]);
});

test("applyGrenadeBlasts damages and shoves enemies inside the outer radius", () => {
  const enemy = {
    id: "enemy_1",
    x: 170,
    y: 100,
    radius: 18,
    hp: 3,
    dead: false,
    knockbackVX: 0,
    knockbackVY: 0,
    stunRemaining: 0,
  };

  const result = applyGrenadeBlasts([{ x: 100, y: 100, reason: "range" }], [enemy]);

  assert.equal(result.enemies.length, 1);
  assert.equal(result.kills, 0);
  assert.equal(enemy.hp, 1);
  assert.equal(result.hitEvents.length, 1);
  assert.equal(result.hitEvents[0].damage, WORLD.grenadeDamage);
  assert.equal(result.hitEvents[0].killed, false);
  assert.ok(enemy.knockbackVX > 0);
  assert.ok(enemy.stunRemaining > 0);
});

test("GrenadeSystem tracks kills from detonations", () => {
  const system = new GrenadeSystem();
  const runState = createRunState();
  const result = system.update(0.1, {
    actions: { grenadePressed: false, grenadeHeld: false, grenadeReleased: false, pointer: POINTER },
    runState,
    player: PLAYER,
    enemies: [{ id: "enemy_1", x: 102, y: 100, radius: 18, hp: 3, dead: false }],
    grenades: [{
      id: "grenade_1",
      x: 100,
      y: 100,
      startX: 100,
      startY: 100,
      radius: 8,
      vx: 0,
      vy: 0,
      fuse: WORLD.grenadeFuse,
      maxTravelDistance: WORLD.grenadeMaxTravel,
    }],
  });

  assert.equal(result.enemies.length, 0);
  assert.equal(result.detonations.length, 1);
  assert.equal(result.hitEvents.length, 1);
  assert.equal(runState.totalKills, 1);
});
