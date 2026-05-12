import test from "node:test";
import assert from "node:assert/strict";
import { EnemyView, getEnemyHealthViewState } from "./EnemyView.js";

test("getEnemyHealthViewState hides health blocks when an enemy is undamaged", () => {
  const state = getEnemyHealthViewState({ hp: 3, maxHp: 3 });

  assert.equal(state.isDamaged, false);
  assert.equal(state.blocks.length, 3);
  assert.equal(state.blocks.filter((block) => block.filled).length, 3);
});

test("getEnemyHealthViewState shows missing health when an enemy is damaged", () => {
  const state = getEnemyHealthViewState({ hp: 1, maxHp: 3 });

  assert.equal(state.isDamaged, true);
  assert.equal(state.blocks.length, 3);
  assert.deepEqual(state.blocks.map((block) => block.filled), [true, false, false]);
});

test("getEnemyHealthViewState clamps health display to the enemy maximum", () => {
  const state = getEnemyHealthViewState({ hp: -2, maxHp: 3 });

  assert.equal(state.hp, 0);
  assert.deepEqual(state.blocks.map((block) => block.filled), [false, false, false]);
});

test("EnemyView destroys removed enemy containers when an enemy dies", () => {
  const destroyed = [];
  const scene = createFakeScene(destroyed);
  const view = new EnemyView(scene);

  view.sync([{ id: "enemy_1", x: 100, y: 100, radius: 18, hp: 3, maxHp: 3 }]);
  assert.equal(view.spritesById.size, 1);

  view.sync([]);

  assert.equal(view.spritesById.size, 0);
  assert.equal(destroyed.length, 1);
});

test("EnemyView uses enemy display color for new sprites", () => {
  const destroyed = [];
  const circles = [];
  const scene = createFakeScene(destroyed, circles);
  const view = new EnemyView(scene);

  view.sync([{ id: "enemy_1", x: 100, y: 100, radius: 18, hp: 3, maxHp: 3, displayColor: 0x123456 }]);

  assert.equal(circles[0].fillColor, 0x123456);
});

function createFakeScene(destroyed, circles = []) {
  return {
    add: {
      circle: (_x, _y, _radius, fillColor) => {
        const circle = {
          fillColor,
          setStrokeStyle() {},
        };
        circles.push(circle);
        return circle;
      },
      container: (_x, _y, children) => ({
        children,
        setPosition() {},
        destroy() {
          destroyed.push(this);
        },
      }),
      rectangle: () => ({
        setAlpha() {},
        setFillStyle() {},
        setStrokeStyle() {},
        setVisible() {},
      }),
    },
  };
}
