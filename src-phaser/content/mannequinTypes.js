export const MANNEQUIN_INTELLIGENCE = {
  dull: {
    id: "dull",
    label: "Dull",
    decisionInterval: 0.85,
    mannequinAvoidanceWeight: 0.35,
    obstacleAvoidanceWeight: 0,
    roomPlanning: false,
    stuckRecovery: false,
    stuckThreshold: 1.2,
    escapeDuration: 0,
  },
  normal: {
    id: "normal",
    label: "Normal",
    decisionInterval: 0.28,
    mannequinAvoidanceWeight: 0.95,
    obstacleAvoidanceWeight: 0.95,
    roomPlanning: true,
    stuckRecovery: true,
    stuckThreshold: 0.65,
    escapeDuration: 0.55,
  },
  intelligent: {
    id: "intelligent",
    label: "Intelligent",
    decisionInterval: 0.12,
    mannequinAvoidanceWeight: 1.05,
    obstacleAvoidanceWeight: 1.2,
    roomPlanning: true,
    stuckRecovery: true,
    stuckThreshold: 0.4,
    escapeDuration: 0.36,
  },
  super_intelligent: {
    id: "super_intelligent",
    label: "Super Intelligent",
    decisionInterval: 0.06,
    mannequinAvoidanceWeight: 1.25,
    obstacleAvoidanceWeight: 1.45,
    roomPlanning: true,
    stuckRecovery: true,
    stuckThreshold: 0.24,
    escapeDuration: 0.25,
  },
};

export const MANNEQUIN_TYPES = [
  {
    id: "standard",
    label: "Standard",
    hp: 3,
    speedMultiplier: 1,
    spawnWeight: 30,
    displayColor: 0xff8d71,
    intelligence: "normal",
  },
  {
    id: "lighter",
    label: "Lighter",
    hp: 2,
    speedMultiplier: 1.5,
    spawnWeight: 30,
    displayColor: 0xffc16b,
    intelligence: "normal",
  },
  {
    id: "quick",
    label: "Quick",
    hp: 1,
    speedMultiplier: 2,
    spawnWeight: 11,
    displayColor: 0x7ee6d0,
    intelligence: "intelligent",
  },
  {
    id: "tank",
    label: "Tank",
    hp: 4,
    speedMultiplier: 0.75,
    spawnWeight: 11,
    displayColor: 0xb28cff,
    intelligence: "dull",
  },
  {
    id: "mega_tank",
    label: "Mega Tank",
    hp: 5,
    speedMultiplier: 0.5,
    spawnWeight: 7,
    displayColor: 0x5d7cff,
    intelligence: "dull",
  },
];

export function selectMannequinType(random = Math.random, types = MANNEQUIN_TYPES) {
  const weightedTypes = types.filter((type) => type.spawnWeight > 0);
  const totalWeight = weightedTypes.reduce((sum, type) => sum + type.spawnWeight, 0);

  if (totalWeight <= 0) {
    return types[0];
  }

  const roll = Math.min(random(), 0.999999999) * totalWeight;
  let cumulativeWeight = 0;

  for (const type of weightedTypes) {
    cumulativeWeight += type.spawnWeight;
    if (roll < cumulativeWeight) {
      return type;
    }
  }

  return weightedTypes[weightedTypes.length - 1];
}
