# VECIDYA — COMMERCIAL PRODUCT SYSTEM V1
## Decisión comercial — addons y facturación (2026-11-09)
**Precios de addons V1 aprobados**: [catálogo](./VECIDYA_ADDONS_CATALOGO_OPERATIVO_V1.md). Regla: cuota fija con recargo 25 % estándar (ajustable 20–30 %); consumos adicionales al coste real según uso, facturados aparte. **Cobro inicial externo** (proveedor e integración pendientes); cuando se adquiera GHL Unlimited USD 297/mes, evaluar rebilling automático según prestaciones efectivas. No afirmar que está implementado.


> **Política de addons aprobada (2026-11-09):** [VECIDYA_ADDONS_PRICING_V1.md](./VECIDYA_ADDONS_PRICING_V1.md). Recargo estándar **25 %** sobre cuota base verificable del addon, ajustable **20–30 %**; **consumos adicionales separados y cobrados según uso real**, sin recargo automático del 25 % sobre consumo. Las tarifas individuales del catálogo operativo V1 están aprobadas; comprobar elegibilidad y coste real antes de cada activación.

> **Ciudad aprobado 2026-11-09:** [Ciudad CRM Standard V1](./VECIDYA_CIUDAD_CRM_STANDARD_V1.md). Los **seis módulos estándar** (ventas, incorporación, atención, reactivación, renovaciones y coordinación) están **incluidos en la biblioteca de Ciudad** y se **activan según corresponda al negocio, sin recargo por módulo estándar**. La aprobación es comercial/funcional; implementación GHL y pruebas E2E pendientes. Cualquier mención anterior a «Ciudad pendiente de aprobación/detalle» queda reemplazada por esta decisión; permanecen pendientes validaciones técnicas y políticas contractuales.

> **Actualización comercial aprobada (2026-11-07):** [Licencias, organizaciones, MiniWeb y CRM V2](./VECIDYA_LICENCIAS_ORGANIZACIONES_CRM_V2.md). Cada contratación inicial Cuadra/Barrio/Ciudad habilita **3 organizaciones**, con **1 MiniWeb por organización**; la cuarta requiere **Cuadra adicional (+3 organizaciones)**. **Barrio/Ciudad CRM se licencia individualmente por organización**: la contratación inicial habilita CRM para **una**, no para las tres. Los niveles superiores heredan funcionalidades inferiores. Esta regla prevalece sobre descripciones antiguas incompatibles; **no certifica implementación ni resuelve políticas pendientes**.

> **Actualización aprobada (2026-11-09):** [Barrio CRM Standard V1 — alcance, configuración, permisos, capacitación y pruebas](./VECIDYA_BARRIO_CRM_STANDARD_V1.md) y [matriz CRM / addons / consumos / servicios](./VECIDYA_CRM_ADDONS_SERVICIOS_MATRIZ_V1.md). **Barrio está aprobado como producto comercial**, no certificado como instalación operativa GHL. Incluye CRM del proceso comercial principal (contactos, pipeline, oportunidades, formulario, agenda cuando aplica, tareas, workflows internos, indicadores y capacitación básica), **sin cobros adicionales por estas funciones estándar**. **Ciudad** y sus seis módulos estándar incluidos están aprobados; se activan según corresponda. **Los nueve precios de addons del catálogo operativo V1 están aprobados**; servicios profesionales se cotizan según alcance. GHL Starter de referencia: máximo 3 subcuentas de agencia en total, independientes de los 3 espacios de organizaciones Vecidya.


## Estándar corporativo de documentación inicial de contratación — V1.0.0 (2026-12-01)

**Estado:** estándar documental aprobado por el responsable; referencia visual: paquete de tres PDF aprobado para una ferretería en Ayapel. No representa contratación, cobro, activación, entrega técnica o publicación de un cliente. El catálogo y las decisiones comerciales vigentes prevalecen sobre cualquier ejemplo histórico.

### Paquete obligatorio
| Documento | Extensión objetivo | Contenido |
|---|---|---|
| Cotización comercial | 1 página A4 | Identidad de Vecidya y del negocio, fecha, licencia, moneda, mensualidad, alta separada, alcance resumido y activación tras confirmación de pago. |
| Cobertura y comparativa | 2 páginas A4 | Beneficios concretos, capacidades y límites, complementos, consumos y servicios separados; comparación Barrio/Ciudad (Cuadra cuando corresponda). |
| Factura inicial / proforma | 1 página A4 | Concepto, cantidad, mensualidad, alta, ajustes/impuestos confirmados, total y moneda, estado de pago real y condiciones. Proforma si faltan requisitos fiscales; nunca equivale a factura fiscal o recibo. |

**Modelos imprimibles reutilizables:** [cotización](./contratacion-inicial/01-cotizacion.html), [cobertura y comparación](./contratacion-inicial/02-cobertura-comparativa.html), [proforma](./contratacion-inicial/03-proforma.html). Abrir los HTML desde el árbol local conservando los assets del repositorio; imprimir a PDF en A4, escala 100 %, fondos activados, encabezados/pies del navegador desactivados. Son modelos sin datos reales y no documentos emitidos. Adaptar al cliente antes de exportar. Los PDF comerciales personalizados se conservan en expediente privado, no en Git público.

### Identidad visual y editorial
- Usar símbolo 3D, wordmark o lockup oficial y arte de la licencia de `public/assets/selected/brand/` y `public/assets/catalog/plans/`, sin duplicar imágenes. Azul marino, azul eléctrico/cian y naranja; profundidad Crystal Depth controlada, superficies claras, jerarquía, márgenes y contraste legibles en pantalla e impresión.
- Cabecera de marca, fecha y tipo de documento; nombre comercial/logo autorizado del cliente, sin deformar; precio principal visible, pie vecidya.com y paginación del anexo. Usar ilustración de licencia y fotos reales solo si aportan valor. No inventar marcas, datos o métricas.
- Lenguaje español claro, orientado a resultados del sector. Cotización y proforma sin exceso de texto ni tecnicismos; anexo explica alcance y opciones, sin presión para subir de plan. Evitar garantías de ventas, SLA o disponibilidades no verificadas.

