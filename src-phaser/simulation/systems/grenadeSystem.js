import { WORLD } from "../../config/constants.js";
import { createGrenade } from "../entities/grenade.js";
import { angleTo, distance } from "../math.js";

export class GrenadeSystem {
  constructor({ random = Math.random } = {}) {
    this.random = random;
    this.nextGrenadeId = 1;
  }

  update(dtSeconds, { actions, runState, player, enemies, grenades, effects = {} }) {
    const playerState = runState.player;
    let nextGrenades = grenades;
    const detonations = [];

    if (actions.grenadePressed && playerState.grenadeCount > 0 && !playerState.grenadeCharging) {
      playerState.grenadeCharging = true;
      playerState.grenadeCharge = 0;
    }

    if (playerState.grenadeCharging && actions.grenadeHeld) {
      playerState.grenadeCharge = Math.min(WORLD.grenadeChargeTime, playerState.grenadeCharge + Math.max(0, dtSeconds));
    }

    if (actions.grenadeReleased && playerState.grenadeCharging) {
      const chargeRatio = playerState.grenadeCharge / WORLD.grenadeChargeTime;
      nextGrenades = [...nextGrenades, this.throwGrenade({ playerState, player, pointer: actions.pointer, chargeRatio, effects })];
      runState.totalGrenadesUsed = (runState.totalGrenadesUsed || 0) + 1;
    }

    const updateResult = updateGrenades(dtSeconds, nextGrenades, enemies);
    nextGrenades = updateResult.grenades;
    detonations.push(...updateResult.detonations);
    const blastResult = applyGrenadeBlasts(detonations, enemies);
    runState.totalKills = (runState.totalKills || 0) + blastResult.kills;

    return { grenades: nextGrenades, enemies: blastResult.enemies, detonations, hitEvents: blastResult.hitEvents };
  }

  throwGrenade({ playerState, player, pointer, chargeRatio, effects = {} }) {
    const angle = angleTo(player, pointer) + getSpreadOffset(effects.throwSpreadAdd || 0, this.random);
    const throwPowerMultiplier = Math.max(0.1, effects.throwPowerMultiplier ?? 1);
    const grenade = createGrenade({
      id: `grenade_${this.nextGrenadeId}`,
      x: player.x + Math.cos(angle) * 20,
      y: player.y + Math.sin(angle) * 20,
      angle,
      chargeRatio: chargeRatio * throwPowerMultiplier,
    });
    this.nextGrenadeId += 1;
    playerState.grenadeCount -= 1;
    playerState.grenadeCharging = false;
    playerState.grenadeCharge = 0;
    return grenade;
  }
}

function getSpreadOffset(spreadRadians, random) {
  if (!Number.isFinite(spreadRadians) || spreadRadians <= 0) {
    return 0;
  }

  return (random() * 2 - 1) * spreadRadians;
}

export function updateGrenades(dtSeconds, grenades, enemies) {
  const activeGrenades = [];
  const detonations = [];

  for (const grenade of grenades) {
    grenade.x += grenade.vx * dtSeconds;
    grenade.y += grenade.vy * dtSeconds;
    grenade.vx *= 0.985;
    grenade.vy *= 0.985;
    grenade.fuse -= dtSeconds;

    const hitEnemy = enemies.some((enemy) => (
      !enemy.dead && distance(grenade, enemy) <= grenade.radius + enemy.radius
    ));
    const distanceTravelled = Math.hypot(grenade.x - grenade.startX, grenade.y - grenade.startY);
    const shouldDetonate = hitEnemy || distanceTravelled >= grenade.maxTravelDistance || grenade.fuse <= 0;

    if (shouldDetonate) {
      grenade.detonated = true;
      detonations.push({ x: grenade.x, y: grenade.y, reason: getDetonationReason({ hitEnemy, distanceTravelled, grenade }) });
    } else {
      activeGrenades.push(grenade);
    }
  }

  return { grenades: activeGrenades, detonations };
}

export function applyGrenadeBlasts(detonations, enemies) {
  let kills = 0;
  const hitEvents = [];

  for (const detonation of detonations) {
    for (const enemy of enemies) {
      if (enemy.dead) {
        continue;
      }

      const blastDistance = distance(detonation, enemy);
      if (blastDistance > WORLD.grenadeBlastRadius + enemy.radius) {
        continue;
      }

      const isCoreHit = blastDistance <= WORLD.grenadeCoreRadius + enemy.radius;
      const damage = isCoreHit ? enemy.hp : WORLD.grenadeDamage;

      if (isCoreHit) {
        enemy.hp = 0;
        enemy.dead = true;
        kills += 1;
      } else {
        enemy.hp -= damage;
        if (enemy.hp <= 0) {
          enemy.dead = true;
          kills += 1;
        }
      }

      hitEvents.push({
        id: enemy.id,
        x: enemy.x,
        y: enemy.y,
        damage,
        killed: enemy.dead,
        source: "grenade",
      });

      applyBlastKnockback(enemy, detonation, blastDistance);
    }
  }

  return { enemies: enemies.filter((enemy) => !enemy.dead), kills, hitEvents };
}

function applyBlastKnockback(enemy, detonation, blastDistance) {
  const angle = blastDistance === 0 ? 0 : angleTo(detonation, enemy);
  const strength = WORLD.pushAwayForce * 1.4 * (1 - Math.min(1, blastDistance / WORLD.grenadeBlastRadius));
  enemy.knockbackVX = Math.cos(angle) * strength;
  enemy.knockbackVY = Math.sin(angle) * strength;
  enemy.stunRemaining = Math.max(enemy.stunRemaining || 0, WORLD.pushAwayStunDuration * 0.75);
}

function getDetonationReason({ hitEnemy, distanceTravelled, grenade }) {
  if (hitEnemy) {
    return "enemy";
  }

  if (distanceTravelled >= grenade.maxTravelDistance) {
    return "range";
  }

  return "fuse";
}
