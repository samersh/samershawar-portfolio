// Spec 14 workshops: WS-01 to WS-03, WS-05, WS-07. The homepage section and every page in workshops/.
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");
const { WORKSHOP_PAGES, collectErrors, horizontalOverflow, revealAll, auditPage, imageLoaded } = require("./helpers/site");
const ROOT = path.join(__dirname, "..");

test.describe("workshops", () => {
  test("WS-01 the section sits between the work and the kind words", async ({ page }) => {
    await page.goto("/index.html");
    const ids = await page.locator("main > section").evaluateAll((s) => s.map((x) => x.id));
    expect(ids).toEqual(["story", "work", "workshops", "words", "writing", "contact"]);
    await expect(page.locator("#workshops .sec-head h2")).toHaveAttribute("data-ghost", "Workshops");
  });

  test("WS-01 the menu fits on the smallest phones", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile", "small screens");
    for (const width of [320, 360]) {
      await page.setViewportSize({ width, height: 700 });
      await page.goto("/index.html");
      const right = await page.locator('.nav-links a[href="#contact"]').evaluate((a) => a.getBoundingClientRect().right);
      expect(right, `Contact at ${width} wide`).toBeLessThanOrEqual(width);
    }
  });

  test("WS-02 one complete card for every workshop page", async ({ page }) => {
    await page.goto("/index.html");
    const cards = page.locator("#workshops .ws-card");
    await expect(cards).toHaveCount(WORKSHOP_PAGES.length);
    const hrefs = await cards.evaluateAll((a) => a.map((x) => "/" + x.getAttribute("href")));
    expect(hrefs.sort()).toEqual([...WORKSHOP_PAGES].sort());
    const days = [];
    for (let i = 0; i < WORKSHOP_PAGES.length; i++) {
      const c = cards.nth(i);
      const day = await c.locator(".proj-no").textContent();
      expect(day).toMatch(/^\d{1,2} [A-Z][a-z]+ \d{4}$/);
      days.push(Date.parse(day));
      for (const part of [".proj-cat", ".feat-title", ".feat-hook", ".feat-cta"]) await expect(c.locator(part)).not.toBeEmpty();
      expect(await imageLoaded(c.locator(".ws-media img"))).toBe(true);
    }
    expect(days, "newest first").toEqual([...days].sort((a, b) => b - a));
  });

  for (const url of WORKSHOP_PAGES) {
    test(`WS-03 WS-07 ${url} template, images, console, overflow, contrast, sizes`, async ({ page }, info) => {
      test.skip(info.project.name === "short", "covered by desktop");
      await page.emulateMedia({ reducedMotion: "reduce" });
      const errors = collectErrors(page);
      await page.goto(url);
      await expect(page).toHaveTitle(/ · .+ · Samer Shawar$/);
      await expect(page.locator("nav.site-nav .nav-status")).toHaveText("Workshop");
      for (const id of ["work", "workshops", "story", "contact"]) await expect(page.locator(`nav.site-nav a[href="../index.html#${id}"]`)).toHaveCount(1);
      await expect(page.locator(".case-hero .crumbs a[href='../index.html#workshops']")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator(".case-hero .dek")).not.toBeEmpty();
      await expect(page.locator(".vc-hero img")).toHaveCount(1);
      expect(await page.locator(".vc-stats b").count()).toBeGreaterThanOrEqual(3);
      expect(await page.locator(".vc-block .vc-label").count()).toBeGreaterThanOrEqual(3);
      await expect(page.locator(".mini-footer a[href='../index.html#workshops']")).toHaveCount(1);
      const imgs = page.locator("main img");
      for (let i = 0; i < await imgs.count(); i++) {
        expect((await imgs.nth(i).getAttribute("alt")).length, "alt text").toBeGreaterThan(20);
        expect(await imageLoaded(imgs.nth(i))).toBe(true);
        const [shown, real] = await imgs.nth(i).evaluate((m) => [m.clientWidth / m.clientHeight, m.naturalWidth / m.naturalHeight]);
        expect(Math.abs(shown / real - 1), `image ${i + 1} is stretched`).toBeLessThan(0.02);
      }
      await revealAll(page);
      const r = await page.evaluate(auditPage);
      expect(r.contrast, "contrast failures").toEqual([]);
      expect(r.small, "text under 12px").toEqual([]);
      expect(r.targets, "targets under 24px").toEqual([]);
      expect(await horizontalOverflow(page), "horizontal overflow").toBe(0);
      expect(errors, "console errors").toEqual([]);
    });
  }

  test("WS-05 workshop images are WebP, light, and carry no metadata", ({}, info) => {
    test.skip(info.project.name !== "desktop", "no viewport involved");
    const dir = path.join(ROOT, "assets/img/workshops");
    for (const f of fs.readdirSync(dir)) {
      expect(f).toMatch(/\.webp$/);
      const b = fs.readFileSync(path.join(dir, f));
      expect(b.length, `${f} size`).toBeLessThan(400_000);
      const chunks = [];
      for (let i = 12; i + 8 <= b.length; ) { chunks.push(b.toString("latin1", i, i + 4)); const n = b.readUInt32LE(i + 4); i += 8 + n + (n % 2); }
      expect(chunks.filter((c) => /EXIF|XMP|ICCP/.test(c)), `${f} metadata`).toEqual([]);
    }
  });
});
