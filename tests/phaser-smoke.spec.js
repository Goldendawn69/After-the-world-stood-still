import { expect, test } from "@playwright/test";

test("Phaser spike supports load, movement, pause, and restart", async ({ page }) => {
  await page.goto("/phaser.html");

  await expect(page.locator("#phaserStatus")).toHaveText("Running");
  await expect(page.locator("#roomName")).toHaveText("Showroom Breach");
  await expect(page.locator("#outcomeOverlay")).toBeHidden();
  await expect(page.locator("#debugMenuOverlay")).toBeHidden();
  await expect(page.locator("#godModeBadge")).toBeHidden();
  await expect(page.locator("#roomTimer")).not.toHaveText("--:--");
  await expect(page.locator("#roomObjective")).toHaveText("Survive until exit opens.");
  await expect(page.locator("#identityState")).toHaveText("Male");
  await expect(page.locator("#identityNote")).toHaveText("No transformation yet.");
  await expect(page.locator("#transformValue")).toHaveText("0%");
  await expect(page.locator("#penaltyCount")).toHaveText("0 active");
  await expect(page.locator("#penaltyList")).toContainText("No penalties active.");
  await expect(page.locator("#mannequinTimer")).toHaveText("Safe");
  await expect(page.locator("#healBottleState")).toHaveText("0");
  await expect(page.locator("#pushAwayState")).toHaveText("Ready");
  await expect(page.locator("#grenadeState")).toHaveText("2");
  await expect(page.locator("#shotsFired")).toHaveText("6");
  await expect(page.locator("#killsCount")).toHaveText("0");
  await expect(page.locator("#playerPosition")).toHaveText("120, 270");
  await expect(page.locator("#contactState")).toHaveText("No");
  await page.locator("#game-root canvas").click();

  await page.keyboard.down("e");
  await expect(page.locator("#grenadeState")).toHaveText("2");
  await page.keyboard.up("e");
  await expect(page.locator("#grenadeState")).toHaveText("1");

  const initialPosition = await page.locator("#playerPosition").textContent();
  await page.keyboard.down("d");
  await page.waitForTimeout(350);
  await page.keyboard.up("d");
  await page.waitForTimeout(100);
  await expect(page.locator("#playerPosition")).not.toHaveText(initialPosition);

  await page.keyboard.press("Escape");
  await expect(page.locator("#phaserStatus")).toHaveText("Paused");
  await expect(page.locator("#pauseMenuOverlay")).toBeVisible();
  await expect(page.locator("#pauseMenuLog")).toContainText("No transformation events recorded.");
  const pausedPosition = await page.locator("#playerPosition").textContent();

  await page.keyboard.down("d");
  await page.waitForTimeout(350);
  await page.keyboard.up("d");
  await expect(page.locator("#playerPosition")).toHaveText(pausedPosition);

  await page.keyboard.press("Escape");
  await expect(page.locator("#phaserStatus")).toHaveText("Running");
  await expect(page.locator("#pauseMenuOverlay")).toBeHidden();

  await page.keyboard.press("Delete");
  await expect(page.locator("#playerPosition")).toHaveText("120, 270");
});

test("pause menu can resume and restart the run", async ({ page }) => {
  await page.goto("/phaser.html");

  await expect(page.locator("#phaserStatus")).toHaveText("Running");
  await page.locator("#game-root canvas").click();

  await page.keyboard.down("d");
  await page.waitForTimeout(300);
  await page.keyboard.up("d");
  await expect(page.locator("#playerPosition")).not.toHaveText("120, 270");

  await page.keyboard.press("Escape");
  await expect(page.locator("#pauseMenuOverlay")).toBeVisible();

  await page.locator("#pauseResumeButton").click();
  await expect(page.locator("#pauseMenuOverlay")).toBeHidden();
  await expect(page.locator("#phaserStatus")).toHaveText("Running");

  await page.keyboard.press("Escape");
  await page.locator("#pauseRestartButton").click();
  await expect(page.locator("#pauseMenuOverlay")).toBeHidden();
  await expect(page.locator("#phaserStatus")).toHaveText("Running");
  await expect(page.locator("#playerPosition")).toHaveText("120, 270");
});

