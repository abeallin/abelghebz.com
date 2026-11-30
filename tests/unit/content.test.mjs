import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { profile } from "../../src/content/profile.js";
import { experience } from "../../src/content/experience.js";
import { projects } from "../../src/content/projects.js";
import { skillGroups } from "../../src/content/skills.js";
import { seo } from "../../src/content/seo.js";
import { HIRING_EMAIL, PROJECT_EMAIL, CAL_URL } from "../../src/content/routing.js";

const all = JSON.stringify({ profile, experience, projects, skillGroups, seo });

test("no stale Betmate user figures remain", () => {
  assert.equal(all.includes("300,000"), false);
  assert.equal(all.includes("500,000"), false);
});

test("Betmate says it scaled to 1 million users", () => {
  const betmate = projects.find((p) => p.slug === "betmate");
  assert.match(JSON.stringify(betmate), /1 million users/);
  assert.match(JSON.stringify(experience.find((e) => e.company === "Betmate")), /1 million users/);
});

test("Arena ran from Dec 2025 to Nov 2026", () => {
  assert.equal(experience.find((e) => e.company === "Arena Entertainment").period, "Dec 2025 — Nov 2026");
});

test("experience lists seven roles, newest first", () => {
  assert.equal(experience.length, 7);
  assert.equal(experience[0].company, "Arena Entertainment");
  assert.match(experience.at(-1).company, /London Metal Exchange/);
});

test("project slugs are unique kebab-case", () => {
  const slugs = projects.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const s of slugs) assert.match(s, /^[a-z0-9]+(-[a-z0-9]+)*$/);
});

test("every screenshot exists under public/ and has a caption", () => {
  for (const p of projects) {
    assert.ok(p.screens.length > 0, p.slug);
    for (const s of p.screens) {
      assert.ok(existsSync(`public${s.src}`), s.src);
      assert.ok(s.caption.length > 0, s.src);
      assert.ok(["phone", "web"].includes(s.ratio), s.src);
    }
  }
});

test("every page has an seo entry with a title, description, and keywords", () => {
  for (const path of ["/", ...projects.map((p) => `/work/${p.slug}`)]) {
    assert.ok(seo.pages[path]?.title, path);
    assert.ok(seo.pages[path]?.description, path);
    assert.ok(Array.isArray(seo.pages[path]?.keywords) && seo.pages[path].keywords.length > 0, path);
  }
});

test("no [Your input] marker remains in content", () => {
  assert.equal(all.includes("[Your input"), false);
});

test("the hero name has no trailing full stop", () => {
  assert.equal(profile.name, "Abel Ghebrezadik");
});

test("routing sends hiring and project enquiries to the agreed addresses", () => {
  assert.equal(HIRING_EMAIL, "abelghebz@gmail.com");
  assert.equal(PROJECT_EMAIL, "2percentcargoltd@gmail.com");
  assert.equal(CAL_URL, "https://cal.com/abel-ghebrezadik/30min");
});

test("the site shows abelghebz@gmail.com and not the Outlook address", () => {
  assert.equal(profile.email, "abelghebz@gmail.com");
  assert.equal(all.includes("hotmail"), false);
});

test("Betmate copy matches the game as the screenshots describe it", () => {
  const b = projects.find((p) => p.slug === "betmate");
  assert.doesNotMatch(b.problem, /share the prize pool/);
  assert.match(b.problem, /[Oo]utlast everyone/);
});

test("Optal says monitored, as the original did, not that Abel reconciled millions", () => {
  assert.match(experience.find((e) => e.company.startsWith("Optal")).outcome, /^Monitored/);
});

test("GPFlow says it ships as both an Electron desktop app and a web app", () => {
  const g = projects.find((p) => p.slug === "gpflow");
  assert.match(g.summary, /Electron desktop app/);
  assert.match(g.summary, /web app/);
  assert.ok(g.built.some((b) => /web/i.test(b.lead + b.text)));
});

