ALTER TABLE `miniweb_v2_site` ADD `public_slug` text;--> statement-breakpoint
-- Converted sites keep the exact V1 public slug from the publication version they
-- imported. If duplicate historical conversions point at one V1 version, only the
-- deterministic first site claims it; other sites receive their ID-derived slug.
UPDATE `miniweb_v2_site`
SET `public_slug` = COALESCE((
  SELECT bpp.`published_slug`
  FROM `business_profile_publication` bpp
  WHERE bpp.`organization_id` = `miniweb_v2_site`.`source_organization_id`
    AND bpp.`published_version` = `miniweb_v2_site`.`source_publication_version`
    AND bpp.`published_slug` IS NOT NULL
    AND `miniweb_v2_site`.`source_organization_id` = `miniweb_v2_site`.`organization_id`
    AND `miniweb_v2_site`.`id` = (
      SELECT MIN(candidate.`id`)
      FROM `miniweb_v2_site` candidate
      WHERE candidate.`source_organization_id` = `miniweb_v2_site`.`source_organization_id`
        AND candidate.`source_publication_version` = `miniweb_v2_site`.`source_publication_version`
    )
  LIMIT 1
), 'site-' || lower(`id`))
WHERE `public_slug` IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `miniweb_v2_site_public_slug_unique` ON `miniweb_v2_site` (`public_slug`);
