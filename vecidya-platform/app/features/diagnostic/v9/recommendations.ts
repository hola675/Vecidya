import type { V9CapabilityState, V9DigitalDimensionId } from "./scoring-contract";
import type { VerifiedDiagnosticV9FinalResultEnvelope } from "./attestation-verify";

export const DIAGNOSTIC_V9_RECOMMENDATION_RULESET = "diagnostic-v9-recommendations-v1" as const;
export type DiagnosticV9RecommendationLocale = "es" | "en";
type Localized = Readonly<Record<DiagnosticV9RecommendationLocale, string>>;
type PlanningEstimate = "low" | "medium" | "high";
type RecommendationPriority = "verify_first" | "address" | "improve";

type ActionRule = {
  title: Localized;
  action: Localized;
  goal: Localized;
  impact: PlanningEstimate;
  urgency: PlanningEstimate;
  effort: PlanningEstimate;
};

const ACTION_RULES: Readonly<Record<V9DigitalDimensionId, ActionRule>> = {
  clarity_positioning: {
    title: { es: "Aclarar la propuesta", en: "Clarify the offer" },
    action: { es: "Describe en una frase a quién ayudas, qué problema resuelves y qué resultado puedes respaldar. Contrasta esa frase con información directa de tus clientes antes de publicarla.", en: "Describe in one sentence who you help, which problem you solve and which outcome you can support. Check that statement against direct customer input before publishing it." },
    goal: { es: "Mejorar la comprensión de la oferta", en: "Improve offer comprehension" },
    impact: "high", urgency: "medium", effort: "low",
  },
  digital_foundation: {
    title: { es: "Revisar el canal digital principal", en: "Review the primary digital touchpoint" },
    action: { es: "Desde un móvil, comprueba que el canal digital que ya utilizas muestra información vigente, una forma de contacto y una alternativa accesible. Corrige solo los bloqueos que confirmes.", en: "On a mobile device, check that the digital touchpoint you already use has current information, a contact method and an accessible alternative. Fix only barriers you confirm." },
    goal: { es: "Reducir fricción de acceso", en: "Reduce access friction" },
    impact: "high", urgency: "medium", effort: "medium",
  },
  discovery: {
    title: { es: "Hacer visible cómo llegan las personas", en: "Make discovery sources visible" },
    action: { es: "Elige un canal de descubrimiento que ya utilice tu público y registra de forma agregada cómo llegan las consultas. No recolectes datos personales que no necesites.", en: "Choose a discovery channel your audience already uses and record, in aggregate, how inquiries find you. Do not collect personal data you do not need." },
    goal: { es: "Entender el origen de las consultas", en: "Understand where inquiries originate" },
    impact: "medium", urgency: "medium", effort: "low",
  },
  trust_reputation: {
    title: { es: "Reforzar pruebas de confianza verificables", en: "Strengthen verifiable trust signals" },
    action: { es: "Revisa qué pruebas respaldan tus afirmaciones públicas. Usa referencias, credenciales o reseñas solo si están vigentes, son verificables y tienes permiso para publicarlas.", en: "Review what evidence supports your public claims. Use references, credentials or reviews only when current and verifiable, and when you have permission to publish them." },
    goal: { es: "Respaldar la confianza con evidencia", en: "Support trust with evidence" },
    impact: "high", urgency: "medium", effort: "medium",
  },
  conversion_access: {
    title: { es: "Probar el recorrido de contacto", en: "Test the contact journey" },
    action: { es: "Recorre desde un móvil el camino actual para consultar, reservar o comprar. Reproduce y documenta un bloqueo confirmado y conserva una alternativa de contacto humano.", en: "Use a mobile device to follow the current inquiry, booking or purchase path. Reproduce and document a confirmed blocker, and keep a human contact alternative." },
    goal: { es: "Facilitar el siguiente paso del cliente", en: "Make the customer's next step easier" },
    impact: "high", urgency: "high", effort: "medium",
  },
  relationship_recurrence: {
    title: { es: "Definir seguimiento con consentimiento", en: "Define consent-based follow-up" },
    action: { es: "Si el modelo requiere seguimiento, define cuándo aporta valor, cómo se obtiene consentimiento y cómo una persona puede pausar o cancelar mensajes. No automatices sin esas condiciones.", en: "If the model requires follow-up, define when it adds value, how consent is obtained and how a person can pause or stop messages. Do not automate without those safeguards." },
    goal: { es: "Crear continuidad respetando preferencias", en: "Build continuity while respecting preferences" },
    impact: "medium", urgency: "medium", effort: "medium",
  },
  measurement_optimization: {
    title: { es: "Acordar una medida de progreso", en: "Agree on a progress measure" },
    action: { es: "Elige un resultado del negocio que ya puedas observar, define quién lo revisa y registra una línea base antes de cambiar el proceso. No infieras rendimiento desde métricas incompletas.", en: "Choose a business outcome you can already observe, assign who reviews it and record a baseline before changing the process. Do not infer performance from incomplete metrics." },
    goal: { es: "Tomar decisiones con una referencia observable", en: "Make decisions against an observable baseline" },
    impact: "medium", urgency: "low", effort: "low",
  },
  digital_readiness: {
    title: { es: "Preparar el proceso antes de automatizar", en: "Prepare the process before automating" },
    action: { es: "Documenta el proceso actual, quién responde por él, cuándo requiere revisión humana y cómo se recupera si falla. Evalúa automatización solo después de comprobar esos pasos.", en: "Document the current process, who owns it, when human review is required and how to recover if it fails. Evaluate automation only after confirming those steps." },
    goal: { es: "Reducir riesgo operativo al adoptar tecnología", en: "Reduce operational risk when adopting technology" },
    impact: "high", urgency: "medium", effort: "high",
  },
};

