import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const mainConfigPath = join(packageRoot, "wrangler.jsonc");
const testConfigPath = join(packageRoot, "wrangler.cicd-test.jsonc");
const migrationsDirectory = join(packageRoot, "db", "migrations");
const targetExpectations = {
  staging: {
    worker: "vecidya-platform-staging",
    databaseName: "vecidya-staging",
    databaseId: "d4af6ebc-97c5-42f6-ad3a-51551021e591",
    mediaBucket: "vecidya-business-media-staging",
    emailProvider: "fake",
    cron: [],
    funnelEnabled: "false",
    purgeEnabled: "false",
    purgeApproved: "false",
  },
  production: {
    worker: "vecidya-platform",
    databaseName: "vecidya-prod",
    databaseId: "8edc3f04-258e-4c29-9f33-76fec3d25042",
    mediaBucket: "vecidya-business-media-prod",
    emailProvider: "gmail",
    cron: ["17 3 * * *"],
    funnelEnabled: "true",
    purgeEnabled: "true",
    purgeApproved: "true",
  },
};

export function migrationNamesFromDirectory(directory) {
  const names = readdirSync(directory)
    .filter((name) => /^\d{4}_[A-Za-z0-9._-]+\.sql$/.test(name))
    .sort();
  if (names.length === 0) throw new Error("No se encontraron migraciones D1 versionadas.");
  const sequences = names.map((name) => Number(name.slice(0, 4)));
  if (new Set(sequences).size !== sequences.length) throw new Error("Hay secuencias de migración D1 duplicadas.");
  return names;
}

export function assertExactLedger(expectedNames, appliedNames) {
  const expected = [...expectedNames].sort();
  const applied = [...appliedNames].sort();
  const missing = expected.filter((name) => !applied.includes(name));
  const unexpected = applied.filter((name) => !expected.includes(name));
  if (missing.length || unexpected.length) {
    throw new Error(`Ledger D1 incompatible; pendientes=${missing.join(",") || "ninguna"}; inesperadas=${unexpected.join(",") || "ninguna"}.`);
  }
}

export function assertSchemaHealth(row) {
  const required = ["public_slug_column", "unique_slug_index", "slug_index_column", "missing_slugs", "duplicate_slugs", "source_backfill_mismatches"];
  if (!row || required.some((key) => !Number.isInteger(Number(row[key])))) {
    throw new Error("La consulta de postflight D1 no devolvió todas las métricas requeridas.");
  }
  if (Number(row.public_slug_column) !== 1) throw new Error("Falta la columna miniweb_v2_site.public_slug.");
  if (Number(row.unique_slug_index) !== 1) throw new Error("El índice miniweb_v2_site_public_slug_unique no es UNIQUE.");
  if (Number(row.slug_index_column) !== 1) throw new Error("El índice único no garantiza public_slug.");
  if (Number(row.missing_slugs) !== 0) throw new Error(`Hay ${row.missing_slugs} sitios MiniWeb V2 sin public_slug.`);
  if (Number(row.duplicate_slugs) !== 0) throw new Error(`Hay ${row.duplicate_slugs} public_slug duplicados.`);
  if (Number(row.source_backfill_mismatches) !== 0) throw new Error(`El backfill de fuentes V1 tiene ${row.source_backfill_mismatches} discrepancias.`);
}

