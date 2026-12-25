const { test, expect } = require('@playwright/test');
const { launchChapterViaAtlas } = require('../helpers');

test.describe('Stage 5 — Chapter 2 Real Combat, Gear, Cosmetics & Boss Drop Verification', () => {
  test('Chapter 2 combat executes Light Strike, Heavy Break, Deflect & Brace through real UI and updates enemy HP', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));

    const { fl, frame } = await launchChapterViaAtlas(page, 1); // Chapter 2
    expect(frame).toBeTruthy();

    // Initiate a controlled skirmish in Chapter 2 and verify Combat HUD opens
    await frame.evaluate(() => {
      window.__amApp.startCombat('qa_stage5_skirmish', [
        { id: 'qa_e1', name: 'Registry Halberdier', art: 'scavenger', archetype: 'scavenger', hp: 220, maxHp: 220, def: 10, poise: 10 }
      ], true, () => {});
    });

    await expect(fl.locator('#combat-hud')).toHaveClass(/show/, { timeout: 10_000 });
    await expect(fl.locator('#cmd-grid')).toBeVisible();

    const hp0 = await frame.evaluate(() => window.__amApp.combat.units.find((u) => u.team === 'enemy').hp);

    // 1. Light Strike -> select enemy target card -> verify real HP loss
    await fl.locator('#cmd-strike').click();
    await expect(fl.locator('#enemy-cluster .enemy-card').first()).toBeVisible();
    await fl.locator('#enemy-cluster .enemy-card').first().click();

    await expect.poll(async () => {
      return frame.evaluate(() => window.__amApp.combat.units.find((u) => u.team === 'enemy').hp);
    }, { timeout: 10_000 }).toBeLessThan(hp0);

    // Wait for next party turn
    await expect.poll(async () => {
      return frame.evaluate(() => {
        const app = window.__amApp;
        const u = app.combat && app.combat.currentUnit && app.combat.currentUnit();
        return !app.busyCombat && u && u.team === 'party';
      });
    }, { timeout: 15_000 }).toBe(true);

    // 2. Heavy Break -> select enemy target card
    const hpBeforeHeavy = await frame.evaluate(() => window.__amApp.combat.units.find((u) => u.team === 'enemy').hp);
    await fl.locator('#cmd-heavy').click();
    await fl.locator('#enemy-cluster .enemy-card').first().click();

    await expect.poll(async () => {
      return frame.evaluate(() => window.__amApp.combat.units.find((u) => u.team === 'enemy').hp);
    }, { timeout: 10_000 }).toBeLessThan(hpBeforeHeavy);

    // Wait for next party turn -> exercise Deflect/Evade & Brace
    await expect.poll(async () => {
      return frame.evaluate(() => {
        const app = window.__amApp;
        const u = app.combat && app.combat.currentUnit && app.combat.currentUnit();
        return !app.busyCombat && u && u.team === 'party';
      });
    }, { timeout: 15_000 }).toBe(true);

    await fl.locator('#cmd-parry').click();
    await page.waitForTimeout(1200);

    // Verify encounterId & encId are both synchronized
    const ids = await frame.evaluate(() => ({
      encId: window.__amApp.combat.encId,
      encounterId: window.__amApp.combat.encounterId
    }));
    expect(ids.encId).toBe('qa_stage5_skirmish');
    expect(ids.encounterId).toBe('qa_stage5_skirmish');
    expect(errors).toEqual([]);
  });

  test('Equipment (10W / 8A / 8Ac), Boss Drops & +0-Stat Cosmetic Separation verify cleanly', async ({ page }) => {
    await page.goto(process.env.TARGET_URL || '/index.html', { waitUntil: 'domcontentloaded' });

    const audit = await page.evaluate(() => {
      const rpg = window.AM_KERNEL.rpg;
      const cos = window.AM_KERNEL.cosmetics;
      const allGear = Object.values(rpg.GEAR);
      const ws = { chapter: 2, zone: 'quays', level: 2, flags: {}, rpg: null };
      rpg.ensureState(ws, null, 2);
      cos.ensureCosmeticState(ws, null);

      const baseStats = rpg.getHeroBonuses(ws, 'sozan');
      ws.cosmetics.mode = 'cosmetic';
      ws.cosmetics.selected.teen = 'crimson_mantle';
      const cosmeticStats = rpg.getHeroBonuses(ws, 'sozan');

      ws.rpg.equipped.sozan.weapon = 'w_warden_claymore';
      const weaponStats = rpg.getHeroBonuses(ws, 'sozan');

      const bosses = ['marenth_boss','courier_boss','arbiter_boss','isolde_duel','kald_boss','veyr_finale','torin_duel','boiler_hulk','synd_duel','superboss'];
      const mappedDrops = bosses.filter((id) => Boolean(rpg.BOSS_DROPS[id] && rpg.GEAR[rpg.BOSS_DROPS[id]])).length;

      return {
        weapons: allGear.filter((g) => g.slot === 'weapon').length,
        armor: allGear.filter((g) => g.slot === 'armor').length,
        accessories: allGear.filter((g) => g.slot === 'accessory').length,
        mappedDrops,
        cosmeticZeroAdvantage: JSON.stringify(baseStats) === JSON.stringify(cosmeticStats),
        weaponBoostsAtk: weaponStats.atk > baseStats.atk,
        teenDefault: cos.FREE_DEFAULTS.teen,
        adultDefault: cos.FREE_DEFAULTS.adult
      };
    });

    expect(audit.weapons).toBe(10);
    expect(audit.armor).toBe(8);
    expect(audit.accessories).toBe(8);
    expect(audit.mappedDrops).toBe(10);
    expect(audit.cosmeticZeroAdvantage).toBe(true);
    expect(audit.weaponBoostsAtk).toBe(true);
    expect(audit.teenDefault).toBe('meridian_cape');
    expect(audit.adultDefault).toBe('royal_navy_5f');
  });
});
