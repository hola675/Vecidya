import type { BusinessModel, EntityType, NicheGroup, Resolution } from "../contracts";
import type { Qa03bWorkerCoreResultV9 } from "../qa03b/worker-replay-v9.server";
import { projectVerifiedDiagnosticV9RecommendationsV1 } from "./recommendations";
import type { DiagnosticV9RecommendationsV1 } from "./recommendations";
import type { V9CapabilityState, V9DigitalDimensionId } from "./scoring-contract";
import type { VerifiedDiagnosticV9FinalResultEnvelope } from "./attestation-verify";

export const DIAGNOSTIC_V9_ANONYMOUS_REPORT_VERSION = "diagnostic-v9-anonymous-report-v1" as const;
export type DiagnosticV9ReportLocale = "es" | "en";
type LocalizedText = Readonly<Record<DiagnosticV9ReportLocale, string>>;

const DIMENSION_LABELS: Readonly<Record<V9DigitalDimensionId, LocalizedText>> = {
  clarity_positioning: { es: "Claridad y posicionamiento", en: "Clarity and positioning" },
  digital_foundation: { es: "Base digital", en: "Digital foundation" },
  discovery: { es: "Descubrimiento", en: "Discovery" },
  trust_reputation: { es: "Confianza y reputación", en: "Trust and reputation" },
  conversion_access: { es: "Conversión y acceso", en: "Conversion and access" },
  relationship_recurrence: { es: "Relación y recurrencia", en: "Relationship and recurrence" },
  measurement_optimization: { es: "Medición y optimización", en: "Measurement and optimization" },
  digital_readiness: { es: "Preparación digital", en: "Digital readiness" },
};

const ENTITY_LABELS: Readonly<Record<EntityType, LocalizedText>> = {
  individual: { es: "Persona independiente", en: "Independent professional" },
  business: { es: "Negocio", en: "Business" },
  organization: { es: "Organización", en: "Organization" },
  project: { es: "Proyecto o idea", en: "Project or idea" },
};

const BUSINESS_MODEL_LABELS: Readonly<Record<BusinessModel, LocalizedText>> = {
  services: { es: "Servicios", en: "Services" },
  products: { es: "Productos", en: "Products" },
  professional_services: { es: "Servicios profesionales", en: "Professional services" },
  creator_audience: { es: "Audiencia y contenido", en: "Audience and content" },
  membership: { es: "Membresía o suscripción", en: "Membership or subscription" },
  nonprofit: { es: "Sin fines de lucro", en: "Nonprofit" },
  hybrid: { es: "Modelo híbrido", en: "Hybrid model" },
};

const NICHE_GROUP_LABELS: Readonly<Record<NicheGroup, LocalizedText>> = {
  health_wellness: { es: "Salud y bienestar", en: "Health and wellness" },
  beauty_personal_care: { es: "Belleza y cuidado personal", en: "Beauty and personal care" },
  legal: { es: "Legal", en: "Legal" },
  financial_tax_insurance: { es: "Finanzas, impuestos y seguros", en: "Finance, tax and insurance" },
  professional_services: { es: "Servicios profesionales", en: "Professional services" },
  home_services: { es: "Servicios para el hogar", en: "Home services" },
  automotive: { es: "Automotriz", en: "Automotive" },
  real_estate: { es: "Bienes raíces", en: "Real estate" },
  food_hospitality: { es: "Alimentos y hospitalidad", en: "Food and hospitality" },
  retail: { es: "Comercio minorista", en: "Retail" },
  ecommerce: { es: "Comercio electrónico", en: "E-commerce" },
  education_coaching: { es: "Educación y coaching", en: "Education and coaching" },
  creative_media: { es: "Creativo y medios", en: "Creative and media" },
  creator: { es: "Creación de contenido", en: "Content creation" },
  b2b_services: { es: "Servicios B2B", en: "B2B services" },
  technology_software: { es: "Tecnología y software", en: "Technology and software" },
  nonprofit_community: { es: "Sin fines de lucro y comunidad", en: "Nonprofit and community" },
  community_social: { es: "Servicios comunitarios, sociales o culturales", en: "Community, social or cultural services" },
  other: { es: "Otro", en: "Other" },
};

