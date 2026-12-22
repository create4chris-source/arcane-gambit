/**
 * Passes a "your move" alert on to the phone maker's push service, which web pages may not call
 * themselves. It stores nothing and holds no key: the sending phone has already signed the request.
 */
const PUSH_HOSTS = /^(fcm\.googleapis\.com|jmt17\.google\.com|web\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)$/;
const AUTHORIZATION = /^vapid t=[\w-]+\.[\w-]+\.[\w-]+, k=[\w-]{87}$/;
const KEEP_FOR_S = 24 * 3600;

const answer = (status: number) =>
  new Response(null, { status, headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' } });

export async function POST(request: Request): Promise<Response> {
  let url: URL;
  let authorization: string;
  try {
    const text = await request.text();
    if (text.length > 3000) return answer(413);
    const body = JSON.parse(text) as { url: string; authorization: string };
    url = new URL(body.url);
    authorization = body.authorization;
  } catch {
    return answer(400);
  }
  if (url.protocol !== 'https:' || url.port || url.username || !PUSH_HOSTS.test(url.hostname)) return answer(400);
  if (typeof authorization !== 'string' || !AUTHORIZATION.test(authorization)) return answer(400);
  try {
    const response = await fetch(url, {
      method: 'POST',
      redirect: 'error',
      headers: { Authorization: authorization, TTL: String(KEEP_FOR_S), Urgency: 'high', Topic: 'move' },
      signal: AbortSignal.timeout(8000),
    });
    return answer(response.ok ? 204 : 502);
  } catch {
    return answer(502);
  }
}