### Control comercial previo a cada emisión
1. Confirmar datos del cliente, organización CRM asignada, licencia, moneda, fecha, periodo, alta, descuento autorizado, impuestos aplicables, datos de pago y fiscalidad. Nunca inventar ni reutilizar datos de otro cliente.
2. Contrastar [Licencias V2](./VECIDYA_LICENCIAS_ORGANIZACIONES_CRM_V2.md), [Barrio V1](./VECIDYA_BARRIO_CRM_STANDARD_V1.md), [Ciudad V1](./VECIDYA_CIUDAD_CRM_STANDARD_V1.md) y [addons](./VECIDYA_ADDONS_CATALOGO_OPERATIVO_V1.md). Cuadra 39/0, Barrio 59/10, Ciudad 89/15 USD (mensualidad/alta estándar única). No sumar las mensualidades de niveles heredados. Si se factura solo el primer mes, declarar y confirmar el tratamiento del alta (separada, diferida o exención expresa); no inferir exención del ejemplo histórico de USD 59.
3. Tres organizaciones iniciales, una MiniWeb por organización; Barrio/Ciudad CRM para una organización asignada; ampliación Cuadra +3 espacios sin CRM extra. Barrio cubre un proceso comercial principal; Ciudad añade seis módulos estándar activables según necesidad, sin recargo por módulo estándar. No fijar topes comerciales ficticios por cantidad; disponibilidad real y configuración condicionan la entrega. Canales externos y consumos según contratación.
4. No convertir en condiciones generales las cifras históricas de dos flujos, un calendario, usuarios/contactos ilimitados, capacitación 60/120 min, soporte 24/4 h, descuento anual 10 %, permanencia, prorrateo o cambios de plan sin aprobación comercial vigente y comprobable; las definiciones V1/V2 mantienen políticas pendientes. Marketing/reputación automatizada, IA, telefonía, WhatsApp y otros addons no se presumen incluidos en Ciudad. No duplicar cobro de funciones CRM estándar.
5. Separar licencia, puesta en marcha estándar, ampliación, complemento fijo, consumo real y servicio profesional personalizado. Validar disponibilidad y coste de proveedor antes de activar; no declarar un módulo operativo antes de aprovisionar, configurar y probarlo.

### Flujo de entrega y aceptación
- Recopilar necesidades → recomendar la licencia mínima suficiente → preparar tres PDF → revisar montos entre documentos y aprobación comercial → comprobar visualmente todas las páginas (sin cortes, solapamientos, texto diminuto ni activos faltantes) → enviar cotización y proforma con mensaje breve → presentar anexo durante la reunión según necesidad → confirmar pago por medio autorizado → habilitar y validar → capacitar y registrar entrega.
- Mantener nombre de archivo coherente: `Cliente_Cotizacion_Plan_Vecidya.pdf`, `Cliente_Cobertura_y_Comparativa_Vecidya.pdf`, `Cliente_Factura_Proforma_Inicial_Plan.pdf`. Guardar versión y fecha de catálogo, aprobación de ajustes, originales finales, estado real y comprobante en expediente privado con acceso autorizado.
- Validación documental: precio recurrente y único separados, subtotales/total coherentes, moneda única, licencia y cliente correctos, fechas y vigencia explícitas si aprobadas, condiciones pendientes señaladas, tres archivos independientes, legibilidad y marca. No emitir ni enviar mientras falten datos esenciales; no declarar pagado sin evidencia.
- Mensaje sugerido: «Hola, [contacto]. Te compartimos la cotización y solicitud de pago de la licencia [plan]. Con este servicio podrás [beneficios concretos]. Una vez confirmado el pago coordinaremos la activación y capacitación acordada. Gracias por confiar en Vecidya».

**Historial:** 1.0.0 — 2026-12-01: se adopta el patrón de tres piezas aprobado, se incorpora material de referencia reutilizable y se reconcilian las diferencias históricas con el catálogo vigente. No se modifica la oferta comercial ni se automatiza la emisión o el cobro.


## 1. Principio del producto

Vecidya combina plataforma, tecnología y servicios profesionales para ayudar a un negocio a organizarse, captar oportunidades, dar seguimiento, automatizar procesos y fortalecer su operación digital.

La arquitectura comercial no se basa en el tamaño de la empresa.

Se basa en su necesidad operacional.

La puntuación del Diagnóstico mide el estado del negocio y sus brechas. No selecciona automáticamente una licencia.

La regla de selección es:

**recomendar la opción más sencilla que cubra completamente la necesidad actual.**

---

# 2. Arquitectura comercial

| Concepto | Función |
|---|---|
| **Licencia** | Nivel operativo recurrente de Vecidya |
| **Ampliación** | Más cantidad de una capacidad ya incluida |
| **Complemento** | Nueva capacidad recurrente |
| **Servicio profesional** | Trabajo humano con alcance y resultado definido |
| **Coste de uso** | Consumo variable de un proveedor/canal |
| **Puesta en marcha** | Configuración estándar inicial |
| **Soporte** | Mantener funcionando lo contratado |
| **Ajuste** | Modificación pequeña de una configuración existente |

Una categoría no sustituye a otra.

**Más cantidad → ampliación.  
Nueva capacidad → complemento.  
Nueva complejidad estructural → revisar licencia.  
Trabajo personalizado → servicio.  
Uso variable → coste de uso.**

---

# 3. Licencias Vecidya

| | **Cuadra** | **Barrio** | **Ciudad** |
|---|---:|---:|---:|
| Precio | **$39/mes** | **$59/mes** | **$89/mes** |
| Función | **Organiza** | **Capta y da seguimiento** | **Automatiza y controla** |
| Puesta en marcha | **$0** | **$10 una vez** | **$15 una vez** |
| CRM operativo | No | Sí | Sí |
| Proceso comercial | No requerido | Principal/estándar | Multiproceso |
| Captación | Vecidya/presencia | Estándar | Avanzada |
| Pipeline | — | Estándar Vecidya | Procesos relacionados |
| Calendario CRM | — | Estándar | Avanzado/equipos |
| Seguimiento | — | Estándar | Avanzado |
| Automatización | — | Estándar | Multiproceso/avanzada |
| Routing/equipos | — | Básico cuando aplica | Avanzado |
| Control | Vecidya | Comercial | Operacional |

## MINIWEB EXPERIENCE — Diferenciación sin degradar Cuadra (propuesta de diseño, 2026-11-20)

**Propósito:** que una persona perciba la diferencia entre Cuadra, Barrio y Ciudad en la MiniWeb y en el trabajo que logra realizar, sin confundir belleza con autorización comercial. Esta sección es una **propuesta de dirección de producto y diseño**, no un entitlement, precio, plantilla activada ni implementación certificada. Mandan las reglas aprobadas de [VECIDYA_LICENCIAS_ORGANIZACIONES_CRM_V2.md](./VECIDYA_LICENCIAS_ORGANIZACIONES_CRM_V2.md): tres organizaciones iniciales, una MiniWeb por organización, CRM solo para una organización explícitamente licenciada en Barrio/Ciudad y ampliación Cuadra en bloques de tres.

### Experiencia de cada licencia