const COPY = {
  es: {
    title: "Informe de diagnóstico digital",
    completed: "Completado",
    overview: "Lectura construida únicamente con las señales del diagnóstico; no es una auditoría independiente.",
    currentSituation: "Contexto declarado",
    entity: "Tipo de actividad",
    businessModel: "Modelo de actividad",
    sector: "Sector",
    operationalStatus: "Situación operativa",
    unspecified: "No especificado con evidencia suficiente",
    preparing: "En preparación",
    operating: "En operación",
    paused: "En pausa",
    overall: "Lectura general",
    scoreUnavailable: "No se muestra un índice general: la evidencia no alcanza el umbral de suficiencia del diagnóstico.",
    scoreAvailable: "El índice general calculado es",
    coverage: "Dimensiones aplicables con lectura suficiente",
    assessed: "de",
    evidenceBasis: "La lectura se limita a la evidencia directa, de apoyo y contextual registrada para cada dimensión.",
    strengths: "Fortalezas observadas",
    noStrengths: "No hay señales directas suficientes para destacar una fortaleza. Esto no demuestra que no existan fortalezas.",
    attention: "Señales que requieren atención o validación",
    recommendationHeading: "Acciones prácticas basadas en evidencia",
    noAttention: "No se registraron señales directas de brecha en las dimensiones evaluadas.",
    dimensionStatus: "Estado de evidencia",
    applicability: "Aplicabilidad",
    score: "Puntuación calculada",
    confidence: "Confianza de la evidencia",
    direct: "directas",
    supporting: "de apoyo",
    uncertain: "inciertas",
    applicabilityValue: { applicable: "Aplicable", not_applicable: "No aplica", insufficient_context: "Contexto insuficiente" },
    confidenceValue: { low: "Baja", medium: "Media", high: "Alta" },
    noDimensionScore: "Sin puntuación: no hay evidencia directa suficiente.",
    positiveSignal: "Hay evidencia directa declarada de una capacidad establecida o sólida.",
    states: {
      partial: "La evidencia indica una capacidad parcial.",
      weak: "La evidencia indica una capacidad débil.",
      missing: "La capacidad no fue observada en las respuestas disponibles.",
      dependency: "Se declaró una dependencia relacionada con esta dimensión.",
      constraint: "Se declaró una limitación relacionada con esta dimensión.",
      uncertainty: "Una o más señales requieren confirmación.",
    },
    contradictory: "Se observaron señales directas contradictorias; valida el contexto antes de actuar.",
    limitations: "Las áreas no aplicables se excluyen. El resultado depende de información autodeclarada; no verifica activos, ventas ni sistemas externos. Las dimensiones sin evidencia suficiente permanecen sin puntuación.",
    nextStep: "Revisa las señales de atención con las personas responsables y confirma primero los datos inciertos o contradictorios. Este informe no añade acciones que la evidencia no sustente.",
    attestation: "Comprobante del resultado validado en este navegador",
    expires: "Disponible hasta",
    scoringVersion: "Versión de evaluación",
    resultVersion: "Versión del resultado",
    keyId: "Identificador de clave",
    language: "Idioma del informe",
    noScore: "Sin puntuación",
  },
  en: {
    title: "Digital diagnostic report",
    completed: "Completed",
    overview: "This assessment is based only on signals recorded in the diagnostic; it is not an independent audit.",
    currentSituation: "Declared context",
    entity: "Activity type",
    businessModel: "Business model",
    sector: "Sector",
    operationalStatus: "Operating situation",
    unspecified: "Not established with sufficient evidence",
    preparing: "Preparing to operate",
    operating: "Operating",
    paused: "Paused",
    overall: "Overall reading",
    scoreUnavailable: "No overall index is shown because the evidence does not meet the diagnostic sufficiency threshold.",
    scoreAvailable: "The calculated overall index is",
    coverage: "Applicable dimensions with a sufficient reading",
    assessed: "of",
    evidenceBasis: "The reading is limited to the direct, supporting and contextual evidence recorded for each dimension.",
    strengths: "Observed strengths",
    noStrengths: "There is not enough direct evidence to highlight a strength. This does not prove that strengths are absent.",
    attention: "Signals requiring attention or validation",
    recommendationHeading: "Evidence-based practical actions",
    noAttention: "No direct gap signals were recorded in the assessed dimensions.",
    dimensionStatus: "Evidence status",
    applicability: "Applicability",
    score: "Calculated score",
    confidence: "Evidence confidence",
    direct: "direct",
    supporting: "supporting",
    uncertain: "uncertain",
    applicabilityValue: { applicable: "Applicable", not_applicable: "Not applicable", insufficient_context: "Insufficient context" },
    confidenceValue: { low: "Low", medium: "Medium", high: "High" },
    noDimensionScore: "Not scored: there is not enough direct evidence.",
    positiveSignal: "Direct self-reported evidence indicates an established or strong capability.",
    states: {
      partial: "Evidence indicates a partial capability.",
      weak: "Evidence indicates a weak capability.",
      missing: "The capability was not observed in the available responses.",
      dependency: "A dependency related to this dimension was declared.",
      constraint: "A constraint related to this dimension was declared.",
      uncertainty: "One or more signals require confirmation.",
    },
    contradictory: "Contradictory direct signals were observed; validate the context before acting.",
    limitations: "Not-applicable areas are excluded. The result depends on self-reported information; it does not verify assets, sales or external systems. Dimensions without sufficient evidence remain unscored.",
    nextStep: "Review the attention signals with the people responsible and confirm uncertain or conflicting information first. This report does not add actions unsupported by the evidence.",
    attestation: "Result attestation verified in this browser",
    expires: "Available until",
    scoringVersion: "Assessment version",
    resultVersion: "Result version",
    keyId: "Key ID",
    language: "Report language",
    noScore: "Unscored",
  },
} as const;

