import React, { useState } from 'react';
import { CheckCircle2, Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallBannerProps {
  compact?: boolean;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, offlineReady, isOnline, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const guide = useAnimatedPresence(showGuide, 190);

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <div className={`flex flex-wrap items-center gap-2 ${compact ? '' : 'justify-between'}`}>
        {/* Offline Ready Status Badge */}
        <div
          className="inline-flex items-center gap-1.5 text-xs text-[#A9B1C2]"
        >
          {!isOnline ? (
            <>
              <WifiOff className="w-3.5 h-3.5 text-[#F0C15C]" />
              <span className="text-[#F0C15C] font-medium">You are offline. Everything still works</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-[#96BC4B]" />
              <span>{offlineReady ? 'Ready to play offline' : 'Getting ready for offline play'}</span>
            </>
          )}
        </div>

        {/* In-App Install to Phone Button (hides when already running standalone) */}
        {!isInstalled && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="ui-press inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#E8C967] hover:bg-[#D4AF37]/25 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isIOS ? <Smartphone className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            <span>{isIOS ? 'Add to Home Screen' : 'Install the app'}</span>
          </button>
        )}
      </div>

      {/* iOS Safari / Manual Install Visual Tooltip Modal (interruptible scale from 0.95) */}
      {guide.mounted && (
        <div
          data-state={guide.shown ? 'open' : 'closed'}
          className="ui-backdrop-fast fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            data-state={guide.shown ? 'open' : 'closed'}
            style={{ '--popover-offset-y': '6px' } as React.CSSProperties}
            className="ui-popover origin-bottom w-full max-w-sm rounded-2xl bg-[#141824] border border-[#D4AF37]/30 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="pwa-guide-title" className="font-display text-lg text-[#F3EFE6]">
                  Install Arcane Gambit
                </h3>
                <p className="text-xs text-[#A9B1C2] mt-0.5">
                  Open it from your home screen, with or without internet.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="ui-press min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#A9B1C2] hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="mt-4 space-y-3 text-[15px] text-[#F3EFE6] list-decimal pl-5">
              {(isIOS
                ? ['Tap the Share button in Safari', 'Scroll down and tap “Add to Home Screen”', 'Tap “Add”']
                : ['Open the menu of your browser', 'Tap “Install app” or “Add to Home Screen”']
              ).map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="ui-press mt-5 w-full min-h-[48px] rounded-xl bg-[#D4AF37] text-[#0B0D14] font-semibold text-sm hover:bg-[#E8C967] cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
