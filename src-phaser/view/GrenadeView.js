export class GrenadeView {
  constructor(scene) {
    this.scene = scene;
    this.spritesById = new Map();
  }

  sync(grenades) {
    const activeIds = new Set(grenades.map((grenade) => grenade.id));

    for (const [id, sprite] of this.spritesById.entries()) {
      if (!activeIds.has(id)) {
        sprite.destroy();
        this.spritesById.delete(id);
      }
    }

    for (const grenade of grenades) {
      const sprite = this.getOrCreateSprite(grenade);
      sprite.setPosition(grenade.x, grenade.y);
    }
  }

  clear() {
    for (const sprite of this.spritesById.values()) {
      sprite.destroy();
    }
    this.spritesById.clear();
  }

  getOrCreateSprite(grenade) {
    const existing = this.spritesById.get(grenade.id);
    if (existing) {
      return existing;
    }

    const sprite = this.scene.add.circle(grenade.x, grenade.y, grenade.radius, 0xffd36f);
    sprite.setStrokeStyle(2, 0xff9a57);
    this.spritesById.set(grenade.id, sprite);
    return sprite;
  }
}
