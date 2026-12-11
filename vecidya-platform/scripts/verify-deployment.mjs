import assert from "node:assert/strict";

function option(name, fallback = null) {
  const index = process.argv.indexOf(name);
  return index < 0 ? fallback : process.argv[index + 1] ?? fallback;
}

const target = option("--target");
const baseUrlText = option("--url");
const expectedSha = option("--expected-sha");
const allowProduction = process.argv.includes("--allow-production");
if (!new Set(["platform-staging", "platform-production", "desig"]).has(target) || !baseUrlText || !/^[a-f0-9]{40}$/i.test(expectedSha ?? "")) {
  throw new Error("Uso: node scripts/verify-deployment.mjs --target <platform-staging|platform-production|desig> --url <URL> --expected-sha <40-hex> [--allow-production]");
}

const baseUrl = new URL(baseUrlText);
const local = ["localhost", "127.0.0.1", "::1"].includes(baseUrl.hostname);
const production = target === "platform-production" || target === "desig";
if (baseUrl.protocol !== "https:" && !(baseUrl.protocol === "http:" && local)) {
  throw new Error("HTTP smoke acepta HTTPS público o HTTP solo en loopback.");
}
if (!local && production && !allowProduction) throw new Error("HTTP productivo requiere --allow-production explícito.");
if (!local && target === "platform-production" && !["vecidya.com", "www.vecidya.com"].includes(baseUrl.hostname)) {
  throw new Error("El host no corresponde al Worker productivo de plataforma.");
}
if (!local && target === "desig" && baseUrl.hostname !== "desig.vecidya.com") {
  throw new Error("El host no corresponde al destino declarado de la biblioteca.");
}
if (!local && target === "platform-staging" && baseUrl.hostname !== "vecidya-platform-staging.soporte-8a1.workers.dev") {
  throw new Error("El host no coincide con el último staging documentado; confirmar el host vigente desde Cloudflare y actualizar el allowlist explícitamente.");
}

async function get(path, expectedStatus = 200) {
  const response = await fetch(new URL(path, baseUrl), { redirect: "manual", signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, expectedStatus, `${path}: HTTP ${response.status}, esperado ${expectedStatus}`);
  return response;
}

const versionResponse = await get("/__version");
assert.match(versionResponse.headers.get("content-type") ?? "", /application\/json/i);
const version = await versionResponse.json();
const expectedApp = target.startsWith("platform-") ? "vecidya-platform" : "vecidya-desig";
assert.equal(version.application, expectedApp);
assert.equal(version.sourceSha, expectedSha.toLowerCase(), "El Worker no sirve el SHA de release esperado.");
const localManifestPath = target === "desig"
  ? new URL("../.build/desig/dist/__release.json", import.meta.url)
  : new URL("../build/client/__release.json", import.meta.url);
const localManifest = JSON.parse(await (await import("node:fs/promises")).readFile(localManifestPath, "utf8"));
assert.equal(localManifest.sourceSha, expectedSha.toLowerCase(), "El artefacto local no coincide con el SHA esperado.");
const expectedTarget = target === "platform-staging" ? "staging" : "production";
assert.equal(localManifest.target, expectedTarget, "El artefacto local no coincide con el target solicitado.");
assert.equal(version.target, localManifest.target, "El Worker no sirve el target del artefacto local.");
if (!local) assert.equal(localManifest.workingTreeClean, true, "El manifest local no acredita un árbol limpio.");
assert.equal(version.artifactSha256, localManifest.artifactSha256, "Los assets activos no coinciden con el digest local esperado.");
if (target.startsWith("platform-")) {
  assert.equal(version.serverArtifactSha256, localManifest.serverArtifactSha256, "El Worker SSR activo no coincide con el digest local esperado.");
}
if (!local) assert.ok(version.versionId, "Falta Version ID de Cloudflare; no se certifica identidad activa.");

if (target === "desig") {
  assert.equal(version.target, "production");
  assert.equal(version.publishable, true, "El manifest desplegado no acredita aprobación de publicación.");
  await get("/");
  await get("/biblioteca");
  await get("/assets/pattern-registry.json");
  await get("/docs/INTEGRACION.md", 404);
  await get("/qa-artifacts/", 404);
  await get("/assets/library-assets/crystal-world/s1/not-published.webp", 404);
} else if (target === "platform-staging") {
  assert.equal(version.target, "staging");
  await get("/");
  await get("/diagnostico");
} else {
  assert.equal(version.target, "production");
  await get("/");
  await get("/login");
  await get("/vecindario");
  await get("/aprende");
  await get("/diagnostico");
  await get("/sitemap.xml");
  await get("/api/diagnostic/funnel-analytics", 404);
  const protectedResponse = await fetch(new URL("/app", baseUrl), { redirect: "manual", signal: AbortSignal.timeout(15000) });
  assert.ok([302, 303, 401, 403].includes(protectedResponse.status), `/app sin sesión devolvió ${protectedResponse.status}`);
}

console.log(`DEPLOYMENT_VERIFY_PASS target=${target} sourceSha=${version.sourceSha} versionId=${version.versionId ?? "local"}`);