test("cabeazy is a pre-launch own product with its live site, pricing and no invented numbers", () => {
  const c = projects.find((p) => p.slug === "cabeazy");
  assert.ok(c, "cabeazy project exists");
  assert.match(c.eyebrow, /pre-launch/i);
  assert.ok(c.live.some((l) => l.url === "https://cabeazy.com"));
  assert.match(JSON.stringify(c), /£5 for each day they drive/);
  assert.doesNotMatch(JSON.stringify(c), /£50 a month/);
  assert.ok(c.screens.some((s) => s.ratio === "web") && c.screens.some((s) => s.ratio === "phone"), "mixes web and phone screens");
  assert.doesNotMatch(JSON.stringify(c), /\b\d[\d,]* (users|rides|drivers signed)/);
});

test("perfectrole is a live own product with its ATS index stats, OAuth 2.0 sign-in and GBP billing, and no parked Talent Vault", () => {
  const p = projects.find((x) => x.slug === "perfectrole");
  assert.ok(p, "perfectrole project exists");
  assert.ok(p.live.some((l) => l.url === "https://perfectrole.app"));
  for (const t of ["TypeScript", "Next.js", "Tailwind CSS", "SQLite", "Stripe", "Railway"]) assert.ok(p.stack.includes(t), t);
  assert.match(JSON.stringify(p.built), /OAuth 2\.0/);
  assert.match(JSON.stringify(p.built), /in GBP/);
  assert.ok(p.screens.some((s) => s.ratio === "web") && p.screens.some((s) => s.ratio === "phone"), "mixes web and phone screens");
  assert.doesNotMatch(JSON.stringify(p), /Talent Vault|1,644/);
});

test("GPFlow's stack is what its repo uses: Next.js, Tailwind, Electron and Playwright, not Selenium", () => {
  const g = projects.find((p) => p.slug === "gpflow");
  for (const t of ["Next.js", "Tailwind CSS", "Electron", "Playwright"]) assert.ok(g.stack.includes(t), t);
  assert.doesNotMatch(JSON.stringify(g), /Selenium/);
});

test("cabeazy's apps are native Kotlin and SwiftUI; the React Native apps are gone", () => {
  const c = projects.find((p) => p.slug === "cabeazy");
  for (const t of ["Kotlin", "Swift", "SwiftUI"]) assert.ok(c.stack.includes(t), t);
  assert.match(JSON.stringify(c.built), /SwiftUI on iOS/);
  assert.doesNotMatch(JSON.stringify(c), /React Native|Expo/);
});

test("stacks match the repos: whenwillyoumarry runs on Railway and R2, not AWS; GPFlow uses MongoDB; cabeazy no longer lists NATS", () => {
  const w = projects.find((p) => p.slug === "whenwillyoumarry");
  assert.ok(!w.stack.includes("AWS"), "whenwillyoumarry is not on AWS");
  for (const t of ["Drizzle", "Redis", "Stripe", "Cloudflare R2", "Railway"]) assert.ok(w.stack.includes(t), t);
  assert.doesNotMatch(JSON.stringify(w.facts), /AWS/);
  assert.ok(projects.find((p) => p.slug === "gpflow").stack.includes("MongoDB"));
  for (const t of ["Jetpack Compose", "Mapbox", "LiveKit"]) assert.ok(projects.find((p) => p.slug === "cabeazy").stack.includes(t), t);
  assert.ok(!projects.find((p) => p.slug === "cabeazy").stack.includes("NATS"), "NATS only lives in the undeployed worker");
  assert.match(JSON.stringify(projects.find((p) => p.slug === "whenwillyoumarry").built), /email through AhaSend and SMS through Sweego/);
  assert.deepEqual(projects.find((p) => p.slug === "betmate").stack, ["C#", "AWS", "CockroachDB", "Dapper"]);
});

test("Arena's latency result is the average Abel measured: 14s down to 2s", () => {
  const arena = experience.find((e) => e.company === "Arena Entertainment");
  assert.match(arena.detail, /from 14s to 2s/);
  assert.doesNotMatch(JSON.stringify(experience), /up to 8s/);
});

