// Spec 01 site shell: FR-01 to FR-05, FR-80. Cache versions, nav, favicons, CV.
const { test, expect } = require("@playwright/test");
const { ALL_PAGES, CASE_PAGES } = require("./helpers/site");

test.describe("site shell", () => {
  test("FR-01 one stylesheet and one script version across all pages", async ({ request }) => {
    const css = new Set(), js = new Set();
    for (const p of ALL_PAGES) {
      const html = await (await request.get(p)).text();
      const c = html.match(/css\/site\.css\?v=(\w+)/g) || [];
      const j = html.match(/js\/main\.js\?v=(\w+)/g) || [];
      expect(c, `${p} stylesheet tags`).toHaveLength(1);
      expect(j, `${p} script tags`).toHaveLength(1);
      css.add(c[0].split("v=")[1]);
      js.add(j[0].split("v=")[1]);
    }
    expect([...css], "distinct site.css versions").toHaveLength(1);
    expect([...js], "distinct main.js versions").toHaveLength(1);
  });

  test("FR-04 every page declares the favicon set and theme colour", async ({ request }) => {
    for (const p of ALL_PAGES) {
      const html = await (await request.get(p)).text();
      expect(html, p).toMatch(/rel="icon" href="\/favicon\.ico"/);
      expect(html, p).toMatch(/rel="icon" href="\/assets\/favicon\.svg"/);
      expect(html, p).toMatch(/rel="apple-touch-icon" href="\/assets\/apple-touch-icon\.png"/);
      expect(html, p).toMatch(/name="theme-color" content="#161616"/);
    }
    for (const [url, type] of [["/favicon.ico", /icon|image/], ["/assets/favicon.svg", /svg/], ["/assets/apple-touch-icon.png", /png/]]) {
      const r = await request.get(url);
      expect(r.status(), url).toBe(200);
      expect(r.headers()["content-type"], url).toMatch(type);
    }
  });

  test("FR-80 the CV is served as a PDF at the version the page links", async ({ request }) => {
    const html = await (await request.get("/index.html")).text();
    const links = [...new Set(html.match(/assets\/samer-shawar-cv\.pdf\?v=\d+/g))];
    expect(links, "one CV version on the page").toHaveLength(1);
    const r = await request.get("/" + links[0]);
    expect(r.status()).toBe(200);
    expect(r.headers()["content-type"]).toMatch(/pdf/);
    expect((await r.body()).subarray(0, 5).toString()).toBe("%PDF-");
  });

  test("FR-02 homepage nav: logo, section links, mailto pill", async ({ page }, info) => {
    await page.goto("/index.html");
    const nav = page.locator("nav.site-nav");
    await expect(nav).toBeVisible();
    await expect(nav.locator('a[href="#story"]')).toHaveText("Story");
    await expect(nav.locator('a[href="#work"]')).toHaveText("Work");
    await expect(nav.locator('a[href="#workshops"]')).toHaveText("Workshops");
    await expect(nav.locator('a[href="#workshops"]')).toBeVisible();
    await expect(nav.locator('a[href="#contact"]')).toHaveText("Contact");
    const writing = nav.locator('a[href="#writing"]');
    if (info.project.name === "mobile") await expect(writing).toBeHidden();
    else await expect(writing).toBeVisible();
    await expect(nav.locator("a.nav-cta")).toHaveAttribute("href", /^mailto:/);
    for (const href of ["#story", "#work", "#workshops", "#writing", "#contact"]) {
      await expect(page.locator(href), `${href} target exists`).toHaveCount(1);
    }
  });

  test("FR-05 case page nav links resolve to homepage anchors", async ({ page, request }) => {
    const index = await (await request.get("/index.html")).text();
    for (const p of CASE_PAGES) {
      const html = await (await request.get(p)).text();
      const hrefs = html.match(/href="\.\.\/index\.html#([a-z]+)"/g) || [];
      expect(hrefs.length, `${p} nav anchors`).toBeGreaterThanOrEqual(3);
      for (const h of hrefs) {
        const id = h.match(/#([a-z]+)/)[1];
        expect(index, `${p} links to #${id}`).toMatch(new RegExp(`id="${id}"`));
      }
    }
    await page.goto("/work/novaid.html");
    await expect(page.locator("nav.site-nav .nav-status")).toContainText("Case study");
  });

  test("FR-03 nav underlines the section in view", async ({ page }, info) => {
    test.skip(info.project.name === "mobile", "desktop behaviour");
    await page.goto("/index.html");
    // put the top of #work at 10% of the viewport so the 30% to 40% observer band sits inside it
    await page.evaluate(() => {
      const r = document.querySelector("#work").getBoundingClientRect();
      scrollTo(0, scrollY + r.top - innerHeight * 0.1);
    });
    await expect(page.locator('.nav-links a[href="#work"]')).toHaveClass(/active/);
    await expect(page.locator('.nav-links a[href="#story"]')).not.toHaveClass(/active/);
  });
});
