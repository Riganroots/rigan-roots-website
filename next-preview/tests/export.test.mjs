import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
const out = new URL("../out/", import.meta.url);

test("the exported homepage preserves key public content and is not indexed", async () => {
  const html = await readFile(new URL("index.html", out), "utf8");
  assert.match(html, /<meta name="robots" content="noindex, nofollow"/);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  for (const label of ["Nepal, beyond", "Signature journeys", "Explore by destination", "Discover Nepal by interest", "A name with roots.", "Travel with care.", "Plan your private journey"]) {
    assert.ok(html.includes(label), "Missing " + label);
  }
  assert.match(html, /class="rigan-menu-toggle"/);
  assert.match(html, /aria-controls="navLinks"/);
  assert.match(html, /https:\/\/riganrootsroutes\.com\/plan\/#planForm/);
  assert.match(html, /action="https:\/\/riganrootsroutes\.com\/experiences\/#experience-results"/);
  assert.equal((html.match(/<img[^>]+class="home-lazy-photo"/g) || []).length, 23);
  assert.ok(!html.includes("googletagmanager.com"));
  assert.ok(!html.includes("firestore.googleapis.com"));
});

test("all exported local media, font and stylesheet references exist", async () => {
  const html = await readFile(new URL("index.html", out), "utf8");
  const css = await readFile(new URL("styles/home.css", out), "utf8");
  const paths = new Set([...html.matchAll(/\/(?:assets|styles)\/[A-Za-z0-9._/-]+\.(?:woff2|webp|png|jpeg|jpg|svg|css)\b/g), ...css.matchAll(/\/assets\/[A-Za-z0-9._/-]+\.(?:woff2|webp|png|jpeg|jpg|svg)\b/g)].map(m => m[0]));
  for (const path of paths) assert.ok((await stat(new URL(path.slice(1), out))).size > 0, path);
  assert.ok(paths.size > 20);
});