| Dimensión | Cuadra — presencia completa | Barrio — captar y seguir | Ciudad — coordinar procesos |
| --- | --- | --- | --- |
| Promesa práctica | La persona comprende qué ofrece el negocio y cómo contactar | La persona descubre la oferta y puede iniciar un recorrido comercial cuya gestión se hace en el CRM **cuando esté habilitado** | La persona entiende servicios y recorridos relacionados y puede recibir atención coordinada **cuando los módulos estén operativos** |
| Calidad de ejecución | **La misma** tipografía cuidada, accesibilidad, diseño adaptable, performance, fotografía contextual, marca y calidad de contenidos | Exactamente la misma base técnica y calidad | Exactamente la misma base técnica y calidad |
| Composición visual objetivo | Hero dividido, grid uniforme, navegación y CTA directos | Hero asimétrico, grid editorial, mosaico; comunicación orientada a acciones comerciales | Hero inmersivo, secuencias narrativas, presentación modular por recorridos; sin animaciones esenciales |
| Valor funcional actual de licencia | Perfil, MiniWeb, Vecindario y relación con Vecidya; contacto directo, **sin CRM** | Todo Cuadra + un CRM Standard para **una organización**, un proceso principal (captación, contacto, oportunidad, tarea, agenda cuando aplica) | Todo Barrio + biblioteca de seis módulos estándar para **una organización** con coordinación multiproceso |
| No prometer por diseño | Reservas online, pagos, CRM ni formularios conectados por el mero hecho de dibujar controles | Agenda, pipeline, respuestas automáticas o canal conectado si el onboarding y GHL no están validados | Automatización multiproceso, reportes y traspasos si no existe configuración y verificación operativa |

**Regla comercial crucial:** Cuadra tiene una MiniWeb **completa**, con identidad, portada, servicios o productos, contenido, contacto y legibilidad profesional. Ninguna persona debe percibirla como un anuncio deliberadamente incompleto. Barrio y Ciudad enriquecen **formas de comunicar y operar**, no retiran módulos básicos de Cuadra para volver a venderlos. El upgrade solo se recomienda cuando el negocio necesita seguimiento comercial (Barrio) o coordinación entre procesos (Ciudad), nunca para arreglar deficiencias estéticas de Cuadra.

### Estado real del código y frontera del trabajo

- **CODE:** `app/features/miniweb/visual-variants.ts` define `base/pro/premium` y tres composiciones: Cuadra `split/uniform-grid`, Barrio `asymmetric/editorial-grid/mosaic`, Ciudad `immersive/narrative/editorial-sequence`. Es un catálogo tipado de **propuesta**, no evidencia de las tres variantes disponibles en el renderer.
- **CODE:** `app/features/miniweb/visual-entitlements.ts` evalúa una licencia ya verificada del propietario de facturación para `base` (Cuadra), `pro` (Barrio) y `premium` (Ciudad), con fallo cerrado. No procesa cobros ni concede derechos por sí solo. La verificación servidor/organización sigue siendo obligatoria.
- **CODE:** `app/features/miniweb/registry.ts` registra `vecidya-default` (Esencial) como `available`, con `standard`; `services-studio`, `catalog-store`, `gastronomy-table` y `professional-profile` siguen `planned`. **No presentar estas familias como publicables**.
- **DOC / no verificado en ejecución aquí:** la experiencia MiniWeb con Pro y Premium renderizada, editable, publicada y probada. La matriz anterior guía una implementación futura, no la activa.

### Biblioteca de composición para agentes: no multiplicar sistemas

Un único contrato visual: tokens de producción `--v-*` y componentes React reales; patrón Focal para apertura editorial, Quiet para contexto y Solid para contenido operativo. `vecidya-crystal-depth/assets/pattern-registry.json` es orientación, no paquete productivo. Para una MiniWeb de cualquier plan: preservar identidad del negocio, datos reales, orden de módulos, vista móvil, texto alternativo, controles y contacto. La estética oscura de Crystal Depth **no** se impone a sitios propiedad de organizaciones.

Los agentes de UX/editorial diseñan diferencias perceptibles en estructura y narrativa; el frontend solo implementa variantes cuando renderer, editor, contratos de datos, autorización y publicación lo permiten; calidad prueba las tres licencias con identidad y organización real de QA, accesibilidad, cambio de variante sin perder contenido, reversión y fallo cerrado. **Los componentes y datos fundamentales no se triplican por tier.**

### Plan focal de adopción (no autorización de lanzamiento)
1. Auditar vista MiniWeb actual y dependencias del editor; documentar qué módulos ya están disponibles y qué partes son solo bocetos.
2. Pulir `base` primero con negocios de diferentes sectores: estructura completa, imágenes reales o placeholders bien etiquetados, buen diseño sin CRM.
3. Prototipar `pro` usando los mismos datos persistidos y una composición realmente distinta. Enlazar contacto/formulario a CRM **solo** si el servicio está provisionado y probado.
4. Prototipar `premium` con secciones narrativas y contexto multiproceso; módulos avanzados solo al contar con fuentes y configuración reales.
5. Certificar cambio de variante sin pérdida de datos, organización/owner aislados, licencias válidas, lectura SSR, responsive, 200 % zoom, teclado, lector de pantalla, performance y rollback; no publicar sin autorización específica.

### Ejemplos que explican la diferencia en lenguaje cotidiano
- **Cuadra, taller:** «Estos son mis servicios, cuándo atiendo, dónde estoy y cómo puedes consultarme»; una página sólida y lista para representar al negocio una vez autorizada su publicación.
- **Barrio, taller:** «Además, cuando el sistema comercial esté conectado, cada consulta puede entrar a un proceso de atención y seguimiento con tareas»; no promete la conexión antes de probarla.
- **Ciudad, taller con varias áreas:** «Cuando la coordinación esté configurada, venta, atención y renovaciones pueden pasar de una persona a otra conservando responsables y estados»; no equivale a que la página web sea un ERP.

### Changelog documental
- 2026-11-20: propuesta MiniWeb Experience por tier, reconciliación de las variantes `base/pro/premium` con catálogo aprobado y límites de operación.

---

## Beneficios concretos, unificación y continuidad (modelo comercial objetivo)

La descripción pública de cada complemento o servicio debe responder **qué trabajo ahorra**, **qué mejora para el cliente** y **qué se conserva si un canal falla**; no basta enumerar nombres tecnológicos.

**WhatsApp conectado a Barrio/Ciudad:** un mensaje entrante puede crear o identificar al contacto y asociar la conversación al CRM. Con el flujo estándar configurado, puede enlazarse a una oportunidad y asignarse seguimiento. Cuando además están activos email, SMS, Facebook o Instagram compatibles, el equipo puede consultar el historial disponible desde una bandeja y pasar a otro canal autorizado. No se promete deduplicación perfecta de identidades entre plataformas ni la creación automática de oportunidades sin workflows habilitados.