const COPY = {
  es: {
    verifyTitle: "Validar la evidencia primero",
    verifyAction: "Revisa con la persona responsable si la información de esta dimensión es actual y completa. No inicies una intervención hasta resolver contradicciones o incertidumbre.",
    verifyGoal: "Asegurar una base confiable para decidir",
    direct: "La evidencia directa disponible muestra",
    partial: "señales parciales",
    weak: "señales débiles",
    missing: "una capacidad no observada",
    dependency: "una dependencia declarada",
    constraint: "una limitación declarada",
    uncertainty: "información por confirmar",
    priority: { verify_first: "Verificar primero", address: "Atender en el siguiente ciclo", improve: "Mejora planificada" },
    impact: { low: "Bajo", medium: "Medio", high: "Alto" },
    urgency: { low: "Flexible", medium: "Próximo ciclo", high: "Prioritario" },
    effort: { low: "Acotado", medium: "Moderado", high: "Sustancial" },
    estimateNote: "Impacto, urgencia y esfuerzo son etiquetas iniciales de planificación del catálogo de reglas, no una puntuación ni una predicción; valídalas con el contexto real.",
    noRecommendations: "No se propone una acción para este resultado: las dimensiones aplicables no tienen evidencia directa suficiente para activar una regla.",
    recommendationHeading: "Acciones sugeridas por evidencia",
  },
  en: {
    verifyTitle: "Validate the evidence first",
    verifyAction: "Review with the responsible person whether the information for this dimension is current and complete. Do not start an intervention until contradictions or uncertainty are resolved.",
    verifyGoal: "Establish a reliable basis for decisions",
    direct: "Available direct evidence shows",
    partial: "partial signals",
    weak: "weak signals",
    missing: "a capability not observed",
    dependency: "a declared dependency",
    constraint: "a declared constraint",
    uncertainty: "information requiring confirmation",
    priority: { verify_first: "Verify first", address: "Address in the next cycle", improve: "Planned improvement" },
    impact: { low: "Low", medium: "Medium", high: "High" },
    urgency: { low: "Flexible", medium: "Next cycle", high: "Priority" },
    effort: { low: "Limited", medium: "Moderate", high: "Substantial" },
    estimateNote: "Impact, urgency and effort are initial planning labels from the rule catalog, not a score or forecast; validate them against the real context.",
    noRecommendations: "No action is suggested for this result: applicable dimensions do not have enough direct evidence to trigger a rule.",
    recommendationHeading: "Evidence-linked actions",
  },
} as const;

export type DiagnosticV9RecommendationV1 = {
  readonly id: string;
  readonly sourceDimensionId: V9DigitalDimensionId;
  readonly sourceEvidenceStates: readonly V9CapabilityState[];
  readonly priority: RecommendationPriority;
  readonly priorityLabel: string;
  readonly title: string;
  readonly why: string;
  readonly action: string;
  readonly goal: string;
  readonly impactEstimate: PlanningEstimate;
  readonly urgencyEstimate: PlanningEstimate;
  readonly effortEstimate: PlanningEstimate;
  readonly planningLabels: { readonly impact: string; readonly urgency: string; readonly effort: string };
  readonly estimateBasis: "versioned_rule_catalog";
};

