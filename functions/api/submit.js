/**
 * Cloudflare Pages Function — POST /api/submit
 *
 * Proxies form submissions to the Lead Connector webhook so the
 * real webhook URL never appears in client-side code.
 *
 * Required Cloudflare secret (set in Pages → Settings → Variables):
 *   WEBHOOK_URL  →  https://services.leadconnectorhq.com/hooks/...
 */
export async function onRequestPost(context) {
  const { request, env } = context;

  // Ensure the secret is configured
  if (!env.WEBHOOK_URL) {
    return jsonResponse({ error: 'Service unavailable' }, 503);
  }

  // Parse and validate the incoming JSON body
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid request body' }, 400);
  }

  // Forward to Lead Connector
  let upstream;
  try {
    upstream = await fetch(env.WEBHOOK_URL, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(body)
    });
  } catch {
    return jsonResponse({ error: 'Upstream request failed' }, 502);
  }

  return new Response(null, { status: upstream.ok ? 200 : 502 });
}

function jsonResponse(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
