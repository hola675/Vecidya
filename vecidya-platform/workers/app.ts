import { createRequestHandler, RouterContextProvider } from "react-router";

import { cloudflareContext } from "../server/cloudflare-context";
import { runIdentifiedReportPurge } from "../server/identified-report-purge.server";
import { runLearnOperationReceiptPurge } from "../server/learn-operation-receipt-purge.server";

const requestHandler = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE,
);

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.hostname === "www.vecidya.com") {
      url.hostname = "vecidya.com";
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === "/__version") {
      const releaseUrl = new URL("/__release.json", url);
      const releaseResponse = await env.ASSETS.fetch(releaseUrl);
      if (!releaseResponse.ok) {
        return Response.json({ error: "release_metadata_unavailable" }, { status: 503, headers: { "cache-control": "no-store" } });
      }

      const release = await releaseResponse.json() as Record<string, unknown>;
      return Response.json({
        ...release,
        versionId: env.CF_VERSION_METADATA.id,
        versionTag: env.CF_VERSION_METADATA.tag,
        versionTimestamp: env.CF_VERSION_METADATA.timestamp,
      }, { headers: { "cache-control": "no-store" } });
    }

    const routerContext = new RouterContextProvider();
    routerContext.set(cloudflareContext, { env, ctx });

    return requestHandler(request, routerContext);
  },
  async scheduled(_controller, env) {
    try {
      const result = await runIdentifiedReportPurge(env);
      if (result.status === "skipped") {
        console.info("diagnostic_identified_report_purge.skipped");
      } else {
        console.info("diagnostic_identified_report_purge.completed", result.purged);
      }
    } catch {
      // Avoid logging request identifiers, email addresses, tokens, SQL parameters, or raw errors.
      console.error("diagnostic_identified_report_purge.failed");
      throw new Error("Identified report purge failed; a later scheduled pass can retry safely.");
    }

    try {
      const result = await runLearnOperationReceiptPurge(env);
      if (result.status === "skipped") {
        console.info("learn_operation_receipt_purge.skipped");
        return;
      }
      console.info("learn_operation_receipt_purge.completed", { deleted: result.deleted, hasMore: result.hasMore });
    } catch {
      console.error("learn_operation_receipt_purge.failed");
      throw new Error("Learn operation receipt purge failed; a later scheduled pass can retry safely.");
    }
  },
} satisfies ExportedHandler<Env>;
