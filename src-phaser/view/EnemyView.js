export class EnemyView {
  constructor(scene) {
    this.scene = scene;
    this.spritesById = new Map();
  }

  sync(enemies) {
    const activeIds = new Set(enemies.map((enemy) => enemy.id));

    for (const [id, sprite] of this.spritesById.entries()) {
      if (!activeIds.has(id)) {
        sprite.container.destroy();
        this.spritesById.delete(id);
      }
    }

    for (const enemy of enemies) {
      const sprite = this.getOrCreateSprite(enemy);
      sprite.container.setPosition(enemy.x, enemy.y);
      syncHealthBlocks(sprite.healthBlocks, enemy);
    }
  }

  playHitReactions(hitEvents = []) {
    for (const hitEvent of hitEvents) {
      const sprite = this.spritesById.get(hitEvent.id);
      if (!sprite) {
        continue;
      }

      this.scene.tweens.killTweensOf(sprite.container);
      sprite.container.setAlpha(1);
      sprite.container.setScale(1);
      this.scene.tweens.add({
        targets: sprite.container,
        alpha: 0.45,
        scale: hitEvent.killed ? 1.2 : 1.1,
        duration: 55,
        yoyo: true,
        repeat: hitEvent.killed ? 2 : 1,
        ease: "Sine.easeOut",
        onComplete: () => {
          sprite.container.setAlpha(1);
          sprite.container.setScale(1);
        },
      });
    }
  }

  clear() {
    for (const sprite of this.spritesById.values()) {
      sprite.container.destroy();
    }
    this.spritesById.clear();
  }

  getOrCreateSprite(enemy) {
    const existing = this.spritesById.get(enemy.id);
    if (existing) {
      return existing;
    }

    const body = this.scene.add.circle(0, 0, enemy.radius, enemy.displayColor ?? 0xff8d71);
    body.setStrokeStyle(3, 0xffd1c5);

    const healthBlocks = createHealthBlocks(this.scene, enemy);
    const container = this.scene.add.container(enemy.x, enemy.y, [body, ...healthBlocks]);
    const sprite = { container, body, healthBlocks };
    this.spritesById.set(enemy.id, sprite);
    return sprite;
  }
}

export function getEnemyHealthViewState(enemy) {
  const maxHp = Math.max(1, enemy.maxHp || enemy.hp || 1);
  const hp = Math.max(0, Math.min(maxHp, enemy.hp));
  return {
    maxHp,
    hp,
    isDamaged: hp < maxHp,
    blocks: Array.from({ length: maxHp }, (_value, index) => ({
      filled: index < hp,
    })),
  };
}

function createHealthBlocks(scene, enemy) {
  const state = getEnemyHealthViewState(enemy);
  const blockSize = 5;
  const gap = 2;
  const totalWidth = state.maxHp * blockSize + (state.maxHp - 1) * gap;
  const y = -enemy.radius - 8;

  return state.blocks.map((_block, index) => {
    const x = -totalWidth / 2 + blockSize / 2 + index * (blockSize + gap);
    const block = scene.add.rectangle(x, y, blockSize, blockSize, 0xfff0a3);
    block.setStrokeStyle(1, 0x4a2c27);
    return block;
  });
}

function syncHealthBlocks(blocks, enemy) {
  const state = getEnemyHealthViewState(enemy);

  blocks.forEach((block, index) => {
    const healthBlock = state.blocks[index];
    block.setVisible(state.isDamaged);
    block.setFillStyle(healthBlock?.filled ? 0xfff0a3 : 0x4a2c27, healthBlock?.filled ? 1 : 0.55);
    block.setAlpha(state.isDamaged ? 1 : 0);
  });
}
