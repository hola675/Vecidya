import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { basename, extname, join, relative, resolve } from "node:path";
import { randomUUID } from "node:crypto";

import { assertLocalBaseUrl, baseUrl } from "./test-safety.mjs";

assertLocalBaseUrl();

const clientRoot = resolve("build/client");
const serverRoot = resolve("build/server");
const { version: platformVersion } = JSON.parse(readFileSync(resolve("package.json"), "utf8"));
const textExtensions = new Set([".cjs", ".html", ".js", ".json", ".map", ".mjs"]);

function textFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return textFiles(path);
    return textExtensions.has(extname(entry.name)) ? [path] : [];
  });
}

const clientFiles = textFiles(clientRoot);
const serverFiles = textFiles(serverRoot);
assert.ok(clientFiles.length > 0, "el build productivo contiene assets de cliente");
assert.ok(serverFiles.length > 0, "el build productivo contiene módulos Worker");
const serverSourceMaps = serverFiles.filter((file) => extname(file) === ".map");
const bundleFiles = [
  ...clientFiles,
  ...serverFiles.filter((file) => extname(file) !== ".map"),
];

// React Router emits server source maps for local diagnostics; Wrangler publishes only build/client assets.
const generatedWorkerConfig = JSON.parse(readFileSync(resolve(serverRoot, "wrangler.json"), "utf8"));
assert.equal(generatedWorkerConfig.assets?.directory, "../client", "only build/client is configured as public assets");
for (const sourceMap of serverSourceMaps) {
  const publicPath = `/assets/${basename(sourceMap)}`;
  const response = await fetch(new URL(publicPath, baseUrl), { redirect: "manual" });
  assert.equal(response.status, 404, `Worker must not publish server-only source map ${publicPath}`);
}

const forbiddenBundleMarkers = [
  "api-diagnostic-funnel-analytics",
  "/__dev/diagnostico/",
  "qa-funnel@example.invalid",
  "other@example.invalid",
  "inspect_funnel_aggregate",
  "/__dev/diagnostico/lifecycle/scheduled-purge",
  "PURGE_EXPIRED_IDENTIFIED_DIAGNOSTICS",
];

for (const file of bundleFiles) {
  const contents = readFileSync(file, "utf8");
  const filePath = relative(process.cwd(), file);
  for (const marker of forbiddenBundleMarkers) {
    assert.ok(!filePath.includes(marker) && !contents.includes(marker), `el bundle de producción no contiene ${marker} (${filePath})`);
  }
}
// Los nombres de módulos en el manifiesto SSR no demuestran que una ruta esté registrada.
// La prueba HTTP inferior verifica el aislamiento real de las rutas dev-only.
console.log(`PASS production bundles: ${bundleFiles.length} assets/módulos inspeccionados; ${serverSourceMaps.length} source maps Worker no publicados`);

const publicDiagnostic = await fetch(new URL("/diagnostico", baseUrl));
assert.equal(publicDiagnostic.status, 200, "el diagnóstico público permanece disponible en el Worker local de producción");

const requestId = randomUUID();
const devOnlyPaths = [
  "/api/diagnostic/funnel-analytics",
  `/__dev/diagnostico/lifecycle/fixture/${requestId}`,
  "/__dev/diagnostico/lifecycle/purge-expired",
  "/__dev/diagnostico/lifecycle/scheduled-purge",
  `/__dev/diagnostico/buzon/${requestId}`,
];

for (const path of devOnlyPaths) {
  const response = await fetch(new URL(path, baseUrl), { redirect: "manual" });
  const body = await response.text();
  assert.equal(response.status, 404, `${path} no está registrada/disponible en producción para una petición anónima`);
  assert.ok(!body.includes("qa-funnel@example.invalid"), `${path} no filtra el correo de fixture`);
  assert.ok(!body.includes("inspect_funnel_aggregate"), `${path} no filtra metadata de fixture`);
}

console.log(`PASS production Worker: ${devOnlyPaths.length} rutas auxiliares dev-only devuelven 404`);

const gatedRequests = [
  { path: "/api/diagnostic/report-requests", method: "POST", body: "{}" },
  { path: "/api/diagnostic/email/verify", method: "POST", body: "{}" },
  { path: `/api/diagnostic/report-requests/${requestId}/resend`, method: "POST" },
  { path: "/diagnostico/verificar", method: "GET" },
  { path: `/diagnostico/informe/${requestId}`, method: "GET" },
];
for (const entry of gatedRequests) {
  // Wrangler's local Worker proxy can briefly reset a burst of sequential requests.
  await new Promise((resolve) => setTimeout(resolve, 150));
  const response = await fetch(new URL(entry.path, baseUrl), {
    method: entry.method,
    headers: { Origin: new URL(baseUrl).origin, ...(entry.body ? { "Content-Type": "application/json" } : {}) },
    ...(entry.body ? { body: entry.body } : {}),
    redirect: "manual",
  });
  const body = await response.text();
  assert.equal(response.status, 404, `${entry.path} está registrado pero desactivado por DIAGNOSTIC_REPORT_FUNNEL_ENABLED=false`);
  if (entry.path === "/diagnostico/verificar" || entry.path.startsWith("/diagnostico/informe/")) {
    assert.ok(body.includes("© 2026 Vecidya"), `${entry.path} ErrorBoundary conserva copyright compartido con el flag apagado`);
    assert.ok(body.includes(`Versión pública ${platformVersion}`), `${entry.path} ErrorBoundary conserva versión compartida con el flag apagado`);
  }
}
console.log(`PASS production Worker: ${gatedRequests.length} endpoints/páginas identificadas permanecen cerrados por configuración`);
