import React, { useState } from 'react';
import { CheckCircle2, Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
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
          aria-label={isOnline ? 'Offline Ready cached app' : 'Running Offline'}
        >
          {!isOnline ? (
            <>
              <WifiOff className="w-3.5 h-3.5 text-[#F0C15C]" />
              <span className="text-[#F0C15C] font-medium whitespace-nowrap">Offline Mode Active</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-[#96BC4B]" />
              <span className="whitespace-nowrap">
                {offlineReady ? 'Offline Ready' : '100% Local Engine'}
              </span>
            </>
          )}
        </div>

        {/* In-App Install to Phone Button (hides when already running standalone) */}
        {!isInstalled && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="ui-press inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#E8C967] hover:bg-[#D4AF37]/25 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isIOS ? <Smartphone className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            <span>{isIOS ? 'Add to Home Screen' : 'Install to Phone'}</span>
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
                  Play 100% offline with zero internet connection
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

            {isIOS ? (
              <ol className="mt-4 space-y-3 text-sm text-[#F3EFE6]">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-chess text-xs text-[#D4AF37] font-bold mt-0.5">01.</span>
                  <span>
                    Tap the <strong className="text-[#E8C967] inline-flex items-center gap-1"><Share className="w-3.5 h-3.5 inline" /> Share</strong> icon in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-chess text-xs text-[#D4AF37] font-bold mt-0.5">02.</span>
                  <span>
                    Scroll down and select <strong className="text-[#E8C967]">Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-chess text-xs text-[#D4AF37] font-bold mt-0.5">03.</span>
                  <span>
                    Tap <strong className="text-[#E8C967]">Add</strong> to launch fullscreen offline anytime.
                  </span>
                </li>
              </ol>
            ) : (
              <p className="mt-4 text-sm text-[#A9B1C2] leading-relaxed">
                Open your browser menu (Chrome / Edge / Safari) and select{' '}
                <strong className="text-[#F3EFE6]">Install App</strong> or{' '}
                <strong className="text-[#F3EFE6]">Add to Home Screen</strong>. All 6 AI tiers, 3D models, and procedural audio run completely offline.
              </p>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="ui-press mt-5 w-full min-h-[48px] rounded-xl bg-[#D4AF37] text-[#0B0D14] font-semibold text-sm hover:bg-[#E8C967] cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
