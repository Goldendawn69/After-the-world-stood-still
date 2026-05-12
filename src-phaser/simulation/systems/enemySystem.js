import { angleTo, clampCircleToBounds, separateCircleFromRect, separateCircles } from "../math.js";
import { MANNEQUIN_INTELLIGENCE } from "../../content/mannequinTypes.js";

const AVOIDANCE_LOOKAHEAD = 96;
const AVOIDANCE_PADDING = 20;
const PATH_GRID_SIZE = 36;
const STUCK_PROGRESS_EPSILON = 1.5;

export class EnemySystem {
  update(dtSeconds, { enemies, player, roomLayout, separateFromPlayer = true }) {
    for (let enemyIndex = 0; enemyIndex < enemies.length; enemyIndex += 1) {
      const enemy = enemies[enemyIndex];
      enemy.stunRemaining = Math.max(0, (enemy.stunRemaining || 0) - dtSeconds);
      enemy.knockbackVX = (enemy.knockbackVX || 0) * Math.max(0, 1 - dtSeconds * 6.5);
      enemy.knockbackVY = (enemy.knockbackVY || 0) * Math.max(0, 1 - dtSeconds * 6.5);
      enemy.x += enemy.knockbackVX * dtSeconds;
      enemy.y += enemy.knockbackVY * dtSeconds;
      clampCircleToBounds(enemy, roomLayout.bounds);
      separateFromObstacles(enemy, roomLayout.obstacles || [], roomLayout.bounds);

      if (enemy.stunRemaining > 0) {
        if (separateFromPlayer && separateCircles(player, enemy, 0.25, 0.75)) {
          clampCircleToBounds(player, roomLayout.bounds);
          separateFromObstacles(player, roomLayout.obstacles || [], roomLayout.bounds);
          clampCircleToBounds(enemy, roomLayout.bounds);
          separateFromObstacles(enemy, roomLayout.obstacles || [], roomLayout.bounds);
        }
        continue;
      }

      enemy.wobble += dtSeconds * 4;
      enemy.escapeRemaining = Math.max(0, (enemy.escapeRemaining || 0) - dtSeconds);
      enemy.decisionRemaining = Math.max(0, (enemy.decisionRemaining || 0) - dtSeconds);
      if (!enemy.moveVector || enemy.decisionRemaining <= 0) {
        enemy.moveVector = getMoveVector(enemy, enemyIndex, player, enemies, roomLayout);
        enemy.decisionRemaining = getIntelligenceProfile(enemy).decisionInterval;
      }
      const moveVector = normalizeVector(enemy.moveVector);
      const previousPosition = { x: enemy.x, y: enemy.y };
      enemy.x += moveVector.x * enemy.speed * dtSeconds + Math.cos(enemy.wobble) * 4 * dtSeconds;
      enemy.y += moveVector.y * enemy.speed * dtSeconds + Math.sin(enemy.wobble * 0.8) * 4 * dtSeconds;
      clampCircleToBounds(enemy, roomLayout.bounds);
      separateFromObstacles(enemy, roomLayout.obstacles || [], roomLayout.bounds);
      updateStuckState(enemy, player, previousPosition, dtSeconds);

      if (separateFromPlayer && separateCircles(player, enemy, 0.18, 0.82)) {
        clampCircleToBounds(player, roomLayout.bounds);
        separateFromObstacles(player, roomLayout.obstacles || [], roomLayout.bounds);
        clampCircleToBounds(enemy, roomLayout.bounds);
        separateFromObstacles(enemy, roomLayout.obstacles || [], roomLayout.bounds);
      }
    }

    for (let index = 0; index < enemies.length; index += 1) {
      for (let otherIndex = index + 1; otherIndex < enemies.length; otherIndex += 1) {
        if (separateCircles(enemies[index], enemies[otherIndex], 0.5, 0.5)) {
          clampCircleToBounds(enemies[index], roomLayout.bounds);
          separateFromObstacles(enemies[index], roomLayout.obstacles || [], roomLayout.bounds);
          clampCircleToBounds(enemies[otherIndex], roomLayout.bounds);
          separateFromObstacles(enemies[otherIndex], roomLayout.obstacles || [], roomLayout.bounds);
        }
      }
    }

    separateFromObstacles(player, roomLayout.obstacles || [], roomLayout.bounds);

    return { enemies, player };
  }
}

