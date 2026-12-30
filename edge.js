const statsPath = "/stats-api/dg/website/publicrelease/web/external/stream/esData";
const geoPath = /^\/geo-api\/areas_v3\/bound\/\d{6}_full\.json$/;

export default {
  async fetch(request, context, env) {
    const url = new URL(request.url);
    let upstream;
    let options;

    if (geoPath.test(url.pathname)) {
      if (request.method !== "GET") return new Response(null, { status: 405 });
      upstream = `https://geo.datav.aliyun.com${url.pathname.slice("/geo-api".length)}`;
      options = { method: "GET", redirect: "manual" };
    } else if (url.pathname === statsPath) {
      if (request.method !== "POST") return new Response(null, { status: 405 });
      upstream = `https://data.stats.gov.cn${url.pathname.slice("/stats-api".length)}`;
      options = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: await request.text(),
        redirect: "manual",
      };
    } else if (url.pathname.startsWith("/geo-api/") || url.pathname.startsWith("/stats-api/")) {
      return new Response(null, { status: 404 });
    } else {
      const assets = env?.Assets ?? context?.Assets;
      return assets ? assets.fetch(request) : new Response(null, { status: 404 });
    }

    try {
      const response = await fetch(upstream, options);
      if (response.status >= 300 && response.status < 400) {
        return new Response("Upstream redirect", { status: 502 });
      }
      const headers = new Headers();
      const contentType = response.headers.get("content-type");
      if (contentType) headers.set("content-type", contentType);
      return new Response(response.body, { status: response.status, headers });
    } catch {
      return new Response("Upstream request failed", { status: 502 });
    }
  },
};
