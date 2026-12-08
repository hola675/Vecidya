import { BUSINESS_CATEGORIES } from "../../content/business-categories";
import { MINIWEB_MODULE_REGISTRY, SUPPORTED_MINIWEB_MODULE_TYPES, type MiniWebModuleType } from "../miniweb/registry";
import { matchesNeighborhoodFilters, type NeighborhoodFilters, type NeighborhoodOfferingKind, type NeighborhoodProfile } from "../miniweb/neighborhood";
import { createPublicMiniWebV2Document } from "./promotions";
import { validateMiniWebV2Document } from "./sections";

type PublishedV1Entry = {
  organizationId: string;
  slug: string;
  displayName: string;
  shortDescription: string | null;
  category: string | null;
  city: string | null;
  country: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  serviceArea: string | null;
  serviceMode: string | null;
  offerings: { kind: NeighborhoodOfferingKind; title: string }[];
  modules: MiniWebModuleType[];
  moduleLabels: string[];
};

export type PublicNeighborhoodEntry = NeighborhoodProfile & {
  slug: string;
  logoUrl: string | null;
  coverUrl: string | null;
  moduleLabels: string[];
};

type PublicNeighborhoodCandidate = PublicNeighborhoodEntry & {
  organizationId: string;
  sourceOrganizationId: string | null;
  siteId?: string;
};

type PublicMiniWebV2Row = {
  siteId: string;
  publicSlug: string | null;
  organizationId: string;
  sourceOrganizationId: string | null;
  familyKey: string;
  visualVariant: string;
  documentJson: string;
};

function fromV1(entry: PublishedV1Entry): PublicNeighborhoodCandidate {
  return {
    ...entry,
    sourceOrganizationId: null,
    offerings: entry.offerings.map((offering) => ({ ...offering, description: "" })),
  };
}

/** Converts only the published, validated V2 snapshot to the public directory card contract. */
export function toPublicMiniWebV2DirectoryEntry(row: PublicMiniWebV2Row, eligibleV1: readonly PublishedV1Entry[]): PublicNeighborhoodCandidate | null {
  if (!row.publicSlug) return null;
  if (row.sourceOrganizationId !== null) {
    if (row.sourceOrganizationId !== row.organizationId) return null;
    const source = eligibleV1.find((entry) => entry.organizationId === row.sourceOrganizationId && entry.slug === row.publicSlug);
    if (!source) return null;
  }

  let parsed: unknown;
  try { parsed = JSON.parse(row.documentJson); } catch { return null; }
  const validation = validateMiniWebV2Document(parsed, { publishable: true });
  if (!validation.valid) return null;
  const todayUtc = new Date().toISOString().slice(0, 10);
  const document = createPublicMiniWebV2Document(validation.value, todayUtc);
  const visible = document.sections.filter((section) => section.visible);
  const hero = visible.find((section) => section.type === "hero");
  if (!hero || hero.type !== "hero" || !hero.content.title.trim()) return null;
  const about = visible.find((section) => section.type === "about");
  const location = visible.find((section) => section.type === "location");
  const services = visible.find((section) => section.type === "services");
  const products = visible.find((section) => section.type === "products");
  const gallery = visible.find((section) => section.type === "gallery");
  const modules = visible.flatMap((section) => SUPPORTED_MINIWEB_MODULE_TYPES.includes(section.type as MiniWebModuleType)
    ? [section.type as MiniWebModuleType]
    : []);
  const offerings = [
    ...(services?.type === "services" ? services.content.items.map(({ title, description }) => ({ kind: "service" as const, title, description })) : []),
    ...(products?.type === "products" ? products.content.items.map(({ title, description }) => ({ kind: "product" as const, title, description })) : []),
  ];
  const cover = hero.content.image ?? (gallery?.type === "gallery" ? gallery.content.images[0] ?? null : null);

  return {
    organizationId: row.organizationId,
    sourceOrganizationId: row.sourceOrganizationId,
    siteId: row.siteId,
    slug: row.publicSlug,
    displayName: hero.content.title.trim(),
    shortDescription: hero.content.subtitle.trim() || (about?.type === "about" ? about.content.description.trim() : "") || null,
    // V2 has no business-sector field. Do not infer a business category from a product.
    category: null,
    city: location?.type === "location" ? location.content.city : null,
    country: null,
    serviceArea: location?.type === "location" ? location.content.area : null,
    serviceMode: null,
    offerings,
    modules,
    moduleLabels: modules.map((type) => MINIWEB_MODULE_REGISTRY[type].label),
    logoUrl: null,
    coverUrl: cover ? `/media/miniweb/${encodeURIComponent(row.siteId)}/${encodeURIComponent(cover.assetId)}` : null,
  };
}

/**
 * A conversion is the same business listing as its V1 source; independent V2 sites
 * retain their own listing identity. Slug collisions are fail-closed rather than guessed.
 */
export function mergePublicNeighborhoodListings(
  v1Entries: readonly PublishedV1Entry[],
  v2Entries: readonly PublicNeighborhoodCandidate[],
  eligibleV2Entries: readonly PublicNeighborhoodCandidate[] = v2Entries,
): PublicNeighborhoodEntry[] {
  const migratedOrganizations = new Set(eligibleV2Entries.flatMap((entry) => entry.sourceOrganizationId ? [entry.sourceOrganizationId] : []));
  const bySlug = new Map<string, PublicNeighborhoodCandidate>();
  for (const entry of v1Entries) {
    if (!migratedOrganizations.has(entry.organizationId)) bySlug.set(entry.slug, fromV1(entry));
  }
  for (const entry of v2Entries) {
    const existing = bySlug.get(entry.slug);
    if (existing && existing.organizationId !== entry.organizationId) continue;
    // A V2-only site cannot take over a V1 slug; a converted V2 replaces its source row.
    bySlug.set(entry.slug, entry);
  }
  return [...bySlug.values()]
    .map(({ organizationId: _organizationId, sourceOrganizationId: _sourceOrganizationId, siteId: _siteId, ...entry }) => entry)
    .sort((left, right) => left.displayName.localeCompare(right.displayName) || left.slug.localeCompare(right.slug));
}

export function matchesPublicNeighborhoodEntry(entry: PublicNeighborhoodEntry, filters: NeighborhoodFilters) {
  return matchesNeighborhoodFilters(entry, filters);
}

export function getPublicNeighborhoodFilterOptions(entries: readonly PublicNeighborhoodEntry[]) {
  const unique = (values: (string | null | undefined)[]) => [...new Set(values.filter((value): value is string => Boolean(value)))].sort();
  const modules = [...new Set(entries.flatMap((entry) => entry.modules))]
    .map((type) => ({ type, label: MINIWEB_MODULE_REGISTRY[type].label }))
    .sort((left, right) => left.label.localeCompare(right.label));
  return {
    categories: [...BUSINESS_CATEGORIES],
    cities: unique(entries.map((entry) => entry.city)),
    serviceAreas: unique(entries.map((entry) => entry.serviceArea)),
    serviceModes: unique(entries.map((entry) => entry.serviceMode)),
    offeringKinds: unique(entries.flatMap((entry) => entry.offerings.map(({ kind }) => kind))) as NeighborhoodOfferingKind[],
    modules,
  };
}
