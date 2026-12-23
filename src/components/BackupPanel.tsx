import React, { useRef, useState } from 'react';
import { getLocale } from '../i18n/language';
import { GOLD_BUTTON, QUIET_BUTTON } from './home/ui';
import { Download, Upload } from './icons';
import { downloadBackup, readBackupFile, restoreBackup, type Backup } from '../services/backup';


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
      <h3 className="text-[17px] font-semibold text-ivory">Backup file</h3>
      <p className="text-[15px] text-mute">
        Keep a copy in a file, or bring one back.
      </p>
      <div className="grid grid-cols-2 gap-px">
        <button type="button" onClick={handleSave} data-testid="backup-save-btn" className={QUIET_BUTTON}>
          <Download className="w-5 h-5" />
          Save backup
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          data-testid="backup-restore-btn"
          className={QUIET_BUTTON}
        >
          <Upload className="w-5 h-5" />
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
        <div className="bg-tile p-4 space-y-3">
          <p className="text-[16px] text-ivory">
            Replace what is on this device ({currentElo} Elo) with the backup
            {pending.savedAt ? ` from ${new Date(pending.savedAt).toLocaleDateString(getLocale())}` : ''} (
            {pending.profile.elo} Elo, {pending.history.length} games)? This cannot be undone.
          </p>
          <div className="grid grid-cols-2 gap-px">
            <button type="button" onClick={() => setPending(null)} className={QUIET_BUTTON}>
              Cancel
            </button>
            <button
              type="button"
              onClick={handleRestore}
              disabled={busy}
              data-testid="backup-confirm-btn"
              className={GOLD_BUTTON}
            >
              Replace
            </button>
          </div>
        </div>
      )}
      <p role="status" className="text-[15px] text-soft empty:hidden">
        {message}
      </p>
    </div>
  );
};
