# Ashen Meridian — Complete 2.5D Dark-Fantasy RPG

Self-contained HTML5/Three.js 2.5D dark-fantasy RPG (`index.html`) with an automated Playwright + axe-core QA suite runnable directly on GitHub Actions from an Android phone.

## Fresh Repository Setup (Android Chrome — No PC Needed)

1. Create a brand-new public GitHub repository (e.g. `ashen-meridian`).
2. Upload **`index.html`**, **`package.json`**, **`playwright.config.js`**, and **`README.md`** to the root of `main` using **Add file -> Upload files**.
3. Create the workflow file: tap **Add file -> Create new file**, type `.github/workflows/qa.yml`, paste the contents of `.github/workflows/qa.yml` from `ashen-meridian-qa-kit.zip`, and commit.
4. Create the test files under `tests/` (`tests/helpers.js`, `tests/smoke.spec.js`, `tests/gameplay/ashen-meridian-stage2.spec.js`, `tests/gameplay/ashen-meridian-stage3.spec.js`, `tests/gameplay/ashen-meridian-stage4.spec.js`, `tests/gameplay/ashen-meridian-stage5.spec.js`, `tests/accessibility/ashen-meridian-a11y.spec.js`).
5. Enable **GitHub Pages**: go to **Settings -> Pages -> Source: Deploy from a branch -> `main` / `/ (root)` -> Save**.
6. Run automated QA: open the **Actions** tab -> **Ashen Meridian QA Suite** -> **Run workflow**.

## Included QA Coverage

* **Smoke QA (`tests/smoke.spec.js`):** Hub load, scene tabs, 7-chapter Atlas, corrupted JSON guard, Chapter 1 launch.
* **Stage 2 (`tests/gameplay/ashen-meridian-stage2.spec.js`):** Chapter 1 exploration, WASD movement, Structural Sight (desktop keyboard + Android touch button).
* **Stage 3 (`tests/gameplay/ashen-meridian-stage3.spec.js`):** Field Ledger UI + full Manual Slot 1 save -> browser persistence -> page reload -> Master Hub Resume + in-chapter Load verification.
* **Stage 4 (`tests/gameplay/ashen-meridian-stage4.spec.js`):** Real NPC proximity prompt, ACT dialogue, choice button UI, Bramhollow Square quest progression & duplicate-item/document prevention.
* **Stage 5 (`tests/gameplay/ashen-meridian-stage5.spec.js`):** Chapter 2 real combat (Light Strike, Heavy Break, Deflect/Evade), enemy HP updates, `encId`/`encounterId` parity, 26 gear items, 10 boss drops, and `+0 Stats` cosmetic verification.
* **Accessibility (`tests/accessibility/ashen-meridian-a11y.spec.js`):** WCAG 2.2 AA + best-practice axe-core audit, mobile pinch-zoom verification, landmarks, and viewport overflow checks across Desktop Chromium, Android Portrait, and Android Landscape.
