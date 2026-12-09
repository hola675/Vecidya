import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const dryRun = process.argv.includes("--dry-run");
const nodeScript = (name) => {
  const result = spawnSync(process.execPath, [join(packageRoot, "scripts", name)], { cwd: packageRoot, stdio: "inherit" });
  if (result.status !== 0) throw new Error(`${name} bloqueó el deploy; exit=${result.status ?? "unknown"}.`);
};

const wrangler = join(packageRoot, "node_modules", "wrangler", "bin", "wrangler.js");
if (!existsSync(wrangler)) throw new Error("Wrangler no está disponible en el lockfile instalado.");
nodeScript("verify-desig-package.mjs");
if (!dryRun) nodeScript("verify-desig-release.mjs");
const approvalVariable = "VECIDYA_DESIG_AUTO_DEPLOY_ENABLED";
if (!dryRun && process.env[approvalVariable] !== "true") {
  throw new Error(`Deploy desig detenido: falta el gate ${approvalVariable}=true del entorno Cloudflare Build autorizado.`);
}

console.log(`DESIG_DEPLOY_${dryRun ? "DRY_RUN" : "EXECUTE"}; no se cambia ninguna ruta o dominio desde este script.`);
const args = ["deploy", "--config", "wrangler.desig.jsonc", ...(dryRun ? ["--dry-run"] : [])];
const result = spawnSync(process.execPath, [wrangler, ...args], { cwd: packageRoot, stdio: "inherit" });
if (result.status !== 0) throw new Error(`Wrangler rechazó la operación; exit=${result.status ?? "unknown"}.`);
