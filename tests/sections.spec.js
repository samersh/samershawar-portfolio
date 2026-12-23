// Specs 06, 07, 08: kind words, writing, contact band and footer. FR-50, FR-60, FR-70.
const { test, expect } = require("@playwright/test");
const { imageLoaded } = require("./helpers/site");

test.describe("kind words, writing, contact", () => {
  test.beforeEach(async ({ page }) => page.goto("/index.html"));

  test("FR-50 three quotes with names, roles and a text partner list", async ({ page }) => {
    const cells = page.locator("#words .quote-cell");
    await expect(cells).toHaveCount(3);
    const names = await page.locator("#words cite .who").allInnerTexts();
    expect(names).toEqual(["Dr. Hanna Kreitem", "Geraldine de Bastion", "Mohammed Yaseen"]);
    for (let i = 0; i < 3; i++) {
      expect((await cells.nth(i).locator("blockquote").innerText()).length).toBeGreaterThan(80);
      await expect(cells.nth(i).locator("cite .what")).not.toBeEmpty();
    }
    const strip = page.locator("#words .clients-strip");
    for (const p of ["Clove", "Goethe-Institut", "Institut Français", "Global Innovation Gathering", "JHF"]) await expect(strip).toContainText(p);
    await expect(strip.locator("img")).toHaveCount(0);
    await expect(page.locator("#words .sec-head h2")).toHaveAttribute("data-ghost", "Kind words");
  });

  test("FR-60 the paper first, then four articles, with no repeated Medium eyebrow", async ({ page }) => {
    const w = page.locator("#writing");
    await expect(w.locator(".paper-card")).toHaveCount(1);
    await expect(w.locator(".paper-card")).toHaveAttribute("href", /dl\.acm\.org/);
    await expect(w.locator(".paper-card")).toContainText("Read the paper on ACM");
    const cards = w.locator(".article-card");
    await expect(cards).toHaveCount(4);
    for (const m of await cards.locator(".meta").allInnerTexts()) expect(m).not.toMatch(/^Medium/);
    await expect(cards.first()).toHaveClass(/is-draft/);
    await expect(cards.first()).toContainText("link when published");
    for (let i = 1; i < 4; i++) {
      await expect(cards.nth(i)).toHaveAttribute("href", /^https:\/\/medium\.com\//);
      await expect(cards.nth(i)).toHaveAttribute("target", "_blank");
      await expect(cards.nth(i)).toHaveAttribute("rel", /noopener/);
    }
    await expect(w.locator(".sec-head h2")).toHaveText("A paper and articles on Medium");
  });

  test("FR-70 contact band: copy, three buttons, a photo that is not the portrait", async ({ page }) => {
    const band = page.locator("#contact .cta-band");
    await expect(band.locator(".num")).toHaveText("Let’s talk");
    await expect(band.locator("h2")).toHaveText("Open to senior product design roles");
    await expect(band.locator("p").first()).toHaveText("Remote or in the Gulf. The fastest way to reach me is email.");
    const btns = band.locator(".btns a");
    await expect(btns).toHaveCount(3);
    await expect(btns.nth(0)).toHaveClass(/fill/);
    await expect(btns.nth(0)).toHaveAttribute("href", /^mailto:/);
    await expect(btns.nth(1)).toHaveAttribute("href", /linkedin\.com/);
    await expect(btns.nth(1)).toHaveAttribute("rel", /noopener/);
    await expect(btns.nth(2)).toHaveAttribute("href", /samer-shawar-cv\.pdf\?v=\d+/);
    const src = await band.locator(".cta-img img").getAttribute("src");
    expect(src).not.toMatch(/portrait/);
    expect(await imageLoaded(band.locator(".cta-img img"))).toBe(true);
  });

  test("FR-70 footer: signature, two links, one location, no site URL, live year", async ({ page }) => {
    const foot = page.locator("#contact .contact-foot");
    await expect(foot.locator(".sig img")).toHaveCount(1);
    await expect(foot.locator("a")).toHaveCount(2);
    const text = await foot.innerText();
    expect(text).toContain(`© ${new Date().getFullYear()} Samer Shawar · Doha and Jerusalem`);
    expect(text).not.toMatch(/samershawar\.com/);
  });
});
