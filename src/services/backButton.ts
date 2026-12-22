import { useEffect, useRef } from 'react';

/**
 * Makes the phone's Back button close what is on top instead of leaving the app. Every open screen
 * or sheet is a layer, and the browser history holds one extra entry per layer.
 */
interface Layer {
  close: () => void;
}

const layers: Layer[] = [];
let depth = 0;
let catchingUp = false;
let queued = false;
let installed = false;
/** The address this page should be showing. Back must never bring an older one back. */
let address = '';

const stamp = () => ({ ...(window.history.state as object | null), arcaneDepth: depth });

/** Changes the address without losing track of where Back leads. */
export function replaceUrl(url: string): void {
  window.history.replaceState(window.history.state, '', url);
  address = window.location.href;
}

function sync(): void {
  queued = false;
  if (catchingUp) return;
  while (depth < layers.length) {
    depth++;
    window.history.pushState({ arcaneDepth: depth }, '');
  }
  if (depth > layers.length) {
    catchingUp = true;
    window.history.go(layers.length - depth);
  }
}

/** Waits a moment, so a sheet closing as a screen opens does not touch the history twice. */
function queueSync(): void {
  if (queued) return;
  queued = true;
  setTimeout(sync, 0);
}

function install(): void {
  if (installed) return;
  installed = true;
  depth = (window.history.state as { arcaneDepth?: number } | null)?.arcaneDepth ?? 0;
  window.history.replaceState(stamp(), '');
  address = window.location.href;
  window.addEventListener('popstate', (event) => {
    const target = (event.state as { arcaneDepth?: number } | null)?.arcaneDepth;
    if (target === undefined) {
      // Not Back: a new link was opened in this same page
      window.history.replaceState(stamp(), '');
      address = window.location.href;
      return;
    }
    // Opening a link adds an entry of the same depth, and leaving that one is also Back
    const sameDepth = target === depth;
    const wentBack = target <= depth;
    depth = target;
    if (window.location.href !== address) window.history.replaceState(window.history.state, '', address);
    if (catchingUp) catchingUp = false;
    else if (wentBack && layers.length > 0 && (sameDepth || layers.length > depth)) layers[layers.length - 1].close();
    queueSync();
  });
}

/** While `open`, the Back button runs `close` instead of leaving the app. */
export function useBackLayer(open: boolean, close: () => void): void {
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    install();
    const layer: Layer = { close: () => closeRef.current() };
    layers.push(layer);
    queueSync();
    return () => {
      layers.splice(layers.indexOf(layer), 1);
      queueSync();
    };
  }, [open]);
}
