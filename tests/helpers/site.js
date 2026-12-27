// Shared fixtures and the accessibility audit used by hand during development, ported verbatim.
// The lists are the work/ and workshops/ folders themselves, so a new page is covered the moment its file exists.
const fs = require("fs");
const path = require("path");
const pagesIn = (dir) => fs.readdirSync(path.join(__dirname, "..", "..", dir)).filter((f) => f.endsWith(".html")).sort().map((f) => `/${dir}/${f}`);
const CASE_PAGES = pagesIn("work");
const WORKSHOP_PAGES = pagesIn("workshops");
// Pages that exist on purpose without a homepage card. botim: open item, see .kiro/specs/04-selected-work.
const UNLINKED = ["/work/botim.html"];
const FEATURED_PAGES = ["/work/novaid.html", "/work/clove.html", "/work/modeling-ui.html"];
const ALL_PAGES = ["/index.html", ...CASE_PAGES, ...WORKSHOP_PAGES];

// Attach before page.goto. Only errors raised by the site's own documents count: messages from third-party
// frames (the Google Drive video previews on four case pages) and CDN fetch failures are not site bugs.
function collectErrors(page) {
  const errors = [];
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const url = (m.location() && m.location().url) || "";
    if (/jsdelivr/.test(url)) return;
    if (url && !/^https?:\/\/127\.0\.0\.1(:\d+)?\//.test(url)) return;
    if (/ERR_INTERNET_DISCONNECTED|ERR_NAME_NOT_RESOLVED|ERR_CONNECTION/.test(m.text())) return;
    errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

async function horizontalOverflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

// Scroll reveals are driven by an IntersectionObserver; reveal everything so the audit sees the whole page.
async function revealAll(page) {
  await page.evaluate(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible")));
  await page.waitForTimeout(100);
}

// Runs in the page. Checks every visible text node for WCAG contrast and minimum size,
// and every control for a 24px target (inline text links are exempt, as in WCAG 2.5.8).
// Text inside aria-hidden elements is decorative and skipped.
function auditPage() {
  const parse = (s) => {
    const m = /rgba?\(([^)]+)\)/.exec(s || "");
    if (!m) return null;
    const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const shown = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const ancestorsShown = (el) => {
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
    }
    return true;
  };
  const bgOf = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
    }
    let bg = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
    return bg;
  };
  const name = (el) => el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") +
    (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).join(".") : "");

  const contrast = [], small = [], seen = new Set();
  let count = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue.trim()) continue;
    const el = node.parentElement;
    if (!el || el.closest("script,style,noscript,template")) continue;
    if (el.closest('[aria-hidden="true"]')) continue; // decorative glyphs, exempt from the contrast gate
    const dlg = el.closest("dialog");
    if (dlg && !dlg.open) continue;
    if (!shown(el) || !ancestorsShown(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    if (!range.getClientRects().length) continue;
    if (seen.has(el)) continue;
    seen.add(el);
    count++;
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize);
    const weight = parseInt(cs.fontWeight, 10) || 400;
    const text = node.nodeValue.trim().slice(0, 40);
    if (size < 12) small.push({ text, size, el: name(el) });
    let fg = parse(cs.color);
    if (!fg || fg.a === 0) continue;
    const bg = bgOf(el);
    if (fg.a < 1) fg = over(fg, bg);
    const need = size >= 24 || (size >= 18.66 && weight >= 700) ? 3 : 4.5;
    const r = ratio(fg, bg);
    if (r < need) contrast.push({ text, ratio: +r.toFixed(2), need, color: cs.color, bg: `rgb(${bg.r | 0},${bg.g | 0},${bg.b | 0})`, el: name(el) });
  }

  const targets = [];
  document.querySelectorAll('a, button, [role="button"], summary, input, select, textarea').forEach((el) => {
    if (!shown(el) || !ancestorsShown(el)) return;
    const dlg = el.closest("dialog");
    if (dlg && !dlg.open) return;
    const cs = getComputedStyle(el);
    const own = el.textContent.trim().length;
    const around = el.parentElement ? el.parentElement.textContent.trim().length : own;
    if (cs.display === "inline" && around > own + 2) return;
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.height < 24) targets.push({ el: name(el), w: +r.width.toFixed(1), h: +r.height.toFixed(1), text: el.textContent.trim().slice(0, 30) });
  });
  return { count, contrast, small, targets };
}

// Scroll so chapter i is the one on screen. Desktop chapters are sticky, so flow position is journey top + i viewports.
async function gotoChapter(page, i) {
  await page.evaluate((i) => {
    const chap = document.querySelector(`.chap[data-i="${i}"]`);
    if (getComputedStyle(chap).position === "sticky") {
      const top = document.querySelector(".journey").getBoundingClientRect().top + scrollY;
      scrollTo(0, top + i * innerHeight);
    } else {
      chap.scrollIntoView({ block: "start" });
    }
  }, i);
  await page.waitForTimeout(250);
}

async function imageLoaded(locator) {
  await locator.scrollIntoViewIfNeeded();
  return locator.evaluate((img) => img.complete && img.naturalWidth > 0 ? true : new Promise((res) => {
    img.addEventListener("load", () => res(img.naturalWidth > 0), { once: true });
    img.addEventListener("error", () => res(false), { once: true });
    setTimeout(() => res(img.complete && img.naturalWidth > 0), 5000);
  }));
}

module.exports = { UNLINKED, gotoChapter, imageLoaded, CASE_PAGES, WORKSHOP_PAGES, FEATURED_PAGES, ALL_PAGES, collectErrors, horizontalOverflow, revealAll, auditPage };
