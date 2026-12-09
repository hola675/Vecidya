import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const repositoryRoot = join(packageRoot, "..");
const clientRoot = join(packageRoot, "build", "client");
const serverRoot = join(packageRoot, "build", "server");
const target = process.argv[2];
if (!new Set(["staging", "production"]).has(target)) {
  throw new Error("Uso: node scripts/write-release-manifest.mjs <staging|production>");
}

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const files = [];
const serverFiles = [];
const visit = (directory) => {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) visit(absolute);
    else if (entry.isFile() && relative(clientRoot, absolute).split(sep).join("/") !== "__release.json") {
      const path = relative(clientRoot, absolute).split(sep).join("/");
      if (path.endsWith(".map")) throw new Error(`Source map público no permitido: ${path}`);
      const bytes = readFileSync(absolute);
      files.push({ path, sizeBytes: statSync(absolute).size, sha256: sha256(bytes) });
    }
  }
};
const countServerMaps = (directory) => {
  let count = 0;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) count += countServerMaps(absolute);
    else if (entry.isFile() && entry.name.endsWith(".map")) count += 1;
  }
  return count;
};
const visitServer = (directory) => {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) visitServer(absolute);
    else if (entry.isFile() && !entry.name.endsWith(".map")) {
      const path = relative(serverRoot, absolute).split(sep).join("/");
      const bytes = readFileSync(absolute);
      serverFiles.push({ path, sizeBytes: statSync(absolute).size, sha256: sha256(bytes) });
    }
  }
};

if (!existsSync(join(serverRoot, "index.js"))) {
  throw new Error("Falta build/server/index.js; ejecutar build antes de generar el manifest.");
}
const serverSourceMapCount = countServerMaps(serverRoot);
visitServer(serverRoot);
serverFiles.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
const wranglerConfig = JSON.parse(readFileSync(join(packageRoot, "wrangler.jsonc"), "utf8"));
if (wranglerConfig.upload_source_maps !== false || wranglerConfig.env?.staging?.upload_source_maps !== false) {
  throw new Error("La configuración debe mantener upload_source_maps=false en producción y staging.");
}
visit(clientRoot);
files.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
if (files.length === 0) throw new Error("El build de cliente no produjo assets verificables.");

const sourceSha = execFileSync("git", ["rev-parse", "--verify", "HEAD"], { cwd: repositoryRoot, encoding: "utf8" }).trim();
if (!/^[a-f0-9]{40,64}$/i.test(sourceSha)) throw new Error("Git no devolvió un SHA válido.");
const gitStatus = execFileSync("git", ["status", "--porcelain", "--untracked-files=all"], { cwd: repositoryRoot, encoding: "utf8" }).trim();
const manifest = {
  schemaVersion: 1,
  application: "vecidya-platform",
  target,
  sourceSha,
  workingTreeClean: gitStatus.length === 0,
  serverSourceMapsUploaded: false,
  serverSourceMapCount,
  serverArtifactSha256: sha256(JSON.stringify(serverFiles)),
  serverArtifactFileCount: serverFiles.length,
  serverArtifactBytes: serverFiles.reduce((sum, file) => sum + file.sizeBytes, 0),
  artifactSha256: sha256(JSON.stringify(files)),
  totalBytes: files.reduce((sum, file) => sum + file.sizeBytes, 0),
  fileCount: files.length,
  files,
};
writeFileSync(join(clientRoot, "__release.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`PLATFORM_RELEASE_MANIFEST_OK target=${target} files=${manifest.fileCount} bytes=${manifest.totalBytes} sha=${sourceSha} clean=${manifest.workingTreeClean}`);
