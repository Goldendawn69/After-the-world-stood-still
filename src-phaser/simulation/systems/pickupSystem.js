import { WORLD } from "../../config/constants.js";
import { circleIntersectsRect, distance } from "../math.js";

export class PickupSystem {
  constructor({ random = Math.random } = {}) {
    this.random = random;
  }

  update({ dtSeconds = 1, runState, player, roomLayout }) {
    const grenadeResult = this.updateGrenadePickup({ dtSeconds, runState, player, roomLayout });
    const healResult = this.updateHealBottle({ runState, player, roomLayout });

    return {
      collectedHealBottle: healResult.collectedHealBottle,
      collectedGrenade: grenadeResult.collectedGrenade,
    };
  }

  updateHealBottle({ runState, player, roomLayout }) {
    if (runState.player.mannequinStage <= 0) {
      runState.pickups.healBottle = null;
      return { collectedHealBottle: false };
    }

    if (!runState.pickups.healBottle) {
      runState.pickups.healBottle = this.createHealBottle(player, roomLayout);
    }

    const bottle = runState.pickups.healBottle;
    if (bottle && distance(player, bottle) <= player.radius + bottle.radius) {
      runState.pickups.healBottle = null;
      return { collectedHealBottle: true };
    }

    return { collectedHealBottle: false };
  }

  updateGrenadePickup({ dtSeconds, runState, player, roomLayout }) {
    if (runState.player.grenadeCount >= WORLD.grenadeMax) {
      runState.pickups.grenade = null;
      runState.player.grenadePickupElapsed = 0;
      return { collectedGrenade: false };
    }

    if (!runState.pickups.grenade) {
      runState.player.grenadePickupElapsed += Math.max(0, dtSeconds);
      if (runState.player.grenadePickupElapsed >= WORLD.grenadePickupInterval) {
        runState.pickups.grenade = this.createGrenadePickup(player, roomLayout);
      }
    }

    const grenade = runState.pickups.grenade;
    if (grenade && distance(player, grenade) <= player.radius + grenade.radius) {
      runState.pickups.grenade = null;
      runState.player.grenadeCount = Math.min(WORLD.grenadeMax, runState.player.grenadeCount + 1);
      runState.player.grenadePickupElapsed = 0;
      return { collectedGrenade: true };
    }

    return { collectedGrenade: false };
  }

  createHealBottle(player, roomLayout) {
    const radius = WORLD.bottleRadius;
    const candidate = this.createPickup(player, roomLayout, radius);

    return {
      ...candidate,
      radius,
      type: "healBottle",
    };
  }

  createGrenadePickup(player, roomLayout) {
    const radius = WORLD.bottleRadius - 2;
    const pickup = this.createPickup(player, roomLayout, radius);
    return {
      ...pickup,
      radius,
      type: "grenade",
    };
  }

  createPickup(player, roomLayout, radius) {
    const candidates = [
      { x: roomLayout.bounds.x + roomLayout.bounds.width * 0.25, y: roomLayout.bounds.y + roomLayout.bounds.height * 0.25 },
      { x: roomLayout.bounds.x + roomLayout.bounds.width * 0.75, y: roomLayout.bounds.y + roomLayout.bounds.height * 0.25 },
      { x: roomLayout.bounds.x + roomLayout.bounds.width * 0.25, y: roomLayout.bounds.y + roomLayout.bounds.height * 0.75 },
      { x: roomLayout.bounds.x + roomLayout.bounds.width * 0.75, y: roomLayout.bounds.y + roomLayout.bounds.height * 0.75 },
      { x: roomLayout.bounds.x + roomLayout.bounds.width * 0.5, y: roomLayout.bounds.y + roomLayout.bounds.height * 0.28 },
      { x: roomLayout.bounds.x + roomLayout.bounds.width * 0.5, y: roomLayout.bounds.y + roomLayout.bounds.height * 0.72 },
    ];

    return selectPickupCandidate(candidates, player, roomLayout.obstacles || [], radius);
  }
}

export function selectPickupCandidate(candidates, player, obstacles, radius) {
  const sortedCandidates = candidates
    .map((candidate) => ({ candidate, distanceFromPlayer: distance(candidate, player) }))
    .sort((a, b) => b.distanceFromPlayer - a.distanceFromPlayer);

  const clearCandidate = sortedCandidates.find(({ candidate }) => !circleIntersectsAnyObstacle(candidate, obstacles, radius));
  return (clearCandidate || sortedCandidates[0]).candidate;
}

function circleIntersectsAnyObstacle(candidate, obstacles, radius) {
  return obstacles.some((obstacle) => circleIntersectsRect({ ...candidate, radius }, obstacle));
}