export type DiagnosticV9ReportCopy = typeof COPY[DiagnosticV9ReportLocale];
export function getDiagnosticV9ReportCopy(locale: DiagnosticV9ReportLocale): DiagnosticV9ReportCopy {
  return COPY[locale];
}

export type DiagnosticV9AnonymousReportV1 = {
  readonly version: typeof DIAGNOSTIC_V9_ANONYMOUS_REPORT_VERSION;
  readonly locale: DiagnosticV9ReportLocale;
  readonly completedAt: string;
  readonly expiresAt: string;
  readonly source: {
    readonly resultVersion: string;
    readonly scoringVersion: string;
    readonly attestationId: string;
    readonly resultDigest: string;
    readonly keyId: string;
  };
  readonly context: readonly { readonly label: string; readonly value: string }[];
  readonly overall: {
    readonly displayScore: number | null;
    readonly assessed: number;
    readonly applicable: number;
    readonly sufficient: boolean;
    readonly summary: string;
  };
  readonly strengths: readonly { readonly dimensionId: V9DigitalDimensionId; readonly label: string; readonly summary: string }[];
  readonly attentionAreas: readonly { readonly dimensionId: V9DigitalDimensionId; readonly label: string; readonly signals: readonly string[]; readonly contradictory: boolean }[];
  readonly recommendations: DiagnosticV9RecommendationsV1;
  readonly dimensions: readonly {
    readonly id: V9DigitalDimensionId;
    readonly label: string;
    readonly applicability: string;
    readonly score: number | null;
    readonly confidence: string;
    readonly directEvidenceCount: number;
    readonly supportingEvidenceCount: number;
    readonly uncertainEvidenceCount: number;
    readonly summary: string;
  }[];
  readonly evidenceNote: string;
  readonly limitations: string;
  readonly nextStep: string;
};

const localizedResolution = <T extends string>(
  value: Resolution<T>,
  labels: Readonly<Partial<Record<T, LocalizedText>>>,
  locale: DiagnosticV9ReportLocale,
  unspecified: string,
) => value.status === "resolved" ? labels[value.value]?.[locale] ?? unspecified : unspecified;

