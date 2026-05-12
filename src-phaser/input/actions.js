export function createInitialActions() {
  return {
    movement: { x: 0, y: 0 },
    pointer: { x: 0, y: 0, isDown: false },
    primaryFire: false,
    pushAwayPressed: false,
    grenadePressed: false,
    grenadeHeld: false,
    grenadeReleased: false,
    pausePressed: false,
    restartPressed: false,
    debugPressed: false,
  };
}
