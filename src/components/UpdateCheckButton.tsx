import React, { useState, useSyncExternalStore } from 'react';
import { RefreshCw } from './icons';
import {
  applyUpdate,
  checkForUpdate,
  getUpdateState,
  subscribeUpdateState,
  type UpdateCheckResult,
} from '../services/pwaUpdate';

const MESSAGES: Record<UpdateCheckResult, string> = {
  current: 'You have the latest version.',
  updating: 'Downloading the update. You can keep playing.',
  failed: 'The update did not finish downloading. Check your connection and try again.',
  unreachable: 'Could not reach the update server. Try Wi-Fi or another network.',
  unsupported: 'Updates are not available in this browser. Refresh the page instead.',
};

export const UpdateCheckButton: React.FC = () => {
  const update = useSyncExternalStore(subscribeUpdateState, getUpdateState);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<UpdateCheckResult | null>(null);
  const ready = update.status === 'ready';

  const handleClick = async () => {
    if (ready) {
      applyUpdate();
      return;
    }
    setChecking(true);
    setResult(null);
    setResult(await checkForUpdate(() => setResult('failed')));
    setChecking(false);
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={checking}
        data-testid="check-updates-btn"
        className="ui-press w-full min-h-[56px] px-4 bg-raised hover:bg-slate text-ivory text-[17px] font-semibold flex items-center justify-between gap-3 cursor-pointer disabled:opacity-70"
      >
        <span className="inline-flex items-center gap-2.5">
          <RefreshCw className={`w-5 h-5 shrink-0 ${checking ? 'animate-spin' : ''}`} />
          {ready ? 'Restart to update' : checking ? 'Checking…' : 'Check for updates'}
        </span>
        <span className="text-[14px] font-normal text-mute whitespace-nowrap">
          Version {import.meta.env.VITE_APP_VERSION}
        </span>
      </button>
      <p role="status" className="text-[15px] text-soft empty:hidden">
        {ready ? 'An update is downloaded and ready.' : result ? MESSAGES[result] : ''}
      </p>
    </div>
  );
};
