/**
 * Alerts a friend whose app is closed. Each phone makes its own signing key and shares it, inside the
 * encrypted game messages, with the one friend it is playing. No account or stored key is involved.
 * Push services do not accept requests from web pages, so api/push.ts passes the finished request on.
 */
import { fromBase64, toBase64 } from './relay';

export interface PushTarget {
  url: string;
  /** Public and private half of the key made for this one subscription. */
  key: string;
  secret: string;
}

const SITE = 'https://create4chris-source.github.io/arcane-gambit/';
/** Copies of api/push.ts, tried in order. Some networks cut off Vercel. */
export const PUSH_RELAYS = ['https://arcane-gambit-alerts.netlify.app/api/push', 'https://arcane-gambit.vercel.app/api/push'];
const PUSH_HOSTS = /^(fcm\.googleapis\.com|jmt17\.google\.com|web\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)$/;

export function isPushUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 1000) return false;
  try {
    const { protocol, hostname, port, username } = new URL(value);
    return protocol === 'https:' && !port && !username && PUSH_HOSTS.test(hostname);
  } catch {
    return false;
  }
}

export function isPushTarget(value: unknown): value is PushTarget {
  const target = value as PushTarget | null | undefined;
  return (
    Boolean(target) &&
    isPushUrl(target?.url) &&
    /^[A-Za-z0-9_-]{87}$/.test(String(target?.key)) &&
    /^[A-Za-z0-9_-]{43}$/.test(String(target?.secret))
  );
}

const toBase64Url = (bytes: Uint8Array) =>
  toBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64Url = (text: string) => fromBase64(text.replace(/-/g, '+').replace(/_/g, '/'));
const CURVE = { name: 'ECDSA', namedCurve: 'P-256' } as const;

export async function createPushKey(): Promise<Pick<PushTarget, 'key' | 'secret'>> {
  const pair = await crypto.subtle.generateKey(CURVE, true, ['sign', 'verify']);
  const [raw, jwk] = await Promise.all([
    crypto.subtle.exportKey('raw', pair.publicKey),
    crypto.subtle.exportKey('jwk', pair.privateKey),
  ]);
  return { key: toBase64Url(new Uint8Array(raw)), secret: jwk.d as string };
}

/** The proof push services ask for, signed with the key the subscription was made with. */
export async function signPush(target: PushTarget, now = Date.now()): Promise<string> {
  const point = fromBase64Url(target.key);
  const key = await crypto.subtle.importKey(
    'jwk',
    { kty: 'EC', crv: 'P-256', x: toBase64Url(point.slice(1, 33)), y: toBase64Url(point.slice(33)), d: target.secret },
    CURVE,
    false,
    ['sign'],
  );
  const part = (value: object) => toBase64Url(new TextEncoder().encode(JSON.stringify(value)));
  const claims = { aud: new URL(target.url).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: SITE };
  const text = `${part({ typ: 'JWT', alg: 'ES256' })}.${part(claims)}`;
  const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(text));
  return `vapid t=${text}.${toBase64Url(new Uint8Array(signature))}, k=${target.key}`;
}

/** Returns whether the push service took the alert. */
export async function sendAlert(target: PushTarget): Promise<boolean> {
  let body: string;
  try {
    body = JSON.stringify({ url: target.url, authorization: await signPush(target) });
  } catch {
    return false;
  }
  for (const relay of PUSH_RELAYS) {
    try {
      const response = await fetch(relay, {
        method: 'POST',
        // Plain text needs no extra permission request, which there may be no time for
        headers: { 'Content-Type': 'text/plain' },
        body,
        keepalive: true,
        signal: AbortSignal.timeout(12_000),
      });
      if (response.ok) return true;
    } catch {
      // Out of reach on this network: try the next one
    }
  }
  return false;
}

export const canAlert = (): boolean =>
  typeof Notification !== 'undefined' &&
  typeof PushManager !== 'undefined' &&
  'serviceWorker' in navigator &&
  Notification.permission !== 'denied';

/** Makes a fresh alert address for one game. Asks for permission when `ask` is set. */
export async function createPushTarget(ask: boolean): Promise<PushTarget | null> {
  if (!canAlert()) return null;
  if (Notification.permission !== 'granted' && (!ask || (await Notification.requestPermission()) !== 'granted')) return null;
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration?.active) return null;
    await (await registration.pushManager.getSubscription())?.unsubscribe();
    const pair = await createPushKey();
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: fromBase64Url(pair.key),
    });
    const target = { url: subscription.endpoint, ...pair };
    return isPushTarget(target) ? target : null;
  } catch {
    return null;
  }
}

/** Ends the alert address, so nobody can use it after the game. */
export async function dropPushTarget(): Promise<void> {
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    await (await registration?.pushManager?.getSubscription())?.unsubscribe();
  } catch {
    // Nothing to end
  }
}

/** For when the app is still running in the background, so no alert from outside is needed. */
export async function notifyLocally(): Promise<void> {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  const registration = await navigator.serviceWorker?.getRegistration().catch(() => undefined);
  registration?.active?.postMessage({ type: 'LIVE_ALERT' });
}
