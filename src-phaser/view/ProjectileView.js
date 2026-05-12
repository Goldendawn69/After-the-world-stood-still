export class ProjectileView {
  constructor(scene) {
    this.scene = scene;
    this.spritesById = new Map();
  }

  sync(projectiles) {
    const activeIds = new Set(projectiles.map((projectile) => projectile.id));

    for (const [id, sprite] of this.spritesById.entries()) {
      if (!activeIds.has(id)) {
        sprite.destroy();
        this.spritesById.delete(id);
      }
    }

    for (const projectile of projectiles) {
      const sprite = this.getOrCreateSprite(projectile);
      sprite.setPosition(projectile.x, projectile.y);
    }
  }

  clear() {
    for (const sprite of this.spritesById.values()) {
      sprite.destroy();
    }
    this.spritesById.clear();
  }

  getOrCreateSprite(projectile) {
    const existing = this.spritesById.get(projectile.id);
    if (existing) {
      return existing;
    }

    const sprite = this.scene.add.circle(projectile.x, projectile.y, projectile.radius, 0xf6f2ff);
    sprite.setStrokeStyle(1, 0x74d5ff);
    this.spritesById.set(projectile.id, sprite);
    return sprite;
  }
}
