import React from 'react';
import { CheckCircle2, WifiOff } from './icons';
import { DownloadAppButton } from './DownloadApp';
import { QUIET_BUTTON } from './home/ui';
import { usePWAInstall } from '../hooks/usePWAInstall';

/** Says whether the app is ready to play offline, with the download button next to it. */
export const PWAInstallBanner: React.FC = () => {
  const { offlineReady, isOnline } = usePWAInstall();
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="inline-flex items-center gap-1.5 text-[15px] text-mute">
        {!isOnline ? (
          <>
            <WifiOff className="w-5 h-5 text-ivory" />
            <span className="text-ivory font-medium">You are offline. Everything still works</span>
          </>
        ) : (
          <>
            <CheckCircle2 className="w-5 h-5 text-win" />
            <span>{offlineReady ? 'Ready to play offline' : 'Getting ready for offline play'}</span>
          </>
        )}
      </div>
      <DownloadAppButton className={QUIET_BUTTON} testId="settings-download-app" />
    </div>
  );
};