test("debug menu cancels without applying room changes", async ({ page }) => {
  await page.goto("/phaser.html");

  await expect(page.locator("#roomName")).toHaveText("Showroom Breach");
  await page.keyboard.press("NumpadDecimal");
  await expect(page.locator("#debugMenuOverlay")).toBeVisible();

  await page.locator("#debugRoomSelect").selectOption("1");
  await page.locator("#debugActionRestart").check();
  await page.locator("#debugFemaleMode").check();
  await page.locator("#debugCancelButton").click();

  await expect(page.locator("#debugMenuOverlay")).toBeHidden();
  await expect(page.locator("#roomName")).toHaveText("Showroom Breach");
  await expect(page.locator("#identityState")).toHaveText("Male");
});

test("debug menu moves rooms and stores mode toggles only on apply", async ({ page }) => {
  await page.goto("/phaser.html");

  await page.keyboard.press("NumpadDecimal");
  await page.locator("#debugRoomSelect").selectOption("1");
  await page.locator("#debugGodMode").check();
  await page.locator("#debugUnlockDoorsMode").check();
  await page.locator("#debugApplyButton").click();

  await expect(page.locator("#debugMenuOverlay")).toBeHidden();
  await expect(page.locator("#roomName")).toHaveText("Display Gauntlet");
  await expect(page.locator("#roomObjective")).toHaveText("Exit is open.");
  await expect(page.locator("#hudToast")).toContainText("Debug:");
  await expect(page.locator("#godModeBadge")).toBeVisible();
  await expect(page.locator("#godModeBadge")).toHaveText("God");

  await page.keyboard.press("NumpadDecimal");
  await expect(page.locator("#debugGodMode")).toBeChecked();
  await expect(page.locator("#debugUnlockDoorsMode")).toBeChecked();
  await page.locator("#debugCancelButton").click();
});

test("debug menu can restart at finale with female mode", async ({ page }) => {
  await page.goto("/phaser.html");

  await page.keyboard.press("NumpadDecimal");
  await page.locator("#debugRoomSelect").selectOption("2");
  await page.locator("#debugActionRestart").check();
  await page.locator("#debugFemaleMode").check();
  await page.locator("#debugApplyButton").click();

  await expect(page.locator("#debugMenuOverlay")).toBeHidden();
  await expect(page.locator("#roomName")).toHaveText("Extraction Atrium");
  await expect(page.locator("#identityState")).toHaveText("Female");
  await expect(page.locator("#transformValue")).toHaveText("40%");
  await expect(page.locator("#playerPosition")).toHaveText("120, 270");
});

test("female mode applies to the current run and later fresh restarts", async ({ page }) => {
  await page.goto("/phaser.html");

  await expect(page.locator("#identityState")).toHaveText("Male");
  await page.keyboard.press("NumpadDecimal");
  await page.locator("#debugFemaleMode").check();
  await page.locator("#debugApplyButton").click();

  await expect(page.locator("#identityState")).toHaveText("Female");
  await expect(page.locator("#transformValue")).toHaveText("40%");

  await page.keyboard.press("Delete");
  await expect(page.locator("#identityState")).toHaveText("Female");
  await expect(page.locator("#transformValue")).toHaveText("40%");
});

test("player movement still works after mannequins spawn", async ({ page }) => {
  await page.goto("/phaser.html");

  await expect(page.locator("#phaserStatus")).toHaveText("Running");
  await page.locator("#game-root canvas").click();
  await page.waitForTimeout(1400);

  const positionBeforeMovement = await page.locator("#playerPosition").textContent();
  await page.keyboard.down("d");
  await page.waitForTimeout(500);
  await page.keyboard.up("d");
  await page.waitForTimeout(100);

  await expect(page.locator("#playerPosition")).not.toHaveText(positionBeforeMovement);
});
