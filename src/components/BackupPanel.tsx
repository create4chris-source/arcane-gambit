import React, { useRef, useState } from 'react';
import { getLocale } from '../i18n/language';
import { Download, Upload } from 'lucide-react';
import { downloadBackup, readBackupFile, restoreBackup, type Backup } from '../services/backup';

const BUTTON =
  'ui-press min-h-[48px] px-3 rounded-xl bg-[#1A1F2E] hover:bg-[#22293D] ring-1 ring-white/[0.08] text-[14px] font-semibold text-[#F4EFE6] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70';

export const BackupPanel: React.FC<{ currentElo: number }> = ({ currentElo }) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSave = async () => {
    try {
      await downloadBackup();
      setMessage('Backup saved to your downloads.');
    } catch {
      setMessage('Could not save the backup. Try again.');
    }
  };

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setMessage('');
    setPending(null);
    try {
      setPending(await readBackupFile(file));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not read this file.');
    }
  };

  const handleRestore = async () => {
    if (!pending) return;
    setBusy(true);
    await restoreBackup(pending);
    window.location.reload();
  };

  return (
    <div className="space-y-2">
      <h3 className="text-[13px] font-semibold text-[#F4EFE6]">Backup file</h3>
      <p className="text-[13px] text-[#9AA3B5]">
        Keep a copy in a file, or bring one back.
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        <button type="button" onClick={handleSave} data-testid="backup-save-btn" className={BUTTON}>
          <Download className="w-4 h-4 text-[#D4AF37]" />
          Save backup
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          data-testid="backup-restore-btn"
          className={BUTTON}
        >
          <Upload className="w-4 h-4 text-[#D4AF37]" />
          Restore
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFile}
        aria-label="Backup file"
        data-testid="backup-file"
        className="hidden"
      />
      {pending && (
        <div className="rounded-xl bg-[#0F131E] ring-1 ring-[#D4AF37]/40 p-3 space-y-3">
          <p className="text-[14px] text-[#F4EFE6]">
            Replace what is on this device ({currentElo} Elo) with the backup
            {pending.savedAt ? ` from ${new Date(pending.savedAt).toLocaleDateString(getLocale())}` : ''} (
            {pending.profile.elo} Elo, {pending.history.length} games)? This cannot be undone.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={() => setPending(null)} className={BUTTON}>
              Cancel
            </button>
            <button
              type="button"
              onClick={handleRestore}
              disabled={busy}
              data-testid="backup-confirm-btn"
              className="ui-press min-h-[48px] px-3 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[14px] font-semibold text-[#0B0D14] cursor-pointer disabled:opacity-70"
            >
              Replace
            </button>
          </div>
        </div>
      )}
      <p role="status" className="text-[13px] text-[#C8CFDC] empty:hidden">
        {message}
      </p>
    </div>
  );
};