export type DiagnosticV9RecommendationsV1 = {
  readonly rulesetVersion: typeof DIAGNOSTIC_V9_RECOMMENDATION_RULESET;
  readonly locale: DiagnosticV9RecommendationLocale;
  readonly items: readonly DiagnosticV9RecommendationV1[];
  readonly estimateNote: string;
  readonly emptyState: string;
};

const DIRECT_ACTION_STATES = new Set<V9CapabilityState>(["partial", "weak", "missing", "dependency", "constraint"]);
const PRIORITY_ORDER: Readonly<Record<RecommendationPriority, number>> = { verify_first: 0, address: 1, improve: 2 };

/** Pure rule projection only. Production callers must pass an envelope already accepted by verifyDiagnosticV9Attestation. */
export function projectVerifiedDiagnosticV9RecommendationsV1(envelope: VerifiedDiagnosticV9FinalResultEnvelope, locale: DiagnosticV9RecommendationLocale): DiagnosticV9RecommendationsV1 {
  const copy = COPY[locale];
  const dimensions = envelope.result.core.dimensions;
  const items: DiagnosticV9RecommendationV1[] = [];

  for (const dimension of dimensions) {
    if (dimension.applicability !== "applicable") continue;
    const directStates = [...new Set(dimension.evidence
      .filter((evidence) => evidence.directness === "direct")
      .map((evidence) => evidence.state))];
    if (!directStates.length) continue;
    const needsVerification = dimension.confidence.level === "low" || dimension.confidence.contradictory || directStates.includes("uncertainty");
    if (needsVerification) {
      items.push({
        id: `${DIAGNOSTIC_V9_RECOMMENDATION_RULESET}:${dimension.id}:verify`,
        sourceDimensionId: dimension.id,
        sourceEvidenceStates: directStates,
        priority: "verify_first",
        priorityLabel: copy.priority.verify_first,
        title: copy.verifyTitle,
        why: `${copy.direct} ${describeStates(directStates, copy)}.`,
        action: copy.verifyAction,
        goal: copy.verifyGoal,
        impactEstimate: "medium",
        urgencyEstimate: "high",
        effortEstimate: "low",
        planningLabels: { impact: copy.impact.medium, urgency: copy.urgency.high, effort: copy.effort.low },
        estimateBasis: "versioned_rule_catalog",
      });
      continue;
    }
    if (dimension.score === null) continue;
    const triggered = directStates.filter((state) => DIRECT_ACTION_STATES.has(state));
    if (!triggered.length) continue;
    const rule = ACTION_RULES[dimension.id];
    const priority: RecommendationPriority = triggered.some((state) => state === "weak" || state === "missing") ? "address" : "improve";
    items.push({
      id: `${DIAGNOSTIC_V9_RECOMMENDATION_RULESET}:${dimension.id}:${priority}`,
      sourceDimensionId: dimension.id,
      sourceEvidenceStates: triggered,
      priority,
      priorityLabel: copy.priority[priority],
      title: rule.title[locale],
      why: `${copy.direct} ${describeStates(triggered, copy)}.`,
      action: rule.action[locale],
      goal: rule.goal[locale],
      impactEstimate: rule.impact,
      urgencyEstimate: rule.urgency,
      effortEstimate: rule.effort,
      planningLabels: { impact: copy.impact[rule.impact], urgency: copy.urgency[rule.urgency], effort: copy.effort[rule.effort] },
      estimateBasis: "versioned_rule_catalog",
    });
  }

  items.sort((left, right) => PRIORITY_ORDER[left.priority] - PRIORITY_ORDER[right.priority]);
  return {
    rulesetVersion: DIAGNOSTIC_V9_RECOMMENDATION_RULESET,
    locale,
    items,
    estimateNote: copy.estimateNote,
    emptyState: copy.noRecommendations,
  };
}

function describeStates(states: readonly V9CapabilityState[], copy: typeof COPY[DiagnosticV9RecommendationLocale]) {
  const labels: Partial<Record<V9CapabilityState, string>> = {
    partial: copy.partial,
    weak: copy.weak,
    missing: copy.missing,
    dependency: copy.dependency,
    constraint: copy.constraint,
    uncertainty: copy.uncertainty,
  };
  const unique = [...new Set(states.flatMap((state) => labels[state] ? [labels[state]!] : []))];
  return unique.join(", ");
}
