import { WORLD } from "../../config/constants.js";
import { distance } from "../math.js";

export class ToolSystem {
  update(dtSeconds, { actions, runState, player, enemies }) {
    const playerState = runState.player;
    playerState.pushAwayCooldownRemaining = Math.max(
      0,
      playerState.pushAwayCooldownRemaining - Math.max(0, dtSeconds)
    );

    if (!actions.pushAwayPressed || playerState.pushAwayCooldownRemaining > 0 || runState.phase === "ended") {
      return { affected: 0, enemies };
    }

    let affected = 0;
    for (const enemy of enemies) {
      const distanceToEnemy = distance(player, enemy);
      if (distanceToEnemy > WORLD.pushAwayRadius) {
        continue;
      }

      shoveEnemy(enemy, player, WORLD.pushAwayForce);
      enemy.stunRemaining = Math.max(enemy.stunRemaining || 0, WORLD.pushAwayStunDuration);
      affected += 1;
    }

    playerState.pushAwayCooldownRemaining = WORLD.pushAwayCooldown;
    return { affected, enemies };
  }
}

export function shoveEnemy(enemy, origin, force) {
  const dx = enemy.x - origin.x;
  const dy = enemy.y - origin.y;
  const safeDistance = Math.max(0.001, Math.hypot(dx, dy));
  const normalX = dx / safeDistance;
  const normalY = dy / safeDistance;

  enemy.knockbackVX = (enemy.knockbackVX || 0) + normalX * force;
  enemy.knockbackVY = (enemy.knockbackVY || 0) + normalY * force;
  enemy.x += normalX * Math.min(42, force * 0.16);
  enemy.y += normalY * Math.min(42, force * 0.16);
}
