// Spec 10 quality gates on the homepage: NFR-01 to NFR-05.
const { test, expect } = require("@playwright/test");
const { collectErrors, horizontalOverflow, revealAll, auditPage, gotoChapter } = require("./helpers/site");

test.describe("homepage gates", () => {
  test("NFR-01 zero console errors", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto("/index.html");
    await page.waitForTimeout(500);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });

  test("NFR-02 no horizontal overflow at this viewport", async ({ page }) => {
    await page.goto("/index.html");
    expect(await horizontalOverflow(page)).toBe(0);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    expect(await horizontalOverflow(page)).toBe(0);
  });

  test("NFR-02 no horizontal overflow at 1024", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "one project is enough");
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto("/index.html");
    expect(await horizontalOverflow(page)).toBe(0);
  });

  test("NFR-03 NFR-04 contrast, text size and target size across the whole homepage", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/index.html");
    await revealAll(page);
    const r = await page.evaluate(auditPage);
    expect(r.count, "audited text nodes").toBeGreaterThan(150);
    expect(r.contrast, "contrast failures").toEqual([]);
    expect(r.small, "text under 12px").toEqual([]);
    expect(r.targets, "targets under 24px").toEqual([]);
  });

  test("NFR-04 the open lightbox also passes the target and text checks", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/index.html");
    await gotoChapter(page, 1);
    const th = page.locator('.chap[data-i="1"] .strip button.th').first();
    await th.click();
    await expect(page.locator("dialog.lb")).toHaveAttribute("open", "");
    const r = await page.evaluate(auditPage);
    const inDialog = (list) => list.filter((x) => /lb/.test(x.el));
    expect(inDialog(r.targets)).toEqual([]);
    expect(inDialog(r.small)).toEqual([]);
    expect(inDialog(r.contrast)).toEqual([]);
  });

  test("NFR-05 reduced motion disables GSAP and reveal transitions", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/index.html");
    await page.waitForTimeout(400);
    const triggers = await page.evaluate(() => (window.ScrollTrigger ? ScrollTrigger.getAll().length : 0));
    expect(triggers).toBe(0);
    const anim = await page.locator(".reveal").first().evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(parseFloat(anim) || 0).toBeLessThanOrEqual(0.01);
  });

  test("NFR-07 third parties limited to Google Fonts and jsDelivr; no cookies", async ({ page }) => {
    const hosts = new Set();
    page.on("request", (r) => { const u = new URL(r.url()); if (u.hostname !== "127.0.0.1") hosts.add(u.hostname); });
    await page.goto("/index.html");
    await page.waitForTimeout(800);
    for (const h of hosts) expect(h).toMatch(/^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)$/);
    expect(await page.context().cookies()).toEqual([]);
  });
});
