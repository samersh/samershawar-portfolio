// Spec 12 harness: HR-01 to HR-05. The LinkedIn inbox and the pre-push hook. No browser needed.
const { test, expect } = require("@playwright/test");
const { execFileSync, spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "harness-"));

test.describe("harness", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "no viewport involved"));

  test("HR-01 reads LinkedIn's export: commas, quotes, line breaks and Arabic", async () => {
    const { postsFromCsv, idOf, postFromText } = await import("../tools/posts.mjs");
    const csv = 'Date,ShareLink,ShareCommentary,SharedUrl,MediaUrl,Visibility\r\n' +
      '2026-01-02 10:11:12,https://www.linkedin.com/feed/update/1,"One, two.\nHe said ""go"".",,,MEMBER_NETWORK\r\n' +
      '2026-01-03 10:11:12,https://www.linkedin.com/feed/update/2,"First line""\n""\n""Last line",,,MEMBER_NETWORK\r\n' +
      '2026-01-04 10:11:12,https://www.linkedin.com/feed/update/3,مرحبا,,,MEMBER_NETWORK\r\n' +
      '2026-01-05 10:11:12,https://www.linkedin.com/feed/update/4,,https://example.com,,MEMBER_NETWORK\r\n';
    const p = postsFromCsv(csv);
    expect(p.map((x) => x.text)).toEqual(['One, two.\nHe said "go".', "First line\n\nLast line", "مرحبا"]);
    expect(p[0].date).toBe("2026-01-02");
    const pasted = postFromText("https://www.linkedin.com/posts/x?utm=1\n2026-01-02\n\nOne, two.\nHe said \"go\".\n");
    expect(pasted.link).toBe("https://www.linkedin.com/posts/x");
    expect(idOf(pasted), "a pasted post and its exported copy count once").toBe(idOf(p[0]));
    expect(() => postsFromCsv("a,b\n1,2")).toThrow(/no post text column/);
  });

  test("HR-02 a post that names a case study points at it", async () => {
    const { closest, loadPages } = await import("../tools/posts.mjs");
    const pages = loadPages(ROOT);
    expect(closest("Tested Home Gate with two more neighbours this week.", pages)[0]).toMatchObject({ page: "home-gate", named: true });
    expect(closest("A hand controller for the garden watering system.", pages).some((c) => c.named)).toBe(false);
  });

  test("HR-03 a handled post is not offered again, one on hold is, and no post text is logged", () => {
    const dir = tmp();
    for (const d of ["work", ".kiro", "drafts/linkedin"]) fs.mkdirSync(path.join(dir, d), { recursive: true });
    fs.writeFileSync(path.join(dir, "work/a.html"), "<h1>Alpha</h1>");
    fs.writeFileSync(path.join(dir, "drafts/linkedin/p.txt"), "2026-01-01\nSecret words about Alpha");
    const run = (...a) => spawnSync("node", [path.join(ROOT, "tools/posts.mjs"), ...a], { env: { ...process.env, SITE_ROOT: dir }, encoding: "utf8" });
    const id = run().stdout.slice(0, 8);
    expect(run("log", id, "update", "nope").status).toBe(1);
    expect(run("log", id, "hold").status).toBe(0);
    expect(run().stdout).toContain("on hold");
    expect(run("log", id, "update", "a").status).toBe(0);
    expect(run().stdout).toContain("No new posts");
    const log = fs.readFileSync(path.join(dir, ".kiro/linkedin-log.json"), "utf8");
    expect(JSON.parse(log)).toHaveLength(1);
    expect(log).not.toContain("Secret");
  });

  test("HR-05 a workshop post points at its workshop page, and can be logged to it", async () => {
    const { closest, loadPages } = await import("../tools/posts.mjs");
    const [top] = closest('I called the workshop "Would they really use it?" and the teams swapped maps.', loadPages(ROOT));
    expect(top).toMatchObject({ page: "workshops/would-they-really-use-it", named: true });
    const dir = tmp();
    for (const d of ["work", "workshops", ".kiro", "drafts/linkedin"]) fs.mkdirSync(path.join(dir, d), { recursive: true });
    fs.writeFileSync(path.join(dir, "workshops/a.html"), "<h1>Alpha day</h1>");
    fs.writeFileSync(path.join(dir, "drafts/linkedin/p.txt"), "Ran the Alpha day workshop");
    const run = (...a) => spawnSync("node", [path.join(ROOT, "tools/posts.mjs"), ...a], { env: { ...process.env, SITE_ROOT: dir }, encoding: "utf8" });
    const list = run().stdout, id = list.slice(0, 8);
    expect(list).toContain("NAMED Alpha day");
    expect(run("log", id, "new", "a").status, "a case study of that name does not exist").toBe(1);
    expect(run("log", id, "new", "workshops/a").status).toBe(0);
    expect(run().stdout).toContain("No new posts");
  });

  test("HR-04 the hook stops a failing push, and stops main without LIVE=yes", () => {
    const dir = tmp(), bin = tmp();
    const git = (...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...a], { cwd: dir, encoding: "utf8" }).trim();
    git("init", "-q");
    fs.mkdirSync(path.join(dir, "node_modules/@playwright/test"), { recursive: true });
    fs.writeFileSync(path.join(dir, ".gitignore"), "node_modules\n");
    git("add", "."); git("commit", "-qm", "x");
    const sha = git("rev-parse", "HEAD"), none = "0".repeat(40);
    const push = (ref, npm, env = {}) => {
      fs.writeFileSync(path.join(bin, "npm"), `#!/bin/sh\nexit ${npm}\n`, { mode: 0o755 });
      const clean = { ...process.env }; delete clean.LIVE;
      return spawnSync(path.join(ROOT, ".githooks/pre-push"), [], { cwd: dir, input: `refs/heads/b ${sha} refs/heads/${ref} ${none}\n`, env: { ...clean, ...env, PATH: `${bin}:${process.env.PATH}` }, encoding: "utf8" });
    };
    expect(push("b", 0).status).toBe(0);
    expect(push("b", 1).status).toBe(1);
    expect(push("main", 0).stdout).toContain("main is the live site");
    expect(push("main", 0).status).toBe(1);
    expect(push("main", 0, { LIVE: "yes" }).status).toBe(0);
    expect(push("main", 1, { LIVE: "yes" }).status).toBe(1);
    fs.writeFileSync(path.join(dir, ".gitignore"), "changed\n");
    expect(push("b", 0).stdout).toContain("not committed");
  });
});
