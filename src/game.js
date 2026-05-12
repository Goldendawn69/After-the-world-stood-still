const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const ui = {
  escapeTimer: document.getElementById("escapeTimer"),
  escapeNote: document.getElementById("escapeNote"),
  roomName: document.getElementById("roomName"),
  roomObjective: document.getElementById("roomObjective"),
  conversionTimer: document.getElementById("conversionTimer"),
  identityState: document.getElementById("identityState"),
  identityNote: document.getElementById("identityNote"),
  transformValue: document.getElementById("transformValue"),
  extractionHoldValue: document.getElementById("extractionHoldValue"),
  extractionHoldNote: document.getElementById("extractionHoldNote"),
  pushAwayStatus: document.getElementById("pushAwayStatus"),
  pushAwayNote: document.getElementById("pushAwayNote"),
  pushAwayButton: document.getElementById("pushAwayButton"),
  grenadeCount: document.getElementById("grenadeCount"),
  grenadeNote: document.getElementById("grenadeNote"),
  grenadeButton: document.getElementById("grenadeButton"),
  penaltyCount: document.getElementById("penaltyCount"),
  maleBar: document.getElementById("maleBar"),
  femaleBar: document.getElementById("femaleBar"),
  mannequinBar: document.getElementById("mannequinBar"),
  penaltyList: document.getElementById("penaltyList"),
  transformationLog: document.getElementById("transformationLog"),
  toast: document.getElementById("toast"),
  overlay: document.getElementById("overlay"),
  overlayTag: document.getElementById("overlayTag"),
  overlayTitle: document.getElementById("overlayTitle"),
  overlayDescription: document.getElementById("overlayDescription"),
  overlayStats: document.getElementById("overlayStats"),
  restartButton: document.getElementById("restartButton"),
  pauseOverlay: document.getElementById("pauseOverlay"),
  resumeButton: document.getElementById("resumeButton"),
  pauseRestartButton: document.getElementById("pauseRestartButton"),
  debugRoomSelect: document.getElementById("debugRoomSelect"),
  debugRestartButton: document.getElementById("debugRestartButton"),
};

const WORLD = {
  width: canvas.width,
  height: canvas.height,
  extractionZone: { x: canvas.width - 120, y: canvas.height / 2 - 85, width: 72, height: 170 },
  wallThickness: 28,
  openingHalfWidth: 56,
  exitDepth: 26,
  extractionHoldRequired: 4,
  mannequinDeadline: 60,
  pushAwayCooldown: 8,
  pushAwayRadius: 92,
  pushAwayForce: 88,
  pushAwayStunDuration: 1.1,
  grenadeMax: 2,
  grenadeBlastRadius: 96,
  grenadeCoreRadius: 30,
  grenadeDamage: 2,
  grenadeFuse: 0.7,
  grenadeChargeTime: 1.1,
  grenadeMinTravel: 150,
  grenadeMaxTravel: canvas.width - 96,
  grenadePickupInterval: 32,
  playerRadius: 16,
  bulletRadius: 4,
  bottleRadius: 14,
};

const ROOM_SIDES = ["top", "right", "bottom", "left"];

const ROOM_SEQUENCE = [
  {
    id: "room_1",
    name: "Showroom Breach",
    objective: "Hold out until the shutters release to the next wing.",
    duration: 70,
    spawnInterval: [0.92, 1.42],
    desiredEnemiesBase: 6,
    desiredEnemyRamp: 2,
    playerSpawn: { x: 120, y: WORLD.height / 2 },
    enemyBoost: 0,
    initialEnemies: 5,
    extractionActive: false,
  },
  {
    id: "room_2",
    name: "Display Gauntlet",
    objective: "Cross the second hall and survive the denser mannequin rush.",
    duration: 85,
    spawnInterval: [0.72, 1.16],
    desiredEnemiesBase: 8,
    desiredEnemyRamp: 3,
    playerSpawn: { x: 160, y: WORLD.height / 2 },
    enemyBoost: 12,
    initialEnemies: 7,
    extractionActive: false,
  },
  {
    id: "finale",
    name: "Extraction Atrium",
    objective: "Reach the final exit door and hold there for 4 seconds.",
    duration: null,
    spawnInterval: [0.54, 0.9],
    desiredEnemiesBase: 8,
    desiredEnemyRamp: 2,
    playerSpawn: { x: 120, y: WORLD.height / 2 },
    enemyBoost: 16,
    initialEnemies: 6,
    extractionActive: true,
  },
];

const BODY_PARTS = [
  { key: "leftLeg", label: "Left leg stiffened", shortLabel: "Left leg", speedMultiplier: 0.78, fireRateMultiplier: 1, spreadRadians: 0, message: "Your left leg hardens, slowing your stride.", impact: "Movement down hard. You feel the drag immediately." },
  { key: "rightLeg", label: "Right leg stiffened", shortLabel: "Right leg", speedMultiplier: 0.78, fireRateMultiplier: 1, spreadRadians: 0, message: "Your right leg turns rigid, dragging your pace down.", impact: "Movement drops again. Kiting becomes much harder." },
  { key: "leftArm", label: "Left arm transformed", shortLabel: "Left arm", speedMultiplier: 1, fireRateMultiplier: 0.92, spreadRadians: 0.28, message: "Your left arm becomes mannequin-smooth, hurting your handling.", impact: "Shots spread wider. Aiming becomes unreliable." },
  { key: "rightArm", label: "Right arm transformed", shortLabel: "Right arm", speedMultiplier: 1, fireRateMultiplier: 0.68, spreadRadians: 0.12, message: "Your trigger arm stiffens, slowing your shots.", impact: "Fire rate drops sharply. You cannot shoot fast." },
  { key: "torso", label: "Torso transformed", shortLabel: "Torso", speedMultiplier: 0.82, fireRateMultiplier: 0.82, spreadRadians: 0.18, message: "Your torso locks up, making every movement heavier.", impact: "Movement and shooting both worsen in a big way." },
  { key: "face", label: "Face transformed", shortLabel: "Face", speedMultiplier: 0.9, fireRateMultiplier: 0.9, spreadRadians: 0.34, message: "Your features smooth into mannequin plastic.", impact: "Responsiveness dulls. Shots drift and movement feels heavy." },
];

