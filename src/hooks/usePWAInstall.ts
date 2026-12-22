import { useEffect, useState, useSyncExternalStore } from 'react';
import { getInstallState, promptInstall, subscribeInstallState } from '../services/pwaInstall';
import { watchOfflineReady } from '../services/pwaUpdate';

export function usePWAInstall() {
  const { canPrompt, installed } = useSyncExternalStore(subscribeInstallState, getInstallState);
  const [isIOS, setIsIOS] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const stopWatching = watchOfflineReady(() => setOfflineReady(true));

    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      setOfflineReady(true);
    }

    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      stopWatching();
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return {
    isInstallable: canPrompt,
    isInstalled: installed,
    isIOS,
    offlineReady,
    isOnline,
    install: promptInstall,
  };
}