export function getMoveVector(enemy, enemyIndex, player, enemies, roomLayout) {
  const profile = getIntelligenceProfile(enemy);
  const angle = angleTo(enemy, player);
  const chaseVector = { x: Math.cos(angle), y: Math.sin(angle) };
  const escapeVector = getActiveEscapeVector(enemy);

  if (profile.roomPlanning) {
    const pathVector = getPathfindingVector(enemy, player, roomLayout);
    const avoidanceVector = getAvoidanceVector(enemy, enemyIndex, player, enemies, roomLayout.obstacles || [], profile);
    return normalizeVector({
      x: pathVector.x + avoidanceVector.x * 0.35 + escapeVector.x * 0.85,
      y: pathVector.y + avoidanceVector.y * 0.35 + escapeVector.y * 0.85,
    });
  }

  const avoidanceVector = getAvoidanceVector(enemy, enemyIndex, player, enemies, roomLayout.obstacles || [], profile);
  return normalizeVector({
    x: chaseVector.x + avoidanceVector.x + escapeVector.x * 1.35,
    y: chaseVector.y + avoidanceVector.y + escapeVector.y * 1.35,
  });
}

export function getAvoidanceVector(enemy, enemyIndex, player, enemies, obstacles = [], profile = getIntelligenceProfile(enemy)) {
  const targetVector = normalizeVector({ x: player.x - enemy.x, y: player.y - enemy.y });
  const steerVector = { x: 0, y: 0 };

  for (let otherIndex = 0; otherIndex < enemies.length; otherIndex += 1) {
    if (otherIndex === enemyIndex || enemies[otherIndex].dead) {
      continue;
    }

    addCircleAvoidance(steerVector, enemy, enemyIndex, enemies[otherIndex], otherIndex, targetVector, profile.mannequinAvoidanceWeight);
  }

  if (profile.obstacleAvoidanceWeight > 0) {
    for (const obstacle of obstacles) {
      addObstacleAvoidance(steerVector, enemy, obstacle, targetVector, profile.obstacleAvoidanceWeight);
    }
  }

  return normalizeVector(steerVector);
}

function addCircleAvoidance(steerVector, enemy, enemyIndex, other, otherIndex, targetVector, weight) {
  const offset = { x: other.x - enemy.x, y: other.y - enemy.y };
  const forwardDistance = dot(offset, targetVector);

  if (forwardDistance <= 0 || forwardDistance > AVOIDANCE_LOOKAHEAD) {
    return;
  }

  const perpendicular = { x: -targetVector.y, y: targetVector.x };
  const sideDistance = dot(offset, perpendicular);
  const avoidDistance = enemy.radius + other.radius + AVOIDANCE_PADDING;

  if (Math.abs(sideDistance) > avoidDistance) {
    return;
  }

  const side = sideDistance === 0 ? getStableAvoidanceSide(enemyIndex, otherIndex) : -Math.sign(sideDistance);
  const strength = 1 - Math.min(1, Math.abs(sideDistance) / avoidDistance);
  steerVector.x += perpendicular.x * side * strength * weight;
  steerVector.y += perpendicular.y * side * strength * weight;
}

