import Phaser from "phaser";
import { WORLD } from "../config/constants.js";
import { ROOM_SEQUENCE } from "../content/rooms.js";
import { InputBindings } from "../input/bindings.js";
import { createRoomLayout } from "../simulation/roomLayout.js";
import { createRunState } from "../simulation/runState.js";
import { CombatSystem } from "../simulation/systems/combatSystem.js";
import { EnemySystem } from "../simulation/systems/enemySystem.js";
import { GrenadeSystem } from "../simulation/systems/grenadeSystem.js";
import { PickupSystem } from "../simulation/systems/pickupSystem.js";
import { formatRoomTime, RoomSystem } from "../simulation/systems/roomSystem.js";
import { SpawnSystem } from "../simulation/systems/spawnSystem.js";
import { ToolSystem } from "../simulation/systems/toolSystem.js";
import { getTransformationStatus, TransformationSystem } from "../simulation/systems/transformationSystem.js";
import { DebugMenuOverlay } from "../ui/DebugMenuOverlay.js";
import { HudBridge } from "../ui/HudBridge.js";
import { PauseMenuOverlay } from "../ui/PauseMenuOverlay.js";
import { RunSummaryOverlay } from "../ui/RunSummaryOverlay.js";
import { EnemyView } from "../view/EnemyView.js";
import { FxView } from "../view/FxView.js";
import { GrenadeView } from "../view/GrenadeView.js";
import { PickupView } from "../view/PickupView.js";
import { ProjectileView } from "../view/ProjectileView.js";
import { RoomView } from "../view/RoomView.js";

export class RunScene extends Phaser.Scene {
  constructor() {
    super("RunScene");
    this.hud = null;
    this.pauseMenu = null;
    this.debugMenu = null;
    this.player = null;
    this.enemies = [];
    this.projectiles = [];
    this.grenades = [];
    this.enemyView = null;
    this.fxView = null;
    this.grenadeView = null;
    this.pickupView = null;
    this.projectileView = null;
    this.inputBindings = null;
    this.actions = null;
    this.isPaused = false;
    this.isDebugMenuOpen = false;
    this.debugState = {
      godMode: false,
      femaleMode: false,
      unlockDoorsMode: false,
    };
    this.debugToastMessage = "";
    this.debugToastRemaining = 0;
    this.roomLayout = null;
    this.roomView = null;
    this.obstacleBodies = null;
    this.playerObstacleCollider = null;
    this.currentRoom = null;
    this.runState = null;
    this.roomSystem = null;
    this.roomStatus = null;
    this.combatSystem = null;
    this.grenadeSystem = null;
    this.spawnSystem = null;
    this.enemySystem = null;
    this.toolSystem = null;
    this.transformationSystem = null;
    this.pickupSystem = null;
    this.transformationStatus = null;
    this.outcomeOverlay = null;
    this.lastShownOutcome = null;
  }

  create() {
    this.hud = new HudBridge(document);
    this.pauseMenu = new PauseMenuOverlay(document, {
      onResume: () => this.setPaused(false),
      onRestart: () => this.restartSpike(),
    });
    this.debugMenu = new DebugMenuOverlay(document, {
      onApply: (selection) => this.applyDebugSelection(selection),
      onCancel: () => this.closeDebugMenu(),
    });
    this.outcomeOverlay = new RunSummaryOverlay(document, { onRestart: () => this.restartSpike() });
    this.pauseMenu.hide();
    this.debugMenu.hide();
    this.outcomeOverlay.hide();
    this.hud.setStatus("Running");
    this.currentRoom = ROOM_SEQUENCE[0];
    this.runState = createRunState(this.currentRoom, 0);
    this.roomSystem = new RoomSystem(ROOM_SEQUENCE, this.runState);
    this.combatSystem = new CombatSystem();
    this.grenadeSystem = new GrenadeSystem();
    this.spawnSystem = new SpawnSystem();
    this.enemySystem = new EnemySystem();
    this.toolSystem = new ToolSystem();
    this.transformationSystem = new TransformationSystem();
    this.pickupSystem = new PickupSystem();
    this.transformationStatus = this.transformationSystem.update(0, this.runState);
    this.roomStatus = this.roomSystem.getStatus();
    this.roomLayout = createRoomLayout(this.currentRoom);

    this.createRoom();
    this.createPlaceholders();
    this.enemyView = new EnemyView(this);
    this.fxView = new FxView(this);
    this.grenadeView = new GrenadeView(this);
    this.pickupView = new PickupView(this);
    this.projectileView = new ProjectileView(this);
    this.inputBindings = new InputBindings(this);
  }

