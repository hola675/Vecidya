# Vecidya Platform

Aplicación full-stack de Vecidya sobre React Router (SSR) y Cloudflare Workers. Vecidya ayuda a negocios locales y profesionales a construir presencia digital y a formar parte de un directorio público (el **Vecindario**). No es un CRM: GHL conserva contactos, leads y seguimiento comercial.

## Stack real

- TypeScript de extremo a extremo; React 19, React Router 8 (SSR), Vite 8, Tailwind CSS 4.
- Cloudflare Workers como runtime; entry point `workers/app.ts`.
- D1 + Drizzle ORM (`db/`) para datos relacionales.
- Better Auth 1.7.14 (email + contraseña, plugin Organization) para identidad, sesiones y tenancy.
- R2 tiene rutas, binding y migraciones para medios en el código, pero la cuenta/buckets remotos no están verificados como provisionados ni operativos. Durable Objects, Queues, Workflows, pagos e integración con GHL no están implementados (solo existe metadata genérica de conexión para integraciones).

El estado exacto de cada capacidad está en [docs/STATUS.md](docs/STATUS.md) y [docs/PROJECT_STATE.md](docs/PROJECT_STATE.md); este README no lo repite.

## Estructura

```text
app/       rutas, componentes, estilos y features/diagnostic (motor puro del Diagnóstico)
server/    autenticación, autorización, validación y correo de invitaciones
db/        schema Drizzle, consultas, migraciones SQL y seeds
workers/   entry point del Worker
public/    assets públicos
tests/     E2E host-side y unitarias (Diagnóstico y slug de Business Profile) en tests/unit (tests/integration está vacío)
docs/      documentación canónica
```

Detalle en [docs/STRUCTURE.md](docs/STRUCTURE.md).

## Desarrollo local

Requisitos de release: Node exacto `22.22.0` (`.node-version`; el grafo bloqueado actual requiere al menos `22.22.0`) y pnpm `11.21.0`.

```powershell
pnpm install
pnpm run cf-typegen   # solo tras cambiar wrangler.jsonc
pnpm run dev
pnpm run typecheck
pnpm run build
pnpm run test:unit    # unitarias del Diagnóstico y del slug de Business Profile (sin servidor)
```

No hay script `test` global: `pnpm run test:unit` ejecuta las unitarias del motor de Diagnóstico y las pruebas E2E son scripts independientes contra un Worker local; ver [docs/TESTING.md](docs/TESTING.md). **No ejecutes `wrangler deploy` ni comandos `--remote` sin autorización explícita**: `wrangler deploy` publica directamente en `vecidya.com`.

## CI/CD de Workers

**Estado al 2026-12-08: PREPARADO Y VALIDADO LOCALMENTE; NO CONECTADO ni DESPLEGADO.** Los workflows de CI son independientes de los comandos de deploy; no hay `wrangler deploy` en GitHub Actions. La activación de Workers Builds y los proyectos/rutas reales requieren verificación de solo lectura del panel Cloudflare por el responsable.

- Plataforma: builds de target aislado con `pnpm run build:release:staging` o `pnpm run build:release:production`; cada build genera `build/client/__release.json` con SHA, target y hashes. `pnpm run verify:release` rechaza target/SHA/artefacto incorrectos y árboles sucios. `pnpm run deploy:staging` y `pnpm run deploy:production` exigen su gate de entorno y pasan por `pnpm run verify:d1-release` antes de `wrangler deploy`; nunca aplican migraciones.
- Biblioteca estática: `pnpm run build:desig` crea solo `.build/desig/dist` con allowlist, catálogo de assets `selected`, `pattern-registry.json`, 404 y manifest; `pnpm run verify:desig` compara hashes y exclusiones. La salida actual se declara `PREPARED_NOT_PUBLISHABLE`; `pnpm run deploy:desig` bloquea hasta aprobación editorial/visual del digest. Su Wrangler config vive en `wrangler.desig.jsonc`; no tiene D1/R2, rutas de zona, `workers.dev` ni preview URLs en código.
- Dry-run no publica: `pnpm run deploy:dry-run:staging`, `pnpm run deploy:dry-run:production` y `pnpm run deploy:dry-run:desig`. No llamar los deploy commands con gates activados antes de autorizar la conexión/primera publicación.
- GitHub Actions fija Node en `.node-version`, PNPM en `11.21.0` y acciones por SHA; el gate principal siempre ejecuta suite amplia y los gates de QA por app siempre publican un resultado estable (QA o “no aplica”). Main no tiene hoy protección/ruleset verificada.

Los valores candidatos de Workers Builds, comandos del panel y deudas externas están en [docs/ENVIRONMENTS.md](docs/ENVIRONMENTS.md). La base contiene además el commit local pendiente `427f8725`; no integrarlo/push antes de verificar el panel y descartar un auto-deploy externo.

## Documentación

| Necesidad | Documento |
| --- | --- |
| Estado corto, matriz de capacidades y deuda abierta | [docs/STATUS.md](docs/STATUS.md) |
| Snapshot técnico completo del producto | [docs/PROJECT_STATE.md](docs/PROJECT_STATE.md) |
| Arquitectura y fronteras (incl. Vecidya ↔ GHL) | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Mapa del repositorio e inventario de rutas | [docs/STRUCTURE.md](docs/STRUCTURE.md) |
| Modelo de datos y migraciones | [docs/DATABASE.md](docs/DATABASE.md) |
| Entornos, variables y qué está publicado | [docs/ENVIRONMENTS.md](docs/ENVIRONMENTS.md) |
| Pruebas: inventario, cobertura y cómo correrlas | [docs/TESTING.md](docs/TESTING.md) |
| Cómo trabajar y reconciliar | [docs/GOVERNANCE.md](docs/GOVERNANCE.md) |
| Trabajo futuro | [docs/ROADMAP.md](docs/ROADMAP.md) |
| Historia relevante | [docs/CHANGELOG.md](docs/CHANGELOG.md) |
| Catálogo comercial de productos | [docs/business/VECIDYA_PRODUCT_CATALOG.md](docs/business/VECIDYA_PRODUCT_CATALOG.md) |
| Fundación documental del piloto GHL | [docs/OPS-001-GHL-PILOT-FOUNDATION.md](docs/OPS-001-GHL-PILOT-FOUNDATION.md) |
| Verdad de producto para diseño (usuarios, posicionamiento, voz, accesibilidad) | [PRODUCT.md](PRODUCT.md) |

Reglas para agentes: [../AGENTS.md](../AGENTS.md).