**Canal desconectado, restringido o bloqueado:** el historial **ya recibido y conservado** en el CRM, el contacto, sus tareas y oportunidades pueden seguir consultándose conforme a permisos/retención. Eso ayuda a continuar por otro canal habilitado y con datos de contacto válidos. **No equivale a recibir mensajes nuevos del canal caído, exportar chats no sincronizados, desbloquear el canal, mantener su número o restaurar retrospectivamente su historial.** Debe diseñarse un procedimiento de alerta, revisión del último mensaje recibido, verificación del estado y seguimiento humano por otro medio consentido. El estado efectivo solo se certifica mediante pruebas reales del proveedor y cuentas enlazadas.

**Otros ejemplos por categoría:** teléfono/SMS → relación entre llamadas, avisos y oportunidades; reseñas → solicitud contextual sin fabricar reseñas; difusión → segmentación consentida sin rehacer listas; IA conversacional → preguntas frecuentes y transferencia humana; IA de voz → clasificar el motivo y conservar resumen solo si la integración lo registra; integraciones → menos copia manual con trazabilidad y advertencia de sincronización detenida; servicios a medida → entregables claros y separación entre construir y operar.

El proveedor documenta el inbox multicanal, cronología de contactos y triggers de contacto/WhatsApp; esas son **capacidades técnicas potenciales de la oferta**, no evidencia de que Vecidya ya configuró y validó cada canal o workflow para cada cliente. El contrato debe especificar módulos, activación, límites, canales y costes acordados.

