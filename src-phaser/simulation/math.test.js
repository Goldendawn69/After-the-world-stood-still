import test from "node:test";
import assert from "node:assert/strict";
import { circleIntersectsRect, clamp, clampCircleToBounds, separateCircleFromRect, separateCircles } from "./math.js";

test("clamp returns values inside the allowed range unchanged", () => {
  assert.equal(clamp(5, 0, 10), 5);
});

test("clamp limits values below and above the allowed range", () => {
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(14, 0, 10), 10);
});

test("clampCircleToBounds keeps an entity radius inside bounds", () => {
  const entity = { x: -10, y: 120, radius: 16 };
  clampCircleToBounds(entity, { x: 10, y: 20, width: 100, height: 80 });

  assert.deepEqual(entity, { x: 26, y: 84, radius: 16 });
});

test("separateCircles pushes overlapping circles apart", () => {
  const a = { x: 0, y: 0, radius: 10 };
  const b = { x: 12, y: 0, radius: 10 };

  assert.equal(separateCircles(a, b, 0.5, 0.5), true);
  assert.equal(a.x, -4);
  assert.equal(b.x, 16);
});

test("separateCircleFromRect pushes a circle out of a rectangle obstacle", () => {
  const circle = { x: 95, y: 50, radius: 12 };
  const rect = { x: 100, y: 35, width: 50, height: 40 };

  assert.equal(separateCircleFromRect(circle, rect), true);
  assert.equal(circle.x, 88);
  assert.equal(circle.y, 50);
});

test("separateCircleFromRect pushes an embedded circle toward the nearest edge", () => {
  const circle = { x: 110, y: 52, radius: 12 };
  const rect = { x: 100, y: 40, width: 80, height: 40 };

  assert.equal(separateCircleFromRect(circle, rect), true);
  assert.equal(circle.x, 88);
  assert.equal(circle.y, 52);
});

test("circleIntersectsRect detects circle overlap with rectangle obstacles", () => {
  const rect = { x: 100, y: 40, width: 80, height: 40 };

  assert.equal(circleIntersectsRect({ x: 95, y: 50, radius: 12 }, rect), true);
  assert.equal(circleIntersectsRect({ x: 70, y: 50, radius: 12 }, rect), false);
});
