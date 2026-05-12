import Phaser from "phaser";
import { GAME_CONFIG } from "./config/constants.js";
import { RunScene } from "./scenes/RunScene.js";

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: "game-root",
  width: GAME_CONFIG.width,
  height: GAME_CONFIG.height,
  backgroundColor: "#101820",
  physics: {
    default: "arcade",
    arcade: {
      debug: false,
    },
  },
  scene: [RunScene],
});