test("Arena includes the Angular rebuild, the Bedrock AI chat and the 250 pages of docs", () => {
  const arena = experience.find((e) => e.company === "Arena Entertainment");
  const all = arena.outcome + " " + arena.detail;
  assert.match(all, /Angular/);
  assert.match(all, /AWS Bedrock/);
  assert.match(all, /250 pages/);
  for (const t of ["Angular", "AWS Bedrock"]) assert.ok(arena.stack.includes(t), t);
});

test("Arena's AI assistant explains how it was grounded, evaluated and adopted", () => {
  const arena = experience.find((e) => e.company === "Arena Entertainment");
  assert.match(arena.outcome, /AI assistant on AWS Bedrock/);
  assert.match(arena.outcome, /OpenAPI spec/);
  assert.match(arena.outcome, /100 real questions from Slack, Jira and email/);
  assert.match(arena.outcome, /used by 200 people/);
});

test("the worked-with row names the companies Abel worked for, not their clients or parents", async () => {
  const { workedWith } = await import("../../src/content/profile.js");
  assert.deepEqual(workedWith, ["Arena Entertainment", "Betmate", "NHS England", "SalaryFinance", "Optal (a Wex company)", "London Metal Exchange"]);
});

test("William Hill is not named anywhere in the content (Abel, 2 Oct 2026)", () => {
  assert.doesNotMatch(all, /William Hill/);
  assert.equal(projects.find((p) => p.slug === "betmate").facts.find((f) => f.label === "Client").value, "Betmate");
});

test("stat strips use only facts already in the content, and only where numbers exist", () => {
  const byslug = Object.fromEntries(projects.map((p) => [p.slug, p]));
  assert.deepEqual(byslug.betmate.stats.map((s) => s.value), ["1M", "£500k", "iOS + Android"]);
  assert.deepEqual(byslug.cabeazy.stats.map((s) => s.value), ["0%", "£5", "3"]);
  assert.deepEqual(byslug.whenwillyoumarry.stats.map((s) => s.value), ["7", "0%", "£59"]);
  assert.deepEqual(byslug.perfectrole.stats.map((s) => s.value), ["135k+", "2,500+", "18"]);
  assert.equal(byslug.gpflow.stats, undefined);
});

test("every flow strip uses 3 to 5 of the project's own screens, in order", () => {
  for (const p of projects) {
    assert.ok(p.flow, `${p.slug} has a flow`);
    assert.ok(p.flow.steps.length >= 3 && p.flow.steps.length <= 5, p.slug);
    const srcs = new Set(p.screens.map((s) => s.src));
    for (const step of p.flow.steps) assert.ok(srcs.has(step.src), `${p.slug}: ${step.src}`);
  }
});

test("Arena's keyset pagination says what it made possible", () => {
  assert.match(experience.find((e) => e.company === "Arena Entertainment").detail, /keyset pagination, making tables with billions of records retrievable/);
});

test("Arena's regression-testing app: Playwright, MCP server for Claude, Bitbucket PRs to test cases, 250-page rebuild", () => {
  const d = experience.find((e) => e.company === "Arena Entertainment").detail;
  assert.match(d, /regression-testing app with Playwright/);
  assert.match(d, /MCP server/);
  assert.match(d, /trace Bitbucket PRs into test cases/);
  assert.match(d, /rebuild an admin system of 250 pages/);
});

test("package.json pins Node to the version CI uses", async () => {
  const { readFileSync } = await import("node:fs");
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  assert.equal(pkg.engines?.node, "24.x");
});

test("every project names Abel's role once, and the facts row shows it right after Client", () => {
  for (const p of projects) {
    assert.ok(p.role, `${p.slug} has a role`);
    assert.deepEqual(p.facts.slice(0, 2).map((f) => f.label), ["Client", "Role"], p.slug);
    assert.equal(p.facts[1].value, p.role);
    assert.equal(p.facts.filter((f) => f.label === "Role").length, 1, p.slug);
  }
  for (const slug of ["betmate", "gpflow"]) {
    const p = projects.find((x) => x.slug === slug);
    assert.ok(experience.some((e) => e.role === p.role), `${slug} role matches the CV`);
  }
});
