import { learnArticles } from "../../../content/learn";
import { getPublicLearnGuideSummaries, type PublicLearnGuideSummary } from "../../../content/learn-publication";
import { SERVICE_OFFERS, type CommercialOffer } from "../../../content/commercial-detail";
import type { DiagnosticV9RecommendationV1 } from "./recommendations";

export const DIAGNOSTIC_V9_RESOURCE_MAPPING_VERSION = "diagnostic-v9-resource-mapping-v1" as const;

export type DiagnosticV9ResourceSummary = {
  readonly kind: "learn" | "service";
  readonly id: string;
  readonly title: string;
  readonly excerpt: string;
  readonly href: string;
  readonly language: "es";
};

export type DiagnosticV9RecommendationResources = Readonly<Record<string, readonly DiagnosticV9ResourceSummary[]>>;
type RecommendationResourceSource = Pick<DiagnosticV9RecommendationV1, "id" | "sourceDimensionId" | "priority">;

const LEARN_BY_DIMENSION = {
  digital_foundation: "como-mantener-actualizada-y-confiable-tu-presencia-digital",
  conversion_access: "organizar-consultas-mensajes-llamadas-formularios",
  relationship_recurrence: "organizar-consultas-mensajes-llamadas-formularios",
  measurement_optimization: "analitica-web-que-medir-en-tu-negocio",
  digital_readiness: "como-probar-y-supervisar-automatizaciones-sin-perder-datos",
} as const;

// Services are intentionally not mapped: the static catalog describes broad commercial
// scopes, not evidence-specific needs, and must not turn a diagnosis into a sales lead.
const SERVICE_BY_DIMENSION: Readonly<Partial<Record<string, string>>> = {};

type ResourceCatalogs = {
  readonly guides: readonly PublicLearnGuideSummary[];
  readonly services: readonly CommercialOffer[];
};

export function getDiagnosticV9RecommendationResources(
  recommendations: readonly RecommendationResourceSource[],
  locale: "es" | "en",
  catalogs?: ResourceCatalogs,
): DiagnosticV9RecommendationResources {
  try {
    if (!Array.isArray(recommendations)) return {};
    const source = catalogs ?? { guides: getPublicLearnGuideSummaries(learnArticles), services: SERVICE_OFFERS };
    const guides = new Map(source.guides
      .filter((guide) => guide.editorialDraft === false && guide.access === "always_free")
      .map((guide) => [guide.slug, guide]));
    const services = new Map(source.services.filter((offer) => offer.kind === "service").map((offer) => [offer.id, offer]));
    const result: Record<string, DiagnosticV9ResourceSummary[]> = {};
    for (const recommendation of recommendations) {
      if (recommendation.priority === "verify_first") continue;
      const slug = LEARN_BY_DIMENSION[recommendation.sourceDimensionId as keyof typeof LEARN_BY_DIMENSION];
      const guide = slug ? guides.get(slug) : undefined;
      const serviceId = SERVICE_BY_DIMENSION[recommendation.sourceDimensionId];
      const service = serviceId ? services.get(serviceId) : undefined;
      const resources: DiagnosticV9ResourceSummary[] = [];
      if (guide) resources.push({ kind: "learn", id: guide.slug, title: guide.title, excerpt: guide.excerpt, href: `/aprende/${guide.slug}`, language: "es" });
      if (service) resources.push({ kind: "service", id: service.id, title: service.title, excerpt: service.summary, href: service.detailPath, language: "es" });
      if (resources.length) result[recommendation.id] = resources;
    }
    // Locale is deliberately not used to translate catalog content: all summaries are Spanish.
    void locale;
    return result;
  } catch {
    return {};
  }
}
