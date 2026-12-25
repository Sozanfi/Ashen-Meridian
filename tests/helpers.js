const { expect } = require('@playwright/test');

const TARGET_PATH = process.env.TARGET_URL ? '' : '/index.html';

async function openHub(page) {
  await page.goto(TARGET_PATH || process.env.TARGET_URL, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#master-hub')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('#btn-new')).toBeVisible({ timeout: 15_000 });
}

async function waitForChapterExplore(page, frameLocator) {
  await expect(page.locator('#game-frame')).toBeVisible({ timeout: 25_000 });
  await expect(page.locator('#chapter-loader')).toBeHidden({ timeout: 30_000 });
  await expect(frameLocator.locator('#top-hud')).toBeVisible({ timeout: 20_000 });
  await expect(frameLocator.locator('#curtain')).not.toHaveClass(/show/, { timeout: 20_000 });
}

function getGameFrame(page) {
  return page.frames().find((f) => f !== page.mainFrame()) || null;
}

async function launchChapterViaAtlas(page, chapterIndex) {
  await openHub(page);
  await page.click('#btn-atlas');
  await expect(page.locator('#modal-bg')).toHaveClass(/show/, { timeout: 10_000 });
  const buttons = page.locator('#m-body .ch-row button');
  await expect(buttons.nth(chapterIndex)).toBeVisible({ timeout: 10_000 });
  await buttons.nth(chapterIndex).click();
  const fl = page.frameLocator('#game-frame');
  await waitForChapterExplore(page, fl);
  return { fl, frame: getGameFrame(page) };
}

async function clickChapterHudButton(frameLocator, btnSelector) {
  const btn = frameLocator.locator(btnSelector);
  if (!(await btn.isVisible())) {
    const moreBtn = frameLocator.locator('#btn-hud-more');
    if (await moreBtn.isVisible()) {
      await moreBtn.click();
    }
  }
  await expect(btn).toBeVisible({ timeout: 10_000 });
  await btn.click();
}

async function dismissDialogue(page, frameLocator, maxSteps = 20) {
  for (let i = 0; i < maxSteps; i++) {
    const visible = await frameLocator.locator('#dialogue-box.show').isVisible().catch(() => false);
    if (!visible) return;
    const footerBtn = frameLocator.locator('#dlg-footer button').first();
    if (await footerBtn.isVisible().catch(() => false)) {
      await footerBtn.click();
    } else {
      await page.keyboard.press('e');
    }
    await page.waitForTimeout(220);
  }
}

module.exports = {
  openHub,
  waitForChapterExplore,
  getGameFrame,
  launchChapterViaAtlas,
  clickChapterHudButton,
  dismissDialogue
};