  update(_time, deltaMs) {
    this.actions = this.inputBindings.update();

    if (this.actions.restartPressed) {
      this.restartSpike();
    }

    if (this.actions.debugPressed) {
      this.openDebugMenu();
    }

    if (this.isDebugMenuOpen) {
      this.player.body.setVelocity(0, 0);
      this.updateHud(deltaMs / 1000);
      return;
    }

    if (this.actions.pausePressed && this.runState.phase !== "ended") {
      this.setPaused(!this.isPaused);
    }

    if (this.isPaused) {
      this.player.body.setVelocity(0, 0);
      this.updateHud(deltaMs / 1000);
      this.pauseMenu.show({ transformationLog: this.runState.transformationLog });
      return;
    }

    if (this.runState.phase === "ended") {
      this.player.body.setVelocity(0, 0);
      this.updateHud(deltaMs / 1000);
      this.syncOutcomeOverlay();
      return;
    }

    this.roomStatus = this.roomSystem.update(deltaMs / 1000);
    this.updateTransformationTimer(deltaMs / 1000);
    if (this.runState.phase === "ended") {
      this.hud.setStatus("Timer Expired");
      this.updateHud(deltaMs / 1000);
      this.syncOutcomeOverlay();
      return;
    }
    this.roomView.setExitUnlocked(this.getEffectiveRoomStatus().exitUnlocked);
    this.updateSpawns(deltaMs / 1000);
    this.updatePlayerMovement(this.actions);
    this.updateTools(deltaMs / 1000);
    this.updateEnemies(deltaMs / 1000);
    this.updateCombat(deltaMs / 1000);
    this.updateGrenades(deltaMs / 1000);
    this.updatePickups(deltaMs / 1000);
    this.advanceRoomIfReady();
    this.updateHud(deltaMs / 1000);
    this.syncOutcomeOverlay();
  }

  createRoom() {
    this.roomView = new RoomView(this);
    this.roomView.render(this.roomLayout);
    this.createObstacleColliders();

    this.physics.world.setBounds(
      this.roomLayout.bounds.x,
      this.roomLayout.bounds.y,
      this.roomLayout.bounds.width,
      this.roomLayout.bounds.height
    );
  }

  createPlaceholders() {
    this.player = this.add.circle(
      this.roomLayout.playerSpawn.x,
      this.roomLayout.playerSpawn.y,
      WORLD.playerRadius,
      0x74d5ff
    );
    this.player.setStrokeStyle(3, 0xd9f5ff);
    this.physics.add.existing(this.player);
    this.player.body.setCircle(WORLD.playerRadius);
    this.player.body.setCollideWorldBounds(true);
    this.createObstacleColliders();

    this.enemies = [];
    this.projectiles = [];
    this.grenades = [];
  }

  updatePlayerMovement(actions) {
    const velocity = new Phaser.Math.Vector2(actions.movement.x, actions.movement.y);
    const effects = this.transformationStatus?.effects || {};

    if (effects.canMove === false) {
      velocity.set(0, 0);
    } else if (velocity.lengthSq() > 0) {
      velocity.normalize().scale(WORLD.playerBaseSpeed * (effects.moveSpeedMultiplier ?? 1));
    }

    this.player.body.setVelocity(velocity.x, velocity.y);
  }

  setPaused(nextPaused) {
    this.isPaused = nextPaused;
    this.player.body.setVelocity(0, 0);
    this.hud.setStatus(this.isPaused ? "Paused" : "Running");
    if (this.isPaused) {
      this.pauseMenu.show({ transformationLog: this.runState.transformationLog });
    } else {
      this.pauseMenu.hide();
    }
  }

