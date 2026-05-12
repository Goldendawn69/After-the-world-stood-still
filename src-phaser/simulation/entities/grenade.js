import { WORLD } from "../../config/constants.js";

export function createGrenade({ id, x, y, angle, chargeRatio }) {
  const travelDistance = WORLD.grenadeMinTravel
    + (WORLD.grenadeMaxTravel - WORLD.grenadeMinTravel) * Math.max(0, Math.min(1, chargeRatio));

  return {
    id,
    x,
    y,
    startX: x,
    startY: y,
    radius: 8,
    vx: Math.cos(angle) * 430,
    vy: Math.sin(angle) * 430,
    fuse: WORLD.grenadeFuse,
    maxTravelDistance: travelDistance,
    detonated: false,
  };
}