function addObstacleAvoidance(steerVector, enemy, obstacle, targetVector, weight) {
  const closestPoint = {
    x: Math.max(obstacle.x, Math.min(enemy.x, obstacle.x + obstacle.width)),
    y: Math.max(obstacle.y, Math.min(enemy.y, obstacle.y + obstacle.height)),
  };
  const offset = { x: closestPoint.x - enemy.x, y: closestPoint.y - enemy.y };
  const forwardDistance = dot(offset, targetVector);

  if (forwardDistance <= 0 || forwardDistance > AVOIDANCE_LOOKAHEAD) {
    return;
  }

  const perpendicular = { x: -targetVector.y, y: targetVector.x };
  const sideDistance = dot(offset, perpendicular);
  const avoidDistance = enemy.radius + AVOIDANCE_PADDING;

  if (Math.abs(sideDistance) > avoidDistance) {
    return;
  }

  const side = sideDistance === 0 ? 1 : -Math.sign(sideDistance);
  const strength = 1 - Math.min(1, Math.abs(sideDistance) / avoidDistance);
  steerVector.x += perpendicular.x * side * strength * weight;
  steerVector.y += perpendicular.y * side * strength * weight;
}

export function getPathfindingVector(enemy, player, roomLayout) {
  const path = findPath(enemy, player, roomLayout);

  if (path.length < 2) {
    const angle = angleTo(enemy, player);
    return { x: Math.cos(angle), y: Math.sin(angle) };
  }

  const waypoint = path[1];
  return normalizeVector({ x: waypoint.x - enemy.x, y: waypoint.y - enemy.y });
}

export function findPath(from, to, roomLayout, gridSize = PATH_GRID_SIZE) {
  const bounds = roomLayout.bounds;
  const columns = Math.max(1, Math.floor(bounds.width / gridSize));
  const rows = Math.max(1, Math.floor(bounds.height / gridSize));
  const start = pointToCell(from, bounds, gridSize, columns, rows);
  const goal = pointToCell(to, bounds, gridSize, columns, rows);
  const blocked = buildBlockedCells(roomLayout.obstacles || [], bounds, gridSize, columns, rows, from.radius || 0);

  blocked.delete(cellKey(start));
  blocked.delete(cellKey(goal));

  const open = [{ ...start, cost: 0, score: heuristic(start, goal), parent: null }];
  const bestCosts = new Map([[cellKey(start), 0]]);
  const closed = new Set();

  while (open.length > 0) {
    open.sort((a, b) => a.score - b.score);
    const current = open.shift();
    const currentKey = cellKey(current);

    if (closed.has(currentKey)) {
      continue;
    }

    if (current.column === goal.column && current.row === goal.row) {
      return cellsToPoints(reconstructCells(current), bounds, gridSize);
    }

    closed.add(currentKey);

    for (const neighbor of getNeighbors(current, columns, rows)) {
      const neighborKey = cellKey(neighbor);
      if (closed.has(neighborKey) || blocked.has(neighborKey)) {
        continue;
      }

      const stepCost = current.column !== neighbor.column && current.row !== neighbor.row ? 1.4 : 1;
      const nextCost = current.cost + stepCost;
      if (nextCost >= (bestCosts.get(neighborKey) ?? Infinity)) {
        continue;
      }

      bestCosts.set(neighborKey, nextCost);
      open.push({
        ...neighbor,
        cost: nextCost,
        score: nextCost + heuristic(neighbor, goal),
        parent: current,
      });
    }
  }

  return [from, to];
}

function normalizeVector(vector) {
  const length = Math.hypot(vector.x, vector.y);

  if (length <= 0.0001) {
    return { x: 0, y: 0 };
  }

  return { x: vector.x / length, y: vector.y / length };
}

function getIntelligenceProfile(enemy) {
  return MANNEQUIN_INTELLIGENCE[enemy.intelligence] || MANNEQUIN_INTELLIGENCE.normal;
}

function getActiveEscapeVector(enemy) {
  if ((enemy.escapeRemaining || 0) <= 0 || !enemy.escapeVector) {
    return { x: 0, y: 0 };
  }

  return enemy.escapeVector;
}

