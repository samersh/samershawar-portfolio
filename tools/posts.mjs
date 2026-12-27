#!/usr/bin/env node
// LinkedIn posts in, case study and workshop pages out. No dependencies, and it never opens linkedin.com:
// LinkedIn bars tools from copying its pages, so posts arrive as a file Samer saves or pastes.
//   npm run posts                                  posts not handled yet, with the closest pages
//   npm run posts -- show <id>                     one post in full
//   npm run posts -- log <id> <decision> [page]    decision: update, new, skip or hold
//                                                  page: athena for work/athena.html, workshops/<name> for a workshop
// Posts live in drafts/linkedin/ (git-ignored, private): a .txt or .md file per pasted post,
// or Shares.csv from LinkedIn's own data export. Decisions live in .kiro/linkedin-log.json, without the text.
// Spec: .kiro/specs/12-harness
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, basename } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = process.env.SITE_ROOT || join(dirname(fileURLToPath(import.meta.url)), "..");
const INBOX = join(ROOT, "drafts", "linkedin");
const LOG = join(ROOT, ".kiro", "linkedin-log.json");
export const DECISIONS = ["update", "new", "skip", "hold"];

export function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x !== "")) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x !== "")) rows.push(row);
  return rows;
}

// Some exports wrap every line of a post in its own pair of quotes; drop those, keep real quotes.
const tidy = (s) => {
  const lines = s.replace(/\r/g, "").split("\n");
  const wrapped = lines.length > 1 && /"$/.test(lines[0]) && /^"/.test(lines[lines.length - 1]);
  return (wrapped ? lines.map((l) => l.replace(/^"|"$/g, "")) : lines).join("\n").trim();
};

export function postsFromCsv(text) {
  const [head, ...rows] = parseCsv(text);
  if (!head) return [];
  const col = (...names) => head.findIndex((h) => names.includes(h.trim().toLowerCase().replace(/[\s_]/g, "")));
  const at = { date: col("date"), link: col("sharelink", "link", "url"), text: col("sharecommentary", "commentary", "text"), url: col("sharedurl"), seen: col("visibility") };
  if (at.text < 0) throw new Error(`this CSV has no post text column (found: ${head.join(", ")})`);
  const get = (r, i) => (i < 0 ? "" : (r[i] || "").trim());
  return rows.map((r) => ({ date: get(r, at.date).slice(0, 10), link: get(r, at.link), text: tidy(get(r, at.text)), shared: get(r, at.url), visibility: get(r, at.seen) })).filter((p) => p.text);
}

// A pasted post: plain text, optionally opened by its link and a date like 2026-12-08, each on its own line.
export function postFromText(text) {
  const lines = text.replace(/\r/g, "").split("\n");
  const p = { date: "", link: "", text: "", shared: "", visibility: "" };
  while (lines.length) {
    const l = lines[0].trim();
    if (!l) lines.shift();
    else if (!p.link && /^https:\/\/([a-z]+\.)?linkedin\.com\/\S+$/.test(l)) { p.link = l.split("?")[0]; lines.shift(); }
    else if (!p.date && /^\d{4}-\d{2}-\d{2}$/.test(l)) { p.date = l; lines.shift(); }
    else break;
  }
  p.text = lines.join("\n").trim();
  return p;
}

// The id comes from the words, so the same post pasted once and exported later counts once.
export const idOf = (p) => createHash("sha256").update(p.text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()).digest("hex").slice(0, 8);

const COMMON = new Set("the and for that this with you your are was were has have had from they them their its his her our out one two all not but can how who what when where why will just into over than then there here about more new day get got first been being also very like some any each other after before share happy".split(" "));
const words = (s) => (s.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || []);
const telling = (s) => words(s).filter((w) => !COMMON.has(w));
const strip = (h) => h.replace(/<(script|style|nav|footer)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/g, " ");

export function loadPages(root = ROOT) {
  return ["work", "workshops"].filter((dir) => existsSync(join(root, dir))).flatMap((dir) => readdirSync(join(root, dir)).filter((f) => f.endsWith(".html")).map((f) => {
    const html = readFileSync(join(root, dir, f), "utf8");
    const name = strip((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || ["", f])[1]).trim();
    const slug = basename(f, ".html");
    return { page: dir === "work" ? slug : `${dir}/${slug}`, name, words: new Set(words(strip(html))) };
  }));
}

