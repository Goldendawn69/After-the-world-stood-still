import Phaser from "phaser";
import { createInitialActions } from "./actions.js";

export class InputBindings {
  constructor(scene) {
    this.scene = scene;
    this.cursors = scene.input.keyboard.createCursorKeys();
    this.keys = scene.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      primaryFire: Phaser.Input.Keyboard.KeyCodes.SPACE,
      pushAway: Phaser.Input.Keyboard.KeyCodes.Q,
      grenade: Phaser.Input.Keyboard.KeyCodes.E,
      pause: Phaser.Input.Keyboard.KeyCodes.ESC,
      restart: Phaser.Input.Keyboard.KeyCodes.DELETE,
    });
    this.actions = createInitialActions();
    this.pending = {
      pushAwayPressed: false,
      grenadePressed: false,
      grenadeReleased: false,
      pausePressed: false,
      restartPressed: false,
      debugPressed: false,
    };

    this.keys.pushAway.on("down", () => {
      this.pending.pushAwayPressed = true;
    });
    this.keys.grenade.on("down", () => {
      this.pending.grenadePressed = true;
    });
    this.keys.grenade.on("up", () => {
      this.pending.grenadeReleased = true;
    });
    this.keys.pause.on("down", () => {
      this.pending.pausePressed = true;
    });
    this.keys.restart.on("down", () => {
      this.pending.restartPressed = true;
    });
    this.scene.input.keyboard.on("keydown", (event) => {
      if (event.code === "NumpadDecimal") {
        this.pending.debugPressed = true;
      }
    });
  }

  update() {
    const actions = createInitialActions();

    if (this.cursors.left.isDown || this.keys.left.isDown) actions.movement.x -= 1;
    if (this.cursors.right.isDown || this.keys.right.isDown) actions.movement.x += 1;
    if (this.cursors.up.isDown || this.keys.up.isDown) actions.movement.y -= 1;
    if (this.cursors.down.isDown || this.keys.down.isDown) actions.movement.y += 1;

    const pointer = this.scene.input.activePointer;
    actions.pointer.x = pointer.worldX;
    actions.pointer.y = pointer.worldY;
    actions.pointer.isDown = pointer.isDown;
    actions.primaryFire = pointer.isDown || this.keys.primaryFire.isDown;
    actions.pushAwayPressed = this.consumePending("pushAwayPressed");
    actions.grenadePressed = this.consumePending("grenadePressed");
    actions.grenadeHeld = this.keys.grenade.isDown;
    actions.grenadeReleased = this.consumePending("grenadeReleased");
    actions.pausePressed = this.consumePending("pausePressed");
    actions.restartPressed = this.consumePending("restartPressed");
    actions.debugPressed = this.consumePending("debugPressed");

    this.actions = actions;
    return actions;
  }

  getActions() {
    return this.actions;
  }

  consumePending(actionName) {
    const wasPending = this.pending[actionName];
    this.pending[actionName] = false;
    return wasPending;
  }
}
