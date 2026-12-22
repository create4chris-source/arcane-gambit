import React from 'react';
import { clearActiveGame } from '../services/storage';

interface CrashState {
  message: string | null;
}

/** Catches an error that would otherwise leave a blank page, and offers a way back in. */
export class CrashScreen extends React.Component<{ children: React.ReactNode }, CrashState> {
  declare props: { children: React.ReactNode };
  state: CrashState = { message: null };

  static getDerivedStateFromError(error: unknown): CrashState {
    return { message: error instanceof Error ? error.message : String(error) };
  }

  private restart = async (dropGame: boolean) => {
    if (dropGame) await clearActiveGame().catch(() => {});
    window.location.replace(window.location.pathname);
  };

  render() {
    if (this.state.message === null) return this.props.children;
    const button = 'ui-press w-full min-h-[48px] px-4 rounded-xl text-[15px] font-semibold cursor-pointer';
    return (
      <main
        role="alert"
        data-testid="crash-screen"
        className="min-h-[100dvh] flex flex-col items-center justify-center gap-4 p-6 bg-[#0B0D14] text-[#F4EFE6] text-center"
      >
        <h1 className="font-display text-[24px] font-bold">Something went wrong</h1>
        <p className="max-w-sm text-[15px] text-[#C8CFDC]">
          Your rating, history and progress are saved on this phone. Restart to carry on.
        </p>
        <div className="w-full max-w-sm space-y-2.5">
          <button type="button" onClick={() => void this.restart(false)} className={`${button} bg-[#D4AF37] text-[#0B0D14]`}>
            Restart the app
          </button>
          <button
            type="button"
            onClick={() => void this.restart(true)}
            className={`${button} bg-[#141824] ring-1 ring-white/[0.1]`}
          >
            Restart without the unfinished game
          </button>
        </div>
        <p className="max-w-sm text-[12px] text-[#9AA3B5] break-words">{this.state.message.slice(0, 200)}</p>
      </main>
    );
  }
}