function readJsonConfig(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function targetConfig(target, local) {
  if (local) {
    const config = readJsonConfig(testConfigPath);
    const d1 = config.d1_databases?.find((binding) => binding.binding === "DB");
    if (config.name !== "vecidya-cicd-d1-test-only" || d1?.database_name !== "vecidya-cicd-d1-test-only" || d1?.database_id !== "00000000-0000-4000-8000-000000000001") {
      throw new Error("La config local dejó de apuntar al D1 sintético vecidya-cicd-d1-test-only.");
    }
    return { configPath: testConfigPath, d1, worker: config.name, expected: null, wranglerEnv: null, isLocal: true };
  }

  const config = readJsonConfig(mainConfigPath);
  const selected = target === "staging" ? config.env?.staging : config;
  const expected = targetExpectations[target];
  if (!expected || selected?.name !== expected.worker) throw new Error(`El Worker ${target} no coincide con el contrato de release.`);
  const d1 = selected.d1_databases?.find((binding) => binding.binding === "DB");
  const media = selected.r2_buckets?.find((binding) => binding.binding === "BUSINESS_MEDIA");
  if (d1?.database_name !== expected.databaseName || d1?.database_id !== expected.databaseId || d1?.migrations_dir !== "db/migrations") {
    throw new Error(`D1 ${target} no coincide con la identidad/configuración aprobada; deploy bloqueado.`);
  }
  if (media?.bucket_name !== expected.mediaBucket) throw new Error(`El binding R2 BUSINESS_MEDIA de ${target} cambió inesperadamente.`);
  const routes = selected.routes ?? [];
  if (target === "staging" && routes.length !== 0) throw new Error("Staging no debe heredar rutas productivas.");
  if (target === "production") {
    const patterns = routes.map((route) => route.pattern).sort();
    assert.deepEqual(patterns, ["vecidya.com/*", "www.vecidya.com/*"], "Rutas de producción cambiaron; validar dominios manualmente.");
  }
  if (selected.vars?.EMAIL_PROVIDER !== expected.emailProvider) throw new Error(`EMAIL_PROVIDER de ${target} no coincide con su entorno.`);
  if (JSON.stringify(selected.triggers?.crons ?? []) !== JSON.stringify(expected.cron)) throw new Error(`Cron de ${target} cambió inesperadamente.`);
  if (selected.vars?.DIAGNOSTIC_REPORT_FUNNEL_ENABLED !== expected.funnelEnabled
    || selected.vars?.DIAGNOSTIC_IDENTIFIED_REPORT_PURGE_ENABLED !== expected.purgeEnabled
    || selected.vars?.DIAGNOSTIC_IDENTIFIED_REPORT_PURGE_APPROVED !== expected.purgeApproved) {
    throw new Error(`Las flags existentes de diagnóstico/purga cambiaron; el gate no las modifica ni las acepta implícitamente.`);
  }
  const requiredSecrets = selected.secrets?.required ?? [];
  const expectedSecrets = target === "staging"
    ? ["BETTER_AUTH_SECRET"]
    : ["BETTER_AUTH_SECRET", "GMAIL_OAUTH_CLIENT_ID", "GMAIL_OAUTH_CLIENT_SECRET", "GMAIL_OAUTH_REFRESH_TOKEN"];
  assert.deepEqual([...requiredSecrets].sort(), expectedSecrets.sort(), `Nombres de secretos requeridos inesperados para ${target}.`);
  return { configPath: mainConfigPath, d1, worker: selected.name, expected, wranglerEnv: target === "staging" ? "staging" : "", isLocal: false };
}

function wrangler(...args) {
  const entry = join(packageRoot, "node_modules", "wrangler", "bin", "wrangler.js");
  if (!existsSync(entry)) throw new Error("Wrangler no está disponible desde las dependencias bloqueadas de vecidya-platform.");
  return execFileSync(process.execPath, [entry, ...args], { cwd: packageRoot, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

function parseRows(output) {
  const first = output.indexOf("[");
  if (first < 0) throw new Error("Wrangler no devolvió JSON para la consulta D1.");
  const payload = JSON.parse(output.slice(first));
  const results = Array.isArray(payload) ? payload : [payload];
  if (results.some((result) => result.success === false)) throw new Error("Wrangler reportó error al consultar D1.");
  return results.flatMap((result) => result.results ?? []);
}

export function pendingMigrationsFromOutput(output) {
  if (/No migrations to apply!/i.test(output)) return [];
  const heading = output.indexOf("Migrations to be applied:");
  if (heading < 0) throw new Error("No se reconoce la salida de Wrangler para migraciones pendientes.");
  const block = output.slice(heading);
  return [...block.matchAll(/│\s*(\d{4}_[A-Za-z0-9._-]+\.sql)\s*│/g)].map((match) => match[1]);
}

async function main() {
  const args = process.argv.slice(2);
  const targetIndex = args.indexOf("--target");
  const target = targetIndex >= 0 ? args[targetIndex + 1] : null;
  const local = args.includes("--local");
  const persistIndex = args.indexOf("--persist-to");
  const persistPath = persistIndex >= 0 ? args[persistIndex + 1] : null;
  if (!new Set(["staging", "production"]).has(target)) throw new Error("Uso: node scripts/verify-d1-release.mjs --target <staging|production> [--local --persist-to <path>]");
  if (local && (!persistPath || !persistPath.startsWith(".wrangler/"))) throw new Error("Las pruebas locales requieren --persist-to dentro de .wrangler/ para aislar el D1 sintético.");

  const selected = targetConfig(target, local);
  const migrations = migrationNamesFromDirectory(migrationsDirectory);
  const executionMode = local ? "--local" : "--remote";
  const envArgs = selected.isLocal ? [] : ["--env", selected.wranglerEnv];
  const common = ["--config", selected.configPath, ...envArgs, executionMode, ...(local ? ["--persist-to", persistPath] : [])];

  const migrationList = wrangler("d1", "migrations", "list", "DB", ...common);
  if (!local && !migrationList.includes("Resource location: remote")) throw new Error("Wrangler no confirmó consulta al recurso remoto; fail-closed.");
  const pending = pendingMigrationsFromOutput(migrationList);
  if (pending.length) throw new Error(`Migraciones D1 pendientes en ${selected.worker}: ${pending.join(", ")}`);

  const appliedRows = parseRows(wrangler("d1", "execute", "DB", ...common,
    "--command", "SELECT name FROM d1_migrations ORDER BY id;", "--json"));
  assertExactLedger(migrations, appliedRows.map((row) => row.name));

  const schemaRows = parseRows(wrangler("d1", "execute", "DB", ...common,
    "--command", `SELECT
      (SELECT COUNT(*) FROM pragma_table_info('miniweb_v2_site') WHERE name = 'public_slug') AS public_slug_column,
      (SELECT COUNT(*) FROM pragma_index_list('miniweb_v2_site')
        WHERE name = 'miniweb_v2_site_public_slug_unique' AND "unique" = 1) AS unique_slug_index,
      (SELECT COUNT(*) FROM pragma_index_info('miniweb_v2_site_public_slug_unique')
        WHERE name = 'public_slug') AS slug_index_column,
      (SELECT COUNT(*) FROM miniweb_v2_site WHERE public_slug IS NULL OR trim(public_slug) = '') AS missing_slugs,
      (SELECT COUNT(*) FROM (SELECT public_slug FROM miniweb_v2_site GROUP BY public_slug HAVING COUNT(*) > 1)) AS duplicate_slugs,
      (SELECT COUNT(*) FROM miniweb_v2_site s
        WHERE s.source_organization_id IS NOT NULL AND s.source_publication_version IS NOT NULL
          AND s.public_slug <> CASE
            WHEN s.source_organization_id = s.organization_id
              AND s.id = (SELECT MIN(c.id) FROM miniweb_v2_site c
                WHERE c.source_organization_id = s.source_organization_id
                  AND c.source_publication_version = s.source_publication_version)
              AND EXISTS (SELECT 1 FROM business_profile_publication p
                WHERE p.organization_id = s.source_organization_id
                  AND p.published_version = s.source_publication_version
                  AND p.published_slug IS NOT NULL)
            THEN (SELECT p.published_slug FROM business_profile_publication p
              WHERE p.organization_id = s.source_organization_id
                AND p.published_version = s.source_publication_version
                AND p.published_slug IS NOT NULL LIMIT 1)
            ELSE 'site-' || lower(s.id)
          END) AS source_backfill_mismatches;`, "--json"));
  assertSchemaHealth(schemaRows[0]);
  console.log(`D1_RELEASE_GATE_PASS target=${target} worker=${selected.worker} database=${selected.d1.database_name} migrations=${migrations.length} local=${local}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(`D1_RELEASE_GATE_BLOCKED: ${error.message}`);
    process.exitCode = 1;
  });
}
