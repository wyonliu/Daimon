const UPSTREAM_ORIGIN = 'https://daimon.wyonliu.workers.dev';

export default {
  async fetch(request) {
    const publicUrl = new URL(request.url);
    const upstreamUrl = new URL(publicUrl.pathname + publicUrl.search, UPSTREAM_ORIGIN);
    const isApi = publicUrl.pathname.startsWith('/api/');
    const isDocument = request.headers.get('accept')?.includes('text/html') || request.headers.has('rsc');
    const shouldBypassCache = isApi || isDocument;
    const upstreamHeaders = new Headers(request.headers);
    if (shouldBypassCache) {
      // A unique non-sensitive key prevents intermediary caches from ever
      // reusing a POST response for a different birth profile.
      upstreamUrl.searchParams.set('__daimon_nc', crypto.randomUUID());
      upstreamHeaders.set('cache-control', 'no-cache, no-store, max-age=0');
      upstreamHeaders.set('pragma', 'no-cache');
    }
    const upstreamRequest = new Request(upstreamUrl, {
      method: request.method,
      headers: upstreamHeaders,
      body: request.body,
      redirect: 'manual',
    });
    const upstreamResponse = await fetch(upstreamRequest, {
      cf: { cacheTtl: 0, cacheEverything: false },
    });
    const headers = new Headers(upstreamResponse.headers);
    const location = headers.get('location');
    const contentType = headers.get('content-type') || '';
    const isDynamic = shouldBypassCache
      || contentType.includes('text/html')
      || request.headers.has('rsc');

    if (location) {
      headers.set('location', location.replace(UPSTREAM_ORIGIN, publicUrl.origin));
    }

    if (isDynamic) {
      headers.set('cache-control', 'no-store, max-age=0');
      headers.delete('etag');
    }

    headers.set('x-daimon-edge', 'pages-proxy');
    return new Response(upstreamResponse.body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers,
    });
  },
};
