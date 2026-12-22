import React, { useState, useSyncExternalStore } from 'react';
import { RefreshCw } from 'lucide-react';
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
        className="ui-press w-full min-h-[48px] px-4 rounded-xl bg-[#1A1F2E] hover:bg-[#22293D] ring-1 ring-white/[0.08] text-[#F4EFE6] text-[14px] font-semibold flex items-center justify-between gap-3 cursor-pointer disabled:opacity-70"
      >
        <span className="inline-flex items-center gap-2.5">
          <RefreshCw className={`w-4 h-4 text-[#D4AF37] shrink-0 ${checking ? 'animate-spin' : ''}`} />
          {ready ? 'Restart to update' : checking ? 'Checking…' : 'Check for updates'}
        </span>
        <span className="text-[12px] font-normal text-[#9AA3B5] whitespace-nowrap">
          Version {import.meta.env.VITE_APP_VERSION}
        </span>
      </button>
      <p role="status" className="text-[13px] text-[#C8CFDC] empty:hidden">
        {ready ? 'An update is downloaded and ready.' : result ? MESSAGES[result] : ''}
      </p>
    </div>
  );
};
