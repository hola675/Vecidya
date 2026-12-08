import assert from "node:assert/strict";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
import { assertLocalBaseUrl, baseUrl } from "./test-safety.mjs";

assertLocalBaseUrl();
const edge = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ?? (existsSync(edge) ? edge : undefined);
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const output = join(process.cwd(), "test-results", "diag-pro-19");
mkdirSync(output, { recursive: true });
const issues = [];
const samples = [];
try {
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("pageerror", error => issues.push({ viewport: "all", issue: "pageerror", detail: error.message }));
  page.on("console", message => { if (message.type() === "error") issues.push({ viewport: "all", issue: "console", detail: message.text() }); });
  await page.goto(new URL("/diagnostico", baseUrl).toString(), { waitUntil: "domcontentloaded" });
  await page.locator("#df-start-title").waitFor();
  // A fresh browser context has no cookie preference; choose necessary-only before starting.
  await page.getByRole("button", { name: "Rechazar opcionales", exact: true }).click();
  await page.screenshot({ path: join(output, "welcome-1366.png"), fullPage: true });
  await page.getByRole("button", { name: "Empezar diagnóstico" }).click();
  await page.locator(".df-option:visible").first().waitFor();
  await page.screenshot({ path: join(output, "question-1366.png"), fullPage: true });
  const firstQuestionTitle = (await page.locator(".df-question__title").innerText()).trim();
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  const validationError = page.locator(".df-question__error[role=alert]");
  await validationError.waitFor();
  assert.equal((await validationError.innerText()).trim(), "Elige al menos una opción para continuar.");
  await page.screenshot({ path: join(output, "question-error-1366.png"), fullPage: true });
  await page.keyboard.press("Tab");
  const skipLinkFocused = await page.evaluate(() => document.activeElement?.classList.contains("skip-link"));
  if (skipLinkFocused) await page.keyboard.press("Tab");
  await page.locator(".df-option__input").first().focus();
  assert.equal(await page.locator(".df-option:has(.df-option__input:focus-visible)").count(), 1, "keyboard focus is visible on a question option");
  await page.keyboard.press("Space");
  assert.equal(await page.locator(".df-option__input:checked").count(), 1, "Space selects the focused native option");
  const focusStyle = await page.locator(".df-option:has(.df-option__input:focus-visible)").evaluate(element => ({ outline: getComputedStyle(element).outlineStyle, width: getComputedStyle(element).outlineWidth }));
  assert.notEqual(focusStyle.outline, "none");
  assert.ok(Number.parseFloat(focusStyle.width) >= 3);
  await page.screenshot({ path: join(output, "question-selected-1366.png"), fullPage: true });
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await page.waitForFunction(previous => document.querySelector(".df-question__title")?.textContent?.trim() !== previous, firstQuestionTitle);
  await page.locator(".df-option__input").nth(0).waitFor({ state: "attached", timeout: 10000 });
  for (let turn = 0; turn < 30; turn++) {
    if (await page.locator(".df-ready").count()) break;
    const questionId = await page.evaluate(() => document.querySelector(".df-option__input")?.getAttribute("name"));
    await page.locator(".df-option__input").nth(0).check();
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    await page.waitForFunction(previous => document.querySelector(".df-ready") || document.querySelector(".df-option__input")?.getAttribute("name") !== previous, questionId);
  }
  assert.equal(await page.locator(".df-ready").count(), 1, "diagnostic did not finish");
  await page.screenshot({ path: join(output, "ready-1366.png"), fullPage: true });
  await page.getByRole("button", { name: "Ver mi resumen" }).click();
  await page.getByRole("heading", { name: "Tu resumen del diagnóstico" }).waitFor();
  await page.screenshot({ path: join(output, "summary-1366-initial.png"), fullPage: true });
  const contentHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < contentHeight; y += 700) {
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
    await page.waitForTimeout(75);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.emulateMedia({ media: "print" });
  assert.equal(await page.locator(".dr-candidate-actions").evaluate(element => getComputedStyle(element).display), "none", "summary actions are omitted from print");
  const printAudit = await page.evaluate(() => ({
    score: document.querySelector(".dr-presence__value")?.textContent,
    areas: document.querySelectorAll(".dr-area-overview__item").length,
    synthesisColumns: getComputedStyle(document.querySelector(".dr-candidate-synthesis")).gridTemplateColumns,
    synthesisSections: [...(document.querySelector(".dr-candidate-synthesis")?.children ?? [])].map(element => {
      const { left, top, bottom } = element.getBoundingClientRect();
      return { left, top, bottom };
    }),
  }));
  console.log(JSON.stringify({ diagnosticPrintAudit: printAudit }));
  await page.screenshot({ path: join(output, "summary-print-1366.png"), fullPage: true });
  assert.equal(printAudit.areas, 8);
  assert.ok(printAudit.synthesisSections.length >= 2);
  assert.ok(printAudit.synthesisSections.every(section => Math.abs(section.left - printAudit.synthesisSections[0].left) < 1), "print summary uses one readable column");
  assert.ok(printAudit.synthesisSections.every((section, index) => index === 0 || section.top >= printAudit.synthesisSections[index - 1].bottom), "print sections follow one another vertically");
  assert.match(printAudit.score ?? "", /%|Lectura/);
  await page.emulateMedia({ media: "screen" });
  await page.waitForFunction(() => [...document.images].every((image) => image.complete && image.naturalWidth > 0));
  await page.evaluate(async () => Promise.all([...document.images].map((image) => image.decode().catch(() => {}))));
  for (const width of [320, 375, 390, 768, 1024, 1366]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: join(output, `summary-${width}.png`), fullPage: true });
    const audit = await page.evaluate(() => {
      const root = document.documentElement;
      const viewportWidth = root.clientWidth;
      const badElements = [...document.querySelectorAll("main *")].filter(el => {
        const rect = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return rect.width > 0 && style.position !== "fixed" && rect.right > viewportWidth + 2 && style.visibility !== "hidden";
      }).slice(0, 12).map(el => ({ tag: el.tagName, className: String(el.className).slice(0, 80), right: Math.round(el.getBoundingClientRect().right) }));
      const buttons = [...document.querySelectorAll(".dr-candidate-actions button, .dr-candidate-actions a")].map(el => ({
        text: el.textContent?.trim(), width: Math.round(el.getBoundingClientRect().width), height: Math.round(el.getBoundingClientRect().height),
      }));
      return { scrollWidth: root.scrollWidth, viewportWidth, badElements, buttons, headings: [...document.querySelectorAll("main h1, main h2, main h3")].map(el => ({ level: el.tagName, text: el.textContent?.trim() })) };
    });
    samples.push({ width, ...audit });
    if (audit.scrollWidth > audit.viewportWidth + 1) issues.push({ viewport: width, issue: "horizontal overflow", detail: audit });
    if (audit.badElements.length) issues.push({ viewport: width, issue: "elements outside viewport", detail: audit.badElements });
    if (!audit.headings.some(h => h.level === "H1")) issues.push({ viewport: width, issue: "missing H1" });
    if (audit.buttons.some(b => b.width < 44 || b.height < 36)) issues.push({ viewport: width, issue: "small action target", detail: audit.buttons });
  }
  console.log("DIAG_PRO_19_RESPONSIVE_AUDIT=" + JSON.stringify({ output, samples, issues, note: "Screenshots require human visual review; only anonymous summary and one synthetic answer path tested." }));
  assert.deepEqual(issues, []);
} finally {
  await browser.close();
}