  restartSpike() {
    this.setPaused(false);
    this.resetToRoom(0, { resetPlayerState: true });
    this.applyFreshRunDebugModes();
    this.pauseMenu?.hide();
    this.debugMenu?.hide();
    this.isDebugMenuOpen = false;
    this.outcomeOverlay?.hide();
    this.lastShownOutcome = null;
  }

  resetToRoom(roomIndex, { resetPlayerState = false } = {}) {
    this.roomStatus = this.roomSystem.resetToRoom(roomIndex);
    this.currentRoom = ROOM_SEQUENCE[this.runState.currentRoomIndex];
    this.roomLayout = createRoomLayout(this.currentRoom);
    this.roomView.render(this.roomLayout);
    this.createObstacleColliders();
    this.roomView.setExitUnlocked(this.getEffectiveRoomStatus().exitUnlocked);
    this.physics.world.setBounds(
      this.roomLayout.bounds.x,
      this.roomLayout.bounds.y,
      this.roomLayout.bounds.width,
      this.roomLayout.bounds.height
    );
    this.player.setPosition(this.roomLayout.playerSpawn.x, this.roomLayout.playerSpawn.y);
    this.player.body.setVelocity(0, 0);
    this.enemies = [];
    this.projectiles = [];
    this.grenades = [];
    this.spawnSystem.reset();
    this.enemyView.clear();
    this.projectileView.clear();
    this.grenadeView.clear();
    this.runState.pickups.healBottle = null;
    this.runState.pickups.grenade = null;
    this.pickupView.clear();
    if (resetPlayerState) {
      this.runState.phase = "running";
      this.runState.outcome = null;
      this.runState.player.feminization = 0;
      this.runState.player.mannequinStage = 0;
      this.runState.player.mannequinElapsed = 0;
      this.runState.player.touchCooldown = 0;
      this.runState.player.fireCooldown = 0;
      this.runState.player.ammoRemaining = WORLD.bulletMagazineSize;
      this.runState.player.pushAwayCooldownRemaining = 0;
      this.runState.player.grenadeCount = 2;
      this.runState.player.grenadeCharge = 0;
      this.runState.player.grenadeCharging = false;
      this.runState.player.grenadePickupElapsed = 0;
      this.runState.player.parts = [];
      this.runState.transformationLog = [];
      this.runState.totalShots = 0;
      this.runState.totalKills = 0;
      this.runState.totalTransformations = 0;
      this.runState.totalGrenadesUsed = 0;
      this.hud.setStatus("Running");
    }
    this.transformationStatus = this.transformationSystem.update(0, this.runState);
  }

  createObstacleColliders() {
    if (this.playerObstacleCollider) {
      this.playerObstacleCollider.destroy();
      this.playerObstacleCollider = null;
    }

    if (this.obstacleBodies) {
      this.obstacleBodies.clear(true, true);
    }

    this.obstacleBodies = this.physics.add.staticGroup();

    for (const obstacle of this.roomLayout.obstacles || []) {
      const body = this.add.rectangle(
        obstacle.x + obstacle.width / 2,
        obstacle.y + obstacle.height / 2,
        obstacle.width,
        obstacle.height,
        0x000000,
        0
      );
      this.physics.add.existing(body, true);
      this.obstacleBodies.add(body);
    }

    if (this.player) {
      this.playerObstacleCollider = this.physics.add.collider(this.player, this.obstacleBodies);
    }
  }

  updateTransformationTimer(dtSeconds) {
    if (this.debugState.godMode) {
      this.transformationStatus = getTransformationStatus(this.runState.player);
      return;
    }

    this.transformationStatus = this.transformationSystem.update(dtSeconds, this.runState);
  }

  openDebugMenu() {
    this.isDebugMenuOpen = true;
    this.pauseMenu?.hide();
    this.player.body.setVelocity(0, 0);
    this.debugMenu.show({
      roomIndex: this.runState.currentRoomIndex,
      action: "move",
      godMode: this.debugState.godMode,
      femaleMode: this.debugState.femaleMode,
      unlockDoorsMode: this.debugState.unlockDoorsMode,
    });
  }

  closeDebugMenu() {
    this.isDebugMenuOpen = false;
    this.debugMenu?.hide();
  }

