import { WORLD } from "../config/constants.js";

const BOUNDS_PROFILES = {
  standardRoom: {
    inset: WORLD.roomInset,
    wallThickness: WORLD.wallThickness,
    openingHalfWidth: WORLD.openingHalfWidth,
  },
};

const DEFAULT_OBSTACLE_TEMPLATES = [
  { label: "Counter", kind: "counter", width: 126, height: 34, displayColor: 0x425365 },
  { label: "Rack", kind: "rack", width: 48, height: 92, displayColor: 0x56616d },
  { label: "Display", kind: "display", width: 94, height: 48, displayColor: 0x4b5d70 },
  { label: "Wardrobe", kind: "wardrobe", width: 78, height: 142, displayColor: 0x4a5664 },
  { label: "Table", kind: "table", width: 132, height: 42, displayColor: 0x53677a },
  { label: "Shelves", kind: "shelves", width: 68, height: 108, displayColor: 0x465969 },
  { label: "Bench", kind: "bench", width: 152, height: 42, displayColor: 0x4e6372 },
  { label: "Plinth", kind: "plinth", width: 58, height: 82, displayColor: 0x495866 },
];

export function createRoomLayout(room, { random = Math.random } = {}) {
  const layout = room.layout || {};
  const width = layout.width || WORLD.width;
  const height = layout.height || WORLD.height;
  const boundsProfile = resolveBoundsProfile(layout.boundsProfile);
  const bounds = resolveBounds({ width, height, boundsProfile });
  const shape = layout.shape || { type: "rectangle" };
  const playerSpawn = resolvePoint(layout.playerSpawn || { x: 120, y: "center", facing: "right" }, { width, height });
  const entranceDoor = resolveDoor(layout.entranceDoor || { id: "entry-left", side: "left", yRatio: 0.5 }, {
    width,
    height,
    boundsProfile,
    roomId: room.id,
    type: "entrance",
    fallbackId: "entry-left",
  });
  const exitDoors = (layout.exitDoors || [{ id: "main-exit", side: "right", yRatio: 0.5 }]).map((door, index) => resolveDoor(door, {
    width,
    height,
    boundsProfile,
    roomId: room.id,
    type: "exit",
    fallbackId: `exit_${index + 1}`,
  }));
  const spawnDoors = (layout.spawnDoors || []).map((door, index) => resolveDoor(door, {
    width,
    height,
    boundsProfile,
    roomId: room.id,
    type: "spawn",
    fallbackId: `spawn_${index + 1}`,
  }));
  const exitDoor = exitDoors[0];

  return {
    roomId: room.id,
    roomName: room.name,
    width,
    height,
    boundsProfile: layout.boundsProfile || "standardRoom",
    shape,
    bounds,
    playerSpawn,
    entranceDoor,
    obstacles: room.obstacles || generateRoomObstacles(room, { bounds, spawnDoors, exitDoor, playerSpawn, random }),
    spawnDoors,
    exitDoors,
    exitDoor,
  };
}

export function generateRoomObstacles(room, { bounds, spawnDoors, exitDoor, playerSpawn, random = Math.random }) {
  const countRange = room.obstacleCountRange || [2, 5];
  const desiredCount = randomInt(random, countRange[0], countRange[1]);
  const coverageMax = room.obstacleCoverageMax ?? 0.3;
  const maxArea = bounds.width * bounds.height * coverageMax;
  const templates = room.obstacleTemplates || DEFAULT_OBSTACLE_TEMPLATES;
  const clearZones = [
    ...spawnDoors.map((door) => inflateRect(door.rect, 42)),
    inflateRect(exitDoor.rect, 42),
    pointClearRect(playerSpawn, WORLD.playerRadius + 52),
  ];
  const obstacles = [];
  let usedArea = 0;
  let attempts = 0;

  while (obstacles.length < desiredCount && attempts < desiredCount * 80) {
    attempts += 1;
    const template = templates[Math.floor(random() * templates.length)] || templates[0];

    if (usedArea + template.width * template.height > maxArea) {
      continue;
    }

    const candidate = {
      id: `${room.id}_obstacle_${obstacles.length + 1}`,
      label: template.label,
      kind: template.kind,
      width: template.width,
      height: template.height,
      displayColor: template.displayColor,
      x: randomRange(random, bounds.x + 36, bounds.x + bounds.width - template.width - 36),
      y: randomRange(random, bounds.y + 36, bounds.y + bounds.height - template.height - 36),
    };
    const bufferedCandidate = inflateRect(candidate, 16);

    if (clearZones.some((zone) => rectsOverlap(bufferedCandidate, zone))) {
      continue;
    }

    if (obstacles.some((obstacle) => rectsOverlap(bufferedCandidate, inflateRect(obstacle, 16)))) {
      continue;
    }

    obstacles.push(candidate);
    usedArea += candidate.width * candidate.height;
  }

  return obstacles;
}

