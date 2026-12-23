// Spec 03 story chapters: FR-20 to FR-27.
const { test, expect } = require("@playwright/test");
const { gotoChapter, imageLoaded } = require("./helpers/site");

const WHERE = ["01 · Palestine", "02 · Siegen, Germany", "03 · Tokyo, Japan", "04 · Jerusalem", "05 · Clove Digital", "06 · Doha, Qatar"];

test.describe("story", () => {
  test("FR-20 six chapters in lived order", async ({ page }) => {
    await page.goto("/index.html");
    const chaps = page.locator("#story .journey article.chap");
    await expect(chaps).toHaveCount(6);
    await expect(page.locator("#story .chap .where")).toHaveText(WHERE);
  });

  test("FR-21 each chapter has photo, label, figure, heading, paragraph, strip, proof and pill", async ({ page }) => {
    await page.goto("/index.html");
    for (let i = 0; i < 6; i++) {
      const c = page.locator(`.chap[data-i="${i}"]`);
      await expect(c.locator(".bg img"), `chapter ${i} photo`).toHaveCount(1);
      await expect(c.locator(".inner .where")).toHaveCount(1);
      await expect(c.locator(".inner .cfig small")).toHaveCount(1);
      await expect(c.locator(".inner h3")).toHaveCount(1);
      await expect(c.locator(".inner > p:not(.pnames)")).toHaveCount(1);
      expect(await c.locator(".strip button.th[data-lb][data-cap]").count(), `chapter ${i} thumbnails`).toBeGreaterThanOrEqual(1);
      await expect(c.locator(".pnames a")).not.toHaveCount(0);
      await expect(c.locator("button.bgcap[data-lb][data-cap]")).toHaveCount(1);
      expect(await imageLoaded(c.locator(".bg img")), `chapter ${i} photo loaded`).toBe(true);
    }
  });

  test("FR-26 headings chain: no chapter opens with Then, no opener used more than twice", async ({ page }) => {
    await page.goto("/index.html");
    const heads = await page.locator("#story .chap h3").evaluateAll((els) => els.map((e) => e.textContent));
    expect(heads).toHaveLength(6);
    const openers = heads.map((h) => h.trim().split(/\s+/)[0].toLowerCase());
    expect(openers.filter((o) => o === "then"), `openers: ${openers.join(", ")}`).toHaveLength(0);
    for (const o of new Set(openers)) expect(openers.filter((x) => x === o).length, `opener "${o}" used`).toBeLessThanOrEqual(2);
  });

  test("FR-22 chapters stack on wide viewports", async ({ page }, info) => {
    test.skip(info.project.name === "mobile", "desktop behaviour");
    await page.goto("/index.html");
    await page.evaluate(() => {
      const j = document.querySelector(".journey").getBoundingClientRect().top + scrollY;
      scrollTo(0, j + innerHeight * 0.6);
    });
    await page.waitForTimeout(400);
    const tops = await page.evaluate(() => [...document.querySelectorAll(".chap")].map((c) => Math.round(c.getBoundingClientRect().top)));
    expect(await page.locator(".chap").first().evaluate((c) => getComputedStyle(c).position)).toBe("sticky");
    expect(Math.abs(tops[0])).toBeLessThanOrEqual(1);
    expect(tops[1]).toBeGreaterThan(0);
    expect(tops[1]).toBeLessThan(info.project.use.viewport.height);
  });

  test("FR-22 text block fits inside a chapter on short laptops", async ({ page }, info) => {
    test.skip(info.project.name !== "short", "1366 by 650 only");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/index.html");
    for (let i = 0; i < 6; i++) {
      const h = await page.locator(`.chap[data-i="${i}"] .inner`).evaluate((el) => el.getBoundingClientRect().height);
      expect(h, `chapter ${i} inner height`).toBeLessThan(650);
    }
  });

  test("FR-27 mobile: no sticky, photo above text, pill below the text", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile", "mobile layout");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/index.html");
    const c = page.locator('.chap[data-i="0"]');
    expect(await c.evaluate((el) => getComputedStyle(el).position)).not.toBe("sticky");
    const pad = await c.locator(".inner").evaluate((el) => parseFloat(getComputedStyle(el).paddingTop));
    expect(pad).toBeGreaterThan(812 * 0.3);
    const h3Top = await c.locator("h3").evaluate((el) => el.getBoundingClientRect().top);
    const pillTop = await c.locator(".bgcap").evaluate((el) => el.getBoundingClientRect().top);
    expect(pillTop).toBeGreaterThan(h3Top);
  });

  test("FR-23 GSAP drives the chapters when motion is allowed", async ({ page }, info) => {
    test.skip(info.project.name === "mobile", "desktop stacking triggers");
    info.annotations.push({ type: "network", description: "needs cdn.jsdelivr.net" });
    await page.goto("/index.html");
    await page.waitForFunction(() => window.gsap && window.ScrollTrigger, null, { timeout: 10_000 });
    const n = await page.evaluate(() => ScrollTrigger.getAll().length);
    expect(n).toBeGreaterThanOrEqual(12);
  });

  test("FR-24 reduced motion: every chapter fully readable with no transforms", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/index.html");
    await page.waitForTimeout(300);
    const states = await page.evaluate(() =>
      [...document.querySelectorAll(".chap")].map((c) => ({
        opacity: getComputedStyle(c.querySelector(".inner")).opacity,
        visibility: getComputedStyle(c.querySelector(".inner")).visibility,
        transform: getComputedStyle(c.querySelector(".bg img")).transform,
      }))
    );
    for (const s of states) {
      expect(s.opacity).toBe("1");
      expect(s.visibility).toBe("visible");
      expect(s.transform).toBe("none");
    }
  });

  test("FR-25 lightbox: open, counter, arrows, escape, scroll lock", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/index.html");
    await gotoChapter(page, 0);
    const first = page.locator('.chap[data-i="0"] .strip button.th').first();
    await first.click();
    const dlg = page.locator("dialog.lb");
    await expect(dlg).toHaveAttribute("open", "");
    await expect(dlg.locator("figure img")).toHaveAttribute("src", /\.(webp|jpg)$/);
    const cap = dlg.locator(".lbcap");
    await expect(cap).toContainText(/1 \/ \d/);
    const uniquePhotos = await page.locator('.chap[data-i="0"] [data-lb]').evaluateAll((b) => new Set(b.map((x) => x.dataset.lb)).size);
    await expect(cap).toContainText(`/ ${uniquePhotos}`);
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("hidden");
    for (const b of [".lb-close", ".lb-prev", ".lb-next"]) {
      const box = await dlg.locator(b).boundingBox();
      expect(box.width, b).toBeGreaterThanOrEqual(44);
      expect(box.height, b).toBeGreaterThanOrEqual(44);
    }
    await page.keyboard.press("ArrowRight");
    await expect(cap).toContainText(/2 \/ \d/);
    await page.keyboard.press("ArrowLeft");
    await expect(cap).toContainText(/1 \/ \d/);
    await expect(dlg.locator(".lb-prev")).toBeDisabled();
    await page.keyboard.press("Escape");
    await expect(dlg).not.toHaveAttribute("open", "");
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("");
    expect(await dlg.locator("figure img").getAttribute("src")).toBeFalsy();
  });

  test("FR-25 the caption pill opens the chapter's background photo", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/index.html");
    await gotoChapter(page, 2);
    const pill = page.locator('.chap[data-i="2"] button.bgcap');
    const src = await pill.getAttribute("data-lb");
    await pill.click();
    await expect(page.locator("dialog.lb figure img")).toHaveAttribute("src", src);
    await page.locator("dialog.lb .lb-close").click();
    await expect(page.locator("dialog.lb")).not.toHaveAttribute("open", "");
  });
});