  applyDebugSelection(selection) {
    this.debugState.godMode = selection.godMode;
    this.debugState.femaleMode = selection.femaleMode;
    this.debugState.unlockDoorsMode = selection.unlockDoorsMode;
    this.closeDebugMenu();

    if (selection.action === "restart") {
      this.restartAtRoom(selection.roomIndex);
    } else {
      this.moveToRoom(selection.roomIndex);
      this.applyCurrentDebugModes();
    }

    const actionLabel = selection.action === "restart" ? "restarted at" : "moved to";
    const roomName = ROOM_SEQUENCE[selection.roomIndex]?.name || "selected room";
    this.roomView.setExitUnlocked(this.getEffectiveRoomStatus().exitUnlocked);
    this.showDebugMessage(`Debug: ${actionLabel} ${roomName}. God ${selection.godMode ? "on" : "off"}. Female ${selection.femaleMode ? "on" : "off"}. Doors ${selection.unlockDoorsMode ? "unlocked" : "normal"}.`);
  }

  moveToRoom(roomIndex) {
    this.setPaused(false);
    this.runState.phase = "running";
    this.runState.outcome = null;
    this.resetToRoom(roomIndex, { resetPlayerState: false });
    this.outcomeOverlay?.hide();
    this.lastShownOutcome = null;
  }

  restartAtRoom(roomIndex) {
    this.setPaused(false);
    this.resetToRoom(roomIndex, { resetPlayerState: true });
    this.applyFreshRunDebugModes();
    this.outcomeOverlay?.hide();
    this.lastShownOutcome = null;
  }

  applyFreshRunDebugModes() {
    if (this.debugState.femaleMode) {
      this.applyFemaleModeBaseline();
      this.runState.transformationLog.unshift({ message: "Debug: Female mode started this run after feminisation." });
    }

    this.transformationStatus = getTransformationStatus(this.runState.player);
  }

  applyCurrentDebugModes() {
    if (this.debugState.femaleMode && this.runState.player.feminization < 1) {
      this.applyFemaleModeBaseline();
      this.runState.transformationLog.unshift({ message: "Debug: Female mode applied to the current run." });
    }

    this.transformationStatus = getTransformationStatus(this.runState.player);
  }

  applyFemaleModeBaseline() {
    this.runState.player.feminization = 1;
    this.runState.player.mannequinStage = 0;
    this.runState.player.mannequinElapsed = 0;
    this.runState.player.parts = [];
  }

  showDebugMessage(message) {
    this.debugToastMessage = message;
    this.debugToastRemaining = 2.5;
    this.runState.transformationLog.unshift({ message });
  }

  updateSpawns(dtSeconds) {
    const result = this.spawnSystem.update(dtSeconds, {
      room: this.currentRoom,
      roomStatus: this.roomStatus,
      roomLayout: this.roomLayout,
      enemies: this.enemies,
    });
    this.enemies = result.enemies;
    this.enemyView.sync(this.enemies);
  }

  updateTools(dtSeconds) {
    const result = this.toolSystem.update(dtSeconds, {
      actions: this.actions,
      runState: this.runState,
      player: { x: this.player.x, y: this.player.y, radius: WORLD.playerRadius },
      enemies: this.enemies,
    });
    this.enemies = result.enemies;
    this.enemyView.sync(this.enemies);
  }

  updateCombat(dtSeconds) {
    const result = this.combatSystem.update(dtSeconds, {
      actions: this.actions,
      runState: this.runState,
      player: { x: this.player.x, y: this.player.y, radius: WORLD.playerRadius },
      enemies: this.enemies,
      projectiles: this.projectiles,
      roomLayout: this.roomLayout,
      effects: this.transformationStatus?.effects,
    });
    this.enemyView.playHitReactions(result.hitEvents);
    this.fxView.playEnemyHits(result.hitEvents);
    this.enemies = result.enemies;
    this.projectiles = result.projectiles;
    this.enemyView.sync(this.enemies);
    this.projectileView.sync(this.projectiles);
  }

