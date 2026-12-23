// Spec 05 case study pages: FR-40, FR-41, NFR-01, NFR-02 on all fifteen pages.
const { test, expect } = require("@playwright/test");
const { CASE_PAGES, FEATURED_PAGES, collectErrors, horizontalOverflow, revealAll, auditPage } = require("./helpers/site");

test.describe("case study pages", () => {
  for (const url of CASE_PAGES) {
    test(`${url} template, console, overflow`, async ({ page }, info) => {
      test.skip(info.project.name === "short", "covered by desktop");
      const errors = collectErrors(page);
      await page.goto(url);
      await expect(page).toHaveTitle(/ · Samer Shawar$/);
      expect((await page.title()).split(" · ").length).toBeGreaterThanOrEqual(3);
      await expect(page.locator("nav.site-nav .nav-status")).not.toBeEmpty();
      await expect(page.locator(".case-hero h1")).toHaveCount(1);
      await expect(page.locator(".case-hero .crumbs")).toHaveCount(1);
      await expect(page.locator(".case-hero .dek")).toHaveCount(1);
      await expect(page.locator(".case-meta")).toHaveCount(1);
      expect(await page.locator(".case-section").count()).toBeGreaterThanOrEqual(3);
      const sections = page.locator(".case-section");
      for (let i = 0; i < (await sections.count()); i++) {
        await expect(sections.nth(i).locator(".label").first(), `${url} section ${i} label`).toHaveCount(1);
        await expect(sections.nth(i).locator("h2").first(), `${url} section ${i} h2`).toHaveCount(1);
      }
      await expect(page.locator(".mini-footer")).toHaveCount(1);
      await expect(page.locator(".progress-bar")).toHaveCount(1);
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

  test("FR-41 fifteen pages exist; the homepage links fourteen", async ({ request }) => {
    for (const url of CASE_PAGES) expect((await request.get(url)).status(), url).toBe(200);
    const index = await (await request.get("/index.html")).text();
    const linked = new Set(index.match(/href="work\/[a-z0-9-]+\.html"/g));
    expect(linked.size).toBe(14);
    expect(index).not.toMatch(/work\/botim\.html/); // open item: botim is intentionally unlinked
  });
});
