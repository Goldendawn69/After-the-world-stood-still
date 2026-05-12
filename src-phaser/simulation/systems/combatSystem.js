import { createProjectile } from "../entities/projectile.js";
import { WORLD } from "../../config/constants.js";
import { angleTo, distance } from "../math.js";

export class CombatSystem {
  constructor({ random = Math.random } = {}) {
    this.random = random;
    this.nextProjectileId = 1;
  }

  update(dtSeconds, { actions, runState, player, enemies, projectiles, roomLayout, effects = {} }) {
    runState.player.fireCooldown = Math.max(0, runState.player.fireCooldown - Math.max(0, dtSeconds));
    let nextProjectiles = projectiles;
    let nextEnemies = enemies;

    if (actions.primaryFire && runState.player.fireCooldown <= 0) {
      nextProjectiles = [...nextProjectiles, this.fireProjectile({ runState, player, pointer: actions.pointer, effects })];
    }

    nextProjectiles = updateProjectiles(dtSeconds, nextProjectiles);
    const hitResult = applyProjectileHits(nextProjectiles, nextEnemies);
    nextProjectiles = hitResult.projectiles.filter((projectile) => isProjectileInWorld(projectile, roomLayout));
    nextEnemies = hitResult.enemies.filter((enemy) => !enemy.dead);
    runState.totalKills += hitResult.kills;

    return { projectiles: nextProjectiles, enemies: nextEnemies, hitEvents: hitResult.hitEvents };
  }

  fireProjectile({ runState, player, pointer, effects = {} }) {
    if (!Number.isFinite(runState.player.ammoRemaining)) {
      runState.player.ammoRemaining = WORLD.bulletMagazineSize;
    }

    if (runState.player.ammoRemaining <= 0) {
      runState.player.ammoRemaining = WORLD.bulletMagazineSize;
    }

    const angle = angleTo(player, pointer) + getSpreadOffset(effects.shootSpreadAdd || 0, this.random);
    const projectile = createProjectile({
      id: `projectile_${this.nextProjectileId}`,
      x: player.x + Math.cos(angle) * 20,
      y: player.y + Math.sin(angle) * 20,
      angle,
    });
    this.nextProjectileId += 1;
    const rateMultiplier = Math.max(0.1, effects.shootRateMultiplier ?? 1);
    runState.player.fireCooldown = 0.26 / rateMultiplier;
    runState.player.ammoRemaining = Math.max(0, runState.player.ammoRemaining - 1);
    runState.totalShots += 1;
    return projectile;
  }
}

function getSpreadOffset(spreadRadians, random) {
  if (!Number.isFinite(spreadRadians) || spreadRadians <= 0) {
    return 0;
  }

  return (random() * 2 - 1) * spreadRadians;
}

export function updateProjectiles(dtSeconds, projectiles) {
  return projectiles
    .map((projectile) => ({
      ...projectile,
      x: projectile.x + projectile.vx * dtSeconds,
      y: projectile.y + projectile.vy * dtSeconds,
      life: projectile.life - dtSeconds,
    }))
    .filter((projectile) => projectile.life > 0);
}

export function applyProjectileHits(projectiles, enemies) {
  const survivingProjectiles = [];
  const hitEvents = [];
  let kills = 0;

  for (const projectile of projectiles) {
    const enemy = enemies.find((candidate) => (
      !candidate.dead && distance(projectile, candidate) <= projectile.radius + candidate.radius
    ));

    if (!enemy) {
      survivingProjectiles.push(projectile);
      continue;
    }

    enemy.hp -= 1;
    if (enemy.hp <= 0) {
      enemy.dead = true;
      kills += 1;
    }
    hitEvents.push({
      id: enemy.id,
      x: enemy.x,
      y: enemy.y,
      damage: 1,
      killed: enemy.dead,
      source: "projectile",
    });
  }

  return { projectiles: survivingProjectiles, enemies, kills, hitEvents };
}

function isProjectileInWorld(projectile, roomLayout) {
  return projectile.x > roomLayout.bounds.x - 20
    && projectile.x < roomLayout.bounds.x + roomLayout.bounds.width + 20
    && projectile.y > roomLayout.bounds.y - 20
    && projectile.y < roomLayout.bounds.y + roomLayout.bounds.height + 20;
}
