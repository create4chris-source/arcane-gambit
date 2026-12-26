/**
 * Passes a "your move" alert on to the phone maker's push service, which web pages may not call
 * themselves. It saves nothing and holds no key: the sending phone has already signed the request.
 */
/** Where the game is published, and a developer's own computer. */
const OWN_PAGES = /^(https:\/\/create4chris-source\.github\.io|https:\/\/arcane-gambit\.vercel\.app|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const PUSH_HOSTS = /^(fcm\.googleapis\.com|jmt17\.google\.com|web\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)$/;
const AUTHORIZATION = /^vapid t=[\w-]+\.[\w-]+\.[\w-]+, k=[\w-]{87}$/;
const KEEP_FOR_S = 24 * 3600;

const WINDOW_MS = 60_000;
/** Generous, because a whole phone network can share one address. */
const MAX_PER_WINDOW = 60;
/** Requests per address in the current minute, in memory only. Each running copy of the function counts for itself. */
const counts = new Map<string, number>();
let windowStart = 0;

function isTooMany(address: string, now = Date.now()): boolean {
  if (now - windowStart >= WINDOW_MS) {
    windowStart = now;
    counts.clear();
  }
  const count = (counts.get(address) ?? 0) + 1;
  counts.set(address, count);
  return count > MAX_PER_WINDOW;
}

/**
 * Whether a request comes from another website, using its visitors' browsers. Browsers always name the page
 * that sends a request. Programs can leave the name out or lie, so this does not stop those.
 */
export function isForeignPage(request: Request): boolean {
  const origin = request.headers.get('origin');
  return origin !== null && !OWN_PAGES.test(origin);
}

const answer = (status: number) =>
  new Response(null, { status, headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' } });

/** Vercel's way in. Vercel sets x-real-ip itself, so a sender cannot fake it. Netlify has a limit of its own. */
export async function POST(request: Request): Promise<Response> {
  const address = request.headers.get('x-real-ip');
  return address && isTooMany(address) ? answer(429) : passOn(request);
}

export async function passOn(request: Request): Promise<Response> {
  if (isForeignPage(request)) return answer(403);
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
