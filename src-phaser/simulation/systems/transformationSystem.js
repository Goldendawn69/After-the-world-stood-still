import { BODY_PARTS } from "../../content/bodyParts.js";
import { WORLD } from "../../config/constants.js";
import { clamp } from "../math.js";
import {
  getFeminisationEntry,
  getMannequinPartEntry,
  getTransformationEffects,
} from "./transformationRules.js";

export class TransformationSystem {
  constructor({ random = Math.random } = {}) {
    this.random = random;
  }

  update(dtSeconds, runState) {
    runState.player.touchCooldown = Math.max(0, runState.player.touchCooldown - Math.max(0, dtSeconds));
    if (runState.phase !== "ended" && runState.player.mannequinStage > 0) {
      runState.player.mannequinElapsed += Math.max(0, dtSeconds);
      if (runState.player.mannequinElapsed >= WORLD.mannequinDeadline) {
        runState.phase = "ended";
        runState.outcome = "timer_conversion";
        addTransformationLog(runState, "The mannequin timer expired and the final conversion completed.");
      }
    }
    return getTransformationStatus(runState.player);
  }

  applyEnemyTouch(runState) {
    const player = runState.player;

    if (runState.phase === "ended" || player.touchCooldown > 0) {
      return { changed: false, status: getTransformationStatus(player) };
    }

    player.touchCooldown = 1;

    if (player.feminization < 1) {
      player.feminization = clamp(player.feminization + 0.25, 0, 1);
      const message = getFeminisationEntry(player.feminization, this.random)?.text
        || (player.feminization >= 1
          ? "Your body has fully changed to female. Further touches will mannequinize you."
          : "The mannequin touch rewrites your body toward the feminine template.");
      runState.totalTransformations = (runState.totalTransformations || 0) + 1;
      addTransformationLog(runState, message);
      return { changed: true, message, status: getTransformationStatus(player) };
    }

    if (player.mannequinStage < BODY_PARTS.length) {
      const part = this.chooseNextPart(player.parts);
      const partEntry = getMannequinPartEntry(part.key, this.random);
      const message = partEntry?.text || part.message;
      player.parts.push(part.key);
      player.mannequinStage = player.parts.length;
      player.mannequinElapsed = 0;
      runState.totalTransformations = (runState.totalTransformations || 0) + 1;
      addTransformationLog(runState, message);

      if (player.mannequinStage >= BODY_PARTS.length) {
        runState.phase = "ended";
        runState.outcome = "full_conversion";
        addTransformationLog(runState, "Full mannequin conversion complete. Your human form is lost.");
      }

      return { changed: true, part, message, status: getTransformationStatus(player) };
    }

    return { changed: false, status: getTransformationStatus(player) };
  }

  healMannequinPart(runState) {
    const player = runState.player;

    if (player.mannequinStage <= 0 || player.parts.length === 0) {
      addTransformationLog(runState, "The serum can only reverse mannequin changes.");
      player.mannequinElapsed = 0;
      return { healed: false, status: getTransformationStatus(player) };
    }

    const removedPartKey = player.parts.pop();
    const removedPart = BODY_PARTS.find((part) => part.key === removedPartKey);
    player.mannequinStage = player.parts.length;
    player.mannequinElapsed = 0;

    if (player.mannequinStage === 0) {
      addTransformationLog(runState, "All mannequin parts reversed. You remain female, but the mannequin timer has stopped.");
    } else {
      addTransformationLog(runState, removedPart
        ? `Mannequin Heal reversed ${removedPart.shortLabel || removedPart.label}.`
        : "A mannequin change was reversed.");
    }

    return { healed: true, removedPart, status: getTransformationStatus(player) };
  }

  chooseNextPart(activePartKeys) {
    const availableParts = BODY_PARTS.filter((part) => !activePartKeys.includes(part.key));
    const selectedIndex = Math.floor(this.random() * availableParts.length);
    return availableParts[selectedIndex] || availableParts[0] || BODY_PARTS[0];
  }
}

export function getTransformationStatus(player) {
  const feminineWeight = player.feminization * 40;
  const mannequinWeight = (player.mannequinStage / BODY_PARTS.length) * 60;
  const transformPercent = Math.round(clamp(feminineWeight + mannequinWeight, 0, 100));

  return {
    identity: getIdentityLabel(player),
    feminization: player.feminization,
    mannequinStage: player.mannequinStage,
    mannequinPartTotal: BODY_PARTS.length,
    parts: [...player.parts],
    effects: getTransformationEffects(player.parts),
    transformPercent,
    touchCooldown: player.touchCooldown,
    mannequinElapsed: player.mannequinElapsed,
    mannequinTimeRemaining: player.mannequinStage > 0
      ? Math.max(0, WORLD.mannequinDeadline - player.mannequinElapsed)
      : null,
  };
}

export function getIdentityLabel(player) {
  if (player.mannequinStage >= BODY_PARTS.length) {
    return "Mannequin";
  }

  if (player.feminization >= 1) {
    return "Female";
  }

  if (player.feminization > 0) {
    return "Changing";
  }

  return "Male";
}

function addTransformationLog(runState, message) {
  runState.transformationLog.unshift({ message });
}
