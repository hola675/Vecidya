import assert from "node:assert/strict";
import test from "node:test";
import { getDiagnosticV9ResultRestoreError, shouldRestoreDiagnosticV9Run } from "../../../app/features/diagnostic/v9/result-restore";

test("invalid and expired results keep specific fail-closed copy", () => {
  assert.match(getDiagnosticV9ResultRestoreError("invalid"), /comprobante válido/);
  assert.match(getDiagnosticV9ResultRestoreError("expired"), /expiró después de 24 horas/);
});

test("a run restores at most once while a different run can restore", () => {
  assert.equal(shouldRestoreDiagnosticV9Run(null, "run-1"), true);
  assert.equal(shouldRestoreDiagnosticV9Run("run-1", "run-1"), false);
  assert.equal(shouldRestoreDiagnosticV9Run("run-1", "run-2"), true);
});
