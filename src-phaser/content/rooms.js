import { WORLD } from "../config/constants.js";

export const ROOM_SIDES = ["top", "right", "bottom", "left"];

export const ROOM_DEFINITIONS = {
  room_1: {
    id: "room_1",
    type: "generated",
    name: "Showroom Breach",
    objective: "Hold out until the shutters release to the next wing.",
    duration: 70,
    spawnInterval: [0.92, 1.42],
    initialEnemies: 5,
    extractionActive: false,
    layout: {
      width: WORLD.width,
      height: WORLD.height,
      boundsProfile: "standardRoom",
      shape: { type: "rectangle" },
      playerSpawn: { x: 120, y: "center", facing: "right" },
      entranceDoor: { id: "entry-left", side: "left", yRatio: 0.5 },
      exitDoors: [
        { id: "main-exit", side: "right", yRatio: 0.5, targetRoomId: "room_2" },
      ],
      spawnDoors: [
        { id: "top-spawn", side: "top", xRatio: 0.28 },
        { id: "bottom-spawn", side: "bottom", xRatio: 0.68 },
      ],
    },
    spawnPressure: {
      maxActive: 5,
      desiredBase: 4,
      desiredRamp: 1,
      rampEverySeconds: 32,
      speedBoost: 0,
      extractionSpeedBoost: 0,
    },
    obstacleCountRange: [2, 5],
    obstacleCoverageMax: 0.3,
  },
  room_2: {
    id: "room_2",
    type: "generated",
    name: "Display Gauntlet",
    objective: "Cross the second hall and survive the denser mannequin rush.",
    duration: 85,
    spawnInterval: [0.72, 1.16],
    initialEnemies: 7,
    extractionActive: false,
    layout: {
      width: WORLD.width,
      height: WORLD.height,
      boundsProfile: "standardRoom",
      shape: { type: "rectangle" },
      playerSpawn: { x: 160, y: "center", facing: "right" },
      entranceDoor: { id: "entry-left", side: "left", yRatio: 0.5 },
      exitDoors: [
        { id: "main-exit", side: "right", yRatio: 0.5, targetRoomId: "finale" },
      ],
      spawnDoors: [
        { id: "top-spawn", side: "top", xRatio: 0.28 },
        { id: "bottom-spawn", side: "bottom", xRatio: 0.68 },
      ],
    },
    spawnPressure: {
      maxActive: 7,
      desiredBase: 5,
      desiredRamp: 1,
      rampEverySeconds: 30,
      speedBoost: 10,
      extractionSpeedBoost: 0,
    },
    obstacleCountRange: [2, 5],
    obstacleCoverageMax: 0.3,
  },
  finale: {
    id: "finale",
    type: "generated",
    name: "Extraction Atrium",
    objective: "Reach the final exit door and hold there for 4 seconds.",
    duration: null,
    spawnInterval: [0.54, 0.9],
    initialEnemies: 6,
    extractionActive: true,
    layout: {
      width: WORLD.width,
      height: WORLD.height,
      boundsProfile: "standardRoom",
      shape: { type: "rectangle" },
      playerSpawn: { x: 120, y: "center", facing: "right" },
      entranceDoor: { id: "entry-left", side: "left", yRatio: 0.5 },
      exitDoors: [
        { id: "main-exit", side: "right", yRatio: 0.5, targetRoomId: null },
      ],
      spawnDoors: [
        { id: "top-spawn", side: "top", xRatio: 0.28 },
        { id: "bottom-spawn", side: "bottom", xRatio: 0.68 },
      ],
    },
    spawnPressure: {
      maxActive: 8,
      desiredBase: 6,
      desiredRamp: 1,
      rampEverySeconds: 34,
      speedBoost: 12,
      extractionSpeedBoost: 8,
    },
    obstacleCountRange: [2, 5],
    obstacleCoverageMax: 0.3,
  },
};

export const ROOM_SEQUENCE = [
  ROOM_DEFINITIONS.room_1,
  ROOM_DEFINITIONS.room_2,
  ROOM_DEFINITIONS.finale,
];

export function getRoomDefinition(roomId) {
  const room = ROOM_DEFINITIONS[roomId];

  if (!room) {
    throw new Error(`Unknown room definition: ${roomId}`);
  }

  return room;
}
