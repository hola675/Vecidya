import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getDiagnosticV9RecommendationResources } from "../../../app/features/diagnostic/v9/recommendation-resources.server";
import type { DiagnosticV9RecommendationV1 } from "../../../app/features/diagnostic/v9/recommendations";

const recommendation = (dimension: DiagnosticV9RecommendationV1["sourceDimensionId"], priority: DiagnosticV9RecommendationV1["priority"] = "address") => ({
  id: `diagnostic-v9-recommendations-v1:${dimension}:${priority}`,
  sourceDimensionId: dimension,
  priority,
});

const summary = (overrides: Record<string, unknown> = {}) => ({
  guideId: "guide-1",
  contentRevision: 1,
  access: "always_free" as const,
  slug: "como-empezar-a-digitalizar-un-negocio-desde-cero",
  title: "Presencia digital vigente",
  category: "Negocios digitales",
  excerpt: "Revisa información pública y contacto.",
  image: "/private-unneeded.webp",
  imageAlt: "alt",
  editorialDraft: false as const,
  ...overrides,
});

describe("diagnostic V9 optional read-only recommendation resources", () => {
  it("attaches only explicitly mapped, published and always-free summaries", () => {
    const output = getDiagnosticV9RecommendationResources([recommendation("digital_foundation")], {
      guides: [summary(), summary({ slug: "draft-guide", editorialDraft: true }), summary({ slug: "licensed-guide", access: "licensed" })],
      services: [],
    });
    assert.deepEqual(Object.keys(output), ["diagnostic-v9-recommendations-v1:digital_foundation:address"]);
    assert.deepEqual(output["diagnostic-v9-recommendations-v1:digital_foundation:address"], [{
      kind: "learn", id: "como-empezar-a-digitalizar-un-negocio-desde-cero",
      title: "Presencia digital vigente", excerpt: "Revisa información pública y contacto.",
      href: "/aprende/como-empezar-a-digitalizar-un-negocio-desde-cero", language: "es",
    }]);
  });

  it("uses only guides that are free in the current editorial catalog", () => {
    const output = getDiagnosticV9RecommendationResources([
      recommendation("digital_foundation"), recommendation("conversion_access"), recommendation("digital_readiness"),
    ]);
    const slugs = Object.values(output).flat().map((resource) => resource.id).sort();
    assert.deepEqual(slugs, [
      "automatizaciones-ahorrar-tiempo-sin-complicar-tu-negocio",
      "como-empezar-a-digitalizar-un-negocio-desde-cero",
      "que-es-un-crm-y-por-que-un-negocio-pequeno-puede-necesitarlo",
    ]);
  });

  it("omits verify-first, unmapped dimensions, unpublished, licensed, and absent resources", () => {
    const output = getDiagnosticV9RecommendationResources([
      recommendation("digital_foundation", "verify_first"), recommendation("clarity_positioning"),
      recommendation("digital_foundation"),
    ], { guides: [], services: [] });
    assert.deepEqual(output, {});
  });

  it("fails to an empty map when catalogs are unavailable", () => {
    assert.deepEqual(getDiagnosticV9RecommendationResources([recommendation("digital_foundation")], null), {});
  });

  it("returns only public summary fields and does not mutate recommendation or score data", () => {
    const action = recommendation("digital_foundation");
    const before = structuredClone(action);
    const resources = getDiagnosticV9RecommendationResources([action], { guides: [summary()], services: [] });
    assert.deepEqual(action, before);
    const serialized = JSON.stringify(resources);
    for (const forbidden of ["price", "body", "answers", "score", "guideId", "contentRevision", "image"]) {
      assert.equal(serialized.includes(`"${forbidden}"`), false);
    }
    assert.equal(resources[action.id]?.[0]?.title, "Presencia digital vigente");
    assert.equal(resources[action.id]?.[0]?.href, "/aprende/como-empezar-a-digitalizar-un-negocio-desde-cero");
  });
});
