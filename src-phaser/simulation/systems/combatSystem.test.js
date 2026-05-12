import test from "node:test";
import assert from "node:assert/strict";
import { WORLD } from "../../config/constants.js";
import { CombatSystem, applyProjectileHits, updateProjectiles } from "./combatSystem.js";

const ROOM_LAYOUT = {
  bounds: { x: 0, y: 0, width: WORLD.width, height: WORLD.height },
};

test("CombatSystem fires a projectile toward the pointer and tracks shots", () => {
  const system = new CombatSystem();
  const runState = { player: { fireCooldown: 0, ammoRemaining: WORLD.bulletMagazineSize }, totalShots: 0, totalKills: 0 };
  const result = system.update(0, {
    actions: { primaryFire: true, pointer: { x: 200, y: 100 } },
    runState,
    player: { x: 100, y: 100, radius: WORLD.playerRadius },
    enemies: [],
    projectiles: [],
    roomLayout: ROOM_LAYOUT,
  });

  assert.equal(result.projectiles.length, 1);
  assert.equal(runState.player.ammoRemaining, WORLD.bulletMagazineSize - 1);
  assert.equal(runState.totalShots, 1);
  assert.ok(result.projectiles[0].vx > 0);
});

test("CombatSystem counts magazine ammo down and resets from zero for now", () => {
  const system = new CombatSystem();
  const runState = { player: { fireCooldown: 0, ammoRemaining: WORLD.bulletMagazineSize }, totalShots: 0, totalKills: 0 };
  const player = { x: 100, y: 100, radius: WORLD.playerRadius };
  const pointer = { x: 200, y: 100 };

  for (let index = 0; index < WORLD.bulletMagazineSize; index += 1) {
    system.fireProjectile({ runState, player, pointer });
  }

  assert.equal(runState.player.ammoRemaining, 0);

  system.fireProjectile({ runState, player, pointer });
  assert.equal(runState.player.ammoRemaining, WORLD.bulletMagazineSize - 1);
});

test("CombatSystem applies transformation shooting penalties", () => {
  const system = new CombatSystem({ random: () => 1 });
  const runState = { player: { fireCooldown: 0, ammoRemaining: WORLD.bulletMagazineSize }, totalShots: 0, totalKills: 0 };
  const result = system.update(0, {
    actions: { primaryFire: true, pointer: { x: 200, y: 100 } },
    runState,
    player: { x: 100, y: 100, radius: WORLD.playerRadius },
    enemies: [],
    projectiles: [],
    roomLayout: ROOM_LAYOUT,
    effects: { shootRateMultiplier: 0.5, shootSpreadAdd: 0.5 },
  });

  assert.ok(runState.player.fireCooldown > 0.26);
  assert.ok(result.projectiles[0].vy > 0);
});


test("updateProjectiles moves bullets and expires old ones", () => {
  const projectiles = updateProjectiles(0.5, [
    { id: "p1", x: 0, y: 0, vx: 100, vy: 0, life: 1, radius: WORLD.bulletRadius },
    { id: "p2", x: 0, y: 0, vx: 100, vy: 0, life: 0.1, radius: WORLD.bulletRadius },
  ]);

  assert.equal(projectiles.length, 1);
  assert.equal(projectiles[0].x, 50);
});

test("applyProjectileHits damages enemies and removes dead enemies", () => {
  const enemy = { id: "enemy_1", x: 100, y: 100, radius: 18, hp: 1, dead: false };
  const result = applyProjectileHits(
    [{ id: "p1", x: 100, y: 100, radius: WORLD.bulletRadius }],
    [enemy]
  );

  assert.equal(result.projectiles.length, 0);
  assert.equal(result.enemies[0].dead, true);
  assert.equal(result.kills, 1);
  assert.deepEqual(result.hitEvents, [{
    id: "enemy_1",
    x: 100,
    y: 100,
    damage: 1,
    killed: true,
    source: "projectile",
  }]);
});

test("CombatSystem removes killed enemies and tracks kills", () => {
  const system = new CombatSystem();
  const runState = { player: { fireCooldown: 1, ammoRemaining: WORLD.bulletMagazineSize }, totalShots: 0, totalKills: 0 };
  const result = system.update(0.1, {
    actions: { primaryFire: false, pointer: { x: 0, y: 0 } },
    runState,
    player: { x: 100, y: 100, radius: WORLD.playerRadius },
    enemies: [{ id: "enemy_1", x: 140, y: 100, radius: 18, hp: 1, dead: false }],
    projectiles: [{ id: "p1", x: 140, y: 100, vx: 0, vy: 0, life: 1, radius: WORLD.bulletRadius }],
    roomLayout: ROOM_LAYOUT,
  });

  assert.equal(result.enemies.length, 0);
  assert.equal(result.projectiles.length, 0);
  assert.equal(result.hitEvents.length, 1);
  assert.equal(result.hitEvents[0].source, "projectile");
  assert.equal(runState.totalKills, 1);
});
