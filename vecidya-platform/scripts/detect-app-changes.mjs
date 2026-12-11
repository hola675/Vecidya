import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const sharedInputs = new Set([
  "vecidya-platform/.node-version",
  "vecidya-platform/package.json",
  "vecidya-platform/pnpm-lock.yaml",
]);
const desigInputs = /^(?:vecidya-crystal-depth\/|vecidya-platform\/(?:scripts\/(?:build-desig|verify-desig-package|verify-desig-release|deploy-desig)\.mjs|scripts\/desig-publication-approval\.json|wrangler\.desig\.jsonc|workers\/desig\.ts|tests\/e2e\/desig-worker-qa\.mjs))/;
const workflowInput = /^\.github\/workflows\//;
const learnQuality = /^(?:vecidya-platform\/(?:\.node-version|package\.json|pnpm-lock\.yaml|app\/content\/learn[^/]*\.ts|app\/routes\/(?:knowledge|learn-article)\.tsx|tests\/unit\/learn(?:[^/]*\.test\.ts|\/.*\.test\.ts))|\.github\/workflows\/)/;
const learnPublic = /^(?:\.github\/workflows\/|vecidya-platform\/(?:\.node-version|package\.json|pnpm-lock\.yaml|tests\/e2e\/(?:aprende-public-qa-check|run-local-e2e|test-safety)\.mjs|app\/content\/learn[^/]*\.ts|app\/routes\/(?:knowledge|learn-article|sitemap|robots)\.tsx?|app\/styles\/.*|app\/app\.css))/;
const uxR2 = /^(?:\.github\/workflows\/|vecidya-platform\/(?:\.node-version|package\.json|pnpm-lock\.yaml|tests\/e2e\/public-navigation-a11y-check\.mjs|app\/styles\/.*|app\/routes\/(?:home|directory|services)\.tsx?))/;

export function detectAppChanges(changedPaths, force = false) {
  if (force) return { platform: true, desig: true, learnQuality: true, learnPublic: true, uxR2: true, changedPaths: changedPaths.length };
  return {
    platform: changedPaths.some((path) => path.startsWith("vecidya-platform/") || workflowInput.test(path)),
    desig: changedPaths.some((path) => desigInputs.test(path) || sharedInputs.has(path) || workflowInput.test(path)),
    learnQuality: changedPaths.some((path) => learnQuality.test(path)),
    learnPublic: changedPaths.some((path) => learnPublic.test(path)),
    uxR2: changedPaths.some((path) => uxR2.test(path)),
    changedPaths: changedPaths.length,
  };
}

function main() {
  if (process.argv.includes("--force")) {
    const result = detectAppChanges([], true);
    console.log("APP_CHANGE_SCOPE forced=true platform=true desig=true aprendeQuality=true aprendePublic=true uxR2=true");
    if (process.env.GITHUB_OUTPUT) {
      appendFileSync(process.env.GITHUB_OUTPUT, "platform=true\ndesig=true\nlearnQuality=true\nlearnPublic=true\nuxR2=true\n");
    }
    return;
  }
  const baseSha = process.argv[2];
  const headSha = process.argv[3];
  if (!/^[a-f0-9]{40}$/i.test(baseSha ?? "") || !/^[a-f0-9]{40}$/i.test(headSha ?? "")) {
    throw new Error("Uso: node scripts/detect-app-changes.mjs <base-sha> <head-sha>");
  }
  const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
  const changedPaths = execFileSync("git", ["diff", "--name-only", baseSha, headSha], { cwd: repositoryRoot, encoding: "utf8" })
    .split(/\r?\n/).filter(Boolean);
  const result = detectAppChanges(changedPaths);
  console.log(`APP_CHANGE_SCOPE platform=${result.platform} desig=${result.desig} aprendeQuality=${result.learnQuality} aprendePublic=${result.learnPublic} uxR2=${result.uxR2} changed=${result.changedPaths}`);
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `platform=${result.platform}\ndesig=${result.desig}\nlearnQuality=${result.learnQuality}\nlearnPublic=${result.learnPublic}\nuxR2=${result.uxR2}\n`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