function updateStuckState(enemy, player, previousPosition, dtSeconds) {
  const profile = getIntelligenceProfile(enemy);

  if (!profile.stuckRecovery || dtSeconds <= 0) {
    return;
  }

  const previousDistance = Math.hypot(player.x - previousPosition.x, player.y - previousPosition.y);
  const currentDistance = Math.hypot(player.x - enemy.x, player.y - enemy.y);
  const progress = previousDistance - currentDistance;

  if (progress < STUCK_PROGRESS_EPSILON) {
    enemy.stuckElapsed = (enemy.stuckElapsed || 0) + dtSeconds;
  } else {
    enemy.stuckElapsed = Math.max(0, (enemy.stuckElapsed || 0) - dtSeconds * 1.5);
  }

  if (enemy.stuckElapsed < profile.stuckThreshold) {
    return;
  }

  enemy.escapeVector = getEscapeVector(enemy, player);
  enemy.escapeRemaining = profile.escapeDuration;
  enemy.decisionRemaining = 0;
  enemy.stuckElapsed = 0;
}

function getEscapeVector(enemy, player) {
  const targetVector = normalizeVector({ x: player.x - enemy.x, y: player.y - enemy.y });
  const perpendicular = { x: -targetVector.y, y: targetVector.x };
  const side = getStableEscapeSide(enemy);
  enemy.escapeSide = -side;

  return {
    x: perpendicular.x * side,
    y: perpendicular.y * side,
  };
}

function getStableEscapeSide(enemy) {
  if (enemy.escapeSide === 1 || enemy.escapeSide === -1) {
    return enemy.escapeSide;
  }

  const digits = String(enemy.id || "")
    .split("")
    .reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return digits % 2 === 0 ? 1 : -1;
}

function pointToCell(point, bounds, gridSize, columns, rows) {
  return {
    column: clampIndex(Math.floor((point.x - bounds.x) / gridSize), columns),
    row: clampIndex(Math.floor((point.y - bounds.y) / gridSize), rows),
  };
}

function buildBlockedCells(obstacles, bounds, gridSize, columns, rows, radius) {
  const blocked = new Set();

  for (const obstacle of obstacles) {
    const inflated = {
      x: obstacle.x - radius,
      y: obstacle.y - radius,
      width: obstacle.width + radius * 2,
      height: obstacle.height + radius * 2,
    };
    const start = pointToCell({ x: inflated.x, y: inflated.y }, bounds, gridSize, columns, rows);
    const end = pointToCell({ x: inflated.x + inflated.width, y: inflated.y + inflated.height }, bounds, gridSize, columns, rows);

    for (let column = start.column; column <= end.column; column += 1) {
      for (let row = start.row; row <= end.row; row += 1) {
        blocked.add(cellKey({ column, row }));
      }
    }
  }

  return blocked;
}

function getNeighbors(cell, columns, rows) {
  const neighbors = [];

  for (let columnOffset = -1; columnOffset <= 1; columnOffset += 1) {
    for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
      if (columnOffset === 0 && rowOffset === 0) {
        continue;
      }

      const column = cell.column + columnOffset;
      const row = cell.row + rowOffset;
      if (column >= 0 && column < columns && row >= 0 && row < rows) {
        neighbors.push({ column, row });
      }
    }
  }

  return neighbors;
}

function reconstructCells(cell) {
  const cells = [];
  let current = cell;

  while (current) {
    cells.unshift({ column: current.column, row: current.row });
    current = current.parent;
  }

  return cells;
}

function cellsToPoints(cells, bounds, gridSize) {
  return cells.map((cell) => ({
    x: bounds.x + cell.column * gridSize + gridSize / 2,
    y: bounds.y + cell.row * gridSize + gridSize / 2,
  }));
}

function heuristic(a, b) {
  return Math.hypot(a.column - b.column, a.row - b.row);
}

function cellKey(cell) {
  return `${cell.column},${cell.row}`;
}

function clampIndex(index, count) {
  return Math.max(0, Math.min(count - 1, index));
}

function dot(a, b) {
  return a.x * b.x + a.y * b.y;
}

function getStableAvoidanceSide(enemyIndex, otherIndex) {
  return enemyIndex <= otherIndex ? -1 : 1;
}

function separateFromObstacles(entity, obstacles, bounds) {
  for (const obstacle of obstacles) {
    if (separateCircleFromRect(entity, obstacle, 1)) {
      clampCircleToBounds(entity, bounds);
    }
  }
}
