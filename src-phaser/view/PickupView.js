export class PickupView {
  constructor(scene) {
    this.scene = scene;
    this.healBottle = null;
    this.grenade = null;
  }

  sync(pickups) {
    if (!pickups.healBottle) {
      this.clearHealBottle();
    } else {
      this.syncHealBottle(pickups.healBottle);
    }

    if (!pickups.grenade) {
      this.clearGrenade();
    } else {
      this.syncGrenade(pickups.grenade);
    }
  }

  syncHealBottle(healBottle) {
    if (!this.healBottle) {
      this.healBottle = this.scene.add.circle(
        healBottle.x,
        healBottle.y,
        healBottle.radius,
        0x99f6b4
      );
      this.healBottle.setStrokeStyle(3, 0xe2ffe9);
    }

    this.healBottle.setPosition(healBottle.x, healBottle.y);
  }

  syncGrenade(grenade) {
    if (!this.grenade) {
      this.grenade = this.scene.add.circle(grenade.x, grenade.y, grenade.radius, 0xffd36f);
      this.grenade.setStrokeStyle(3, 0xff9a57);
    }

    this.grenade.setPosition(grenade.x, grenade.y);
  }

  clear() {
    this.clearHealBottle();
    this.clearGrenade();
  }

  clearHealBottle() {
    if (this.healBottle) {
      this.healBottle.destroy();
      this.healBottle = null;
    }
  }

  clearGrenade() {
    if (this.grenade) {
      this.grenade.destroy();
      this.grenade = null;
    }
  }
}
