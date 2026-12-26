/**
 * Tells the browser what the published page may load and contact. If someone ever finds a way to put their own
 * code on the page, the browser refuses to run it or to send anything to an address that is not listed here.
 * vite.config.ts reads this file, so it imports nothing. A test checks that no server is missing.
 */
const SERVERS = [
  'wss://nos.lol',
  'wss://relay.primal.net',
  'wss://nostr.mom',
  'wss://relay.nostr.net',
  'wss://relay.snort.social',
  'wss://relay.damus.io',
  'wss://offchain.pub',
  'https://arcane-gambit-alerts.netlify.app',
  'https://arcane-gambit.vercel.app',
];

export const CONTENT_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  // React and the loading screen set styles on single elements
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  `connect-src 'self' ${SERVERS.join(' ')}`,
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ');
