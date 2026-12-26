const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
  "Access-Control-Max-Age": "86400",
};

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
};

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          ...CORS_HEADERS,
          ...NO_CACHE_HEADERS,
        },
      });
    }

    if (request.method !== "GET") {
      return new Response(
        JSON.stringify(
          {
            status: "error",
            message: "Method not allowed. Use GET or OPTIONS.",
            timestamp: new Date().toISOString(),
          },
          null,
          2
        ),
        {
          status: 405,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            Allow: "GET, OPTIONS",
            ...CORS_HEADERS,
            ...NO_CACHE_HEADERS,
          },
        }
      );
    }

    const payload = {
      status: "success",
      name: "Mona",
      field: "Technology Management",
      message: "Hello from the cloud!",
      server: "Cloudflare Worker",
      timestamp: new Date().toISOString(),
    };

    return new Response(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        ...CORS_HEADERS,
        ...NO_CACHE_HEADERS,
      },
    });
  },
};
