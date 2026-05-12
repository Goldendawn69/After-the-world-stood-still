export class FxView {
  constructor(scene) {
    this.scene = scene;
  }

  playGrenadeDetonations(detonations) {
    for (const detonation of detonations) {
      const ring = this.scene.add.circle(detonation.x, detonation.y, 14, 0xffd36f, 0.18);
      ring.setStrokeStyle(3, 0xfff0a3, 0.9);
      this.scene.tweens.add({
        targets: ring,
        radius: 96,
        alpha: 0,
        duration: 220,
        ease: "Quad.easeOut",
        onComplete: () => ring.destroy(),
      });
    }
  }

  playEnemyHits(hitEvents = []) {
    for (const hitEvent of hitEvents) {
      const flash = this.scene.add.circle(hitEvent.x, hitEvent.y, hitEvent.killed ? 18 : 10, 0xffffff, 0.55);
      flash.setStrokeStyle(2, hitEvent.source === "grenade" ? 0xffd36f : 0xfff0a3, 0.95);
      this.scene.tweens.add({
        targets: flash,
        radius: hitEvent.killed ? 34 : 20,
        alpha: 0,
        duration: hitEvent.killed ? 180 : 120,
        ease: "Quad.easeOut",
        onComplete: () => flash.destroy(),
      });
    }
  }

  playPlayerHit(player) {
    if (!player) {
      return;
    }

    this.scene.tweens.killTweensOf(player);
    player.setAlpha(1);
    this.scene.tweens.add({
      targets: player,
      alpha: 0.45,
      duration: 60,
      yoyo: true,
      repeat: 2,
      ease: "Sine.easeOut",
      onComplete: () => player.setAlpha(1),
    });

    const ring = this.scene.add.circle(player.x, player.y, 12, 0xff5ec9, 0.2);
    ring.setStrokeStyle(2, 0xffa6df, 0.85);
    this.scene.tweens.add({
      targets: ring,
      radius: 30,
      alpha: 0,
      duration: 180,
      ease: "Quad.easeOut",
      onComplete: () => ring.destroy(),
    });
  }
}
