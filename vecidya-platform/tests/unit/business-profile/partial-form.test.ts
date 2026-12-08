import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseBusinessProfileForm } from "../../../server/business-profile-validation.server.ts";

describe("parseBusinessProfileForm step submissions", () => {
  const savedProfile = {
    displayName: "Negocio del barrio",
    slug: "negocio-del-barrio",
    shortDescription: "Atención cercana",
    description: "Descripción guardada en pasos anteriores.",
    category: "Servicios profesionales",
    city: "Bogotá",
    country: "Colombia",
    phone: "+573001112233",
    publicEmail: "contacto@example.test",
    websiteUrl: "https://example.test",
    logoUrl: null,
    whatsapp: "+573001112233",
    instagramUrl: null,
    facebookUrl: null,
    linkedinUrl: null,
    tiktokUrl: null,
    youtubeUrl: null,
    serviceMode: "hybrid" as const,
    serviceArea: "Bogotá",
  };

  it("preserves saved fields omitted by disabled wizard steps", () => {
    const form = new FormData();
    form.set("displayName", "Negocio del barrio actualizado");
    form.set("slug", "negocio-del-barrio");
    form.set("category", savedProfile.category);

    const parsed = parseBusinessProfileForm(form, savedProfile);

    assert.equal(parsed.displayName, "Negocio del barrio actualizado");
    assert.equal(parsed.shortDescription, savedProfile.shortDescription);
    assert.equal(parsed.description, savedProfile.description);
    assert.equal(parsed.city, savedProfile.city);
    assert.equal(parsed.websiteUrl, savedProfile.websiteUrl);
    assert.equal(parsed.serviceMode, savedProfile.serviceMode);
  });

  it("uses an explicit empty field to clear optional saved content", () => {
    const form = new FormData();
    form.set("displayName", savedProfile.displayName);
    form.set("slug", savedProfile.slug);
    form.set("category", savedProfile.category);
    form.set("shortDescription", "");
    form.set("websiteUrl", "");

    const parsed = parseBusinessProfileForm(form, savedProfile);

    assert.equal(parsed.shortDescription, null);
    assert.equal(parsed.websiteUrl, null);
    assert.equal(parsed.description, savedProfile.description);
  });
});
