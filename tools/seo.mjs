#!/usr/bin/env node
// Search block for every page, plus sitemap.xml and robots.txt. No dependencies.
//   npm run seo          write
//   npm run seo:check    fail if anything is missing or out of date
// Everything is read from the pages themselves: title, description, h1, and the homepage's links to work/ and workshops/.
// Spec: .kiro/specs/13-search
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join, basename } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = process.env.SITE_ROOT || join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.samershawar.com";
const PERSON = `${SITE}/#samer`;
const START = "<!-- search:start (npm run seo writes this block) -->";
const END = "<!-- search:end -->";
const check = process.argv.includes("--check");

const read = (p) => readFileSync(join(ROOT, p), "utf8");
const decode = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const attr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const one = (html, re) => { const m = html.match(re); return m ? decode(m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()) : ""; };

const problems = [];
const home = read("index.html");
const list = (dir) => (existsSync(join(ROOT, dir)) ? readdirSync(join(ROOT, dir)).filter((f) => f.endsWith(".html")).sort().map((f) => `${dir}/${f}`) : []);
const pages = [...list("work"), ...list("workshops")];
const linked = [...new Set([...home.matchAll(/href="((?:work|workshops)\/[a-z0-9-]+\.html)"/g)].map((m) => m[1]))];

function facts(file) {
  const html = read(file);
  const isHome = file === "index.html";
  const slug = isHome ? "home" : basename(file, ".html");
  const f = {
    file, html, isHome, slug,
    url: isHome ? `${SITE}/` : `${SITE}/${file}`,
    title: one(html, /<title>([\s\S]*?)<\/title>/),
    description: one(html, /<meta name="description" content="([^"]*)"/),
    h1: one(html, /<h1[^>]*>([\s\S]*?)<\/h1>/),
    image: `assets/img/og/${slug}.jpg`,
  };
  if (!f.title) problems.push(`${file}: no <title>`);
  if (!f.description) problems.push(`${file}: no meta description`);
  else if (f.description.length < 50 || f.description.length > 300) problems.push(`${file}: the description is ${f.description.length} characters, keep it between 50 and 300`);
  if (!f.h1) problems.push(`${file}: no h1`);
  if (!existsSync(join(ROOT, f.image))) problems.push(`${file}: no preview image at ${f.image} (python3 tools/build_og.py ${slug})`);
  return f;
}

// Only what the homepage already says about Samer. Change the page first, then this.
function graph(f) {
  const person = { "@type": "Person", "@id": PERSON, name: "Samer Shawar", url: `${SITE}/` };
  if (f.isHome) {
    return [
      { "@type": "WebSite", "@id": `${SITE}/#website`, url: `${SITE}/`, name: "Samer Shawar", inLanguage: "en" },
      { "@type": "ProfilePage", "@id": `${SITE}/#page`, url: `${SITE}/`, name: f.title, isPartOf: { "@id": `${SITE}/#website` }, mainEntity: { "@id": PERSON } },
      {
        ...person,
        jobTitle: "Product Designer",
        description: f.description,
        image: `${SITE}/${f.image}`,
        sameAs: ["https://www.linkedin.com/in/samersh/"],
        worksFor: { "@type": "Organization", name: "Novaid" },
        alumniOf: ["Universität Siegen", "Musrara Art School", "Arab American University"].map((name) => ({ "@type": "EducationalOrganization", name })),
        memberOf: { "@type": "Organization", name: "Global Innovation Gathering" },
      },
      {
        "@type": "ScholarlyArticle",
        name: "Glimpses from Palestine: Preserving the Inaccessible in VR Technology",
        url: "https://dl.acm.org/doi/10.1145/3742800.3742850",
        author: [{ "@id": PERSON }, { "@type": "Person", name: "Konstantin Kosta Aal" }, { "@type": "Person", name: "Volker Wulf" }],
      },
    ];
  }
  return [
    { "@type": "CreativeWork", "@id": `${f.url}#work`, url: f.url, name: f.h1, headline: f.title, description: f.description, image: `${SITE}/${f.image}`, inLanguage: "en", author: person },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Samer Shawar", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: f.h1, item: f.url },
      ],
    },
  ];
}

function block(f) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph(f) }).replace(/</g, "\\u003c");
  const og = (p, v) => `<meta property="og:${p}" content="${attr(v)}">`;
  return [
    START,
    `<link rel="canonical" href="${f.url}">`,
    og("type", f.isHome ? "profile" : "article"),
    og("site_name", "Samer Shawar"),
    og("title", f.title),
    og("description", f.description),
    og("url", f.url),
    og("image", `${SITE}/${f.image}`),
    og("image:width", "1200"),
    og("image:height", "630"),
    `<meta name="twitter:card" content="summary_large_image">`,
    `<script type="application/ld+json">${json}</script>`,
    END,
  ].join("\n");
}

const outputs = new Map();
for (const file of ["index.html", ...pages]) {
  const f = facts(file);
  const next = f.html.includes(START)
    ? f.html.replace(new RegExp(`${START.replace(/[()]/g, "\\$&")}[\\s\\S]*?${END}`), () => block(f))
    : f.html.replace(/(<meta name="description" content="[^"]*">)/, (m) => `${m}\n${block(f)}`);
  outputs.set(file, next);
}

for (const l of linked) if (!pages.includes(l)) problems.push(`index.html links ${l}, which does not exist`);
const slugs = pages.map((p) => basename(p));
for (const x of new Set(slugs.filter((x, i) => slugs.indexOf(x) !== i))) problems.push(`${x} is in work/ and in workshops/: they would share one preview image`);

// The sitemap lists what the homepage links. A page that is not linked yet stays out.
const urls = [`${SITE}/`, ...linked.map((f) => `${SITE}/${f}`)];
outputs.set("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
// Everyone may read the site, which includes Googlebot, Bingbot and OAI-SearchBot (ChatGPT search).
outputs.set("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

let changed = 0;
for (const [file, text] of outputs) {
  const now = existsSync(join(ROOT, file)) ? read(file) : null;
  if (now === text) continue;
  changed++;
  if (check) problems.push(`${file}: search block out of date (npm run seo)`);
  else { writeFileSync(join(ROOT, file), text); console.log(`wrote ${file}`); }
}

if (problems.length) {
  console.error(`\nSearch check: ${problems.length} to fix\n` + problems.map((p) => `- ${p}`).join("\n"));
  process.exit(1);
}
console.log(check ? "Search check: all pages are up to date" : `Search: ${changed} file(s) written`);