export function getObstacleCoverage(obstacles, bounds) {
  const obstacleArea = obstacles.reduce((sum, obstacle) => sum + obstacle.width * obstacle.height, 0);
  return obstacleArea / (bounds.width * bounds.height);
}

export function getOpeningRect(opening) {
  const width = opening.width || WORLD.width;
  const height = opening.height || WORLD.height;
  const wall = opening.wallThickness || WORLD.wallThickness;
  const half = opening.openingHalfWidth || WORLD.openingHalfWidth;

  if (opening.side === "top") {
    return { x: opening.center - half, y: 0, width: half * 2, height: wall };
  }

  if (opening.side === "bottom") {
    return { x: opening.center - half, y: height - wall, width: half * 2, height: wall };
  }

  if (opening.side === "left") {
    return { x: 0, y: opening.center - half, width: wall, height: half * 2 };
  }

  return { x: width - wall, y: opening.center - half, width: wall, height: half * 2 };
}

function resolveBoundsProfile(boundsProfile = "standardRoom") {
  return BOUNDS_PROFILES[boundsProfile] || BOUNDS_PROFILES.standardRoom;
}

function resolveBounds({ width, height, boundsProfile }) {
  return {
    x: boundsProfile.inset,
    y: boundsProfile.inset,
    width: width - boundsProfile.inset * 2,
    height: height - boundsProfile.inset * 2,
  };
}

function resolveDoor(door, { width, height, boundsProfile, roomId, type, fallbackId }) {
  const center = resolveDoorCenter(door, { width, height });

  return {
    ...door,
    id: `${roomId}_${door.id || fallbackId}`,
    type,
    center,
    rect: getOpeningRect({
      side: door.side,
      center,
      width,
      height,
      wallThickness: boundsProfile.wallThickness,
      openingHalfWidth: boundsProfile.openingHalfWidth,
    }),
  };
}

function resolveDoorCenter(door, { width, height }) {
  if (door.side === "top" || door.side === "bottom") {
    return resolveCoordinate(door.x ?? door.xRatio, width);
  }

  return resolveCoordinate(door.y ?? door.yRatio, height);
}

function resolvePoint(point, { width, height }) {
  return {
    ...point,
    x: resolveCoordinate(point.x, width),
    y: resolveCoordinate(point.y, height),
  };
}

function resolveCoordinate(value, size) {
  if (value === "center") {
    return size / 2;
  }

  if (typeof value === "number" && value >= 0 && value <= 1) {
    return size * value;
  }

  return value;
}

function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

function randomRange(random, min, max) {
  return min + random() * Math.max(0, max - min);
}

function inflateRect(rect, amount) {
  return {
    x: rect.x - amount,
    y: rect.y - amount,
    width: rect.width + amount * 2,
    height: rect.height + amount * 2,
  };
}

function pointClearRect(point, radius) {
  return {
    x: point.x - radius,
    y: point.y - radius,
    width: radius * 2,
    height: radius * 2,
  };
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.width
    && a.x + a.width > b.x
    && a.y < b.y + b.height
    && a.y + a.height > b.y;
}
