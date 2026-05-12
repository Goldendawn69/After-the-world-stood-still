import { WORLD } from "../../config/constants.js";

export function createProjectile({ id, x, y, angle }) {
  return {
    id,
    x,
    y,
    radius: WORLD.bulletRadius,
    vx: Math.cos(angle) * 520,
    vy: Math.sin(angle) * 520,
    life: 1.2,
  };
}
