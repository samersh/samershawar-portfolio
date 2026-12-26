// Spec 05 case study pages (visual-first template, 2026-12-22): FR-40, FR-41, NFR-01, NFR-02 on every page.
const { test, expect } = require("@playwright/test");
const { UNLINKED, CASE_PAGES, FEATURED_PAGES, collectErrors, horizontalOverflow, revealAll, auditPage } = require("./helpers/site");

test.describe("case study pages", () => {
  for (const url of CASE_PAGES) {
    test(`${url} template, console, overflow`, async ({ page }, info) => {
      test.skip(info.project.name === "short", "covered by desktop");
      const errors = collectErrors(page);
      await page.goto(url);
      await expect(page).toHaveTitle(/ · Samer Shawar$/);
      expect((await page.title()).split(" · ").length).toBeGreaterThanOrEqual(3);
      await expect(page.locator("body")).toHaveClass(/\bcase\b/);
      const nav = page.locator("nav.site-nav");
      await expect(nav.locator('a[href="../index.html#work"]')).toHaveCount(1);
      await expect(nav.locator('a[href="../index.html#story"]')).toHaveCount(1);
      await expect(nav.locator('a[href="../index.html#contact"]')).toHaveCount(1);
      await expect(nav.locator(".nav-status")).not.toBeEmpty();
      await expect(page.locator("main.vcase")).toHaveCount(1);
      const hero = page.locator(".case-hero");
      await expect(hero.locator("h1")).toHaveCount(1);
      await expect(hero.locator(".crumbs a[href='../index.html#work']")).toHaveCount(1);
      await expect(hero.locator(".dek")).toHaveCount(1);
      await expect(page.locator(".vc-stats")).toHaveCount(1);
      expect(await page.locator(".vc-stats b").count(), "stat figures").toBeGreaterThanOrEqual(3);
      expect(await page.locator(".vc-block").count(), "blocks").toBeGreaterThanOrEqual(3);
      expect(await page.locator(".vc-block .vc-label").count(), "labels").toBeGreaterThanOrEqual(3);
      expect(await page.locator(".vc-block h2").count(), "headings").toBeGreaterThanOrEqual(2);
      expect(await page.locator(".case-figure img").count(), "figures").toBeGreaterThanOrEqual(1);
      await expect(page.locator(".mini-footer")).toHaveCount(1);
      await expect(page.locator(".progress-bar")).toHaveCount(1);
      const next = page.locator(".case-next");
      if (await next.count()) await expect(next.locator("a[href$='.html']").first()).toHaveAttribute("href", /^[a-z0-9-]+\.html$/);
      // the dark token set: the page background is the homepage paper
      const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(bg).toBe("rgb(22, 22, 22)");
      expect(await horizontalOverflow(page), "horizontal overflow").toBe(0);
      expect(errors, "console errors").toEqual([]);
    });
  }

  for (const url of FEATURED_PAGES) {
    test(`${url} contrast, text size, target size`, async ({ page }, info) => {
      test.skip(info.project.name === "short", "covered by desktop");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(url);
      await revealAll(page);
      const r = await page.evaluate(auditPage);
      expect(r.count).toBeGreaterThan(40);
      expect(r.contrast, "contrast failures").toEqual([]);
      expect(r.small, "text under 12px").toEqual([]);
      expect(r.targets, "targets under 24px").toEqual([]);
    });
  }

  test("own videos are light, silent, wait for a press, and have a poster that loads", async ({ request }) => {
    for (const url of CASE_PAGES) {
      const html = await (await request.get(url)).text();
      for (const [, attrs, body] of [...html.matchAll(/<video([^>]*)>([\s\S]*?)<\/video>/g)]) {
        for (const need of ["controls", "muted", "playsinline", 'preload="none"', "aria-label="]) expect(attrs, `${url} ${need}`).toContain(need);
        const at = (re, from) => new URL(from.match(re)[1], `http://site${url}`).pathname;
        expect((await request.get(at(/poster="([^"]+)"/, attrs))).ok(), `${url} poster`).toBe(true);
        const video = await request.get(at(/<source src="([^"]+)"/, body));
        expect(video.ok(), `${url} video`).toBe(true);
        expect((await video.body()).length, `${url} video size`).toBeLessThan(1_000_000);
      }
    }
  });

  test("FR-41 every page is linked from the homepage or listed as unlinked; every next-case link resolves", async ({ request }) => {
    for (const url of CASE_PAGES) {
      const r = await request.get(url);
      expect(r.status(), url).toBe(200);
      const html = await r.text();
      const m = html.match(/class="case-next[\s\S]*?href="([a-z0-9-]+\.html)"/);
      if (m) expect((await request.get("/work/" + m[1])).status(), `${url} next → ${m[1]}`).toBe(200);
    }
    const index = await (await request.get("/index.html")).text();
    const linked = new Set(index.match(/href="work\/[a-z0-9-]+\.html"/g));
    const expected = CASE_PAGES.filter((u) => !UNLINKED.includes(u)).map((u) => `href="${u.slice(1)}"`);
    expect([...linked].sort()).toEqual(expected.sort());
  });
});
