# Vecidya Engineering — AGENTS.md

Versión del contrato: 1.0.0 · 2026-12-11

## Misión

Completa el objetivo autorizado por el usuario: inspecciona, implementa, valida, integra y limpia cuando corresponda. No te limites a proponer planes o enumerar tareas pendientes si puedes ejecutarlas. Utiliza las capacidades nativas de Codex; no dependas de A Team, Kilo ni de un harness externo. Responde y documenta en español.

## Ejecución

- Comprueba el estado real antes de modificar. Lee solo los archivos pertinentes, por partes si la salida es extensa. Reutiliza evidencia válida y trabajo previo; no repitas auditorías completas.
- Divide trabajos extensos en tareas pequeñas, ejecuta cada una y continúa. Un resultado truncado se resuelve leyendo el fragmento faltante; no es motivo para abandonar la misión.
- Corrige causas reales con cambios mínimos; evita refactorizaciones ajenas. No inventes comandos, capacidades, resultados ni datos comerciales.
- La autorización del objetivo cubre sus operaciones rutinarias y las integraciones y limpiezas expresamente solicitadas. Respeta permisos de herramientas, protecciones del repositorio y decisiones de seguridad. Si una operación está bloqueada, continúa las independientes.
- Usa subagentes o skills únicamente cuando aporten valor verificable y estén disponibles; no son requisitos previos.

## Git y continuidad

- `main` es la única rama permanente. Usa ramas temporales por entrega coherente; reutiliza las existentes. Los worktrees son opcionales y se justifican por aislamiento o concurrencia.
- Antes de cambiar referencias, verifica estado, ramas, worktrees y upstream; ejecuta fetch cuando corresponda. No alteres un checkout ajeno o sucio ni descartes trabajo.
- La consolidación autorizada permite asumir y reconciliar ramas heredadas. Preserva cambios exclusivos y respaldos recuperables antes de retirar referencias o worktrees.
- Integra mediante PR, con conflictos resueltos, checks requeridos aprobados y autorización de integración. Una autorización explícita de consolidación cubre los merges y la limpieza incluidos; no exige repetir la misma pregunta.
- No uses force-push a main, reset destructivo ni limpieza indiscriminada. Verifica el SHA integrado y elimina únicamente ramas y worktrees cuyo trabajo esté preservado. No confundas merge con despliegue.
- Este contrato sustituye las reglas operativas multiagente heredadas (rama/worktree obligatorio por checkpoint, propiedad rígida y autorizaciones repetitivas). Reconcílialas en GOVERNANCE.md sin relajar seguridad, validación, PR ni publicación. No restaures instrucciones antiguas desde ramas pendientes por accidente.

## Límites del proyecto

- `vecidya-platform/`: plataforma, APIs, autenticación, datos y runtime Workers; `vecidya-crystal-depth/`: biblioteca visual y Pages; `.github/`: CI/CD. Se permiten cambios transversales necesarios para el objetivo autorizado.
- No dupliques el CRM de GHL ni importes arquitectura Legacy. Legacy, si existe, es referencia de solo lectura. No inventes asociaciones comerciales o de marcas.
- Conserva accesibilidad, responsive, identidad visual y recursos optimizados. No elimines assets sin verificar referencias y renderizado.

## Seguridad y datos

- Los recursos tenant requieren sesión, membresía, permisos y pertenencia a la organización. Las acciones internas requieren platform membership activo, organización objetivo explícita, permiso por acción y auditoría; no suplantes propietarios.
- No debilites autenticación, invitaciones, licencias ni controles para aprobar pruebas. Usa datos sintéticos y entornos aislados.
- No leas, imprimas ni versiones valores de secretos, `.env*` o `.dev.vars`. No cambies DNS, bindings, cron, secretos, gates o funcionalidades experimentales sin autorización específica.
- Drizzle: schema en `vecidya-platform/db/schema/`, migraciones versionadas en `db/migrations/`, cliente a través de `db/client.server.ts`. No uses push de schema como flujo normal ni alteres migraciones ajenas sin reconciliar.
- No despliegues ni apliques migraciones D1 remotas sin autorización específica. No eludas gates de publicación; una compilación exitosa no equivale a aprobación editorial ni comercial.

## Validación

- Respeta las versiones de Node y pnpm fijadas por el repositorio; conserva el lockfile. Consulta package.json antes de ejecutar scripts. Trabaja desde el directorio correspondiente.
- Para cambios de aplicación, ejecuta typecheck, build y pruebas pertinentes; amplía la regresión si el riesgo lo exige. Comprueba `git diff --check`. Si cambia Wrangler, regenera tipos según los scripts disponibles. Prueba comportamiento Worker mediante runtime local y D1 sintética.
- Diferencia PASS, FAIL, SKIPPED y NO_VERIFICADO. No ocultes errores ni alteres pruebas para simular éxito. Verifica los checks del SHA que realmente se integrará.
- No publiques un piloto, biblioteca o versión sin su autorización. Conserva la versión única del paquete y el footer compartido cuando corresponda. Solo declara publicado con despliegue y comprobación HTTP anónima fechada.

## Documentación y cierre

Consulta `vecidya-platform/docs/STATUS.md`, `PROJECT_STATE.md` y el documento especializado pertinente. `ROADMAP.md` orienta trabajo futuro, no invalida una misión explícita del usuario. Actualiza documentación canónica afectada junto con el código. Respeta el límite documental y evita informes permanentes redundantes.

Cierra todas las operaciones autorizadas posibles. Informa brevemente: cambios, pruebas ejecutadas, commit/PR, estado Git y pendientes reales. Si existe un bloqueo, indica comando u operación, error exacto, solución intentada e intervención mínima necesaria. No declares completado, integrado, desplegado o seguro lo que no hayas comprobado.
