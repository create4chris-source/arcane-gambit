import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { InstallPlace } from '../services/pwaInstall';
import { Dialog } from './Dialog';
import { GOLD_BUTTON } from './home/ui';
import { Download } from './icons';

const STEPS: Record<InstallPlace, string[]> = {
  ios: [
    'Tap the Share button. It may be under the three dots',
    'Scroll down and tap “Add to Home Screen”',
    'Tap “Add”',
  ],
  // The browser inside Facebook, Instagram and the like cannot install anything
  inApp: ['Tap the three dots', 'Tap “Open in browser”', 'Tap “Download app” again there'],
  browser: ['Open the menu of your browser', 'Tap “Install app” or “Add to Home Screen”'],
};

/** Installs the app where the browser can do it, and shows how to do it by hand everywhere else. Gone once installed. */
export const DownloadAppButton: React.FC<{
  className: string;
  testId?: string;
  /** Leave it out in browsers that can neither install nor be told how, such as Firefox on a computer. */
  onlyIfPossible?: boolean;
}> = ({ className, testId, onlyIfPossible }) => {
  const { isInstallable, isInstalled, place, install } = usePWAInstall();
  const [showSteps, setShowSteps] = useState(false);
  if (isInstalled || (onlyIfPossible && !isInstallable && place === 'browser')) return null;

  const close = () => setShowSteps(false);
  return (
    <>
      <button
        type="button"
        onClick={() => (isInstallable ? void install() : setShowSteps(true))}
        data-testid={testId}
        className={className}
      >
        <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>Download app</span>
      </button>
      <Dialog
        open={showSteps}
        onClose={close}
        ariaLabel="Download app"
        testId="download-steps"
        title="Get Arcane Gambit on your phone"
        subtitle="Open it from your home screen, with or without internet."
        footer={
          // The browser may make its offer while the steps are being read
          <button
            type="button"
            onClick={() => {
              close();
              if (isInstallable) void install();
            }}
            className={`${GOLD_BUTTON} w-full`}
          >
            {isInstallable ? 'Download app' : 'Got it'}
          </button>
        }
      >
        <ol className="space-y-2.5 text-[16px] leading-snug text-ivory list-decimal pl-5 marker:font-semibold marker:text-gold-hi">
          {STEPS[place].map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Dialog>
    </>
  );
};
