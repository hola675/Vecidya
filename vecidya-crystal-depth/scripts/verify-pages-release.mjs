#!/usr/bin/env node
// Verifica que el artefacto Pages (dist/) esté aprobado para publicación.
// Uso: node scripts/verify-pages-release.mjs

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function main() {
  const projectDir = join(dirname(fileURLToPath(import.meta.url)), '..');
  const repositoryRoot = resolve(projectDir, '..');
  const manifestPath = join(projectDir, 'dist', '__release.json');
  const approvalPath = join(repositoryRoot, 'vecidya-platform', 'scripts', 'desig-publication-approval.json');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const approval = JSON.parse(readFileSync(approvalPath, 'utf8'));
  const currentSha = execFileSync('git', ['rev-parse', '--verify', 'HEAD'], { cwd: repositoryRoot, encoding: 'utf8' }).trim();

  assert.equal(manifest.application, 'vecidya-desig', 'El manifest pertenece a otra aplicación.');
  assert.equal(manifest.target, 'production', 'Solo un artefacto construido explícitamente para production puede desplegarse.');
  assert.equal(manifest.sourceSha, currentSha, 'El artefacto no fue construido desde el HEAD actual.');
  assert.equal(approval.schemaVersion, 1);
  assert.equal(approval.status, 'approved', 'La aprobación editorial/visual está bloqueada.');
  assert.equal(manifest.workingTreeClean, true, 'El artefacto se generó desde un árbol Git con cambios pendientes.');
  assert.equal(manifest.publicationContentSha256, approval.contentSha256, 'El hash de contenido no coincide con la aprobación registrada.');
  assert.equal(manifest.publishable, true, 'El manifest del artefacto no habilita publicación.');
  assert.equal(approval.publicContentApproved, true, 'Falta aprobación del contenido público.');
  assert.equal(approval.visualAssetsApproved, true, 'Falta aprobación visual individual de los assets.');
  assert.ok(approval.approvedBy && Date.parse(approval.approvedAt), 'Falta responsable o fecha de aprobación.');
  console.log(`PAGES_RELEASE_APPROVAL_PASS sha=${currentSha} content=${manifest.publicationContentSha256}`);
}

try {
  main();
} catch (error) {
  console.error(`PAGES_RELEASE_BLOCKED: ${error.message}`);
  process.exitCode = 1;
}