import React, { useState, useSyncExternalStore } from 'react';
import { X } from './icons';
import {
  applyUpdate,
  getUpdateState,
  hasUnseenRelease,
  markVersionSeen,
  subscribeUpdateState,
} from '../services/pwaUpdate';
import { CURRENT_RELEASE, type Release } from '../services/releases';
import { BottomSheet } from './BottomSheet';
import { GOLD_BUTTON, QUIET_BUTTON } from './home/ui';

const NO_NOTES: Release[] = [
  { version: '', title: 'Small fixes', changes: ['Bug fixes and small improvements'] },
];

/**
 * Title screen notice: offers a downloaded update with its release notes, or shows what changed
 * after an update that started by itself.
 */
export const UpdateNotice: React.FC<{ isReturningPlayer: boolean }> = ({ isReturningPlayer }) => {
  const update = useSyncExternalStore(subscribeUpdateState, getUpdateState);
  const [dismissed, setDismissed] = useState<'ready' | 'updated' | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const kind =
    update.status === 'ready' ? 'ready' : hasUnseenRelease(isReturningPlayer) ? 'updated' : null;
  const isReady = kind === 'ready';
  const releases = !isReady
    ? [CURRENT_RELEASE]
    : update.releases.length > 0
      ? update.releases
      : NO_NOTES;
  const version = releases[0].version;

  const dismiss = () => {
    if (kind === 'updated') markVersionSeen();
    setDismissed(kind);
    setSheetOpen(false);
  };

  return (
    <>
      {kind && dismissed !== kind && (
        <div
          role="status"
          data-testid="update-notice"
          className="pointer-events-auto shrink-0 bg-edge pl-4 sm:pl-6 pr-1.5 flex items-center gap-2"
        >
          <span className="flex-1 min-w-0 text-[15px] font-semibold text-soft leading-tight">
            {isReady ? 'Update available' : `Updated to ${version}`}
          </span>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="ui-press min-h-[44px] px-2 text-[15px] font-semibold text-ivory underline underline-offset-4 decoration-mute whitespace-nowrap cursor-pointer"
          >
            What’s new
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss update notice"
            className="ui-press min-w-[44px] min-h-[44px] flex items-center justify-center text-mute cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <BottomSheet
        open={sheetOpen}
        onClose={() => (isReady ? setSheetOpen(false) : dismiss())}
        ariaLabel="What’s new"
        testId="whats-new-sheet"
        title={version ? `What’s new in ${version}` : 'What’s new'}
        footer={
          isReady ? (
            <div className="space-y-2">
              <p className="text-[13px] text-soft">
                Already downloaded. The app restarts in a few seconds and keeps your games and progress.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={dismiss}
                  className={QUIET_BUTTON}
                >
                  Later
                </button>
                <button
                  type="button"
                  onClick={applyUpdate}
                  data-testid="apply-update-btn"
                  className={GOLD_BUTTON}
                >
                  Update now
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={dismiss}
              className={`${GOLD_BUTTON} w-full`}
            >
              Got it
            </button>
          )
        }
      >
        <div className="space-y-5">
          {releases.map((release) => (
            <section key={release.version}>
              <h3 className="text-[15px] font-semibold text-ivory">
                {releases.length > 1 ? `${release.version}: ${release.title}` : release.title}
              </h3>
              <ul className="mt-2 space-y-2 list-[square] pl-5 text-[15px] leading-snug text-ivory marker:text-sand">
                {release.changes.map((change) => (
                  <li key={change}>{change}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </BottomSheet>
    </>
  );
};
