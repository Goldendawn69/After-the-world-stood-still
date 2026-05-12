export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function angleTo(from, to) {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

export function clampCircleToBounds(entity, bounds) {
  entity.x = clamp(entity.x, bounds.x + entity.radius, bounds.x + bounds.width - entity.radius);
  entity.y = clamp(entity.y, bounds.y + entity.radius, bounds.y + bounds.height - entity.radius);
}

export function separateCircleFromRect(circle, rect, push = 1) {
  const closestX = clamp(circle.x, rect.x, rect.x + rect.width);
  const closestY = clamp(circle.y, rect.y, rect.y + rect.height);
  const dx = circle.x - closestX;
  const dy = circle.y - closestY;
  const distanceBetween = Math.hypot(dx, dy);

  if (distanceBetween >= circle.radius) {
    return false;
  }

  if (distanceBetween > 0.0001) {
    const overlap = circle.radius - distanceBetween;
    circle.x += (dx / distanceBetween) * overlap * push;
    circle.y += (dy / distanceBetween) * overlap * push;
    return true;
  }

  const left = Math.abs(circle.x - rect.x);
  const right = Math.abs(rect.x + rect.width - circle.x);
  const top = Math.abs(circle.y - rect.y);
  const bottom = Math.abs(rect.y + rect.height - circle.y);
  const nearestEdge = Math.min(left, right, top, bottom);
  const pushDistance = circle.radius + nearestEdge;

  if (nearestEdge === left) {
    circle.x -= pushDistance * push;
  } else if (nearestEdge === right) {
    circle.x += pushDistance * push;
  } else if (nearestEdge === top) {
    circle.y -= pushDistance * push;
  } else {
    circle.y += pushDistance * push;
  }

  return true;
}

export function circleIntersectsRect(circle, rect) {
  const closestX = clamp(circle.x, rect.x, rect.x + rect.width);
  const closestY = clamp(circle.y, rect.y, rect.y + rect.height);
  const dx = circle.x - closestX;
  const dy = circle.y - closestY;

  return dx * dx + dy * dy < circle.radius * circle.radius;
}

export function separateCircles(a, b, pushA = 0.5, pushB = 0.5) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distanceBetween = Math.hypot(dx, dy) || 0.001;
  const minDistance = a.radius + b.radius;

  if (distanceBetween >= minDistance) {
    return false;
  }

  const overlap = minDistance - distanceBetween;
  const normalX = dx / distanceBetween;
  const normalY = dy / distanceBetween;

  a.x -= normalX * overlap * pushA;
  a.y -= normalY * overlap * pushA;
  b.x += normalX * overlap * pushB;
  b.y += normalY * overlap * pushB;
  return true;
}
