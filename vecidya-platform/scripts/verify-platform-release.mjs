import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const repositoryRoot = join(packageRoot, "..");
const manifestPath = join(packageRoot, "build", "client", "__release.json");
const wranglerConfig = JSON.parse(readFileSync(join(packageRoot, "wrangler.jsonc"), "utf8"));
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const target = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : manifest.target;
const allowDirty = process.argv.includes("--allow-dirty");
if (!new Set(["staging", "production"]).has(target)) {
  throw new Error("Uso: node scripts/verify-platform-release.mjs <staging|production>");
}

const currentSha = execFileSync("git", ["rev-parse", "--verify", "HEAD"], { cwd: repositoryRoot, encoding: "utf8" }).trim();
const gitStatus = execFileSync("git", ["status", "--porcelain", "--untracked-files=all"], { cwd: repositoryRoot, encoding: "utf8" }).trim();
const artifactSha256 = createHash("sha256").update(JSON.stringify(manifest.files)).digest("hex");
const clientRoot = join(packageRoot, "build", "client");
const serverRoot = join(packageRoot, "build", "server");
const actualFiles = [];
const actualServerFiles = [];
let actualServerMapCount = 0;
const visit = (directory) => {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) visit(absolute);
    else if (entry.isFile()) {
      const path = absolute.slice(clientRoot.length + 1).replaceAll("\\", "/");
      if (path === "__release.json") continue;
      const bytes = readFileSync(absolute);
      actualFiles.push({ path, sizeBytes: bytes.byteLength, sha256: createHash("sha256").update(bytes).digest("hex") });
    }
  }
};
visit(clientRoot);
actualFiles.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
const visitServer = (directory) => {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) visitServer(absolute);
    else if (entry.isFile() && entry.name.endsWith(".map")) actualServerMapCount += 1;
    else if (entry.isFile()) {
      const path = absolute.slice(serverRoot.length + 1).replaceAll("\\", "/");
      const bytes = readFileSync(absolute);
      actualServerFiles.push({ path, sizeBytes: bytes.byteLength, sha256: createHash("sha256").update(bytes).digest("hex") });
    }
  }
};
visitServer(serverRoot);
actualServerFiles.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
const serverArtifactSha256 = createHash("sha256").update(JSON.stringify(actualServerFiles)).digest("hex");

assert.equal(manifest.application, "vecidya-platform");
assert.equal(manifest.target, target, `El artefacto ${manifest.target} no puede desplegarse como ${target}.`);
assert.equal(manifest.sourceSha, currentSha, "El artefacto pertenece a otro commit.");
assert.equal(manifest.serverSourceMapsUploaded, false, "El manifest no debe promover source maps del Worker.");
assert.equal(manifest.serverSourceMapCount, actualServerMapCount, "El build de server cambió el conteo de source maps locales.");
assert.equal(manifest.serverArtifactSha256, serverArtifactSha256, "El build SSR cambió después del manifest.");
assert.equal(manifest.serverArtifactFileCount, actualServerFiles.length);
assert.equal(manifest.serverArtifactBytes, actualServerFiles.reduce((sum, file) => sum + file.sizeBytes, 0));
assert.equal(wranglerConfig.assets?.binding, "ASSETS", "El binding estático ASSETS no coincide con el Worker.");
assert.equal(wranglerConfig.version_metadata?.binding, "CF_VERSION_METADATA", "Falta identidad Version ID del Worker.");
assert.equal(wranglerConfig.upload_source_maps, false, "Source maps SSR deben permanecer privados.");
assert.equal(wranglerConfig.env?.staging?.upload_source_maps, false, "Source maps SSR de staging deben permanecer privados.");
if (!allowDirty) {
  assert.equal(manifest.workingTreeClean, true, "El artefacto no se construyó desde un árbol limpio.");
  assert.equal(gitStatus.length, 0, "No se publica desde un árbol con cambios pendientes.");
} else {
  console.warn("DRY_RUN_ONLY: HEAD/working tree local no constituye identidad de release publicable.");
}
assert.equal(manifest.artifactSha256, artifactSha256, "El digest del manifiesto no coincide.");
assert.deepEqual(actualFiles, manifest.files, "El build de cliente cambió después de generar el manifiesto.");
assert.ok(manifest.files.length > 0);
assert.ok(manifest.files.every((file) => !file.path.endsWith(".map")), "Se detectaron source maps en assets públicos.");
console.log(`PLATFORM_RELEASE_VERIFY_PASS target=${target} sha=${currentSha} files=${manifest.fileCount}`);
