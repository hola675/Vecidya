import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const baseUrl = process.env.DESIG_BASE_URL ?? "http://127.0.0.1:8791";
const base = new URL(baseUrl);
if (base.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(base.hostname)) {
  throw new Error("Crystal Worker QA solo permite HTTP loopback; no admite un host remoto.");
}
const manifestPath = new URL("../../.build/desig/dist/__release.json", import.meta.url);
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const failures = [];
const badResponses = [];
let catalogEntries = 0;
let browser;

try {
  browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  for (const width of [320, 390, 768, 1366, 1920]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
    page.on("pageerror", (error) => failures.push(`viewport-${width}: ${String(error)}`));
    page.on("response", (response) => {
      if (response.status() >= 400) badResponses.push(`${response.status()} ${response.url()}`);
    });
    const response = await page.goto(new URL("/biblioteca", base).href, { waitUntil: "load", timeout: 45000 });
    assert.equal(response?.status(), 200, `/biblioteca HTTP ${response?.status()}`);
    await page.locator("#asset-grid .asset-card").first().waitFor({ timeout: 15000 });
    const state = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      toggleRole: document.getElementById("theme-toggle")?.getAttribute("role"),
      toggleName: document.getElementById("theme-toggle")?.getAttribute("aria-label"),
      toggleChecked: document.getElementById("theme-toggle")?.getAttribute("aria-checked"),
      catalogCount: window.vecidyaCrystalCatalog?.length ?? 0,
      cardCount: document.querySelectorAll("#asset-grid .asset-card").length,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      hasVico: Boolean(document.querySelector("#vico")),
      docsLinks: document.querySelectorAll('a[href^="docs/"]').length,
    }));
    assert.equal(state.theme, "dark");
    assert.equal(state.toggleRole, "switch");
    assert.equal(state.toggleName, "Modo oscuro");
    assert.equal(state.toggleChecked, "true");
    assert.ok(state.catalogCount > 0);
    catalogEntries = state.catalogCount;
    assert.equal(state.cardCount, state.catalogCount);
    assert.ok(state.scrollWidth <= state.clientWidth + 2, `Overflow ${width}px: ${JSON.stringify(state)}`);
    assert.equal(state.hasVico, true);
    assert.equal(state.docsLinks, 0);

    if (width === 1366) {
      const target = await page.locator('a.nav-link[href="#vico"]').first();
      await target.click();
      assert.equal(new URL(page.url()).hash, "#vico");
    }

    if (width === 390 || width === 1366) {
      await page.locator("#theme-toggle").click();
      assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
      assert.equal(await page.locator("#theme-toggle").getAttribute("aria-checked"), "false");
      await page.locator("#theme-toggle").click();
      assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    }
    await page.close();
  }

  const rootResponse = await fetch(new URL("/", base), { redirect: "manual" });
  assert.equal(rootResponse.status, 200, "/ debe responder desde el asset index.");
  const versionResponse = await fetch(new URL("/__version", base));
  assert.equal(versionResponse.status, 200);
  const version = await versionResponse.json();
  assert.equal(version.application, "vecidya-desig");
  assert.equal(version.sourceSha, manifest.sourceSha);
  assert.equal(version.publishable, false, "El preview local debe seguir bloqueado para publicación.");

  for (const path of ["/docs/INTEGRACION.md", "/qa-artifacts/", "/assets/library-assets/crystal-world/s1/not-published.webp"]) {
    const response = await fetch(new URL(path, base), { redirect: "manual" });
    assert.equal(response.status, 404, `${path} debe permanecer fuera del paquete.`);
  }
  assert.deepEqual(failures, []);
  assert.deepEqual(badResponses, []);
  console.log(`DESIG_WORKER_LOCAL_QA_PASS catalogEntries=${catalogEntries} files=${manifest.fileCount} viewports=5 publishable=false`);
} finally {
  await browser?.close();
}
