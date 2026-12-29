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

  test("FR-02 homepage nav: logo, section links, contact pill", async ({ page }, info) => {
    await page.goto("/index.html");
    const nav = page.locator("nav.site-nav");
    await expect(nav).toBeVisible();
    await expect(nav.locator('a[href="#story"]')).toHaveText("Story");
    await expect(nav.locator('a[href="#work"]')).toHaveText("Work");
    await expect(nav.locator('a[href="#workshops"]')).toHaveText("Workshops");
    await expect(nav.locator('a[href="#workshops"]')).toBeVisible();
    await expect(nav.locator('.nav-links a[href="#contact"]')).toHaveText("Contact");
    const writing = nav.locator('a[href="#writing"]');
    if (info.project.name === "mobile") await expect(writing).toBeHidden();
    else await expect(writing).toBeVisible();
    await expect(nav.locator("a.nav-cta")).toHaveText("Let’s talk");
    await expect(nav.locator("a.nav-cta")).toHaveAttribute("href", "#contact");
    for (const href of ["#story", "#work", "#workshops", "#writing", "#contact"]) {
      await expect(page.locator(href), `${href} target exists`).toHaveCount(1);
    }
  });

  test("FR-02 the Let's talk pill lands on the contact section, from the top and from mid-story", async ({ page }, info) => {
    test.skip(info.project.name === "mobile", "the pill is hidden on phones");
    await page.goto("/index.html");
    const email = page.locator('#contact a.btn[href^="mailto:"]');
    for (const from of ["top", "mid-story"]) {
      await page.evaluate((f) => {
        const j = document.querySelector(".journey").getBoundingClientRect().top + scrollY;
        scrollTo({ top: f === "top" ? 0 : j + innerHeight * 2.5, behavior: "instant" });
      }, from);
      await page.locator("a.nav-cta").click();
      await expect(email, `email button in view, from ${from}`).toBeInViewport({ ratio: 0.95, timeout: 8000 });
      await expect(page.locator("#contact h2")).toBeInViewport({ ratio: 0.95 });
    }
  });

  test("FR-02 the pill's text sits on the same line as the menu links", async ({ page }, info) => {
    test.skip(info.project.name === "mobile", "the pill is hidden on phones");
    await page.goto("/index.html");
    for (const width of [1920, 1280, 1000, 760]) {
      await page.setViewportSize({ width, height: 800 });
      const [link, pill] = await page.evaluate(() => [".nav-links li:last-child a", ".nav-cta"].map((s) => {
        const mark = document.createElement("span"); // an empty inline-block sits exactly on the text baseline
        mark.style.display = "inline-block";
        document.querySelector(s).append(mark);
        const y = mark.getBoundingClientRect().bottom;
        mark.remove();
        return y;
      }));
      expect(Math.abs(link - pill), `baselines at ${width}`).toBeLessThan(0.1);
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
