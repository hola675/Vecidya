import assert from "node:assert/strict";
import { test } from "node:test";

import {
  assertExactLedger,
  assertSchemaHealth,
  migrationNamesFromDirectory,
  pendingMigrationsFromOutput,
} from "../../scripts/verify-d1-release.mjs";
import { detectAppChanges } from "../../scripts/detect-app-changes.mjs";

test("release ledger requires exact equality with tracked migrations", () => {
  assert.doesNotThrow(() => assertExactLedger(["0000_init.sql", "0046_slugs.sql"], ["0046_slugs.sql", "0000_init.sql"]));
  assert.throws(() => assertExactLedger(["0000_init.sql", "0046_slugs.sql"], ["0000_init.sql"]), /pendientes=0046_slugs/);
  assert.throws(() => assertExactLedger(["0000_init.sql"], ["0000_init.sql", "0099_unknown.sql"]), /inesperadas=0099_unknown/);
});

test("release gate recognizes only explicit Wrangler pending/no-pending output", () => {
  const noPending = "Resource location: local\n\nUse --remote if you want to access the remote instance.\n\n✅ No migrations to apply!\n";
  assert.deepEqual(pendingMigrationsFromOutput(noPending), []);
  const pending = [
    "Migrations to be applied:",
    "┌─────────────────────────────┐",
    "│ Name                        │",
    "├─────────────────────────────┤",
    "│ 0046_public_slugs.sql       │",
    "└─────────────────────────────┘",
  ].join("\n");
  assert.deepEqual(pendingMigrationsFromOutput(pending), ["0046_public_slugs.sql"]);
  assert.throws(() => pendingMigrationsFromOutput("unexpected Wrangler output"), /No se reconoce/);
});

test("release gate rejects missing slug index, values, duplicates and backfill mismatches", () => {
  const healthy = {
    public_slug_column: 1,
    unique_slug_index: 1,
    slug_index_column: 1,
    missing_slugs: 0,
    duplicate_slugs: 0,
    source_backfill_mismatches: 0,
  };
  assert.doesNotThrow(() => assertSchemaHealth(healthy));
  for (const key of Object.keys(healthy)) {
    const invalid = key.endsWith("_column") || key.endsWith("_index") ? 0 : 1;
    const bad = { ...healthy, [key]: invalid };
    assert.throws(() => assertSchemaHealth(bad));
  }
  assert.throws(() => assertSchemaHealth({}), /no devolvió/);
});

test("D1 migrations are present and ordered through 0046", () => {
  const names = migrationNamesFromDirectory(new URL("../../db/migrations", import.meta.url));
  assert.equal(names.at(-1), "0046_miniweb-v2-public-slugs.sql");
  assert.equal(new Set(names).size, names.length);
});

test("path detection selects only relevant app checks and shared lock changes select dependents", () => {
  const desigOnly = detectAppChanges(["vecidya-crystal-depth/styles/crystal-depth.css"]);
  assert.equal(desigOnly.desig, true);
  assert.equal(desigOnly.learnPublic, false);
  assert.equal(desigOnly.uxR2, false);

  const uxOnly = detectAppChanges(["vecidya-platform/app/routes/directory.tsx"]);
  assert.equal(uxOnly.platform, true);
  assert.equal(uxOnly.uxR2, true);
  assert.equal(uxOnly.learnPublic, false);

  const sharedLock = detectAppChanges(["vecidya-platform/pnpm-lock.yaml"]);
  assert.equal(sharedLock.desig, true);
  assert.equal(sharedLock.learnQuality, true);
  assert.equal(sharedLock.learnPublic, true);
  assert.equal(sharedLock.uxR2, true);

  assert.equal(detectAppChanges(["vecidya-platform/scripts/verify-desig-release.mjs"]).desig, true);
  assert.equal(detectAppChanges(["vecidya-platform/scripts/verify-desig-package.mjs"]).desig, true);
  assert.deepEqual(detectAppChanges([], true), {
    platform: true,
    desig: true,
    learnQuality: true,
    learnPublic: true,
    uxR2: true,
    changedPaths: 0,
  });
});