/** Pure projection only. Production callers must pass an envelope already accepted by verifyDiagnosticV9Attestation. */
export function projectVerifiedDiagnosticV9AnonymousReportV1(
  envelope: VerifiedDiagnosticV9FinalResultEnvelope,
  locale: DiagnosticV9ReportLocale,
): DiagnosticV9AnonymousReportV1 {
  const { result, attestation } = envelope;
  const core: Qa03bWorkerCoreResultV9 = result.core;
  const copy = COPY[locale];
  const context = [
    { label: copy.entity, value: localizedResolution(core.context.entity, ENTITY_LABELS, locale, copy.unspecified) },
    { label: copy.businessModel, value: localizedResolution(core.context.businessModel, BUSINESS_MODEL_LABELS, locale, copy.unspecified) },
    { label: copy.sector, value: localizedResolution(core.context.nicheGroup, NICHE_GROUP_LABELS, locale, copy.unspecified) },
    { label: copy.operationalStatus, value: localizedResolution(core.context.operationalStatus, {
      preparing: { es: copy.preparing, en: copy.preparing },
      operating: { es: copy.operating, en: copy.operating },
      paused: { es: copy.paused, en: copy.paused },
    }, locale, copy.unspecified) },
  ];
  const strengths = core.dimensions.flatMap((dimension) => {
    const hasDirectPositiveEvidence = dimension.evidence.some((item) =>
      item.directness === "direct" && (item.state === "strong" || item.state === "established"));
    return hasDirectPositiveEvidence
      ? [{ dimensionId: dimension.id, label: DIMENSION_LABELS[dimension.id][locale], summary: copy.positiveSignal }]
      : [];
  });
  const attentionAreas = core.dimensions.flatMap((dimension) => {
    if (dimension.applicability !== "applicable") return [];
    const states = new Set(dimension.evidence.map((item) => item.state));
    const signals = (["partial", "weak", "missing", "dependency", "constraint", "uncertainty"] as const)
      .filter((state) => states.has(state))
      .map((state) => copy.states[state]);
    if (!signals.length && !dimension.confidence.contradictory) return [];
    return [{
      dimensionId: dimension.id,
      label: DIMENSION_LABELS[dimension.id][locale],
      signals: dimension.confidence.contradictory ? [...signals, copy.contradictory] : signals,
      contradictory: dimension.confidence.contradictory,
    }];
  });
  const dimensions = core.dimensions.map((dimension) => {
    const applicability = copy.applicabilityValue[dimension.applicability];
    const score = dimension.applicability === "applicable" ? dimension.score : null;
    return {
      id: dimension.id,
      label: DIMENSION_LABELS[dimension.id][locale],
      applicability,
      score,
      confidence: copy.confidenceValue[dimension.confidence.level],
      directEvidenceCount: dimension.confidence.direct,
      supportingEvidenceCount: dimension.confidence.supporting,
      uncertainEvidenceCount: dimension.confidence.uncertain,
      summary: score === null ? copy.noDimensionScore : copy.evidenceBasis,
    };
  });
  const recommendations = projectVerifiedDiagnosticV9RecommendationsV1(envelope, locale);

  return {
    version: DIAGNOSTIC_V9_ANONYMOUS_REPORT_VERSION,
    locale,
    completedAt: result.completedAt,
    expiresAt: attestation.expiresAt,
    source: {
      resultVersion: result.resultVersion,
      scoringVersion: core.identity.scoringVersion,
      attestationId: attestation.attestationId,
      resultDigest: attestation.resultDigest,
      keyId: attestation.keyId,
    },
    context,
    overall: {
      displayScore: core.overall.displayScore,
      assessed: core.overall.assessed,
      applicable: core.overall.applicable,
      sufficient: core.overall.sufficient,
      summary: core.overall.displayScore === null
        ? copy.scoreUnavailable
        : `${copy.scoreAvailable} ${core.overall.displayScore}/100.`,
    },
    strengths,
    attentionAreas,
    recommendations,
    dimensions,
    evidenceNote: copy.evidenceBasis,
    limitations: copy.limitations,
    nextStep: copy.nextStep,
  };
}
