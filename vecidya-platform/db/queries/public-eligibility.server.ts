import { sql, type SQLWrapper } from "drizzle-orm";

/** Legacy organizations without a lifecycle row remain public; provisioned rows must be active. */
export function publicOrganizationLifecycleEligibility(organizationId: SQLWrapper) {
  return sql`NOT EXISTS (
    SELECT 1 FROM platform_organization_lifecycle lifecycle
    WHERE lifecycle.organization_id = ${organizationId}
      AND lifecycle.status <> 'active'
  )`;
}

/**
 * Public profile and MiniWeb publication share the same tenant-scoped owner license:
 * it must belong to the target organization, be active, have started, and not be expired.
 */
export function publicOrganizationOwnerLicenseEligibility(
  organizationId: SQLWrapper,
  now = Date.now(),
  ownerUserId?: SQLWrapper,
) {
  const ownerClause = ownerUserId ? sql`AND m.user_id = ${ownerUserId}` : sql``;
  return sql`EXISTS (
    SELECT 1
    FROM member m
    INNER JOIN billing_account b ON b.owner_user_id = m.user_id
    INNER JOIN organization_license l ON l.billing_account_id = b.id
    WHERE m.organization_id = ${organizationId}
      AND m.role = 'owner'
      AND l.organization_id = ${organizationId}
      AND l.status = 'active'
      AND (l.started_at IS NULL OR l.started_at <= ${now})
      AND (l.ends_at IS NULL OR l.ends_at > ${now})
      ${ownerClause}
  )`;
}

/** Missing governance means active for legacy profiles; explicit non-active status fails closed. */
export function publicBusinessProfileGovernanceEligibility(profileId: SQLWrapper) {
  return sql`NOT EXISTS (
    SELECT 1 FROM business_profile_governance governance
    WHERE governance.business_profile_id = ${profileId}
      AND governance.platform_status <> 'active'
  )`;
}