  updateGrenades(dtSeconds) {
    const result = this.grenadeSystem.update(dtSeconds, {
      actions: this.actions,
      runState: this.runState,
      player: { x: this.player.x, y: this.player.y, radius: WORLD.playerRadius },
      enemies: this.enemies,
      grenades: this.grenades,
      effects: this.transformationStatus?.effects,
    });
    this.grenades = result.grenades;
    this.enemyView.playHitReactions(result.hitEvents);
    this.fxView.playEnemyHits(result.hitEvents);
    this.enemies = result.enemies;
    this.grenadeView.sync(this.grenades);
    this.enemyView.sync(this.enemies);
    this.fxView.playGrenadeDetonations(result.detonations);
  }

  updateEnemies(dtSeconds) {
    const playerState = {
      x: this.player.x,
      y: this.player.y,
      radius: WORLD.playerRadius,
    };
    const result = this.enemySystem.update(dtSeconds, {
      enemies: this.enemies,
      player: playerState,
      roomLayout: this.roomLayout,
      separateFromPlayer: this.enemiesTouchingPlayer(),
    });
    this.enemies = result.enemies;
    if (result.player.x !== playerState.x || result.player.y !== playerState.y) {
      this.player.setPosition(result.player.x, result.player.y);
      this.player.body.reset(result.player.x, result.player.y);
    }
    this.enemyView.sync(this.enemies);
  }

  updatePickups(dtSeconds) {
    const result = this.pickupSystem.update({
      dtSeconds,
      runState: this.runState,
      player: { x: this.player.x, y: this.player.y, radius: WORLD.playerRadius },
      roomLayout: this.roomLayout,
    });

    if (result.collectedHealBottle) {
      const healResult = this.transformationSystem.healMannequinPart(this.runState);
      this.transformationStatus = healResult.status;
    }

    this.pickupView.sync(this.runState.pickups);
  }

