// Spec 13 search: SR-01 to SR-08. What search engines, AI search and link previews read. No browser needed.
const { test, expect } = require("@playwright/test");
const { execFileSync } = require("child_process");
const path = require("path");
const { ALL_PAGES, UNLINKED } = require("./helpers/site");
const ROOT = path.join(__dirname, "..");
const SITE = "https://www.samershawar.com";
const pick = (html, re) => (html.match(re) || [])[1];

test.describe("search", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "same files in every viewport"));

  test("SR-01 every page's search block is present and up to date (npm run seo)", () => {
    const out = execFileSync("node", ["tools/seo.mjs", "--check"], { cwd: ROOT, encoding: "utf8" });
    expect(out).toContain("up to date");
  });

  test("SR-02 titles, descriptions and canonical addresses are unique", async ({ request }) => {
    const seen = { title: new Map(), description: new Map(), canonical: new Map() };
    for (const p of ALL_PAGES) {
      const html = await (await request.get(p)).text();
      const got = {
        title: pick(html, /<title>([^<]+)<\/title>/),
        description: pick(html, /<meta name="description" content="([^"]+)"/),
        canonical: pick(html, /<link rel="canonical" href="([^"]+)"/),
      };
      for (const [k, v] of Object.entries(got)) {
        expect(v, `${p} ${k}`).toBeTruthy();
        expect(seen[k].get(v), `${p} has the same ${k} as another page`).toBeUndefined();
        seen[k].set(v, p);
      }
      expect(got.canonical).toBe(p === "/index.html" ? `${SITE}/` : SITE + p);
      // Only a page without a homepage card may ask search engines to stay away.
      if (!UNLINKED.includes(p)) expect(/name="robots"[^>]*noindex/.test(html), `${p} asks not to be found`).toBe(false);
    }
  });

  test("SR-03 every page has a 1200 by 630 preview image that loads", async ({ request }) => {
    for (const p of ALL_PAGES) {
      const html = await (await request.get(p)).text();
      const url = pick(html, /property="og:image" content="([^"]+)"/);
      expect(url, p).toMatch(new RegExp(`^${SITE}/assets/img/og/[a-z0-9-]+\\.jpg$`));
      const r = await request.get(url.replace(SITE, ""));
      expect(r.status(), url).toBe(200);
      expect(size(await r.body()), url).toEqual([1200, 630]);
    }
  });

  test("SR-04 the structured data parses and names Samer as the author", async ({ request }) => {
    for (const p of ALL_PAGES) {
      const html = await (await request.get(p)).text();
      const data = JSON.parse(pick(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/));
      const id = `${SITE}/#samer`;
      if (p === "/index.html") expect(data["@graph"].find((n) => n["@type"] === "Person")["@id"]).toBe(id);
      else expect(data["@graph"].find((n) => n["@type"] === "CreativeWork").author["@id"], p).toBe(id);
    }
  });

  test("SR-07 the homepage keeps Google Search Console's line", async ({ request }) => {
    const html = await (await request.get("/index.html")).text();
    expect(pick(html, /<meta name="google-site-verification" content="([\w-]+)">/)).toBeTruthy();
  });

  test("SR-05 the sitemap lists every linked page, and robots.txt lets search engines in", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const listed = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const want = ALL_PAGES.filter((p) => !UNLINKED.includes(p)).map((p) => (p === "/index.html" ? `${SITE}/` : SITE + p));
    expect(listed.sort()).toEqual(want.sort());
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
    expect(robots).not.toMatch(/^Disallow:\s*\/\s*$/m);
  });

  test("SR-08 /hq forwards to a claude.ai page and is mentioned nowhere on the site", async ({ request }) => {
    const { redirects } = require("../vercel.json");
    expect(redirects).toHaveLength(1);
    expect(redirects[0]).toMatchObject({ source: "/hq", permanent: false });
    expect(redirects[0].destination).toMatch(/^https:\/\/claude\.ai\/artifact\/\w+$/);
    for (const p of [...ALL_PAGES, "/sitemap.xml", "/robots.txt"]) {
      expect(await (await request.get(p)).text(), p).not.toMatch(/\/hq\b/);
    }
  });
});

// Width and height from the JPEG's own header.
function size(b) {
  for (let i = 2; i < b.length; ) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}
