import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const targetIndex = process.argv.indexOf("--target");
const target = targetIndex >= 0 ? process.argv[targetIndex + 1] : null;
const dryRun = process.argv.includes("--dry-run");
if (!new Set(["staging", "production"]).has(target)) {
  throw new Error("Uso: node scripts/deploy-platform.mjs --target <staging|production> [--dry-run]");
}

function runNode(script, args = []) {
  const result = spawnSync(process.execPath, [join(packageRoot, "scripts", script), ...args], {
    cwd: packageRoot,
    encoding: "utf8",
    stdio: "inherit",
  });
  if (result.status !== 0) throw new Error(`${script} rechazó la operación; exit=${result.status ?? "unknown"}.`);
}

function runWrangler(args) {
  const entry = join(packageRoot, "node_modules", "wrangler", "bin", "wrangler.js");
  if (!existsSync(entry)) throw new Error("Wrangler no está disponible en el lockfile instalado.");
  const result = spawnSync(process.execPath, [entry, ...args], { cwd: packageRoot, stdio: "inherit" });
  if (result.status !== 0) throw new Error(`Wrangler rechazó la operación; exit=${result.status ?? "unknown"}.`);
}

const verificationArgs = [target, ...(dryRun ? ["--allow-dirty"] : [])];
runNode("verify-platform-release.mjs", verificationArgs);

const wranglerArgs = ["deploy", "build/server/index.js", "--config", "wrangler.jsonc"];
if (target === "staging") wranglerArgs.push("--env", "staging");
else wranglerArgs.push("--env", "");
if (dryRun) {
  wranglerArgs.push("--dry-run");
} else {
  const approvalVariable = target === "staging" ? "VECIDYA_STAGING_AUTO_DEPLOY_ENABLED" : "VECIDYA_PRODUCTION_AUTO_DEPLOY_ENABLED";
  if (process.env[approvalVariable] !== "true") {
    throw new Error(`Deploy ${target} detenido: falta el gate ${approvalVariable}=true del entorno Cloudflare Build autorizado.`);
  }
  runNode("verify-d1-release.mjs", ["--target", target]);
}

console.log(`PLATFORM_DEPLOY_${dryRun ? "DRY_RUN" : "EXECUTE"} target=${target}`);
runWrangler(wranglerArgs);
