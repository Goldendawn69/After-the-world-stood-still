import { WORLD } from "../config/constants.js";

export function createRunState(room, currentRoomIndex = 0) {
  return {
    currentRoomId: room.id,
    currentRoomIndex,
    roomElapsed: 0,
    roomExitUnlocked: false,
    phase: "running",
    transformationLog: [],
    totalShots: 0,
    totalKills: 0,
    totalTransformations: 0,
    totalGrenadesUsed: 0,
    outcome: null,
    player: {
      feminization: 0,
      mannequinStage: 0,
      mannequinElapsed: 0,
      touchCooldown: 0,
      fireCooldown: 0,
      ammoRemaining: WORLD.bulletMagazineSize,
      pushAwayCooldownRemaining: 0,
      grenadeCount: 2,
      grenadeCharge: 0,
      grenadeCharging: false,
      grenadePickupElapsed: 0,
      parts: [],
    },
    pickups: {
      healBottle: null,
      grenade: null,
    },
  };
}