const input = {
  up: false,
  down: false,
  left: false,
  right: false,
  firing: false,
  pointerX: canvas.width / 2,
  pointerY: canvas.height / 2,
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function angleTo(from, to) {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

function formatTime(totalSeconds) {
  const seconds = Math.max(0, Math.ceil(totalSeconds));
  const minutesPart = Math.floor(seconds / 60);
  const secondsPart = seconds % 60;
  return `${String(minutesPart).padStart(2, "0")}:${String(secondsPart).padStart(2, "0")}`;
}

function randomRange(min, max) {
  return min + Math.random() * (max - min);
}

function randomInt(min, max) {
  return Math.floor(randomRange(min, max + 1));
}

function shuffle(array) {
  const clone = [...array];
  for (let index = clone.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [clone[index], clone[swapIndex]] = [clone[swapIndex], clone[index]];
  }
  return clone;
}

function randomOpeningCenter(side) {
  const edgePadding = 120;
  if (side === "top" || side === "bottom") {
    return randomRange(edgePadding, WORLD.width - edgePadding);
  }
  return randomRange(edgePadding, WORLD.height - edgePadding);
}

function randomDoorCenter(side, existingDoors) {
  let center = randomOpeningCenter(side);
  const sameSideDoors = existingDoors.filter((door) => door.side === side);

  for (let tries = 0; tries < 30; tries += 1) {
    const tooClose = sameSideDoors.some((door) => Math.abs(door.center - center) < WORLD.openingHalfWidth * 2.1);
    if (!tooClose) {
      return center;
    }
    center = randomOpeningCenter(side);
  }

  return center;
}

function createSpawnDoors(roomIndex, room, exitSide) {
  const totalDoors = room.extractionActive ? randomInt(3, 4) : 2;
  const spawnSides = ROOM_SIDES.filter((side) => side !== exitSide);
  const doors = [];

  for (let index = 0; index < totalDoors; index += 1) {
    const side = spawnSides[index % spawnSides.length];
    doors.push({
      side,
      center: randomDoorCenter(side, doors),
      opensAt: 0,
      isOpen: false,
      openAmount: 0,
    });
  }

  const shuffledDoors = shuffle(doors);
  if (room.duration === null) {
    return shuffledDoors.map((door) => ({ ...door, opensAt: 0, isOpen: true, openAmount: 1 }));
  }

  const scheduleStart = room.duration * 0.22;
  const scheduleEnd = room.duration * 0.82;
  return shuffledDoors.map((door, index) => {
    if (index === 0) {
      return { ...door, opensAt: 0, isOpen: true, openAmount: 1 };
    }

    const sliceStart = scheduleStart + ((index - 1) / Math.max(1, totalDoors - 1)) * (scheduleEnd - scheduleStart);
    const sliceEnd = scheduleStart + (index / Math.max(1, totalDoors - 1)) * (scheduleEnd - scheduleStart);
    return {
      ...door,
      opensAt: randomRange(sliceStart, sliceEnd),
      isOpen: false,
      openAmount: 0,
    };
  });
}

function createRoomLayout(roomIndex, room) {
  const sidePool = shuffle(ROOM_SIDES);
  const exitSide = sidePool[0];
  const spawnDoors = createSpawnDoors(roomIndex, room, exitSide);

  return {
    spawnDoors,
    exitDoor: { side: exitSide, center: randomOpeningCenter(exitSide), openAmount: room.extractionActive ? 1 : 0 },
  };
}

function getOpeningRect(opening) {
  const wall = WORLD.wallThickness;
  const half = WORLD.openingHalfWidth;
  if (opening.side === "top") {
    return { x: opening.center - half, y: 0, width: half * 2, height: wall + 2 };
  }
  if (opening.side === "bottom") {
    return { x: opening.center - half, y: WORLD.height - wall - 2, width: half * 2, height: wall + 2 };
  }
  if (opening.side === "left") {
    return { x: 0, y: opening.center - half, width: wall + 2, height: half * 2 };
  }
  return { x: WORLD.width - wall - 2, y: opening.center - half, width: wall + 2, height: half * 2 };
}

function getExitTriggerRect() {
  if (!state.currentRoomLayout) {
    return null;
  }

  const exitDoor = state.currentRoomLayout.exitDoor;
  if (!exitDoor) {
    return null;
  }

  const half = WORLD.openingHalfWidth - 10;
  const depth = WORLD.exitDepth;
  if (exitDoor.side === "top") {
    return { x: exitDoor.center - half, y: 0, width: half * 2, height: depth };
  }
  if (exitDoor.side === "bottom") {
    return { x: exitDoor.center - half, y: WORLD.height - depth, width: half * 2, height: depth };
  }
  if (exitDoor.side === "left") {
    return { x: 0, y: exitDoor.center - half, width: depth, height: half * 2 };
  }
  return { x: WORLD.width - depth, y: exitDoor.center - half, width: depth, height: half * 2 };
}

function insideRect(entity, rect) {
  return entity.x > rect.x && entity.x < rect.x + rect.width && entity.y > rect.y && entity.y < rect.y + rect.height;
}

function chooseSpawnEdge() {
  const spawnDoors = state.currentRoomLayout?.spawnDoors?.filter((door) => door.isOpen);
  const opening = spawnDoors && spawnDoors.length > 0
    ? spawnDoors[Math.floor(Math.random() * spawnDoors.length)]
    : { side: ROOM_SIDES[Math.floor(Math.random() * ROOM_SIDES.length)], center: WORLD.height / 2 };

  if (opening.side === "top") return { x: opening.center, y: -20 };
  if (opening.side === "right") return { x: WORLD.width + 20, y: opening.center };
  if (opening.side === "bottom") return { x: opening.center, y: WORLD.height + 20 };
  return { x: -20, y: opening.center };
}

function rollEnemyHp(roomIndex) {
  const roll = Math.random();

  if (roomIndex === 0) {
    return roll < 0.45 ? 2 : 3;
  }

  if (roomIndex === 1) {
    if (roll < 0.2) return 2;
    if (roll < 0.8) return 3;
    return 4;
  }

  if (roll < 0.65) return 3;
  return 4;
}

function createInitialState() {
  return {
    phase: "survival",
    elapsed: 0,
    roomElapsed: 0,
    currentRoomIndex: 0,
    roomExitUnlocked: false,
    currentRoomLayout: null,
    healBottle: null,
    healBottlePulse: 0,
    totalShots: 0,
    totalKills: 0,
    enemies: [],
    bullets: [],
    grenades: [],
    explosions: [],
    grenadePickup: null,
    grenadePickupTimer: WORLD.grenadePickupInterval,
    spawnCooldown: 1.2,
    toast: "",
    toastTimer: 0,
    transformationLog: [],
    summary: null,
    player: {
      x: 120,
      y: WORLD.height / 2,
      radius: WORLD.playerRadius,
      baseSpeed: 210,
      speedMultiplier: 1,
      baseFireCooldown: 0.26,
      fireRateMultiplier: 1,
      aimSpread: 0,
      grenadeCount: WORLD.grenadeMax,
      grenadeCharge: 0,
      grenadeCharging: false,
      pushAwayCooldownRemaining: 0,
      fireCooldown: 0,
      touchCooldown: 0,
      health: 1,
      feminization: 0,
      mannequinStage: 0,
      mannequinElapsed: 0,
      extractionHold: 0,
      parts: [],
    },
  };
}

function getCurrentRoom() {
  return ROOM_SEQUENCE[state.currentRoomIndex] || ROOM_SEQUENCE[ROOM_SEQUENCE.length - 1];
}

let state = createInitialState();
let lastTime = performance.now();
let isPaused = false;

function populateDebugRoomSelect() {
  ui.debugRoomSelect.innerHTML = ROOM_SEQUENCE.map((room, index) =>
    `<option value="${index}">Room ${index + 1}: ${room.name}</option>`
  ).join("");
}

function getSelectedDebugRoomIndex() {
  const parsed = Number.parseInt(ui.debugRoomSelect.value, 10);
  if (Number.isNaN(parsed)) {
    return 0;
  }
  return clamp(parsed, 0, ROOM_SEQUENCE.length - 1);
}

function setToast(message, duration = 2.1) {
  state.toast = message;
  state.toastTimer = duration;
  ui.toast.textContent = message;
}

function setPaused(nextPaused) {
  if (state.phase === "ended") {
    isPaused = false;
    ui.pauseOverlay.classList.add("hidden");
    return;
  }

  isPaused = nextPaused;
  ui.pauseOverlay.classList.toggle("hidden", !isPaused);
  if (isPaused) {
    input.firing = false;
    state.player.grenadeCharging = false;
    state.player.grenadeCharge = 0;
    setToast("Paused.", 0.8);
  }
}

function togglePause() {
  setPaused(!isPaused);
}

function addTransformationLog(message) {
  const timestamp = formatTime(state.elapsed);
  state.transformationLog.unshift({ timestamp, message });
  if (state.transformationLog.length > 12) {
    state.transformationLog.length = 12;
  }
}

function damageEnemy(enemy, amount) {
  enemy.hp -= amount;
  if (enemy.hp <= 0 && !enemy.dead) {
    state.totalKills += 1;
    enemy.dead = true;
  }
}

function separateCircles(a, b, pushA = 0.5, pushB = 0.5) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distanceBetween = Math.hypot(dx, dy) || 0.001;
  const minDistance = a.radius + b.radius;
  if (distanceBetween >= minDistance) {
    return false;
  }

  const overlap = minDistance - distanceBetween;
  const normalX = dx / distanceBetween;
  const normalY = dy / distanceBetween;

  a.x = clamp(a.x - normalX * overlap * pushA, a.radius, WORLD.width - a.radius);
  a.y = clamp(a.y - normalY * overlap * pushA, a.radius, WORLD.height - a.radius);
  b.x = clamp(b.x + normalX * overlap * pushB, b.radius, WORLD.width - b.radius);
  b.y = clamp(b.y + normalY * overlap * pushB, b.radius, WORLD.height - b.radius);
  return true;
}

function shoveEnemy(enemy, origin, force) {
  const dx = enemy.x - origin.x;
  const dy = enemy.y - origin.y;
  const safeDistance = Math.max(0.001, Math.hypot(dx, dy));
  const normalX = dx / safeDistance;
  const normalY = dy / safeDistance;

  enemy.knockbackVX = (enemy.knockbackVX || 0) + normalX * force;
  enemy.knockbackVY = (enemy.knockbackVY || 0) + normalY * force;
  enemy.x = clamp(enemy.x + normalX * Math.min(42, force * 0.16), enemy.radius, WORLD.width - enemy.radius);
  enemy.y = clamp(enemy.y + normalY * Math.min(42, force * 0.16), enemy.radius, WORLD.height - enemy.radius);
}

function applyGrenadeCollisionSplash(primaryEnemy, origin, force) {
  for (const other of state.enemies) {
    if (other === primaryEnemy || other.dead) {
      continue;
    }

    if (distance(primaryEnemy, other) > primaryEnemy.radius + other.radius + 6) {
      continue;
    }

    damageEnemy(other, 1);
    shoveEnemy(other, origin, force * 0.45);
    other.stunRemaining = Math.max(other.stunRemaining || 0, 0.35);
  }
}

function usePushAway() {
  const player = state.player;
  if (state.phase === "ended" || player.pushAwayCooldownRemaining > 0) {
    return;
  }

  let affected = 0;
  for (const enemy of state.enemies) {
    const dx = enemy.x - player.x;
    const dy = enemy.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > WORLD.pushAwayRadius) continue;

    const safeDist = Math.max(0.001, dist);
    const strength = (1 - safeDist / WORLD.pushAwayRadius) * WORLD.pushAwayForce;
    enemy.x = clamp(enemy.x + (dx / safeDist) * strength, enemy.radius, WORLD.width - enemy.radius);
    enemy.y = clamp(enemy.y + (dy / safeDist) * strength, enemy.radius, WORLD.height - enemy.radius);
    enemy.stunRemaining = Math.max(enemy.stunRemaining || 0, WORLD.pushAwayStunDuration);
    affected += 1;
  }

  if (affected === 0) {
    setToast("No mannequins were close enough to shove away.", 1.8);
    return;
  }

  player.pushAwayCooldownRemaining = WORLD.pushAwayCooldown;
  setToast(`Push Away creates space and repels ${affected} mannequin${affected === 1 ? "" : "s"}.`, 2.2);
}

