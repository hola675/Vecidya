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
  slug: "como-mantener-actualizada-y-confiable-tu-presencia-digital",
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
    const output = getDiagnosticV9RecommendationResources([recommendation("digital_foundation")], "en", {
      guides: [summary(), summary({ slug: "draft-guide", editorialDraft: true }), summary({ slug: "licensed-guide", access: "licensed" })],
      services: [],
    });
    assert.deepEqual(Object.keys(output), ["diagnostic-v9-recommendations-v1:digital_foundation:address"]);
    assert.deepEqual(output["diagnostic-v9-recommendations-v1:digital_foundation:address"], [{
      kind: "learn", id: "como-mantener-actualizada-y-confiable-tu-presencia-digital",
      title: "Presencia digital vigente", excerpt: "Revisa información pública y contacto.",
      href: "/aprende/como-mantener-actualizada-y-confiable-tu-presencia-digital", language: "es",
    }]);
  });

  it("omits verify-first, unmapped dimensions, unpublished, licensed, and absent resources", () => {
    const output = getDiagnosticV9RecommendationResources([
      recommendation("digital_foundation", "verify_first"), recommendation("clarity_positioning"),
      recommendation("digital_foundation"),
    ], "es", { guides: [], services: [] });
    assert.deepEqual(output, {});
  });

  it("fails to an empty map when catalogs are unavailable", () => {
    assert.deepEqual(getDiagnosticV9RecommendationResources([recommendation("digital_foundation")], "es", null as never), {});
  });

  it("returns only public summary fields and does not mutate recommendation or score data", () => {
    const action = recommendation("digital_foundation");
    const before = structuredClone(action);
    const resources = getDiagnosticV9RecommendationResources([action], "es", { guides: [summary()], services: [] });
    assert.deepEqual(action, before);
    const serialized = JSON.stringify(resources);
    for (const forbidden of ["price", "body", "answers", "score", "guideId", "contentRevision", "image"]) {
      assert.equal(serialized.includes(`"${forbidden}"`), false);
    }
    assert.equal(resources[action.id]?.[0]?.title, "Presencia digital vigente");
    assert.equal(resources[action.id]?.[0]?.href, "/aprende/como-mantener-actualizada-y-confiable-tu-presencia-digital");
  });
});
