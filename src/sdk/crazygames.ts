declare global {
  interface Window {
    CrazyGames?: {
      SDK: {
        init: () => Promise<void>;
        game: {
          loadingStart: () => void;
          loadingStop: () => void;
          gameplayStart: () => void;
          gameplayStop: () => void;
          happytime: () => void;
          settings?: {
            muteAudio?: boolean;
          };
          addSettingsChangeListener?: (listener: (settings: { muteAudio?: boolean }) => void) => void;
        };
        user?: {
          isUserAccountAvailable?: boolean;
          getUser?: () => Promise<{ username: string; profilePictureUrl: string } | null>;
        };
        ad: {
          requestAd: (
            type: 'midgame' | 'rewarded',
            callbacks: {
              adStarted?: () => void;
              adFinished?: () => void;
              adError?: (error: unknown) => void;
            }
          ) => void;
        };
        data: {
          getItem: (key: string) => string | null;
          setItem: (key: string, value: string) => void;
        };
      };
    };
  }
}

export interface AdCallbacks {
  onMute: (muted: boolean) => void;
  onReward?: () => void;
  onComplete?: () => void;
}

class CrazyGamesBridge {
  private initialized = false;
  private sdkAvailable = false;
  private isGameplayActive = false;

  async init(onPlatformMuteChange?: (muted: boolean) => void): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    try {
      if (window.CrazyGames?.SDK) {
        await window.CrazyGames.SDK.init();
        this.sdkAvailable = true;

        // Sync with CrazyGames platform audio mute setting
        const initialMute = window.CrazyGames.SDK.game.settings?.muteAudio;
        if (typeof initialMute === 'boolean') {
          onPlatformMuteChange?.(initialMute);
        }
        window.CrazyGames.SDK.game.addSettingsChangeListener?.(settings => {
          if (typeof settings.muteAudio === 'boolean') {
            onPlatformMuteChange?.(settings.muteAudio);
          }
        });

        // Silently detect logged-in CrazyGames user (no login wall)
        if (window.CrazyGames.SDK.user?.isUserAccountAvailable) {
          window.CrazyGames.SDK.user.getUser?.().catch(() => null);
        }
      }
    } catch {
      // Gracefully continue if running locally or with an AdBlocker
      this.sdkAvailable = false;
    }
  }

  loadingStart(): void {
    try {
      if (this.sdkAvailable) window.CrazyGames?.SDK.game.loadingStart();
    } catch {
      /* noop */
    }
  }

  loadingStop(): void {
    try {
      if (this.sdkAvailable) window.CrazyGames?.SDK.game.loadingStop();
    } catch {
      /* noop */
    }
  }

  gameplayStart(): void {
    if (this.isGameplayActive) return;
    this.isGameplayActive = true;
    try {
      if (this.sdkAvailable) window.CrazyGames?.SDK.game.gameplayStart();
    } catch {
      /* noop */
    }
  }

  gameplayStop(): void {
    if (!this.isGameplayActive) return;
    this.isGameplayActive = false;
    try {
      if (this.sdkAvailable) window.CrazyGames?.SDK.game.gameplayStop();
    } catch {
      /* noop */
    }
  }

  happytime(): void {
    try {
      if (this.sdkAvailable) window.CrazyGames?.SDK.game.happytime();
    } catch {
      /* noop */
    }
  }

  requestMidgameAd(callbacks: AdCallbacks): void {
    if (!this.sdkAvailable || !window.CrazyGames?.SDK?.ad) {
      callbacks.onComplete?.();
      return;
    }

    this.gameplayStop();
    try {
      window.CrazyGames.SDK.ad.requestAd('midgame', {
        adStarted: () => callbacks.onMute(true),
        adFinished: () => {
          callbacks.onMute(false);
          callbacks.onComplete?.();
        },
        adError: () => {
          callbacks.onMute(false);
          callbacks.onComplete?.();
        }
      });
    } catch {
      callbacks.onMute(false);
      callbacks.onComplete?.();
    }
  }

  requestRewardedAd(callbacks: AdCallbacks): void {
    if (!this.sdkAvailable || !window.CrazyGames?.SDK?.ad) {
      // Local / preview fallback: grant reward smoothly so testing works offline
      callbacks.onReward?.();
      callbacks.onComplete?.();
      return;
    }

    this.gameplayStop();
    try {
      window.CrazyGames.SDK.ad.requestAd('rewarded', {
        adStarted: () => callbacks.onMute(true),
        adFinished: () => {
          callbacks.onMute(false);
          callbacks.onReward?.();
          callbacks.onComplete?.();
        },
        adError: () => {
          callbacks.onMute(false);
          callbacks.onComplete?.();
        }
      });
    } catch {
      callbacks.onMute(false);
      callbacks.onComplete?.();
    }
  }

  saveData(key: string, value: string): void {
    try {
      if (this.sdkAvailable && window.CrazyGames?.SDK?.data) {
        window.CrazyGames.SDK.data.setItem(key, value);
      }
    } catch {
      /* noop */
    }
    try {
      localStorage.setItem(key, value);
    } catch {
      /* noop */
    }
  }

  loadData(key: string): string | null {
    try {
      if (this.sdkAvailable && window.CrazyGames?.SDK?.data) {
        const cloudVal = window.CrazyGames.SDK.data.getItem(key);
        if (cloudVal) return cloudVal;
      }
    } catch {
      /* noop */
    }
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
}

export const crazySDK = new CrazyGamesBridge();