function throwGrenade(chargeRatio = 0.45) {
  const player = state.player;
  if (state.phase === "ended") {
    return;
  }
  if (player.grenadeCount <= 0) {
    setToast("You are out of grenades.", 1.6);
    return;
  }

  const angle = angleTo(player, { x: input.pointerX, y: input.pointerY });
  const travelDistance = WORLD.grenadeMinTravel + (WORLD.grenadeMaxTravel - WORLD.grenadeMinTravel) * clamp(chargeRatio, 0, 1);
  const throwSpeed = 220 + 420 * clamp(chargeRatio, 0, 1);
  state.grenades.push({
    x: player.x,
    y: player.y,
    startX: player.x,
    startY: player.y,
    vx: Math.cos(angle) * throwSpeed,
    vy: Math.sin(angle) * throwSpeed,
    radius: 7,
    fuse: WORLD.grenadeFuse,
    maxTravelDistance: travelDistance,
  });
  player.grenadeCount -= 1;
  player.grenadeCharge = 0;
  player.grenadeCharging = false;
  setToast("Grenade out.", 1.2);
}

function beginGrenadeCharge() {
  const player = state.player;
  if (state.phase === "ended" || player.grenadeCount <= 0 || player.grenadeCharging) {
    return;
  }
  player.grenadeCharging = true;
  player.grenadeCharge = 0;
}

function releaseGrenadeCharge() {
  const player = state.player;
  if (!player.grenadeCharging) {
    return;
  }
  const chargeRatio = clamp(player.grenadeCharge / WORLD.grenadeChargeTime, 0, 1);
  throwGrenade(chargeRatio);
}

function spawnEnemy() {
  const room = getCurrentRoom();
  const spawn = chooseSpawnEdge();
  const elapsedFactor = Math.min(1.15, state.elapsed / 300);
  const roomFactor = Math.min(1, state.roomElapsed / 45);
  const finaleBoost = room.extractionActive ? 10 : 0;
  state.enemies.push({
    x: spawn.x,
    y: spawn.y,
    radius: 18,
    speed: 52 + elapsedFactor * 18 + roomFactor * 12 + Math.random() * 10 + room.enemyBoost + finaleBoost,
    hp: rollEnemyHp(state.currentRoomIndex),
    stunRemaining: 0,
    knockbackVX: 0,
    knockbackVY: 0,
    wobble: Math.random() * Math.PI * 2,
  });
}

function spawnHealBottle() {
  if (state.player.mannequinStage <= 0) {
    state.healBottle = null;
    return;
  }

  const safePadding = 60;
  let tries = 0;
  while (tries < 60) {
    const candidate = {
      x: randomRange(safePadding, WORLD.width - safePadding),
      y: randomRange(safePadding, WORLD.height - safePadding),
      radius: WORLD.bottleRadius,
    };
    if (distance(candidate, state.player) > 140 && !insideExtraction(candidate)) {
      state.healBottle = candidate;
      return;
    }
    tries += 1;
  }

  state.healBottle = {
    x: WORLD.width / 2,
    y: WORLD.height / 2,
    radius: WORLD.bottleRadius,
  };
}

function insideExtraction(entity) {
  const zone = WORLD.extractionZone;
  return entity.x > zone.x && entity.x < zone.x + zone.width && entity.y > zone.y && entity.y < zone.y + zone.height;
}

function insideExitDoor(entity) {
  const exitRect = getExitTriggerRect();
  return !!exitRect && insideRect(entity, exitRect);
}