  enemiesTouchingPlayer() {
    return this.enemies.some((enemy) => {
      const contactDistance = Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y);
      return contactDistance < WORLD.playerRadius + enemy.radius;
    });
  }

  advanceRoomIfReady() {
    const roomStatus = this.getEffectiveRoomStatus();

    if (!roomStatus.exitUnlocked || !this.isPlayerAtExit()) {
      return;
    }

    if (roomStatus.canAdvance) {
      const nextStatus = this.roomSystem.advanceRoom();
      this.setPaused(false);
      this.resetToRoom(nextStatus.roomIndex);
      return;
    }

    this.runState.phase = "ended";
    this.runState.outcome = "escaped";
    this.hud.setStatus("Escaped");
  }

  isPlayerAtExit() {
    const exitDoor = this.roomLayout.exitDoor;
    const openingPadding = WORLD.playerRadius + 2;

    if (exitDoor.side === "left") {
      return this.player.x <= exitDoor.rect.x + exitDoor.rect.width + openingPadding
        && this.player.y >= exitDoor.rect.y - openingPadding
        && this.player.y <= exitDoor.rect.y + exitDoor.rect.height + openingPadding;
    }

    if (exitDoor.side === "top") {
      return this.player.y <= exitDoor.rect.y + exitDoor.rect.height + openingPadding
        && this.player.x >= exitDoor.rect.x - openingPadding
        && this.player.x <= exitDoor.rect.x + exitDoor.rect.width + openingPadding;
    }

    if (exitDoor.side === "bottom") {
      return this.player.y >= exitDoor.rect.y - openingPadding
        && this.player.x >= exitDoor.rect.x - openingPadding
        && this.player.x <= exitDoor.rect.x + exitDoor.rect.width + openingPadding;
    }

    return this.player.x >= exitDoor.rect.x - openingPadding
      && this.player.y >= exitDoor.rect.y - openingPadding
      && this.player.y <= exitDoor.rect.y + exitDoor.rect.height + openingPadding;
  }

  getEffectiveRoomStatus() {
    if (!this.roomStatus || !this.debugState.unlockDoorsMode) {
      return this.roomStatus;
    }

    return {
      ...this.roomStatus,
      objective: "Debug: all doors are unlocked.",
      exitUnlocked: true,
    };
  }

  updateHud(dtSeconds = 0) {
    const isTouchingMannequin = this.enemies.some((enemy) => {
      const contactDistance = Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y);
      return contactDistance <= WORLD.playerRadius + enemy.radius + 1;
    });
    if (isTouchingMannequin && !this.debugState.godMode) {
      const result = this.transformationSystem.applyEnemyTouch(this.runState);
      this.transformationStatus = result.status;
      if (result.changed) {
        this.fxView.playPlayerHit(this.player);
      }
      if (this.runState.phase === "ended") {
        this.hud.setStatus(this.transformationStatus.mannequinTimeRemaining === 0 ? "Timer Expired" : "Converted");
      }
    } else if (isTouchingMannequin && this.debugState.godMode) {
      this.transformationStatus = getTransformationStatus(this.runState.player);
    }

    const roomStatus = this.getEffectiveRoomStatus();

    this.hud.update({
      roomName: roomStatus.roomName,
      roomTimer: formatRoomTime(roomStatus.remainingSeconds),
      roomObjective: formatObjective(roomStatus),
      identity: this.transformationStatus.identity,
      feminization: this.transformationStatus.feminization,
      transformPercent: this.transformationStatus.transformPercent,
      mannequinStage: this.transformationStatus.mannequinStage,
      mannequinPartTotal: this.transformationStatus.mannequinPartTotal,
      mannequinTimer: formatMannequinTime(this.transformationStatus.mannequinTimeRemaining),
      parts: this.transformationStatus.parts,
      healBottleState: this.runState.pickups.healBottle ? "Available" : "None",
      pushAwayState: formatPushAwayState(this.runState.player.pushAwayCooldownRemaining),
      grenadeState: formatGrenadeState(this.runState.player, this.runState.pickups),
      grenadeCount: this.runState.player.grenadeCount,
      ammoRemaining: this.runState.player.ammoRemaining,
      totalShots: this.runState.totalShots,
      totalKills: this.runState.totalKills,
      transformationLog: this.runState.transformationLog,
      playerX: this.player.x,
      playerY: this.player.y,
      pointerX: this.actions.pointer.x,
      pointerY: this.actions.pointer.y,
      isTouchingMannequin,
      godMode: this.debugState.godMode,
    });

    this.updateDebugToast(dtSeconds);
  }

  updateDebugToast(dtSeconds) {
    this.debugToastRemaining = Math.max(0, this.debugToastRemaining - Math.max(0, dtSeconds));
    if (this.debugToastRemaining > 0) {
      this.hud.showToast(this.debugToastMessage);
    }
  }

  syncOutcomeOverlay() {
    if (this.runState.phase !== "ended" || !this.runState.outcome) {
      return;
    }

    if (this.lastShownOutcome === this.runState.outcome) {
      return;
    }

    this.lastShownOutcome = this.runState.outcome;
    this.outcomeOverlay?.show({
      outcome: this.runState.outcome,
      stats: getRunSummaryStats(this.runState),
      transformationLog: this.runState.transformationLog,
    });
  }
}

function getRunSummaryStats(runState) {
  return {
    totalKills: runState.totalKills || 0,
    totalTransformations: runState.totalTransformations || 0,
    totalShots: runState.totalShots || 0,
    totalGrenadesUsed: runState.totalGrenadesUsed || 0,
  };
}

function formatMannequinTime(totalSeconds) {
  if (totalSeconds === null) {
    return "Safe";
  }

  return formatRoomTime(totalSeconds);
}

function formatPushAwayState(cooldownRemaining) {
  return cooldownRemaining > 0 ? `${cooldownRemaining.toFixed(1)}s` : "Ready";
}

function formatGrenadeState(player, pickups) {
  if (player.grenadeCharging) {
    return `${Math.round((player.grenadeCharge / WORLD.grenadeChargeTime) * 100)}%`;
  }

  const pickupNote = pickups.grenade ? " Pickup" : "";
  return `${player.grenadeCount} / ${WORLD.grenadeMax}${pickupNote}`;
}

function formatObjective(roomStatus) {
  if (roomStatus.exitUnlocked) {
    return roomStatus.canAdvance ? "Exit is open." : "Extraction ready.";
  }

  return "Survive until exit opens.";
}