// A hint for the person or model deciding, never the decision: named beats shared words, rare words beat common ones.
export function closest(text, pages) {
  const said = new Set(telling(text));
  const flat = ` ${words(text).join(" ")} `;
  const df = (w) => pages.filter((p) => p.words.has(w)).length;
  const weight = (w) => { const n = df(w); return n ? Math.log((pages.length + 1) / n) : 0; };
  const total = [...said].reduce((s, w) => s + (weight(w) || Math.log(pages.length + 1)), 0) || 1;
  return pages.map((p) => {
    const shared = [...said].filter((w) => p.words.has(w));
    const nameWords = words(p.name).join(" ");
    const named = nameWords.length > 0 && flat.includes(` ${nameWords} `);
    const score = shared.reduce((s, w) => s + weight(w), 0) / total;
    return { page: p.page, name: p.name, named, score: Math.round(score * 100), shared: shared.sort((a, b) => weight(b) - weight(a)).slice(0, 5) };
  }).sort((a, b) => b.named - a.named || b.score - a.score).slice(0, 3);
}

function loadPosts() {
  if (!existsSync(INBOX)) return [];
  const all = new Map();
  for (const f of readdirSync(INBOX).sort()) {
    const text = () => readFileSync(join(INBOX, f), "utf8");
    const found = /\.csv$/i.test(f) ? postsFromCsv(text()) : /\.(txt|md)$/i.test(f) ? [postFromText(text())] : [];
    for (const p of found) if (p.text) {
      const id = idOf(p), had = all.get(id);
      all.set(id, { ...p, id, file: f, date: p.date || had?.date || "", link: p.link || had?.link || "" });
    }
  }
  return [...all.values()].sort((a, b) => (b.date || "9").localeCompare(a.date || "9"));
}

const loadLog = () => (existsSync(LOG) ? JSON.parse(readFileSync(LOG, "utf8")) : []);

function main([cmd = "list", id, decision, page]) {
  mkdirSync(INBOX, { recursive: true });
  const posts = loadPosts(), log = loadLog();
  const find = () => posts.find((p) => p.id === id) || (console.error(`no post ${id} in drafts/linkedin`), process.exit(1));
  if (cmd === "show") {
    const p = find();
    console.log(JSON.stringify({ ...p, closest: closest(p.text, loadPages()) }, null, 2));
  } else if (cmd === "log") {
    const p = find();
    if (!DECISIONS.includes(decision)) { console.error(`decision is one of ${DECISIONS.join(", ")}`); process.exit(1); }
    const file = /^workshops\//.test(page || "") ? `${page}.html` : `work/${page}.html`;
    if ((decision === "update" || decision === "new") && !existsSync(join(ROOT, file))) { console.error(`${file} does not exist`); process.exit(1); }
    const next = log.filter((e) => e.id !== id);
    next.push({ id, date: p.date, link: p.link, decision, ...(page ? { page } : {}) });
    writeFileSync(LOG, JSON.stringify(next, null, 2) + "\n");
    console.log(`logged ${id}: ${decision}${page ? ` ${page}` : ""}`);
  } else if (cmd === "list") {
    const done = new Set(log.filter((e) => e.decision !== "hold").map((e) => e.id));
    const open = posts.filter((p) => !done.has(p.id));
    if (!open.length) return console.log(posts.length ? `No new posts (${posts.length} already handled).` : "No posts yet. Save one as a .txt file in drafts/linkedin/, or put Shares.csv from LinkedIn's data export there.");
    const pages = loadPages();
    for (const p of open) {
      const held = log.some((e) => e.id === p.id) ? " (on hold)" : "";
      console.log(`${p.id}  ${p.date || "no date"}${held}  ${words(p.text).length} words  ${p.text.split("\n")[0].slice(0, 80)}`);
      for (const c of closest(p.text, pages)) console.log(`          ${c.named ? "NAMED " : ""}${c.name} ${c.score}%  ${c.shared.join(", ")}`);
    }
  } else { console.error("use: list, show <id>, log <id> <decision> [page]"); process.exit(1); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