function getIdentityLabel(player) {
  if (player.mannequinStage >= BODY_PARTS.length || player.mannequinStage >= 6) {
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

function getTransformationPercent(player) {
  const femaleWeight = player.feminization * 40;
  const mannequinWeight = (player.mannequinStage / BODY_PARTS.length) * 60;
  return Math.round(clamp(femaleWeight + mannequinWeight, 0, 100));
}

function recomputePenalties() {
  const player = state.player;
  let speedMultiplier = 1;
  let fireRateMultiplier = 1;
  let aimSpread = 0;
  for (const key of player.parts) {
    const part = BODY_PARTS.find((entry) => entry.key === key);
    if (!part) continue;
    speedMultiplier *= part.speedMultiplier;
    fireRateMultiplier *= part.fireRateMultiplier;
    aimSpread += part.spreadRadians || 0;
  }
  player.speedMultiplier = speedMultiplier;
  player.fireRateMultiplier = fireRateMultiplier;
  player.aimSpread = aimSpread;
}

function spawnGrenadePickup() {
  if (state.grenadePickup || state.player.grenadeCount >= WORLD.grenadeMax) {
    return;
  }

  const safePadding = 60;
  let tries = 0;
  while (tries < 60) {
    const candidate = {
      x: randomRange(safePadding, WORLD.width - safePadding),
      y: randomRange(safePadding, WORLD.height - safePadding),
      radius: 13,
    };
    if (distance(candidate, state.player) > 140 && !insideExtraction(candidate)) {
      state.grenadePickup = candidate;
      return;
    }
    tries += 1;
  }

  state.grenadePickup = {
    x: WORLD.width * 0.65,
    y: WORLD.height * 0.4,
    radius: 13,
  };
}

function applyEnemyTouch() {
  const player = state.player;
  if (player.touchCooldown > 0 || state.phase === "ended") {
    return;
  }

  player.touchCooldown = 0.65;

  if (player.feminization < 1) {
    const wasUntouched = player.feminization === 0;
    player.feminization = clamp(player.feminization + 0.18, 0, 1);
    setToast("Their touch pushes your body further toward female.", 1.8);
    if (wasUntouched) {
      addTransformationLog("First corruption takes hold. Your body begins shifting away from male.");
    }
    if (player.feminization >= 1) {
      setToast("Your body has fully changed to female. Further touches will mannequinize you.", 2.6);
      addTransformationLog("Your male body is fully gone. You are now female.");
    }
    return;
  }

  if (player.mannequinStage < BODY_PARTS.length) {
    const availableParts = BODY_PARTS.filter((entry) => !player.parts.includes(entry.key));
    if (availableParts.length === 0) {
      return;
    }
    const part = availableParts[Math.floor(Math.random() * availableParts.length)];
    player.mannequinStage += 1;
    player.parts.push(part.key);
    recomputePenalties();
    setToast(player.mannequinStage === 1
      ? `${part.message} The mannequin timer has started.`
      : part.message, 2.4);
    addTransformationLog(`${part.label}. ${part.impact}`);
    if (player.mannequinStage >= BODY_PARTS.length) {
      finishGame("full_mannequin");
    }
  }
}

function healPlayer() {
  const player = state.player;

  if (player.mannequinStage > 0) {
    const removedKey = player.parts.pop();
    player.mannequinStage = Math.max(0, player.mannequinStage - 1);
    recomputePenalties();
    const reverted = BODY_PARTS.find((part) => part.key === removedKey);
    if (player.mannequinStage === 0) {
      setToast("The mannequin influence is gone for now, but your body remains female.", 2.6);
      addTransformationLog("All mannequin parts reversed. You remain female, but the mannequin timer has stopped.");
    } else {
      setToast(reverted ? `Mannequin Heal reverses ${reverted.label.toLowerCase()}.` : "Mannequin transformation recedes.", 2.2);
      addTransformationLog(reverted ? `Mannequin Heal reversed ${reverted.shortLabel || reverted.label.toLowerCase()}.` : "A mannequin change was reversed.");
    }
  } else {
    setToast("The serum can only reverse mannequin changes.", 1.8);
  }

  player.mannequinElapsed = 0;
  state.healBottle = null;

  if (state.phase !== "ended" && player.mannequinStage > 0) {
    spawnHealBottle();
  }
}

function fireBullet() {
  const player = state.player;
  if (player.fireCooldown > 0 || state.phase === "ended") {
    return;
  }

  const angle = angleTo(player, { x: input.pointerX, y: input.pointerY }) + randomRange(-player.aimSpread, player.aimSpread);
  state.bullets.push({
    x: player.x + Math.cos(angle) * 20,
    y: player.y + Math.sin(angle) * 20,
    radius: WORLD.bulletRadius,
    vx: Math.cos(angle) * 520,
    vy: Math.sin(angle) * 520,
    life: 1.2,
  });
  player.fireCooldown = player.baseFireCooldown / player.fireRateMultiplier;
  state.totalShots += 1;
}

function updatePlayer(dt) {
  const player = state.player;
  player.fireCooldown = Math.max(0, player.fireCooldown - dt);
  player.touchCooldown = Math.max(0, player.touchCooldown - dt);
  player.pushAwayCooldownRemaining = Math.max(0, player.pushAwayCooldownRemaining - dt);
  if (player.grenadeCharging) {
    player.grenadeCharge = Math.min(WORLD.grenadeChargeTime, player.grenadeCharge + dt);
  }

  let moveX = 0;
  let moveY = 0;
  if (input.left) moveX -= 1;
  if (input.right) moveX += 1;
  if (input.up) moveY -= 1;
  if (input.down) moveY += 1;

  if (moveX !== 0 || moveY !== 0) {
    const length = Math.hypot(moveX, moveY);
    moveX /= length;
    moveY /= length;
  }

  const speed = player.baseSpeed * player.speedMultiplier;
  player.x = clamp(player.x + moveX * speed * dt, player.radius, WORLD.width - player.radius);
  player.y = clamp(player.y + moveY * speed * dt, player.radius, WORLD.height - player.radius);

  if (input.firing) {
    fireBullet();
  }

  if (player.mannequinStage > 0 && state.phase !== "ended") {
    player.mannequinElapsed += dt;
    if (player.mannequinElapsed >= WORLD.mannequinDeadline) {
      finishGame("timer_mannequin");
    }
  }

  if (state.healBottle && distance(player, state.healBottle) <= player.radius + state.healBottle.radius) {
    healPlayer();
  }

  if (state.grenadePickup && distance(player, state.grenadePickup) <= player.radius + state.grenadePickup.radius) {
    if (player.grenadeCount < WORLD.grenadeMax) {
      player.grenadeCount += 1;
      state.grenadePickup = null;
      state.grenadePickupTimer = WORLD.grenadePickupInterval;
      setToast(`Picked up a grenade. ${player.grenadeCount}/${WORLD.grenadeMax} carried.`, 1.8);
    }
  }

  const room = getCurrentRoom();
  const extractionActive = room.extractionActive;
  const insideZone = extractionActive ? insideExitDoor(player) : false;
  if (extractionActive && insideZone && state.phase !== "ended") {
    state.phase = "extracting";
    player.extractionHold = Math.min(WORLD.extractionHoldRequired, player.extractionHold + dt);
    if (player.extractionHold >= WORLD.extractionHoldRequired) {
      finishGame("escaped");
    }
  } else {
    if (state.phase === "extracting") {
      state.phase = "finale";
    }
    player.extractionHold = Math.max(0, player.extractionHold - dt * 1.35);
  }

  const exitTrigger = getExitTriggerRect();
  if (!extractionActive && state.roomExitUnlocked && exitTrigger && insideRect(player, exitTrigger)) {
    advanceRoom();
  }
}

function updateEnemies(dt) {
  for (const enemy of state.enemies) {
    enemy.stunRemaining = Math.max(0, (enemy.stunRemaining || 0) - dt);
    enemy.knockbackVX = (enemy.knockbackVX || 0) * Math.max(0, 1 - dt * 6.5);
    enemy.knockbackVY = (enemy.knockbackVY || 0) * Math.max(0, 1 - dt * 6.5);
    enemy.x = clamp(enemy.x + (enemy.knockbackVX || 0) * dt, enemy.radius, WORLD.width - enemy.radius);
    enemy.y = clamp(enemy.y + (enemy.knockbackVY || 0) * dt, enemy.radius, WORLD.height - enemy.radius);
    if (enemy.stunRemaining > 0) {
      separateCircles(state.player, enemy, 0.25, 0.75);
      continue;
    }

    const angle = angleTo(enemy, state.player);
    enemy.wobble += dt * 4;
    enemy.x += Math.cos(angle) * enemy.speed * dt + Math.cos(enemy.wobble) * 4 * dt;
    enemy.y += Math.sin(angle) * enemy.speed * dt + Math.sin(enemy.wobble * 0.8) * 4 * dt;

    if (separateCircles(state.player, enemy, 0.18, 0.82)) {
      applyEnemyTouch();
    }
  }

  for (let index = 0; index < state.enemies.length; index += 1) {
    for (let otherIndex = index + 1; otherIndex < state.enemies.length; otherIndex += 1) {
      separateCircles(state.enemies[index], state.enemies[otherIndex], 0.5, 0.5);
    }
  }
}

function explodeGrenade(grenade) {
  let hits = 0;
  for (const enemy of state.enemies) {
    const blastDistance = distance(grenade, enemy);
    if (blastDistance <= WORLD.grenadeCoreRadius) {
      damageEnemy(enemy, enemy.hp);
      enemy.stunRemaining = Math.max(enemy.stunRemaining || 0, 0.45);
      hits += 1;
    } else if (blastDistance <= WORLD.grenadeBlastRadius) {
      damageEnemy(enemy, WORLD.grenadeDamage);
      const distanceRatio = 1 - clamp((blastDistance - WORLD.grenadeCoreRadius) / Math.max(1, WORLD.grenadeBlastRadius - WORLD.grenadeCoreRadius), 0, 1);
      const shoveForce = 220 + distanceRatio * 180;
      shoveEnemy(enemy, grenade, shoveForce);
      enemy.stunRemaining = Math.max(enemy.stunRemaining || 0, 0.45);
      applyGrenadeCollisionSplash(enemy, grenade, shoveForce);
      hits += 1;
    }
  }
  state.explosions.push({
    x: grenade.x,
    y: grenade.y,
    radius: 0,
    coreRadius: 0,
    maxCoreRadius: WORLD.grenadeCoreRadius,
    maxRadius: WORLD.grenadeBlastRadius,
    life: 0.42,
    maxLife: 0.42,
    sparks: Array.from({ length: 12 }, (_, index) => {
      const angle = (Math.PI * 2 * index) / 12 + randomRange(-0.16, 0.16);
      const speed = randomRange(70, 180);
      return {
        x: grenade.x,
        y: grenade.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: randomRange(0.16, 0.34),
        maxLife: randomRange(0.16, 0.34),
        size: randomRange(2, 5),
      };
    }),
  });
  setToast(hits > 0 ? `Grenade blast hits ${hits} mannequin${hits === 1 ? "" : "s"}.` : "Grenade explodes harmlessly.", 1.6);
}

function updateBullets(dt) {
  for (const bullet of state.bullets) {
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;
    bullet.life -= dt;
  }

  const survivors = [];
  for (const bullet of state.bullets) {
    let hit = false;
    for (const enemy of state.enemies) {
      if (distance(bullet, enemy) <= bullet.radius + enemy.radius) {
        enemy.hp -= 1;
        hit = true;
        if (enemy.hp <= 0) {
          state.totalKills += 1;
          enemy.dead = true;
        }
        break;
      }
    }

    const insideBounds = bullet.x > -20 && bullet.x < WORLD.width + 20 && bullet.y > -20 && bullet.y < WORLD.height + 20;
    if (!hit && bullet.life > 0 && insideBounds) {
      survivors.push(bullet);
    }
  }

  state.bullets = survivors;
  state.enemies = state.enemies.filter((enemy) => !enemy.dead);
}

function updateGrenades(dt) {
  const active = [];
  for (const grenade of state.grenades) {
    grenade.x += grenade.vx * dt;
    grenade.y += grenade.vy * dt;
    grenade.vx *= 0.985;
    grenade.vy *= 0.985;
    grenade.fuse -= dt;

    grenade.x = clamp(grenade.x, grenade.radius, WORLD.width - grenade.radius);
    grenade.y = clamp(grenade.y, grenade.radius, WORLD.height - grenade.radius);

    let hitEnemy = false;
    for (const enemy of state.enemies) {
      if (distance(grenade, enemy) <= grenade.radius + enemy.radius) {
        hitEnemy = true;
        break;
      }
    }

    const distanceTravelled = Math.hypot(grenade.x - grenade.startX, grenade.y - grenade.startY);

    if (hitEnemy || distanceTravelled >= grenade.maxTravelDistance || grenade.fuse <= 0) {
      explodeGrenade(grenade);
    } else {
      active.push(grenade);
    }
  }
  state.grenades = active;
  state.enemies = state.enemies.filter((enemy) => !enemy.dead);
}

function updateExplosions(dt) {
  const active = [];
  for (const explosion of state.explosions) {
    explosion.life -= dt;
    const progress = 1 - Math.max(0, explosion.life) / explosion.maxLife;
    explosion.radius = explosion.maxRadius * progress;
    explosion.coreRadius = explosion.maxCoreRadius * Math.min(1, progress * 1.25);
    for (const spark of explosion.sparks) {
      spark.life -= dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.vx *= 0.94;
      spark.vy *= 0.94;
    }
    explosion.sparks = explosion.sparks.filter((spark) => spark.life > 0);
    if (explosion.life > 0) {
      active.push(explosion);
    }
  }
  state.explosions = active;
}

function updateSpawns(dt) {
  const room = getCurrentRoom();
  state.spawnCooldown -= dt;
  state.grenadePickupTimer -= dt;
  const desiredEnemies = room.desiredEnemiesBase
    + Math.floor(state.roomElapsed / 26) * room.desiredEnemyRamp
    + (state.phase === "extracting" ? 2 : 0);
  if (state.spawnCooldown <= 0 && state.enemies.length < desiredEnemies) {
    spawnEnemy();
    state.spawnCooldown = randomRange(room.spawnInterval[0], room.spawnInterval[1]);
  }

  if (state.player.mannequinStage > 0 && !state.healBottle) {
    spawnHealBottle();
  } else if (state.player.mannequinStage <= 0) {
    state.healBottle = null;
  }

  if (!state.grenadePickup && state.player.grenadeCount < WORLD.grenadeMax && state.grenadePickupTimer <= 0) {
    spawnGrenadePickup();
    if (state.grenadePickup) {
      state.grenadePickupTimer = WORLD.grenadePickupInterval;
    }
  }
}

function setupRoom(index, transitionText = null) {
  const room = ROOM_SEQUENCE[index];
  const player = state.player;

  state.currentRoomIndex = index;
  state.roomElapsed = 0;
  state.roomExitUnlocked = false;
  state.currentRoomLayout = createRoomLayout(index, room);
  state.phase = room.extractionActive ? "finale" : "survival";
  state.spawnCooldown = 0.75;
  state.enemies = [];
  state.bullets = [];
  state.grenades = [];
  state.explosions = [];
  state.healBottle = null;
  state.grenadePickup = null;
  state.grenadePickupTimer = WORLD.grenadePickupInterval;
  player.extractionHold = 0;
  player.touchCooldown = 0;
  player.fireCooldown = 0;
  player.x = room.playerSpawn.x;
  player.y = room.playerSpawn.y;

  for (let i = 0; i < room.initialEnemies; i += 1) {
    spawnEnemy();
  }

  if (player.mannequinStage > 0) {
    spawnHealBottle();
  }

  if (transitionText) {
    setToast(transitionText, 2.8);
  }
}

function advanceRoom() {
  if (state.currentRoomIndex >= ROOM_SEQUENCE.length - 1) {
    return;
  }

  const nextIndex = state.currentRoomIndex + 1;
  const nextRoom = ROOM_SEQUENCE[nextIndex];
  addTransformationLog(`Route secured. You break into ${nextRoom.name}.`);
  setupRoom(nextIndex, `Room clear. Entering ${nextRoom.name}.`);
}

function finishGame(reason) {
  if (state.phase === "ended") return;
  state.phase = "ended";
  const player = state.player;
  const escaped = reason === "escaped";
  const identity = escaped ? (player.mannequinStage >= BODY_PARTS.length ? "Mannequin" : getIdentityLabel(player)) : (reason === "full_mannequin" || reason === "timer_mannequin" ? "Mannequin" : getIdentityLabel(player));
  const transformPercent = getTransformationPercent(player);
  const timeSurvived = formatTime(state.elapsed);
  const remainingTimer = player.mannequinStage > 0 ? formatTime(WORLD.mannequinDeadline - player.mannequinElapsed) : "Unused";

  let title = "Escape Complete";
  let tag = "Escaped";
  let description = "You made it out of the showroom district before the horde could finish you.";

  if (reason === "full_mannequin") {
    title = "Full Conversion";
    tag = "Game Over";
    description = "The last remaining human parts hardened into mannequin plastic. You joined the horde.";
    addTransformationLog("Full mannequin conversion complete. Your human form is lost.");
  } else if (reason === "timer_mannequin") {
    title = "Time Ran Out";
    tag = "Game Over";
    description = "The mannequin curse finished cooking inside you when the 60-second timer expired.";
    addTransformationLog("The mannequin timer expired and the final conversion completed.");
  } else if (reason === "caught") {
    title = "Overrun";
    tag = "Game Over";
    description = "The horde closed in and overwhelmed you.";
  } else if (reason === "escaped") {
    description = "Extraction held long enough for you to escape the district and learn what the ordeal left behind.";
    addTransformationLog("You held extraction long enough to escape the district.");
  }

  state.summary = {
    tag,
    title,
    description,
    stats: [
      { label: "Final State", value: identity },
      { label: "Transformation", value: `${transformPercent}%` },
      { label: "Body Status", value: player.feminization >= 1 ? "Female body achieved" : player.feminization > 0 ? `Female shift ${Math.round(player.feminization * 100)}%` : "Male" },
      { label: "Mannequin Parts", value: `${player.mannequinStage}/${BODY_PARTS.length}` },
      { label: "Time Survived", value: timeSurvived },
      { label: "Rooms Cleared", value: `${Math.min(state.currentRoomIndex + (reason === "escaped" ? 1 : 0), ROOM_SEQUENCE.length)}/${ROOM_SEQUENCE.length}` },
      { label: "Conversion Timer", value: remainingTimer },
      { label: "Mannequins Shattered", value: String(state.totalKills) },
      { label: "Shots Fired", value: String(state.totalShots) },
    ],
  };

  showOverlay();
}

function showOverlay() {
  const summary = state.summary;
  if (!summary) return;
  ui.overlayTag.textContent = summary.tag;
  ui.overlayTitle.textContent = summary.title;
  ui.overlayDescription.textContent = summary.description;
  ui.overlayStats.innerHTML = summary.stats.map((entry) => `
    <div class="overlay-stat">
      <span>${entry.label}</span>
      <strong>${entry.value}</strong>
    </div>
  `).join("");
  ui.overlay.classList.remove("hidden");
}

function resetGame(startRoomIndex = getSelectedDebugRoomIndex()) {
  state = createInitialState();
  isPaused = false;
  setupRoom(startRoomIndex);
  ui.overlay.classList.add("hidden");
  ui.pauseOverlay.classList.add("hidden");
  if (startRoomIndex === 0) {
    addTransformationLog(`You begin the run in ${getCurrentRoom().name}.`);
    setToast("Break through the rooms and reach the final exit.", 3);
  } else {
    addTransformationLog(`Debug start: ${getCurrentRoom().name}.`);
    setToast(`Starting from ${getCurrentRoom().name}.`, 2.4);
  }
}

function updateHud() {
  const player = state.player;
  const room = getCurrentRoom();
  const identity = getIdentityLabel(player);
  const transformPercent = getTransformationPercent(player);
  const malePercent = Math.round((1 - Math.min(1, player.feminization)) * 100);
  const femalePercent = Math.round(player.feminization * 100);
  const mannequinPercent = Math.round((player.mannequinStage / BODY_PARTS.length) * 100);
  const extractionActive = room.extractionActive;
  const roomTimeRemaining = room.duration === null ? null : Math.max(0, room.duration - state.roomElapsed);

  ui.escapeTimer.textContent = roomTimeRemaining === null ? "Finale" : formatTime(roomTimeRemaining);
  ui.conversionTimer.textContent = player.mannequinStage > 0
    ? formatTime(WORLD.mannequinDeadline - player.mannequinElapsed)
    : "Safe";
  ui.roomName.textContent = `${state.currentRoomIndex + 1}. ${room.name}`;
  ui.roomObjective.textContent = !room.extractionActive && state.roomExitUnlocked
    ? "The timer is done. The exit door is open."
    : room.objective;
  ui.identityState.textContent = identity;
  ui.identityNote.textContent =
    identity === "Male" ? "No transformation yet."
      : identity === "Changing" ? "Your body is transitioning under repeated contact."
        : identity === "Female" ? "Further touches mannequinize body parts."
          : "Your human form has been lost.";
  ui.transformValue.textContent = `${transformPercent}%`;
  ui.extractionHoldValue.textContent = `${player.extractionHold.toFixed(1)}s`;
  ui.pushAwayStatus.textContent = player.pushAwayCooldownRemaining > 0
    ? `${player.pushAwayCooldownRemaining.toFixed(1)}s`
    : "Ready";
  ui.pushAwayNote.textContent = player.pushAwayCooldownRemaining > 0
    ? "Cooldown active. Use it when mannequins pin you."
    : "Repels nearby mannequins. Press Q or use the button.";
  ui.pushAwayButton.disabled = player.pushAwayCooldownRemaining > 0 || state.phase === "ended";
  ui.grenadeCount.textContent = `${player.grenadeCount} / ${WORLD.grenadeMax}`;
  ui.grenadeNote.textContent = player.grenadeCharging
    ? `Charging throw: ${Math.round((player.grenadeCharge / WORLD.grenadeChargeTime) * 100)}%`
    : state.grenadePickup
      ? "A grenade pickup is on the field. Hold E to charge a throw."
      : player.grenadeCount > 0
        ? "Hold E to charge grenade distance, then release to throw."
        : "No grenades left. Another pickup may appear soon.";
  ui.grenadeButton.disabled = player.grenadeCount <= 0 || state.phase === "ended";
  ui.extractionHoldNote.textContent = !extractionActive
    ? "Locked until you reach the final room."
    : state.phase === "extracting"
      ? "Hold at the final exit door to complete your escape."
      : "Reach the final exit door and hold for 4 seconds.";
  if (!extractionActive) {
    ui.escapeNote.textContent = state.roomExitUnlocked
      ? `Room ${state.currentRoomIndex + 1} clear. Rush through the open door.`
      : `Room ${state.currentRoomIndex + 1} of ${ROOM_SEQUENCE.length}. Survive until the door unlocks.`;
  } else if (state.phase === "extracting") {
    ui.escapeNote.textContent = "Final exit in progress. Stay in the doorway.";
  } else {
    ui.escapeNote.textContent = "Final exit is live. Reach the door and hold.";
  }
  ui.maleBar.style.width = `${malePercent}%`;
  ui.femaleBar.style.width = `${femalePercent}%`;
  ui.mannequinBar.style.width = `${mannequinPercent}%`;

  if (player.parts.length === 0) {
    ui.penaltyList.innerHTML = "<li>No penalties active.</li>";
    ui.penaltyCount.textContent = "0 active";
  } else {
    ui.penaltyCount.textContent = `${player.parts.length} active`;
    ui.penaltyList.innerHTML = player.parts.map((key) => {
      const part = BODY_PARTS.find((entry) => entry.key === key);
      if (!part) {
        return "<li>Unknown transformation effect.</li>";
      }
      return `<li><strong>${part.shortLabel || part.label}</strong><span>${part.impact}</span></li>`;
    }).join("");
  }

  if (state.transformationLog.length === 0) {
    ui.transformationLog.innerHTML = "<li>No transformation events yet.</li>";
  } else {
    ui.transformationLog.innerHTML = state.transformationLog.map((entry) => `
      <li>
        <span class="event-time">${entry.timestamp}</span>
        <span class="event-text">${entry.message}</span>
      </li>
    `).join("");
  }

  if (state.toastTimer <= 0) {
    ui.toast.textContent = "";
  }
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, WORLD.width, WORLD.height);
  gradient.addColorStop(0, "#182532");
  gradient.addColorStop(1, "#0b1118");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.045)";
  ctx.lineWidth = 1;
  for (let x = 0; x < WORLD.width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, WORLD.height);
    ctx.stroke();
  }
  for (let y = 0; y < WORLD.height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WORLD.width, y);
    ctx.stroke();
  }
  ctx.restore();

  drawRoomShell();
}

