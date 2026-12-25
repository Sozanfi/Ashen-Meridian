const { test, expect } = require('@playwright/test');
const { openHub, waitForChapterExplore, getGameFrame } = require('../helpers');

test.describe('Stage 2 — Basic Gameplay (Init, Movement & Structural Sight)', () => {
  test('Chapter 1 enters EXPLORE mode, moves Sozan with WASD, and toggles Structural Sight', async ({ page }, testInfo) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));

    await openHub(page);
    await page.click('#btn-new');

    const fl = page.frameLocator('#game-frame');
    await waitForChapterExplore(page, fl);
    const frame = getGameFrame(page);
    expect(frame).toBeTruthy();

    const startState = await frame.evaluate(() => ({
      mode: window.__amApp.mode,
      zone: window.__amApp.ws.zone,
      x: window.__amApp.player.position.x,
      z: window.__amApp.player.position.z,
      sight: window.__amApp.sight
    }));
    expect(startState.mode).toBe('EXPLORE');
    expect(startState.zone).toBe('bridge');
    expect(startState.sight).toBe(false);

    // Focus iframe canvas & hold D to walk east
    await fl.locator('#canvas-wrap').click({ position: { x: 120, y: 120 } });
    await page.keyboard.down('d');
    await page.waitForTimeout(800);
    await page.keyboard.up('d');

    const movedState = await frame.evaluate(() => ({
      x: window.__amApp.player.position.x,
      rotY: window.__amApp.player.rotation.y
    }));
    expect(movedState.x).toBeGreaterThan(startState.x + 0.8);

    // Toggle Structural Sight via keyboard Q (desktop) or touch SIGHT button (Android projects)
    const isMobileProject = testInfo.project.name.includes('android');
    if (isMobileProject) {
      await expect(fl.locator('#touch-controls')).toHaveClass(/active/);
      await expect(fl.locator('#touch-sight')).toBeVisible();
      await fl.locator('#touch-sight').click();
    } else {
      await page.keyboard.press('q');
    }

    const sightOn = await frame.evaluate(() => window.__amApp.sight);
    expect(sightOn).toBe(true);
    await expect(fl.locator('body')).toHaveClass(/sight-active/);

    // Toggle back off
    if (isMobileProject) {
      await fl.locator('#touch-sight').click();
    } else {
      await page.keyboard.press('q');
    }
    expect(await frame.evaluate(() => window.__amApp.sight)).toBe(false);
    expect(errors).toEqual([]);
  });
});
