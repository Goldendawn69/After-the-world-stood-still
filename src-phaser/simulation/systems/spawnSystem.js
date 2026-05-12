import { WORLD } from "../../config/constants.js";
import { selectMannequinType } from "../../content/mannequinTypes.js";
import { createEnemy } from "../entities/enemy.js";
import { circleIntersectsRect } from "../math.js";

export class SpawnSystem {
  constructor({ random = Math.random } = {}) {
    this.random = random;
    this.spawnCooldown = 0;
    this.nextEnemyId = 1;
  }

  reset() {
    this.spawnCooldown = 0;
  }

  update(dtSeconds, { room, roomStatus, roomLayout, enemies }) {
    this.spawnCooldown = Math.max(0, this.spawnCooldown - Math.max(0, dtSeconds));
    const desiredEnemyCount = getDesiredEnemyCount(room, roomStatus.elapsedSeconds);

    if (enemies.length >= desiredEnemyCount || this.spawnCooldown > 0) {
      return { enemies, spawned: [], desiredEnemyCount };
    }

    const enemy = this.spawnEnemy(room, roomStatus, roomLayout);
    const nextEnemies = [...enemies, enemy];
    this.spawnCooldown = randomRange(this.random, room.spawnInterval[0], room.spawnInterval[1]);

    return { enemies: nextEnemies, spawned: [enemy], desiredEnemyCount };
  }

  spawnEnemy(room, roomStatus, roomLayout) {
    const spawnDoors = roomLayout.spawnDoors;
    const door = spawnDoors[Math.floor(this.random() * spawnDoors.length)] || spawnDoors[0];
    const position = getSpawnPositionAvoidingObstacles(door, roomLayout);
    const type = selectMannequinType(this.random);

    const enemy = createEnemy({
      id: `enemy_${this.nextEnemyId}`,
      x: position.x,
      y: position.y,
      type,
    });
    enemy.speed = getEnemySpeed(room, roomStatus.elapsedSeconds, this.random) * enemy.speedMultiplier;
    this.nextEnemyId += 1;
    return enemy;
  }
}

export function getDesiredEnemyCount(room, roomElapsed) {
  const pressure = getSpawnPressure(room);
  const rampCount = Math.floor(roomElapsed / pressure.rampEverySeconds);
  const desiredCount = pressure.desiredBase + rampCount * pressure.desiredRamp;
  return Math.min(pressure.maxActive, desiredCount);
}

export function getSpawnPosition(door) {
  const offset = WORLD.wallThickness + WORLD.mannequinPlaceholderRadius + 8;
  const centerX = door.rect.x + door.rect.width / 2;
  const centerY = door.rect.y + door.rect.height / 2;

  if (door.side === "top") {
    return { x: centerX, y: offset };
  }

  if (door.side === "bottom") {
    return { x: centerX, y: WORLD.height - offset };
  }

  if (door.side === "left") {
    return { x: offset, y: centerY };
  }

  return { x: WORLD.width - offset, y: centerY };
}

export function getSpawnPositionAvoidingObstacles(door, roomLayout) {
  const obstacles = roomLayout.obstacles || [];
  const candidates = getSpawnCandidates(door, roomLayout.spawnDoors || [door]);
  return candidates.find((candidate) => !isSpawnBlocked(candidate, obstacles)) || getSpawnPosition(door);
}

export function getEnemySpeed(room, roomElapsed, random = Math.random) {
  const pressure = getSpawnPressure(room);
  const elapsedFactor = Math.min(1.15, roomElapsed / 300);
  const roomFactor = Math.min(1, roomElapsed / 45);
  const extractionBoost = room.extractionActive ? pressure.extractionSpeedBoost : 0;
  return 52 + elapsedFactor * 18 + roomFactor * 12 + random() * 10 + pressure.speedBoost + extractionBoost;
}

export function getSpawnPressure(room) {
  return {
    maxActive: room.spawnPressure?.maxActive ?? 6,
    desiredBase: room.spawnPressure?.desiredBase ?? 4,
    desiredRamp: room.spawnPressure?.desiredRamp ?? 1,
    rampEverySeconds: room.spawnPressure?.rampEverySeconds ?? 26,
    speedBoost: room.spawnPressure?.speedBoost ?? 0,
    extractionSpeedBoost: room.spawnPressure?.extractionSpeedBoost ?? 0,
  };
}

function randomRange(random, min, max) {
  return min + random() * (max - min);
}

function getSpawnCandidates(preferredDoor, spawnDoors) {
  const doors = [
    preferredDoor,
    ...spawnDoors.filter((door) => door.id !== preferredDoor.id),
  ];

  return doors.flatMap((door) => getDoorCandidates(door));
}

function getDoorCandidates(door) {
  const centerPosition = getSpawnPosition(door);
  const offsets = [0, -WORLD.openingHalfWidth * 0.65, WORLD.openingHalfWidth * 0.65];

  if (door.side === "top" || door.side === "bottom") {
    return offsets.map((offset) => ({ x: centerPosition.x + offset, y: centerPosition.y }));
  }

  return offsets.map((offset) => ({ x: centerPosition.x, y: centerPosition.y + offset }));
}

function isSpawnBlocked(position, obstacles) {
  const spawnCircle = {
    ...position,
    radius: WORLD.mannequinPlaceholderRadius,
  };

  return obstacles.some((obstacle) => circleIntersectsRect(spawnCircle, obstacle));
}
