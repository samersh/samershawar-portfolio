// Content rules CR-01 to CR-04 from .kiro/steering/content.md.
const { test, expect } = require("@playwright/test");
const { ALL_PAGES } = require("./helpers/site");

const BANNED = ["delve", "leverage", "seamless", "passionate", "innovative", "cutting-edge", "empower", "elevate", "robust", "holistic", "synergy"];

test.describe("content rules", () => {
  test("CR-01 no em or en dash on any page", async ({ request }) => {
    for (const p of ALL_PAGES) {
      const html = await (await request.get(p)).text();
      const body = html.replace(/<script[\s\S]*?<\/script>/g, "");
      const hits = body.match(/[—–]/g) || [];
      expect(hits, `${p} long dashes`).toHaveLength(0);
    }
  });

  test("CR-03 Novaid is a pre-launch MVP everywhere it is described", async ({ page }) => {
    await page.goto("/index.html");
    const chapter = await page.locator('.chap[data-i="5"] .inner').textContent();
    expect(chapter).toContain("not yet launched to customers");
    expect(chapter).not.toMatch(/shipped/i);
    const card = await page.locator("#work .feat-card").first().innerText();
    expect(card).toContain("not yet launched to customers");
    await page.goto("/work/novaid.html");
    const text = await page.locator("body").innerText();
    expect(text).toMatch(/not yet launched|pre-launch/);
    expect(text).not.toMatch(/launched to customers|live with customers|shipped to customers/i);
  });

  test("CR-04 no banned words in Samer's own copy (quotes and the paper abstract are verbatim and exempt)", async ({ page }) => {
    await page.goto("/index.html");
    const text = await page.evaluate(() => {
      const clone = document.body.cloneNode(true);
      clone.querySelectorAll("script, style, blockquote, .paper-card p, dialog").forEach((e) => e.remove());
      return clone.textContent.replace(/\s+/g, " ");
    });
    for (const w of BANNED) expect(text, w).not.toMatch(new RegExp(`\\b${w}`, "i"));
    expect(text).not.toMatch(/\bjourney\b/i);
  });

  test("CR-02 each figure lives in its chapter and at most once more on its Work card", async ({ page }) => {
    await page.goto("/index.html");
    const story = (await page.locator(".journey").textContent()).replace(/\s+/g, " ");
    const rest = await page.evaluate(() => {
      const clone = document.body.cloneNode(true);
      clone.querySelector(".journey").remove();
      clone.querySelectorAll("script, style, dialog").forEach((e) => e.remove());
      return clone.textContent.replace(/\s+/g, " ");
    });
    const count = (s, re) => (s.match(re) || []).length;
    for (const [label, re] of [["40%", /40%/g], ["30%", /30%/g], ["8 sellers", /8 sellers/g], ["6 of 6", /6 \/ 6|6 of 6/g], ["10 designers", /10 (emerging )?designers/g]]) {
      expect(count(story, re), `${label} once in the story`).toBe(1);
      expect(count(rest, re), `${label} at most once outside the story`).toBeLessThanOrEqual(1);
    }
  });

  test("location is written one way", async ({ page }) => {
    await page.goto("/index.html");
    const text = await page.locator("body").innerText();
    expect(text).toContain("Co-founder of Novaid · Jerusalem");
    expect(text).not.toMatch(/Doha and Jerusalem|Jerusalem and Doha|Doha & Jerusalem|Doha \/ Jerusalem/);
  });
});
