import { WORLD } from "../../config/constants.js";
import { MANNEQUIN_INTELLIGENCE, MANNEQUIN_TYPES } from "../../content/mannequinTypes.js";

export function createEnemy({ id, x, y, role = "stalker", type = MANNEQUIN_TYPES[0] }) {
  return {
    id,
    role,
    typeId: type.id,
    typeLabel: type.label,
    x,
    y,
    radius: WORLD.mannequinPlaceholderRadius,
    speed: 52,
    wobble: 0,
    speedMultiplier: type.speedMultiplier,
    maxHp: type.hp,
    hp: type.hp,
    displayColor: type.displayColor,
    intelligence: type.intelligence || "normal",
    intelligenceLabel: MANNEQUIN_INTELLIGENCE[type.intelligence || "normal"].label,
    decisionInterval: MANNEQUIN_INTELLIGENCE[type.intelligence || "normal"].decisionInterval,
    decisionRemaining: 0,
    moveVector: { x: 0, y: 0 },
    path: [],
    stuckElapsed: 0,
    escapeRemaining: 0,
    escapeVector: { x: 0, y: 0 },
    dead: false,
    stunRemaining: 0,
    knockbackVX: 0,
    knockbackVY: 0,
  };
}
