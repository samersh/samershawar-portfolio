// Spec 04 selected work: FR-30 to FR-33.
const { test, expect } = require("@playwright/test");
const { CASE_PAGES, UNLINKED } = require("./helpers/site");
const LINKED = CASE_PAGES.length - UNLINKED.length; // three featured, the rest in the compact grid

test.describe("selected work", () => {
  test.beforeEach(async ({ page }) => page.goto("/index.html"));

  test("FR-30 featured trio in order with result rows", async ({ page }) => {
    const titles = page.locator("#work .feat-card .feat-title");
    await expect(titles).toHaveCount(3);
    const t = await titles.allInnerTexts();
    expect(t[0]).toMatch(/Novaid/);
    expect(t[1]).toMatch(/Clove/);
    expect(t[2]).toMatch(/3D Modeling UI/);
    for (let i = 0; i < 3; i++) {
      const card = page.locator("#work .feat-card").nth(i);
      await expect(card.locator(".feat-media img, .feat-media video")).toHaveCount(1);
      await expect(card.locator(".feat-hook")).toHaveCount(1);
      await expect(card.locator(".feat-row")).toHaveCount(2);
      await expect(card.locator(".feat-cta")).toContainText(/case study/i);
    }
  });

  test("CR-03 the Novaid card says the MVP is not launched and never says shipped", async ({ page }) => {
    const card = page.locator("#work .feat-card").first();
    await expect(card).toContainText("not yet launched to customers");
    expect(await card.innerText()).not.toMatch(/shipped|live with customers/i);
  });

  test("FR-31 every other project follows, numbered from 04 with no gaps", async ({ page }) => {
    const cards = page.locator("#work .proj-card");
    await expect(cards).toHaveCount(LINKED - 3);
    const numbers = await cards.locator(".proj-no").allTextContents();
    expect(numbers).toEqual(numbers.map((_, i) => String(i + 4).padStart(2, "0")));
    await expect(page.locator("#work .arch-count")).toHaveText(String(LINKED - 3));
  });

  test("FR-33 all work links resolve", async ({ page, request }) => {
    const hrefs = await page.locator("#work a[href^='work/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    const unique = [...new Set(hrefs)];
    expect(unique).toHaveLength(LINKED);
    for (const h of unique) expect((await request.get("/" + h)).status(), h).toBe(200);
  });

  test("FR-32 the work band stays dark", async ({ page }) => {
    const lum = await page.locator("#work").evaluate((sec) => {
      const parse = (s) => s.match(/\d+(\.\d+)?/g).map(Number);
      let e = sec, c;
      while (e) { c = parse(getComputedStyle(e).backgroundColor); if (c.length < 4 || c[3] > 0) break; e = e.parentElement; }
      const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
    });
    expect(lum).toBeLessThan(0.05);
    await expect(page.locator("#work .sec-head .num")).toHaveText("Selected work");
    await expect(page.locator("#work .sec-head h2")).toHaveAttribute("data-ghost", "Selected work");
    await expect(page.locator("#work .sec-head h2")).toHaveText("Three case studies");
  });
});