function drawRoomShell() {
  const wall = WORLD.wallThickness;
  const spawnDoors = state.currentRoomLayout?.spawnDoors || [];
  const exitDoor = state.currentRoomLayout?.exitDoor;

  ctx.save();
  ctx.fillStyle = "#24303d";
  ctx.fillRect(0, 0, WORLD.width, wall);
  ctx.fillRect(0, WORLD.height - wall, WORLD.width, wall);
  ctx.fillRect(0, 0, wall, WORLD.height);
  ctx.fillRect(WORLD.width - wall, 0, wall, WORLD.height);

  for (const opening of spawnDoors) {
    const rect = getOpeningRect(opening);
    drawSlidingDoor(rect, opening.side, opening.openAmount || 0, {
      frame: "rgba(206, 224, 240, 0.26)",
      panel: "rgba(91, 103, 118, 0.96)",
      seam: "rgba(16, 20, 28, 0.9)",
      opening: "rgba(8, 12, 18, 0.96)",
      lineWidth: 2,
    });
  }

  if (exitDoor) {
    drawExitDoor(exitDoor);
  }
  ctx.restore();
}

function drawSlidingDoor(rect, side, openAmount, palette) {
  const horizontalDoor = side === "top" || side === "bottom";
  const clampedOpen = clamp(openAmount, 0, 1);
  const openingWidth = horizontalDoor ? rect.width : rect.height;
  const openingDepth = horizontalDoor ? rect.height : rect.width;
  const gapSize = openingWidth * 0.46 * clampedOpen;
  const leafTravel = gapSize * 0.5;

  ctx.save();
  ctx.fillStyle = palette.opening;
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);

  if (horizontalDoor) {
    const innerY = rect.y + 3;
    const innerHeight = Math.max(4, openingDepth - 6);
    const halfLeaf = (openingWidth - 16) / 2;
    const leafWidth = Math.max(10, halfLeaf - leafTravel);

    ctx.fillStyle = palette.panel;
    ctx.fillRect(rect.x + 8, innerY, leafWidth, innerHeight);
    ctx.fillRect(rect.x + rect.width - 8 - leafWidth, innerY, leafWidth, innerHeight);
  } else {
    const innerX = rect.x + 3;
    const innerWidth = Math.max(4, openingDepth - 6);
    const halfLeaf = (openingWidth - 16) / 2;
    const leafHeight = Math.max(10, halfLeaf - leafTravel);

    ctx.fillStyle = palette.panel;
    ctx.fillRect(innerX, rect.y + 8, innerWidth, leafHeight);
    ctx.fillRect(innerX, rect.y + rect.height - 8 - leafHeight, innerWidth, leafHeight);
  }

  if (clampedOpen < 0.08) {
    ctx.strokeStyle = palette.seam;
    ctx.lineWidth = 2;
    if (horizontalDoor) {
      ctx.beginPath();
      ctx.moveTo(rect.x + rect.width / 2, rect.y + 4);
      ctx.lineTo(rect.x + rect.width / 2, rect.y + rect.height - 4);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(rect.x + 4, rect.y + rect.height / 2);
      ctx.lineTo(rect.x + rect.width - 4, rect.y + rect.height / 2);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = palette.frame;
  ctx.lineWidth = palette.lineWidth;
  ctx.strokeRect(rect.x + 2, rect.y + 2, rect.width - 4, rect.height - 4);
  ctx.restore();
}

function drawExitDoor(opening) {
  const rect = getOpeningRect(opening);
  const pulse = 0.55 + Math.sin(state.elapsed * 4.2) * 0.45;
  const room = getCurrentRoom();
  const countdown = room.duration === null
    ? ""
    : formatTime(Math.max(0, room.duration - state.roomElapsed));
  const label = room.extractionActive
    ? (state.phase === "extracting" ? "HOLD EXIT" : "FINAL EXIT")
    : (state.roomExitUnlocked ? "EXIT OPEN" : `EXIT ${countdown}`);

  ctx.save();
  drawSlidingDoor(rect, opening.side, opening.openAmount || 0, {
    frame: state.roomExitUnlocked ? `rgba(116, 213, 255, ${0.74 + pulse * 0.16})` : `rgba(255, 211, 111, ${0.42 + pulse * 0.28})`,
    panel: "rgba(92, 111, 128, 0.96)",
    seam: "rgba(16, 20, 28, 0.95)",
    opening: "rgba(8, 12, 18, 0.96)",
    lineWidth: 3,
  });

  ctx.fillStyle = state.roomExitUnlocked ? "#a7e9ff" : "#ffe5a6";
  if (room.extractionActive) {
    ctx.fillStyle = state.phase === "extracting" ? "#a7e9ff" : "#ffe5a6";
  }
  ctx.font = "bold 16px Segoe UI";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  let labelX = rect.x + rect.width / 2;
  let labelY = rect.y + rect.height / 2;
  if (opening.side === "top") {
    labelY = rect.y + 52;
  } else if (opening.side === "bottom") {
    labelY = rect.y - 24;
  } else if (opening.side === "left") {
    labelX = rect.x + rect.width + 74;
  } else if (opening.side === "right") {
    labelX = rect.x - 74;
  }

  ctx.fillText(label, labelX, labelY);
  ctx.restore();
}

function drawExtractionZone() {
  return;
}

function drawHealBottle() {
  if (!state.healBottle) return;
  const bottle = state.healBottle;
  state.healBottlePulse += 0.04;
  const glow = 18 + Math.sin(state.healBottlePulse) * 3;
  ctx.save();
  ctx.fillStyle = "rgba(153, 246, 180, 0.18)";
  ctx.beginPath();
  ctx.arc(bottle.x, bottle.y, bottle.radius + glow, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#9bf5b1";
  ctx.beginPath();
  ctx.arc(bottle.x, bottle.y, bottle.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#eafff1";
  ctx.fillRect(bottle.x - 4, bottle.y - 16, 8, 12);
  ctx.restore();
}

function drawGrenadePickup() {
  if (!state.grenadePickup) return;
  const pickup = state.grenadePickup;
  ctx.save();
  ctx.fillStyle = "rgba(255, 211, 111, 0.16)";
  ctx.beginPath();
  ctx.arc(pickup.x, pickup.y, pickup.radius + 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffd36f";
  ctx.beginPath();
  ctx.arc(pickup.x, pickup.y, pickup.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3d2a14";
  ctx.fillRect(pickup.x - 3, pickup.y - 10, 6, 7);
  ctx.restore();
}

function drawPlayer() {
  const player = state.player;
  const facing = angleTo(player, { x: input.pointerX, y: input.pointerY });
  const femaleBlend = player.feminization;
  const mannequinBlend = player.mannequinStage / BODY_PARTS.length;
  const bodyColor = `rgb(${Math.round(102 + femaleBlend * 120 + mannequinBlend * 45)}, ${Math.round(213 - mannequinBlend * 20)}, ${Math.round(255 - femaleBlend * 80 - mannequinBlend * 50)})`;

  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(facing);
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(4, -5, 14, 10);
  ctx.restore();
}

function drawEnemy(enemy) {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.fillStyle = "#f3e4db";
  ctx.beginPath();
  ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(120, 86, 98, 0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-7, -5);
  ctx.lineTo(-1, -1);
  ctx.moveTo(7, -5);
  ctx.lineTo(1, -1);
  ctx.moveTo(-6, 7);
  ctx.quadraticCurveTo(0, 10, 6, 7);
  ctx.stroke();

  for (let i = 0; i < enemy.hp; i += 1) {
    ctx.fillStyle = "#ff8d71";
    ctx.fillRect(-10 + i * 7, -26, 5, 5);
  }
  ctx.restore();
}

function drawBullet(bullet) {
  ctx.save();
  ctx.fillStyle = "#ffd36f";
  ctx.beginPath();
  ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGrenade(grenade) {
  ctx.save();
  ctx.fillStyle = "#ffb067";
  ctx.beginPath();
  ctx.arc(grenade.x, grenade.y, grenade.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff0df";
  ctx.fillRect(grenade.x - 2, grenade.y - 8, 4, 4);
  ctx.restore();
}

function drawExplosion(explosion) {
  const alpha = Math.max(0, explosion.life / explosion.maxLife);
  const progress = 1 - alpha;
  ctx.save();
  const coreRadius = Math.max(8, explosion.coreRadius);
  const flash = ctx.createRadialGradient(
    explosion.x,
    explosion.y,
    0,
    explosion.x,
    explosion.y,
    Math.max(coreRadius, explosion.radius)
  );
  flash.addColorStop(0, `rgba(255, 248, 228, ${0.95 * alpha})`);
  flash.addColorStop(0.28, `rgba(255, 205, 112, ${0.72 * alpha})`);
  flash.addColorStop(0.7, `rgba(255, 137, 76, ${0.22 * alpha})`);
  flash.addColorStop(1, "rgba(255, 137, 76, 0)");
  ctx.fillStyle = flash;
  ctx.beginPath();
  ctx.arc(explosion.x, explosion.y, Math.max(coreRadius, explosion.radius * 0.78), 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = `rgba(255, 223, 145, ${0.95 * alpha})`;
  ctx.lineWidth = 7 * alpha + 1.5;
  ctx.beginPath();
  ctx.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `rgba(255, 248, 228, ${0.92 * alpha})`;
  ctx.lineWidth = 4 * alpha + 1;
  ctx.beginPath();
  ctx.arc(explosion.x, explosion.y, coreRadius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `rgba(255, 246, 220, ${0.55 * alpha})`;
  ctx.lineWidth = 2.5 * alpha + 0.5;
  ctx.beginPath();
  ctx.arc(explosion.x, explosion.y, Math.max(4, explosion.radius * (0.52 + progress * 0.08)), 0, Math.PI * 2);
  ctx.stroke();

  for (const spark of explosion.sparks) {
    const sparkAlpha = Math.max(0, spark.life / spark.maxLife) * alpha;
    ctx.fillStyle = `rgba(255, 230, 170, ${sparkAlpha})`;
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, spark.size * sparkAlpha, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function render() {
  drawBackground();
  drawExtractionZone();
  drawHealBottle();
  drawGrenadePickup();

  for (const bullet of state.bullets) {
    drawBullet(bullet);
  }

  for (const grenade of state.grenades) {
    drawGrenade(grenade);
  }

  for (const explosion of state.explosions) {
    drawExplosion(explosion);
  }

  for (const enemy of state.enemies) {
    drawEnemy(enemy);
  }

  drawPlayer();
}

function update(dt) {
  if (isPaused) {
    updateHud();
    render();
    return;
  }

  if (state.phase === "ended") {
    updateHud();
    render();
    return;
  }

  state.elapsed += dt;
  state.roomElapsed += dt;
  state.toastTimer = Math.max(0, state.toastTimer - dt);
  const spawnDoors = state.currentRoomLayout?.spawnDoors || [];
  for (const door of spawnDoors) {
    const targetOpen = door.isOpen ? 1 : 0;
    door.openAmount = clamp(door.openAmount + (targetOpen - door.openAmount) * Math.min(1, dt * 7.5), 0, 1);
  }
  if (state.currentRoomLayout?.exitDoor) {
    const exitDoor = state.currentRoomLayout.exitDoor;
    const targetOpen = state.roomExitUnlocked ? 1 : 0;
    exitDoor.openAmount = clamp(exitDoor.openAmount + (targetOpen - exitDoor.openAmount) * Math.min(1, dt * 7.5), 0, 1);
  }
  const room = getCurrentRoom();
  const newlyOpenedDoors = (state.currentRoomLayout?.spawnDoors || []).filter((door) => !door.isOpen && state.roomElapsed >= door.opensAt);
  for (const door of newlyOpenedDoors) {
    door.isOpen = true;
  }
  if (newlyOpenedDoors.length > 0) {
    setToast(
      newlyOpenedDoors.length === 1
        ? "Another mannequin door slides open."
        : `${newlyOpenedDoors.length} mannequin doors slide open.`,
      1.9
    );
  }
  if (!room.extractionActive && !state.roomExitUnlocked && room.duration !== null && state.roomElapsed >= room.duration) {
    state.roomExitUnlocked = true;
    setToast("Door unlocked. Run through it to reach the next room.", 2.8);
    addTransformationLog(`The exit door in ${room.name} unlocks.`);
  }
  updateSpawns(dt);
  updatePlayer(dt);
  updateEnemies(dt);
  updateBullets(dt);
  updateGrenades(dt);
  updateExplosions(dt);
  updateHud();

  render();
}

function frame(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  requestAnimationFrame(frame);
}

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" || event.key === "Esc") {
    event.preventDefault();
    togglePause();
    return;
  }

  if (isPaused) {
    return;
  }

  if (event.key === "w" || event.key === "ArrowUp") input.up = true;
  if (event.key === "s" || event.key === "ArrowDown") input.down = true;
  if (event.key === "a" || event.key === "ArrowLeft") input.left = true;
  if (event.key === "d" || event.key === "ArrowRight") input.right = true;
  if (event.key === "q" || event.key === "Q") {
    event.preventDefault();
    usePushAway();
  }
  if (event.key === "e" || event.key === "E") {
    event.preventDefault();
    if (!event.repeat) {
      beginGrenadeCharge();
    }
  }
  if (event.key === " " || event.key === "Spacebar") {
    event.preventDefault();
    input.firing = true;
  }
});

window.addEventListener("keyup", (event) => {
  if (isPaused) {
    return;
  }
  if (event.key === "w" || event.key === "ArrowUp") input.up = false;
  if (event.key === "s" || event.key === "ArrowDown") input.down = false;
  if (event.key === "a" || event.key === "ArrowLeft") input.left = false;
  if (event.key === "d" || event.key === "ArrowRight") input.right = false;
  if (event.key === "e" || event.key === "E") {
    releaseGrenadeCharge();
  }
  if (event.key === " " || event.key === "Spacebar") input.firing = false;
});

canvas.addEventListener("mousemove", (event) => {
  if (isPaused) {
    return;
  }
  const rect = canvas.getBoundingClientRect();
  input.pointerX = ((event.clientX - rect.left) / rect.width) * canvas.width;
  input.pointerY = ((event.clientY - rect.top) / rect.height) * canvas.height;
});

canvas.addEventListener("mousedown", (event) => {
  if (isPaused) {
    return;
  }
  const rect = canvas.getBoundingClientRect();
  event.preventDefault();
  input.pointerX = ((event.clientX - rect.left) / rect.width) * canvas.width;
  input.pointerY = ((event.clientY - rect.top) / rect.height) * canvas.height;
  input.firing = true;
});

window.addEventListener("mouseup", () => {
  input.firing = false;
});

ui.restartButton.addEventListener("click", () => {
  resetGame();
});

ui.debugRestartButton.addEventListener("click", () => {
  resetGame(getSelectedDebugRoomIndex());
});

ui.resumeButton.addEventListener("click", () => {
  setPaused(false);
});

ui.pauseRestartButton.addEventListener("click", () => {
  resetGame();
});

ui.pushAwayButton.addEventListener("click", () => {
  usePushAway();
});

ui.grenadeButton.addEventListener("click", () => {
  throwGrenade();
});

populateDebugRoomSelect();
resetGame(0);
requestAnimationFrame(frame);
