/**
 * Adds a direct phone-to-phone connection to a room. Once it is up, the game goes on even if every
 * relay fails. Many mobile networks do not allow one, and then the relays simply carry on alone.
 * It shows each phone's internet address to the other, so it is only used between friends.
 */
import type { Transport } from './relay';

const STUN = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
const GATHER_MS = 2500;
const RETRY_MS = 30_000;
const MAX_TRIES = 4;

interface Signal {
  rtc: 'offer' | 'answer';
  id: string;
  sdp: string;
}

function parseSignal(text: string): Signal | null {
  if (!text.startsWith('{"rtc"')) return null;
  try {
    const raw = JSON.parse(text) as Signal;
    const valid = (raw.rtc === 'offer' || raw.rtc === 'answer') && typeof raw.id === 'string' && typeof raw.sdp === 'string';
    return valid ? raw : null;
  } catch {
    return null;
  }
}

/** Waits until the phone knows its addresses, so one message each way is enough. */
function gathered(peer: RTCPeerConnection): Promise<void> {
  if (peer.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    setTimeout(resolve, GATHER_MS);
    peer.addEventListener('icegatheringstatechange', () => {
      if (peer.iceGatheringState === 'complete') resolve();
    });
  });
}

export function addDirectConnection(relays: Transport, isHost: boolean): Transport {
  if (typeof RTCPeerConnection === 'undefined') return relays;
  let messageHandler: (text: string, kept: boolean) => void = () => {};
  let statusHandler: (connected: number) => void = () => {};
  let relayCount = 0;
  let peer: RTCPeerConnection | null = null;
  let channel: RTCDataChannel | null = null;
  let callId = '';
  let triedAt = 0;
  let tries = 0;
  let closed = false;

  const isOpen = () => channel?.readyState === 'open';
  const report = () => statusHandler(relayCount + (isOpen() ? 1 : 0));

  function hangUp(): void {
    channel = null;
    peer?.close();
    peer = null;
  }

  function use(next: RTCDataChannel): void {
    channel = next;
    next.onopen = () => {
      tries = 0;
      report();
    };
    next.onmessage = (e) => {
      if (typeof e.data === 'string') messageHandler(e.data, false);
    };
    next.onclose = () => {
      if (channel !== next) return;
      hangUp();
      if (!closed) report();
    };
  }

  async function call(): Promise<void> {
    if (closed || isOpen() || tries >= MAX_TRIES || Date.now() - triedAt < RETRY_MS) return;
    triedAt = Date.now();
    tries++;
    hangUp();
    const next = new RTCPeerConnection({ iceServers: STUN });
    peer = next;
    callId = Math.random().toString(36).slice(2);
    use(next.createDataChannel('game'));
    await next.setLocalDescription(await next.createOffer());
    await gathered(next);
    if (peer !== next || closed) return;
    relays.send(JSON.stringify({ rtc: 'offer', id: callId, sdp: next.localDescription?.sdp ?? '' } satisfies Signal), 'signal');
  }

  async function handleSignal(signal: Signal): Promise<void> {
    if (isHost) {
      if (signal.rtc !== 'answer' || signal.id !== callId || peer?.signalingState !== 'have-local-offer') return;
      await peer.setRemoteDescription({ type: 'answer', sdp: signal.sdp });
      return;
    }
    if (signal.rtc !== 'offer' || signal.id === callId) return;
    callId = signal.id;
    hangUp();
    const next = new RTCPeerConnection({ iceServers: STUN });
    peer = next;
    next.ondatachannel = (e) => use(e.channel);
    await next.setRemoteDescription({ type: 'offer', sdp: signal.sdp });
    await next.setLocalDescription(await next.createAnswer());
    await gathered(next);
    if (peer !== next || closed) return;
    relays.send(JSON.stringify({ rtc: 'answer', id: signal.id, sdp: next.localDescription?.sdp ?? '' } satisfies Signal), 'signal');
  }

  relays.onMessage((text, kept) => {
    const signal = parseSignal(text);
    if (signal) {
      void handleSignal(signal).catch(() => {});
      return;
    }
    // Hearing the friend means both phones are here
    if (isHost && !kept) void call().catch(() => {});
    messageHandler(text, kept);
  });

  return {
    send(text, how) {
      // Both ways every time: whichever copy arrives second is ignored
      if (channel && isOpen()) {
        try {
          channel.send(text);
        } catch {
          // The relays carry it
        }
      }
      relays.send(text, how);
    },
    onMessage(handler) {
      messageHandler = handler;
    },
    onStatus(handler) {
      statusHandler = handler;
      relays.onStatus((count) => {
        relayCount = count;
        report();
      });
    },
    wake() {
      relays.wake();
    },
    close() {
      closed = true;
      hangUp();
      relays.close();
    },
  };
}
