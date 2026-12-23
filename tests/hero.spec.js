// Spec 02 hero: FR-10, FR-11.
const { test, expect } = require("@playwright/test");

test.describe("hero", () => {
  test.beforeEach(async ({ page }) => page.goto("/index.html"));

  test("FR-10 order and copy of the first screen", async ({ page }) => {
    const hero = page.locator("header.hero#top");
    await expect(hero.locator(".eyebrow")).toHaveText("Hello, my name is");
    await expect(hero.locator("h1")).toContainText(/Samer\s*Shawar/);
    await expect(hero.locator("p.lede, .lede")).toHaveText(
      "Product designer. I turn research into products people can use, from a dispatch control room to the hands of a bystander giving first aid."
    );
    await expect(hero).toContainText("Co-founder of Novaid · Doha and Jerusalem · Open to senior product design roles");
  });

  test("FR-11 the lede names no device", async ({ page }) => {
    const text = await page.locator("header.hero").innerText();
    expect(text).not.toMatch(/iPhone|iPad|HoloLens|Android/);
  });

  test("buttons point at the work and the current CV", async ({ page, request }) => {
    const hero = page.locator("header.hero");
    await expect(hero.locator("a.btn.fill")).toHaveAttribute("href", "#work");
    const cv = await hero.locator("a.btn.ghost").getAttribute("href");
    expect(cv).toMatch(/^assets\/samer-shawar-cv\.pdf\?v=\d+$/);
    expect((await request.get("/" + cv)).status()).toBe(200);
  });

  test("portrait loads and is not reused in the contact band", async ({ page }) => {
    const img = page.locator("header.hero img").first();
    await expect(img).toBeVisible();
    expect(await img.evaluate((i) => i.complete && i.naturalWidth > 0)).toBe(true);
    const src = await img.getAttribute("src");
    const bandSrc = await page.locator(".cta-img img").getAttribute("src");
    expect(bandSrc).not.toBe(src);
  });
});