**Fuentes técnicas internas:** [Conversations y panel de historial](https://help.gohighlevel.com/support/solutions/articles/155000006610-getting-started-with-the-conversations-tab); [Contacto y actividad](https://help.gohighlevel.com/support/solutions/articles/155000006651-the-all-new-contact-detail-page); [Trigger de WhatsApp](https://help.gohighlevel.com/support/solutions/articles/155000005602-workflow-trigger-click-to-whatsapp-ads-facebook-page-cta); [Integración de mensajes de Meta](https://help.gohighlevel.com/support/solutions/articles/155000005068); [Cobros de WhatsApp, octubre de 2026](https://help.gohighlevel.com/support/solutions/articles/155000001428-whatsapp-pricing-billing-and-rebilling-guide).

## Cuadra

Para negocios que necesitan organizar su presencia, información, servicios, diagnóstico, prioridades y relación con Vecidya sin requerir todavía un CRM comercial operativo. Una licencia Cuadra activa habilita inicialmente hasta tres organizaciones, cada una con su MiniWeb; para la cuarta organización se requiere Cuadra adicional, que amplía la capacidad en tres. Véase el contrato V2 del 2026-11-07.

Cuadra es un producto independiente.

No es “Barrio recortado”.

## Barrio

Para negocios que necesitan convertir consultas en oportunidades mediante un proceso comercial repetible.

Incluye un sistema CRM estándar preparado por Vecidya: contactos, oportunidades, pipeline, calendario cuando aplica, formulario de captación, conversaciones, seguimiento y automatizaciones estándar.

## Ciudad

Para negocios que necesitan coordinar varios procesos, equipos, asignaciones y automatizaciones manteniendo control operacional.

Incluye todo Barrio más una biblioteca modular Vecidya.

Ejemplos de módulos:

**Ventas · Onboarding · Reactivación · Renovación · Asignación · Seguimiento.**

El cliente utiliza solamente los módulos estándar que necesita.

No se vende por cantidad de workflows o pipelines.

---


## Beneficios funcionales explicados desde el trabajo diario (COM-CATALOG-BENEFITS-02)

**Regla editorial de la oferta:** toda licencia, complemento o servicio debe describir el resultado cotidiano, un ejemplo realista del recorrido y sus límites. Evitar frases vacías como «potencia tu productividad». Las prestaciones descritas son **objetivo del producto** hasta validar configuración, permisos, conexión y entrega real.

### WhatsApp Business con Barrio/Ciudad — ejemplo prioritario

1. El cliente inicia una conversación por el WhatsApp Business integrado y aprobado.
2. El CRM registra el mensaje y puede crear o actualizar la ficha de contacto. La coincidencia/duplicado depende de identificadores y de la configuración de deduplicación.
3. Una automatización **configurada** puede crear o actualizar una oportunidad de ventas, asignar responsable, etapa, recordatorio y siguiente tarea. La recepción de un mensaje **no garantiza por sí sola** una oportunidad de ventas.
4. Con los otros canales habilitados —por ejemplo correo, SMS, Instagram y Facebook— el equipo consulta la bandeja e historial disponibles del contacto, sin gestionar la misma consulta a ciegas en cinco aplicaciones.
5. Si se corta o bloquea WhatsApp, los mensajes, notas, contactos, oportunidades y tareas **que ya se guardaron en el CRM** no desaparecen por el simple hecho de desconectar el canal, siempre sujetos a retención, permisos y estado de cuenta. El canal afectado puede dejar de enviar/recibir **nuevos mensajes** y no se puede prometer sincronización retroactiva, importación completa ni recuperación de mensajes no recibidos. Los otros canales solo siguen disponibles si también están habilitados.
6. La relación comercial y la siguiente tarea pueden continuar desde el CRM, aunque el equipo deba contactar al cliente por otro canal permitido. **Nunca afirmar continuidad ininterrumpida de WhatsApp.**

**Diferencia crítica:** «registro de contacto automático» puede ser nativo según canal y deduplicación; «nueva oportunidad», «asignación automática» y «reintentos» son configuración de workflows de Barrio/Ciudad, no efectos inevitables de añadir un canal.

### Beneficios de las otras capacidades sin duplicar servicios

| Oferta | Ventaja comprensible | Límite que se debe comunicar |
|---|---|---|
| Telefonía/SMS | Registrar seguimiento y tareas después de llamadas/mensajes | Canales, grabaciones y transcripciones requieren habilitación; desconexión interrumpe entrega |
| Reputación y Reseñas | Solicitar reseñas auténticas después de atenciones reales y conocer qué solicitudes siguen pendientes | No inventar reseñas; envío/canales e IA pueden costar |
| Campañas y Difusión | Comunicar novedades a públicos que han dado permiso y relacionar respuestas con contactos | Envios y canal pueden facturar uso; estrategia/campañas gestionadas son servicio |
| IA Conversacional | Responder dudas repetitivas y pasar el contexto al equipo | Solo en canales compatibles, con límites y supervisión; una caída no garantiza respuesta |
| IA de Voz | Atender la primera consulta de una llamada y registrar un siguiente paso | El número, los minutos y el modelo pueden tener costes; no se registran todas las llamadas automáticamente |
| Conexiones e Integraciones | Evitar copiar los mismos datos manualmente entre sistemas compatibles | Fallos requieren trazabilidad y recuperación diseñada; nunca sincronización garantizada |
| Presencia & Marca | Hacer reconocible el negocio y coherentes sus mensajes | Diseño y entregables contratados; no requiere CRM por sí mismo |
| Web & Conversión | Facilitar que alguien encuentre servicios y contacte sin confusión | Web a medida ≠ MiniWeb estándar; si necesita seguimiento CRM, licencia adecuada |
| Visibilidad & Marketing | Priorizar contenido/posicionamiento, medir acciones y reducir dispersión | No prometer ventas ni posicionamiento; campañas gestionadas son servicio |
| Sistema Comercial | Diseñar etapas y responsables claros cuando el estándar no cubre el caso | Barrio Standard y módulos Ciudad ya incluidos no se vuelven a facturar |
| Automatización & Integraciones | Diseñar soluciones especializadas, control de errores y pasos manuales de respaldo | No vender «resiliencia» sin reintentos, registros y pruebas implementadas |
| IA Aplicada | Crear un asistente adaptado al proceso con límites y traspaso humano | El agente a medida es servicio; consumo/plataforma de IA es distinto |
| Desarrollo Empresarial | Priorizar cambios antes de comprar sistemas innecesarios | Puede no requerir licencia |

**Control de calidad:** las páginas públicas deben tener secciones separadas «Qué ganas», «Cómo funciona» (si es pertinente), «Qué sucede si se interrumpe» (si opera con un canal externo), «Qué incluye», «No incluido», «Dependencias» y «Costes». Las fichas no afirman que la interoperabilidad concreta ya fue certificada.

**Fuentes técnicas oficiales para el equipo** (nombres de proveedor solo en enlaces de documentación interna):
- [Bandeja y línea de tiempo multicanal](https://help.gohighlevel.com/support/solutions/articles/155000006610-getting-started-with-the-conversations-tab)
- [Vincular Facebook/Instagram y deduplicación](https://help.gohighlevel.com/support/solutions/articles/155000005068)
- [Captura de contactos desde WhatsApp por identificador](https://help.gohighlevel.com/support/solutions/articles/155000008387-whatsapp-usernames-contact-capture-without-phone-numbers)
- [Crear oportunidad mediante workflow](https://help.gohighlevel.com/support/solutions/articles/155000004752-workflow-action-create-opportunity)
- [Widget de chat multicanal y canales habilitados](https://help.gohighlevel.com/support/solutions/articles/155000004779-how-to-use-the-all-in-one-chat-widget)

---

## 3.1. Modelo comercial objetivo y demostración del valor

**Corte de diseño 2026-10-20 — alcance objetivo, no certificación de despliegue ni de derechos técnicos habilitados.** El proveedor del sistema comercial es infraestructura de operación reservada para documentación técnica interna; la documentación y páginas comerciales se limitan a denominarlo **CRM**. El espacio Vecidya y el CRM no se duplican.

- **Cuadra USD 39/mes**: identidad de organización, perfil público, MiniWeb del negocio, Vecindario, equipos autorizados, información de presencia y relación con Vecidya; sin CRM. El Diagnóstico anónimo y Aprende son recursos públicos, no prestaciones exclusivas de pago.
- **Barrio USD 59/mes**: todo Cuadra + CRM configurado para **un proceso comercial principal y repetible**, con contactos, oportunidades, etapas, captación por formulario estándar, agenda cuando aplica, tareas, seguimiento y automatizaciones estándar de **ese mismo proceso**. Diferencia USD 20/mes; no se cobran como addons independientes esos flujos básicos.
- **Ciudad USD 89/mes**: todo Barrio + **biblioteca modular de procesos relacionados**, selección/configuración de módulos estándar, reglas condicionales, asignaciones y coordinación entre responsables/procesos. Diferencia USD 30/mes respecto a Barrio. Un módulo incluido en Ciudad no se factura otra vez como servicio o complemento genérico.

### Plantilla Barrio Standard — incluida en licencia

El estándar comercial configura el proceso real de cada negocio, no un conjunto arbitrario de límites. Sus cuatro componentes son:

1. **Entrada y registro:** formulario o fuente compatible, contacto y oportunidad.
2. **Seguimiento:** etapas del proceso principal, responsable, tareas y próximos pasos.
3. **Agenda cuando aplica:** reserva y avisos por canales habilitados, con consumo separado si corresponde.
4. **Confirmación/cierre:** estado y recordatorios estándares del mismo recorrido.

El catálogo no promete WhatsApp, SMS, telefonía, IA, campañas o integraciones premium gratis. Tampoco presupone que el cliente necesite todos los componentes: se configura lo adecuado a su operación.

### Biblioteca modular Ciudad — incluida en licencia

La biblioteca objetivo diferencia seis módulos estándar seleccionables, no seis productos cobrados aparte:

| Módulo estándar | Propósito | Frontera comercial |
|---|---|---|
| Ventas y oportunidades | Etapas y traspasos relacionados | Incluido; canales externos aparte |
| Incorporación del cliente | Tareas y responsables después de contratar | Incluido; flujo excepcional a medida = servicio |
| Atención y seguimiento | Clasificación, derivación y cierre de solicitudes | Incluido; centro de atención a medida = servicio |
| Reactivación | Segmentación y recuperación con consentimiento | Incluido; campañas gestionadas/canales = aparte |
| Renovaciones | Fechas, tareas, seguimientos y responsable | Incluido; integraciones específicas = servicio/addon según naturaleza |
| Asignación y coordinación | Distribución de casos y cambios entre procesos/equipos | Incluido; arquitectura excepcional = servicio |

Los módulos se ofrecen únicamente cuando sean aplicables; no se impone activarlos todos. No se ofrecen cupos ficticios del tipo «Barrio 5 workflows / Ciudad 20». La frontera no es cantidad de contactos, reglas, usuarios o gasto: **Ciudad solo se justifica por procesos coordinados**. La cuenta/plan CRM contratado no prueba, por sí solo, que una plantilla Vecidya esté desarrollada, instalada o certificada.

### Matriz de compatibilidad y contratación

| Producto | Cuadra | Barrio | Ciudad | Qué se cobra aparte |
|---|---|---|---|---|
| MiniWeb / perfil / Vecindario | Sí, según aprobación y derechos de organización | Sí | Sí | Producción o desarrollo a medida |
| CRM y un proceso comercial estándar | No | Sí | Sí | Consumos de canales |
| Biblioteca multiproceso estándar | No | No | Sí | Desarrollo o integración fuera de estándar |
| WhatsApp Business | No como canal CRM | Complemento | Complemento | Fee + mensajes/proveedor |
| Telefonía y SMS | No como canal CRM | Complemento | Complemento | Fee + número, llamadas y mensajes |
| Reputación y Reseñas automatizada | No como flujo CRM | Complemento | Complemento | Fee + canales/uso cuando corresponda |
| Campañas y Difusión | No como envío CRM | Complemento | Complemento | Fee + envíos/medios |
| IA Conversacional | No como flujo CRM | Complemento | Complemento | Fee + IA/canales |
| IA de Voz | No como flujo CRM | Complemento | Complemento | Fee + telefonía, IA y minutos |
| Conexiones e Integraciones estándar | Solo si afecta exclusivamente a Vecidya y se confirma compatibilidad | Según integración | Según integración | Fee por conexión + API/uso; desarrollo a medida como servicio |
| Presencia & Marca / Web & Conversión / Visibilidad & Marketing | Servicio independiente | Servicio independiente | Servicio independiente | Propuesta profesional y medios externos |
| Sistema Comercial / Automatización & Integraciones / IA Aplicada | Diseño independiente; operación CRM no incluida | Servicio para trabajos fuera del estándar | Servicio para trabajos fuera de módulos estándar | Implementación pactada y consumo |
| Desarrollo Empresarial | Servicio independiente | Servicio independiente | Servicio independiente | Propuesta profesional |

### Cuándo mantener, subir o bajar

**Mantener Cuadra:** se necesita presencia, MiniWeb y contacto directo, pero no hay seguimiento de oportunidades recurrente.

**Pasar a Barrio:** ya existe necesidad real de registrar y dar seguimiento a consultas, oportunidades, reservas o un ciclo comercial estable.

**Pasar a Ciudad:** existen al menos dos procesos conectados que requieren traspasos, responsables y automatizaciones coordinadas, confirmado por la situación real. Un complemento de IA o WhatsApp en Barrio no justifica Ciudad automáticamente.

**Volver a un plan inferior:** cuando cesa la necesidad multiproceso o el CRM deja de aportar valor, sujeto a conservar/exportar información y a la política contractual acordada.

**Sin licencia:** un servicio profesional independiente puede bastar para la necesidad del cliente.

**Políticas económicas aún por aprobar:** prorrateos, cambio de plan, activación diferencial, impuestos, cancelación y migración. Los USD 0/10/15 son importes de alta inicial estándar, no promesas automáticas de upgrade.

### Diferenciación técnica verificable vs. oferta propia

Las funciones del proveedor permiten estructuras reutilizables de **pipelines, calendarios, formularios y workflows**, así como snapshots selectivos y reglas condicionales. La biblioteca Barrio/Ciudad es la **configuración de Vecidya** que habrá que construir, versionar, probar y validar contra el contrato operativo; no viene terminada de fábrica por contratar una cuenta CRM.

Referencias oficiales técnicas consultadas en octubre de 2026 — **solo para equipo interno, no para publicar marcas en la web comercial**:
- [Snapshots reutilizables](https://help.gohighlevel.com/support/solutions/articles/48000982512-creating-new-snapshots)
- [Pipelines y oportunidades](https://help.gohighlevel.com/support/solutions/articles/155000005062)
- [Workflows](https://help.gohighlevel.com/support/solutions/articles/155000002288)
- [Condicionales](https://help.gohighlevel.com/support/solutions/articles/155000002471)
- [Precio y facturación de proveedor](https://help.gohighlevel.com/support/solutions/articles/155000001156-highlevel-pricing-guide)

**Política objetivo aprobada: margen bruto mínimo del 20 % sobre el precio de venta, no un recargo del 20 % sobre el coste (2026-10-20).**

- Fórmula del piso: **precio = coste directo total / 0,80**, redondeado hacia arriba a centavos. El coste directo integra cargo real de proveedor, comisiones, soporte imputado y operaciones de entrega necesarias; no prometer que un precio alcanza 20 % sin medir estos costes.
- El CRM de Barrio ya incluye contactos, oportunidades, pipeline, agenda y automatización estándar. Ciudad ya incluye su biblioteca estándar multiproceso. Esas capacidades no crean complementos o servicios ficticios con segunda tarifa mensual.
- **WhatsApp Business:** referencia oficial de proveedor **USD 10/mes por subcuenta**, más mensajes y posibles recargos. Piso teórico de reventa **USD 12,50/mes** si no existe ningún otro coste directo. Precio comercial **propuesto desde USD 15/mes + consumo**, viable para el 20 % solo cuando todos los costes directos no superen **USD 12/mes**. Si superan ese valor, cotizar con datos reales o revisar tarifa; no ocultar el coste.
- **Cambio del 1 de octubre de 2026:** los primeros 1.000 mensajes de servicio por número y mes mantienen franquicia gratuita; después existen mensajes de servicio facturables, y ciertos mensajes de utilidad también pueden facturarse según mercado, ventana y tarifa. No afirmar que todo mensaje de respuesta es gratis; consultar el tarifario oficial y factura reales.
- **Telefonía/SMS:** no inventar una cuota de activación universal; números, llamadas, mensajes, registros y cargos pueden generar coste y precisan una tarifa final que deje al menos 20 % de margen bruto.
- **IA compartida:** pueden existir modalidades de pago por uso o suscripción por localización. Con referencias de coste USD 50/mes y USD 97/mes, los precios mínimos teóricos son **USD 62,50** y **USD 121,25** antes de soporte/comisiones adicionales. El mismo plan compatible no se vende una vez para IA conversacional y otra vez para IA de voz del mismo cliente; verificar coberturas, uso y condiciones.
- **Licencias USD 39/59/89:** conservan sus precios confirmados. Su margen no está certificado sin datos de coste por organización, soporte, hosting y operación; revisar internamente y evitar regalar servicios profesionales a cambio de una cuota mensual.
- **Alta estándar:** se conservan USD 0/10/15 de la política comercial vigente por contratación inicial, con alcance muy limitado. Antes de aceptar un alta, confirmar horas y costes directos para sostener el margen del 20 %; una implantación a medida se cotiza como servicio. Pendiente verificación de horas y política de cambio entre planes; no convertirla en consultoría sin límite.
- **Servicios:** cotizar mano de obra, revisión, entregables, mantenimiento acordado y costes externos. El margen mínimo del 20 % también debe sostenerse en el trabajo profesional; no se calcula únicamente sobre una tarifa base de software.
- Sin costes verificados, la cifra es **propuesta, no promesa de margen ni precio activado**. No automatizar cobros o cambios de licencia desde esta definición.

**Fuentes oficiales para el equipo (no exponer nombres tecnológicos en la web comercial):**
- [Cuota y cargos WhatsApp](https://help.gohighlevel.com/support/solutions/articles/155000001428-whatsapp-pricing-billing-and-rebilling-guide)
- [IA por consumo y planes compartidos](https://help.gohighlevel.com/support/solutions/articles/155000003906-ai-employee-access-rebilling-and-reselling)
- [Teléfono, SMS y recargos de transportista](https://help.gohighlevel.com/support/solutions/articles/48001223556-phone-system-pricing-billing-guide)
- [Correo y costes por envío](https://help.gohighlevel.com/support/solutions/articles/48001220605)


**Límite de licenciamiento multi-organización abierto:** el catálogo histórico autoriza ciertos perfiles adicionales de una persona con licencia activa, mientras otros documentos exigen licencia de la organización para publicación. No se cambia la lógica de permisos ni se promete publicación multiorganización ilimitada hasta reconciliar una regla contractual verificable.


# 4. Frontera Vecidya ↔ CRM

Vecidya es la plataforma y relación comercial.

El CRM externo es el sistema operacional.

**Vecidya administra:**

organización, miembros, negocio, perfil, Vecindario, servicios ofrecidos, Diagnóstico, prioridades, licencia, complementos, servicios profesionales, soporte, recomendaciones y relación contractual.

**El sistema CRM administra:**

contactos, leads, oportunidades, pipelines, conversaciones, citas, workflows, automatizaciones y seguimiento comercial diario.

Regla:

**Si la acción modifica la operación CRM del cliente, se realiza en el CRM.**

Vecidya podrá mostrar posteriormente un resumen ejecutivo read-only.

No existirá un CRM paralelo dentro de Vecidya.

---

# 5. Ampliaciones

Las ampliaciones forman parte de la arquitectura pero **V1 no lanza packs públicos artificiales**.

No se limitarán comercialmente por simple conveniencia:

contactos, oportunidades, usuarios, pipelines o workflows.

No habrá reglas como:

“5 workflows en Barrio / 15 en Ciudad”.

Una futura ampliación solo tendrá sentido cuando aumente realmente una capacidad existente sin cambiar la arquitectura operacional.

Ejemplos potenciales:

**flujo adicional de reserva estándar** o **flujo adicional de captación estándar**.

Si cambia la complejidad del negocio, se revisa la licencia.

---

# 6. Complementos V1

Públicamente se llaman **Complementos**.

Internamente pueden mantenerse como `ADDON`.

| Complemento | Fee Vecidya | Costes adicionales |
|---|---:|---|
| **WhatsApp Business** | **Desde $15/mes, propuesto** sobre referencia de proveedor $10/mes | mensajes, comisiones y otros consumos cotizados según margen bruto >= 20 % |
| **Telefonía & SMS** | **Sin fee fijo artificial** | números, llamadas, SMS/MMS, registros y otros costes con margen bruto >= 20 % |
| **Reputación & Reseñas** | **Gestión estándar incluida en Barrio/Ciudad** | IA y mensajes opcionales con margen bruto >= 20 % |
| **Campañas & Difusión** | **Funciones estándar del CRM incluidas** | envíos y herramientas con margen bruto >= 20 %; producción/gestión personalizada como servicio |
| **IA Conversacional** | **Según uso o plan de IA compartido** | tarifa cotizada con margen bruto >= 20 %, sin segunda suscripción por otra función de IA |
| **IA de Voz** | **Según el mismo plan de IA compartido o consumo** | IA y telefonía cotizadas con margen bruto >= 20 %, sin doble suscripción |
| **Conexiones & Integraciones** | **Solo si existe coste externo real de conexión** | API, aplicación o ejecuciones con margen bruto >= 20 %; desarrollo especial como servicio |

La licencia mínima normal para complementos dependientes del CRM es **Barrio**.

Cuadra no obtiene un CRM mediante complementos.

Si necesita CRM, la frontera funcional es Barrio.

La habilitación estándar de una capacidad incluida en la licencia no crea un cargo nuevo. Si existe suscripción externa verificable (como WhatsApp), la tarifa debe cubrir costes directos y al menos 20 % de margen bruto; si solo existe consumo, se calcula igual sobre el coste completo, sin esconderlo. Los servicios de implantación especial se cotizan por separado.

Una implementación especial continúa siendo un servicio profesional.

Automatizaciones no existe como complemento genérico:

**estándar → Barrio  
multiproceso → Ciudad  
personalizada → Servicio  
ejecución premium → Coste de uso**

---

# 7. Servicios profesionales

Vecidya tendrá siete familias públicas:

| Familia | Resultado |
|---|---|
| **Presencia & Marca** | presentar profesionalmente el negocio |
| **Web & Conversión** | construir experiencias digitales que conviertan |
| **Visibilidad & Marketing** | aumentar descubrimiento y adquisición |
| **Sistema Comercial** | diseñar procesos de captación, atención y venta |
| **Automatización & Integraciones** | reducir trabajo manual y conectar sistemas |
| **IA Aplicada** | aplicar IA a atención y procesos |
| **Desarrollo Empresarial** | estructurar y fortalecer el negocio |

Los servicios pueden adoptar modalidad:

**Proyecto · Gestionado recurrente · Sesión/acompañamiento.**

No todos requieren licencia.

Una web, branding, SEO, Google Ads, Meta Ads, Diagnóstico Profesional o desarrollo empresarial pueden contratarse independientemente.

Un servicio dependiente del CRM sí requiere la licencia/capacidad correspondiente.

El **Diagnóstico Profesional** es un servicio separado del Diagnóstico gratuito.

---

# 8. Costes de uso

Los costes variables permanecen separados.

Ejemplos:

WhatsApp, llamadas, SMS, números, email, IA, APIs, ejecuciones premium y publicidad.

Regla:

**Precio Vecidya ≠ coste del proveedor.**

Vecidya no promete consumos ilimitados ocultos en una licencia.

Durante la etapa en la que sea necesario, los consumos podrán gestionarse mediante saldo/prepago o conciliación manual.

La publicidad debe utilizar preferentemente la cuenta y método de pago del propio cliente.

---

# 9. Puesta en marcha

Públicamente:

**Puesta en marcha**

Internamente:

`ACTIVATION`.

### Cuadra
**$0**

### Barrio
**$10 una vez**

Incluye configuración estándar del sistema, aplicación del estándar Vecidya, pipeline, calendario cuando aplica, formulario, automatizaciones, permisos, validación y mini onboarding.

### Ciudad
**$15 una vez**

Incluye Barrio más selección/configuración de los módulos Ciudad estándar necesarios y mini onboarding.

No incluye migración compleja, consultoría ilimitada, integración personalizada, rediseño completo del proceso ni desarrollo a medida.

---

# 10. Soporte

El soporte base está incluido en todas las licencias.

| | Cuadra | Barrio | Ciudad |
|---|---:|---:|---:|
| Primera respuesta objetivo | ≤ 2 días laborables | ≤ 1 día laborable | ≤ 8 horas laborables |
| Ajustes manuales incluidos | — | 1/mes | 2/mes |
| Acumulables | No | No | No |

Primera respuesta no significa tiempo garantizado de resolución.

Incidencias, errores y correcciones de Vecidya **no consumen ajustes**.

Un ajuste modifica algo existente sin crear una arquitectura nueva.

Crear procesos, workflows complejos, integraciones, campañas, páginas o agentes personalizados es servicio profesional.

---

# 11. Motor de recomendación

Existen dos evaluaciones diferentes:

**Digital Health**  
¿Cómo está el negocio?

**Operational / License Fit**  
¿Qué necesita para operar?

Nunca:

**62% → Barrio.**

La lógica principal es:

**Sin CRM recurrente → Cuadra.  
Proceso comercial repetible → Barrio.  
Operación multiproceso/coordinada → Ciudad.**

También puede concluir:

**Sin licencia necesaria por ahora**

cuando el cliente solo requiere un servicio independiente.

El motor puede recomendar upgrade o downgrade.

Nunca recomienda una licencia superior por:

cantidad de complementos, gasto mensual o presión comercial.

El resultado prioritario muestra como máximo:

**1 licencia + 2 necesidades complementarias ahora.**

El resto se presenta como oportunidades posteriores.

Toda recomendación debe explicar su evidencia.

---

# 12. Lenguaje público

Familia oficial:

**Vecidya Cuadra — Organiza**  
**Vecidya Barrio — Capta y da seguimiento**  
**Vecidya Ciudad — Automatiza y controla**

Públicamente:

`ADD-ON` → **Complemento**  
`ACTIVATION` → **Puesta en marcha**  
`CONSUMPTION` → **Coste de uso**

La comunicación debe ser clara, profesional, cercana y orientada al negocio.

Evitar clichés SaaS y jerga técnica del proveedor.

---

# 13. Arquitectura web

La arquitectura V1 conserva:

`/diagnostico`  
`/licencias`  
`/addons`  
`/servicios`  
`/vecindario`  
`/aprende`  
`/unete`  
`/contacto`

No se crean `/precios` ni `/soluciones` en V1.

`/addons` puede conservarse como URL aunque la interfaz diga **Complementos**.

El Diagnóstico es el punto principal para quien no sabe qué necesita.

Licencias muestra públicamente:

**$39 / $59 / $89**  
y puesta en marcha **$0 / $10 / $15**.

Los servicios utilizan **Solicitar propuesta**.

Los costes variables se muestran en contexto.

---

# 14. Aplicación cliente

La app Vecidya es el centro de relación del cliente con Vecidya.

No es el CRM.

La arquitectura conceptual es:

**Inicio  
Mi negocio  
Equipo  
Mi Vecidya  
Soporte  
Cuenta**

`Mi Vecidya` reúne:

licencia, puesta en marcha, capacidades, acceso al CRM, complementos, servicios contratados, costes de uso y recomendaciones.

Para Barrio/Ciudad:

**Abrir CRM**

lleva al sistema CRM externo.

La app puede soportar organizaciones sin licencia CRM propia: si el usuario dispone de al menos una licencia Vecidya activa, sus organizaciones adicionales pueden gestionar perfiles, solicitar servicios y aparecer en Vecindario. Esto no concede CRM, automatizaciones ni capacidades de Barrio/Ciudad a otras organizaciones.

Los cambios de licencia comienzan mediante:

**Revisar mi licencia**

y no mediante upgrade automático.

---

# 15. Multi-organización

La unidad comercial es:

**1 organización = 1 negocio. El acceso multi-organización se habilita cuando el usuario tiene al menos una licencia Vecidya activa; Barrio y Ciudad requieren una licencia independiente por cada organización que utilice su CRM.**

Una persona puede participar en varias organizaciones.

El usuario con al menos una licencia activa puede crear y gestionar varias organizaciones, completar sus perfiles, solicitar servicios y publicarlas en Vecindario sin contratar Cuadra para cada una.

Cada organización conserva independientemente sus datos, servicios contratados, costes y permisos. Las capacidades CRM de Barrio y Ciudad se licencian por organización; no se heredan por pertenecer al mismo usuario. Una organización puede existir sin licencia CRM propia.

La persona que paga puede ser distinta del owner o miembro del negocio.

---

# 16. Administración interna

Internal Admin debe separar:

**Catálogo** — qué podemos vender.  
**Contrato** — qué compró el cliente.  
**Derechos** — qué puede utilizar.  
**Configuración** — qué está efectivamente configurado.  
**Consumo** — qué utilizó.

El modelo interno además distingue:

**Recomendación → Propuesta → Aceptación → Contrato.**

Producto y precio se versionan separadamente.

Cambiar el precio público no modifica automáticamente contratos existentes.

Los servicios profesionales se administran como engagements/proyectos.

Los consumos utilizan ledger/movimientos.

Las excepciones comerciales requieren:

**motivo + actor + vigencia + auditoría.**

Productos, precios y contratos históricos se retiran/desactivan; no se eliminan destructivamente.

La biblioteca Ciudad y el Snapshot Barrio se versionan separadamente de las licencias.

---

# 17. Ciclos de vida

## Licencia / Complemento

**Propuesto → Aceptado → Pendiente de puesta en marcha → Configurando → Activo**

Desde Activo:

**Pausado · Cambio pendiente · Finalizado**

## Servicio profesional

**Propuesto → Confirmado → Preparación → En progreso → Esperando cliente → Completado**

Con estados adicionales cuando corresponda:

**Activo · Pausado · Cancelado**

---

# 18. Propiedad intelectual operacional

La diferenciación de Vecidya no reside solamente en utilizar tecnología CRM de terceros.

Reside en construir y mantener:

**Barrio Standard  
biblioteca modular Ciudad  
snapshots/configuraciones versionadas  
procesos  
reglas de recomendación  
activación  
servicios  
experiencia cliente  
sistema de soporte**

La tecnología externa es infraestructura.

El producto comercial es Vecidya.

---

# 19. Lo que NO pertenece al Commercial Product System V1

No forma parte todavía del contrato V1:

checkout automático, Stripe, facturación automática, SaaS Mode, aprovisionamiento automático del CRM, recomendaciones automáticas en producción, sincronización CRM read-only, ampliaciones públicas, planes anuales, descuentos públicos de portafolio, Social Planner como producto, Commerce/Pagos como complemento o nuevas capacidades no aprobadas.

Tampoco define todavía términos legales de:

impuestos, devoluciones, chargebacks, prorrateos, incumplimiento de pago o cancelación.

Esas políticas deberán resolverse antes de activar checkout/facturación automática.

---

# 20. Regla final

Toda oferta Vecidya debe poder descomponerse claramente así:

**LICENCIA**  
paga el sistema.

**COMPLEMENTO**  
añade una capacidad recurrente.

**PUESTA EN MARCHA**  
deja el estándar funcionando.

**SOPORTE**  
mantiene funcionando lo contratado.

**AJUSTE**  
modifica ligeramente algo existente.

**SERVICIO PROFESIONAL**  
crea o transforma algo.

**COSTE DE USO**  
paga utilización de terceros.

Si una propuesta no puede explicarse utilizando esta estructura, debe revisarse antes de venderse.