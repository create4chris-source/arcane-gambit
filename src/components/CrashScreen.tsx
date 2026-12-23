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
    const button = 'ui-press w-full min-h-[60px] px-5 text-[18px] font-bold text-left cursor-pointer';
    return (
      <main
        role="alert"
        data-testid="crash-screen"
        className="min-h-[100dvh] flex flex-col justify-center gap-5 bg-void text-ivory"
      >
        <h1 className="px-5 font-display text-[34px] font-bold leading-[1.1]">Something went wrong</h1>
        <p className="px-5 max-w-md text-[18px] leading-relaxed text-soft">
          Your rating, history and progress are saved on this phone. Restart to carry on.
        </p>
        <div className="w-full max-w-md flex flex-col gap-2.5">
          <button type="button" onClick={() => void this.restart(false)} className={`${button} bg-gold text-void`}>
            Restart the app
          </button>
          <button
            type="button"
            onClick={() => void this.restart(true)}
            className={`${button} bg-raised`}
          >
            Restart without the unfinished game
          </button>
        </div>
        <p className="px-5 max-w-md text-[14px] text-mute break-words">{this.state.message.slice(0, 200)}</p>
      </main>
    );
  }
}
