#!/usr/bin/env node
// Verifica que el paquete Pages (dist/) coincida con el manifest SHA-256.
// Uso: node scripts/verify-pages-package.mjs

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDir = join(fileURLToPath(new URL('..', import.meta.url)));
const distRoot = join(projectDir, 'dist');
const manifest = JSON.parse(readFileSync(join(distRoot, '__release.json'), 'utf8'));
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

const actual = [];
const visit = (directory) => {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) visit(absolute);
    else if (entry.isFile() && relative(distRoot, absolute).split(sep).join('/') !== '__release.json') {
      const path = relative(distRoot, absolute).split(sep).join('/');
      const bytes = readFileSync(absolute);
      actual.push({ path, sizeBytes: bytes.byteLength, sha256: sha256(bytes) });
    }
  }
};
visit(distRoot);
actual.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);

assert.deepEqual(actual, manifest.files, 'El contenido de dist no coincide con el manifest SHA-256.');
assert.equal(manifest.artifactSha256, sha256(JSON.stringify(actual)), 'Digest agregado de artefacto incorrecto.');
assert.equal(manifest.totalBytes, actual.reduce((sum, file) => sum + file.sizeBytes, 0));
assert.ok(actual.length + 1 <= 20_000, 'El paquete supera el límite conservador de 20 000 archivos por Worker.');
for (const file of actual) {
  assert.ok(file.sizeBytes <= 25 * 1024 * 1024, `Asset supera el límite individual de 25 MiB: ${file.path}`);
  assert.doesNotMatch(file.path, /(^|\/)(?:docs|qa|qa-artifacts|candidates|node_modules|\.git)(?:\/|$)/i, `Ruta interna/QA prohibida: ${file.path}`);
  assert.doesNotMatch(file.path, /assets\/library-assets\/(?:about|catalog|crystal-world|candidates)\//i, `Fuente Crystal no seleccionada: ${file.path}`);
  assert.doesNotMatch(file.path, /(?:s2-replacement|asset-classification)/i, `Metadata interna de candidato: ${file.path}`);
  assert.doesNotMatch(file.path, /\.(?:map|ps1|zip)$/i, `Artefacto no publicable: ${file.path}`);
}
assert.ok(actual.some((file) => file.path === 'index.html'));
assert.ok(actual.some((file) => file.path === 'biblioteca.html'));
assert.ok(actual.some((file) => file.path === 'assets/pattern-registry.json'));
assert.ok(actual.some((file) => file.path === 'assets/library-catalog.js'));

const html = readFileSync(join(distRoot, 'biblioteca.html'), 'utf8');
assert.doesNotMatch(html, /href=["']docs\//i, 'El HTML conserva enlaces a docs internos.');
const catalogScript = readFileSync(join(distRoot, 'assets', 'library-catalog.js'), 'utf8');
assert.doesNotMatch(catalogScript, /assets\/library-assets\/(?:crystal-world|about|catalog)\//i, 'El catalogo contiene fuentes no seleccionadas.');

console.log(`PAGES_PACKAGE_MANIFEST_PASS files=${manifest.fileCount} bytes=${manifest.totalBytes} publishable=${manifest.publishable} status=${manifest.publicationStatus}`);