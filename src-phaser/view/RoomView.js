import { WORLD } from "../config/constants.js";

export class RoomView {
  constructor(scene) {
    this.scene = scene;
    this.container = scene.add.container(0, 0);
    this.exitDoorParts = null;
  }

  render(layout) {
    this.container.removeAll(true);

    const floor = this.scene.add.rectangle(0, 0, WORLD.width, WORLD.height, 0x141b24)
      .setOrigin(0, 0);
    floor.setStrokeStyle(WORLD.wallThickness, 0x334253);
    this.container.add(floor);

    const innerBounds = this.scene.add.rectangle(
      layout.bounds.x,
      layout.bounds.y,
      layout.bounds.width,
      layout.bounds.height
    )
      .setOrigin(0, 0)
      .setStrokeStyle(2, 0x6f8298, 0.72);
    this.container.add(innerBounds);

    for (const door of layout.spawnDoors) {
      this.renderDoor(door, 0xff8d71, "SPAWN");
    }

    for (const obstacle of layout.obstacles) {
      this.renderObstacle(obstacle);
    }

    this.exitDoorParts = this.renderDoor(layout.exitDoor, 0xffd36f, "LOCKED");
  }

  renderObstacle(obstacle) {
    const color = obstacle.displayColor || 0x4f6070;
    const rect = this.scene.add.rectangle(
      obstacle.x,
      obstacle.y,
      obstacle.width,
      obstacle.height,
      color,
      0.88
    )
      .setOrigin(0, 0)
      .setStrokeStyle(2, 0xb7c6d4, 0.26);

    const topLine = this.scene.add.rectangle(
      obstacle.x + 6,
      obstacle.y + 6,
      Math.max(8, obstacle.width - 12),
      3,
      0xe6eef7,
      0.16
    )
      .setOrigin(0, 0);

    this.container.add([rect, topLine]);
    return { rect, topLine };
  }

  renderDoor(door, color, label) {
    const rect = this.scene.add.rectangle(
      door.rect.x,
      door.rect.y,
      door.rect.width,
      door.rect.height,
      color,
      0.34
    )
      .setOrigin(0, 0)
      .setStrokeStyle(2, color, 0.9);

    const text = this.scene.add.text(
      door.rect.x + door.rect.width / 2,
      door.rect.y + door.rect.height / 2,
      label,
      {
        color: "#f6f2ff",
        fontFamily: "Segoe UI, Verdana, sans-serif",
        fontSize: "13px",
        fontStyle: "700",
      }
    ).setOrigin(0.5);

    if (door.side === "left" || door.side === "right") {
      text.setAngle(-90);
    }

    this.container.add([rect, text]);
    return { rect, text };
  }

  setExitUnlocked(isUnlocked) {
    if (!this.exitDoorParts) {
      return;
    }

    const color = isUnlocked ? 0x74d5ff : 0xffd36f;
    const label = isUnlocked ? "EXIT" : "LOCKED";
    this.exitDoorParts.rect.setFillStyle(color, isUnlocked ? 0.42 : 0.34);
    this.exitDoorParts.rect.setStrokeStyle(2, color, 0.9);
    this.exitDoorParts.text.setText(label);
  }
}
