#!/usr/bin/env node
// Vecidya Crystal Depth — build Cloudflare Pages con verificación de publicación.
// Versión: 1.0.0 · 2026-12-09
// Genera dist/ autocontenida con assets locales, catálogo publicable y manifest SHA.
// Requiere aprobación editorial/visual para target=production.

import { copyFile, cp, mkdir, readFile, rm, writeFile, stat, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(projectDir, 'dist');
const repositoryRoot = resolve(projectDir, '..');
const approvalFile = join(repositoryRoot, 'vecidya-platform', 'scripts', 'desig-publication-approval.json');

const maxAssetsPerWorker = 20_000;
const maxAssetBytes = 25 * 1024 * 1024;

const stylesheets = [
  'styles/crystal-depth.css',
  'styles/themes.css',
  'styles/r1-guidance.css',
  'styles/motion-system.css',
  'styles/scene-composer.css',
  'styles/vico-workbench.css',
  'styles/miniweb-customizer.css',
  'styles/interaction-flows.css',
  'styles/platform-bridge.css',
];

const scripts = [
  'assets/motion-system.js',
  'assets/scene-composer.js',
  'assets/vico-workbench.js',
  'assets/miniweb-customizer.js',
  'assets/interaction-flows.js',
  'assets/agent-brief.js',
  'assets/platform-bridge.js',
];

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const isWithin = (base, candidate) => candidate === base || candidate.startsWith(`${base}${sep}`);

function safeSourcePath(value) {
  const normalized = value.replaceAll('\\', '/');
  if (normalized.startsWith('/') || normalized.split('/').some((part) => part === '..' || part === '.')) {
    throw new Error(`Ruta no permitida en el catalogo: ${value}`);
  }
  return normalized;
}

function resolveLibrarySource(value) {
  const safePath = safeSourcePath(value);
  let current = projectDir;
  for (const part of safePath.split('/')) {
    current = join(current, part);
  }
  const rootRealPath = realpathSync(projectDir);
  const sourceRealPath = realpathSync(current);
  if (!isWithin(rootRealPath, sourceRealPath)) throw new Error(`El recurso sale de la raíz del proyecto: ${safePath}`);
  return sourceRealPath;
}

function readLibraryFile(path, encoding = 'utf8') {
  return readFile(resolveLibrarySource(path), encoding);
}

async function safeSourceExists(path) {
  try {
    const s = await stat(resolveLibrarySource(path));
    return s.isFile();
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

async function copyLibraryFile(sourceRelative, destinationRelative = sourceRelative) {
  const safeSource = safeSourcePath(sourceRelative);
  const safeDestination = safeSourcePath(destinationRelative);
  const source = resolveLibrarySource(safeSource);
  const destination = resolve(distDir, safeDestination);
  if (!isWithin(projectDir, source) || !isWithin(distDir, destination)) {
    throw new Error(`Ruta fuera del empaquetado permitido: ${sourceRelative}`);
  }
  const statResult = await stat(source);
  if (!statResult.isFile()) throw new Error(`Recurso requerido ausente: ${sourceRelative}`);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(source, destination);
}

function resolveCssAssets(cssText) {
  const found = new Set();
  for (const match of cssText.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) {
    const value = match[2].trim();
    if (value.startsWith('../assets/')) found.add(`assets/${value.slice('../assets/'.length)}`);
    else if (value.startsWith('assets/')) found.add(value);
  }
  return [...found];
}

function parseCatalog(source) {
  const match = source.trim().match(/^window\.vecidyaCrystalCatalog\s*=\s*([\s\S]+);$/);
  if (!match) throw new Error('No se pudo interpretar library-catalog.js como catalogo JSON estatico.');
  const catalog = JSON.parse(match[1]);
  if (!Array.isArray(catalog)) throw new Error('El catalogo de Crystal debe ser un arreglo.');
  return catalog;
}

async function cleanGeneratedOutput() {
  try {
    const statResult = await stat(distDir);
    if (statResult.isSymbolicLink()) throw new Error(`Se conserva ${distDir}: el directorio es un symlink.`);
    await rm(distDir, { recursive: true, force: true });
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  await mkdir(distDir, { recursive: true });
}

async function collectFiles() {
  const files = [];
  const visit = async (directory) => {
    const entries = await readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      const absolute = join(directory, entry.name);
      if (entry.isDirectory()) await visit(absolute);
      else if (entry.isFile()) {
        const path = relative(distDir, absolute).split(sep).join('/');
        if (path === '__release.json') continue;
        const bytes = await readFile(absolute);
        files.push({ path, sizeBytes: bytes.byteLength, sha256: sha256(bytes) });
      }
    }
  };
  await visit(distDir);
  return files.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
}

async function main() {
  const targetArgs = process.argv.slice(2);
  if (targetArgs.length > 1 || (targetArgs.length === 1 && !['production', 'preview'].includes(targetArgs[0]))) {
    throw new Error('Uso: node scripts/build-pages.mjs [preview|production]');
  }
  const target = targetArgs[0] ?? 'preview';

  await cleanGeneratedOutput();

  const indexHtml = await readLibraryFile('index.html');
  const sourceHtml = await readLibraryFile('biblioteca.html');
  const sourceCatalog = await readLibraryFile('assets/library-catalog.js');
  const sourceRegistryText = await readLibraryFile('assets/pattern-registry.json');
  const sourceRegistry = JSON.parse(sourceRegistryText);
  const sourceAssetClassification = await readLibraryFile('docs/CLASIFICACION-ASSETS.md');
  const catalog = parseCatalog(sourceCatalog);

  const publishableCatalog = [];
  for (const entry of catalog) {
    if (!entry.source?.startsWith('assets/library-assets/selected/')) continue;
    if (!entry.preview?.startsWith('assets/catalog-previews/')) continue;
    if (entry.originalSource && !entry.originalSource.startsWith('assets/library-assets/selected/')) continue;
    if (await safeSourceExists(entry.source) && await safeSourceExists(entry.preview)) {
      publishableCatalog.push(entry);
    }
  }

  if (publishableCatalog.length === 0) throw new Error('No hay assets `selected` con preview permitido para el catalogo local.');

  const removeInternalDocLinks = (html) => html.replace(/<a\b(?=[^>]*\bhref=["']docs\/[^"']+["'])[^>]*>([\s\S]*?)<\/a>/gi, '$1');
  const publicIndexHtml = removeInternalDocLinks(indexHtml);
  let publicPreviewHtml = removeInternalDocLinks(sourceHtml);
  const countToken = '140 <small>activos</small>';
  if (!publicPreviewHtml.includes(countToken)) throw new Error('El contador de activos de biblioteca cambió; ajustar la transformación explícitamente.');
  publicPreviewHtml = publicPreviewHtml.replace(countToken, `${publishableCatalog.length} <small>activos</small>`);
  if (/href=["']docs\//i.test(publicIndexHtml) || /href=["']docs\//i.test(publicPreviewHtml)) throw new Error('La página empaquetada conserva un enlace a documentación interna.');

  await writeFile(join(distDir, 'index.html'), publicIndexHtml, 'utf8');
  await copyLibraryFile('biblioteca.html', 'biblioteca.html');
  await writeFile(join(distDir, 'biblioteca.html'), publicPreviewHtml, 'utf8');
  for (const path of stylesheets) await copyLibraryFile(path);
  for (const path of scripts) await copyLibraryFile(path);

  const directAssets = new Set();
  for (const html of [publicIndexHtml, publicPreviewHtml]) {
    for (const match of html.matchAll(/\b(?:src|href)=["'](assets\/[^"'?#]+)["']/g)) directAssets.add(match[1]);
  }
  for (const stylesheet of stylesheets) {
    const css = await readLibraryFile(stylesheet);
    for (const asset of resolveCssAssets(css)) directAssets.add(asset);
  }
  directAssets.add('assets/pattern-registry.json');
  for (const asset of directAssets) {
    if (asset === 'assets/library-catalog.js') continue;
    if (scripts.includes(asset)) continue;
    if (asset.startsWith('assets/library-assets/selected/') || asset === 'assets/crystal-depth-hero.webp' || asset === 'assets/crystal-depth-hero-light.webp' || asset === 'assets/pattern-registry.json') {
      await copyLibraryFile(asset);
      continue;
    }
    throw new Error(`La pagina requiere un asset fuera del allowlist de publicacion: ${asset}`);
  }

  for (const entry of publishableCatalog) {
    await copyLibraryFile(entry.source);
    await copyLibraryFile(entry.preview);
    if (entry.originalSource) await copyLibraryFile(entry.originalSource);
  }

  await writeFile(
    join(distDir, 'assets', 'library-catalog.js'),
    `window.vecidyaCrystalCatalog = ${JSON.stringify(publishableCatalog, null, 2)};\n`,
    'utf8',
  );

  await writeFile(join(distDir, '404.html'), `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Página no encontrada · Vecidya</title><main><h1>Página no encontrada</h1><p>La dirección solicitada no está disponible.</p><a href="/">Volver a la biblioteca</a></main></html>\n`, 'utf8');

  const files = await collectFiles();
  if (files.length + 1 > maxAssetsPerWorker) throw new Error(`El paquete excede el límite conservador de ${maxAssetsPerWorker} assets por Worker.`);
  const oversized = files.find((file) => file.sizeBytes > maxAssetBytes);
  if (oversized) throw new Error(`Asset supera 25 MiB: ${oversized.path}`);
  const contentSha256 = sha256(JSON.stringify(files));

  let approval;
  try {
    approval = JSON.parse(await readFile(approvalFile, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') {
      approval = { schemaVersion: 1, status: 'blocked', approvedBy: null, approvedAt: null, contentSha256: null, publicContentApproved: false, visualAssetsApproved: false };
    } else {
      throw error;
    }
  }

  const gitStatus = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: repositoryRoot, encoding: 'utf8' }).trim();
  const workingTreeClean = gitStatus.length === 0;

  const publicationBlockers = [];
  if (sourceRegistry.decisions?.libraryRole === 'internal-review-laboratory') {
    publicationBlockers.push('El pattern registry se declara internal-review-laboratory.');
  }
  if (/laboratorio interno|candidato R1/i.test(sourceHtml)) {
    publicationBlockers.push('El HTML público propuesto todavía se identifica como laboratorio/candidato R1.');
  }
  if (/pendiente-inspeccion-visual-individual/i.test(sourceAssetClassification)) {
    publicationBlockers.push('La clasificación de assets mantiene inspección visual individual pendiente.');
  }
  if (/vecidya-platform\/docs\/|vecidya-crystal-depth\/docs\//i.test(sourceRegistryText)) {
    publicationBlockers.push('El registry contiene referencias a documentación interna no incluida en dist.');
  }

  const approvalMatches = target === 'production'
    && publicationBlockers.length === 0
    && approval.status === 'approved'
    && approval.contentSha256 === contentSha256
    && typeof approval.approvedBy === 'string'
    && approval.approvedBy.trim().length > 0
    && Number.isFinite(Date.parse(approval.approvedAt))
    && approval.publicContentApproved === true
    && approval.visualAssetsApproved === true
    && workingTreeClean;

  const blockers = approvalMatches ? [] : [...publicationBlockers];
  if (approval.status !== 'approved' || approval.contentSha256 !== contentSha256
    || approval.publicContentApproved !== true || approval.visualAssetsApproved !== true) {
    blockers.push('Falta aprobación editorial/visual con digest exacto en vecidya-platform/scripts/desig-publication-approval.json.');
  }
  if (target !== 'production') blockers.push('El artefacto preview nunca es elegible para despliegue.');
  if (!workingTreeClean) blockers.push('El candidato se construyó desde un árbol Git con cambios pendientes.');

  const sourceSha = execFileSync('git', ['rev-parse', '--verify', 'HEAD'], { cwd: repositoryRoot, encoding: 'utf8' }).trim();
  if (!/^[a-f0-9]{40,64}$/i.test(sourceSha)) throw new Error('Git no devolvió un SHA de release válido.');

  const manifest = {
    schemaVersion: 1,
    application: 'vecidya-desig',
    target,
    sourceSha,
    workingTreeClean,
    publishable: approvalMatches,
    publicationStatus: approvalMatches ? 'APPROVED' : 'PREPARED_NOT_PUBLISHABLE',
    publicationContentSha256: contentSha256,
    artifactSha256: contentSha256,
    totalBytes: files.reduce((sum, file) => sum + file.sizeBytes, 0),
    fileCount: files.length,
    files,
    blockers,
  };

  await writeFile(join(distDir, '__release.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(`DESIG_BUILD_OK target=${target} files=${manifest.fileCount} bytes=${manifest.totalBytes} sha=${sourceSha} publishable=${manifest.publishable}`);
}

import { realpathSync } from 'node:fs';
main().catch((error) => {
  console.error(`DESIG_BUILD_BLOCKED: ${error.message}`);
  process.exitCode = 1;
});