interface DesigEnvironment {
  ASSETS: Fetcher;
  CF_VERSION_METADATA: {
    id: string;
    tag: string;
    timestamp: string;
  };
}

export default {
  async fetch(request: Request, env: DesigEnvironment): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/__version") {
      const releaseUrl = new URL("/__release.json", url);
      const response = await env.ASSETS.fetch(releaseUrl);
      if (!response.ok) {
        return Response.json({ error: "release_metadata_unavailable" }, { status: 503, headers: { "cache-control": "no-store" } });
      }
      const release = await response.json() as Record<string, unknown>;
      return Response.json({
        ...release,
        versionId: env.CF_VERSION_METADATA?.id ?? null,
        versionTag: env.CF_VERSION_METADATA?.tag ?? null,
        versionTimestamp: env.CF_VERSION_METADATA?.timestamp ?? null,
      }, { headers: { "cache-control": "no-store" } });
    }

    if (url.pathname === "/biblioteca") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
      }
      url.pathname = "/biblioteca.html";
      return env.ASSETS.fetch(new Request(url, { method: request.method, headers: request.headers }));
    }

    return env.ASSETS.fetch(request);
  },
};
