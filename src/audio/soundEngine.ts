type MuteSource = 'platform' | 'ad' | 'focus';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private userMuted = false;
  // Each source can mute independently; audio plays only when nothing is blocking it.
  private muteSources: Record<MuteSource, boolean> = {
    platform: false, // CrazyGames platform mute setting (takes priority over everything)
    ad: false,       // while a CrazyGames ad is playing
    focus: false     // tab hidden / window blurred
  };

  private isBlocked(): boolean {
    return this.userMuted || this.muteSources.platform || this.muteSources.ad || this.muteSources.focus;
  }

  private ensureContext(): AudioContext | null {
    if (this.isBlocked()) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private syncContext(): void {
    if (!this.ctx) return;
    if (this.isBlocked()) {
      if (this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
    } else if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  /** True when audio is silenced by the player's toggle or by the platform setting. */
  isMuted(): boolean {
    return this.userMuted || this.muteSources.platform;
  }

  toggleMute(): boolean {
    this.userMuted = !this.userMuted;
    this.syncContext();
    return this.userMuted;
  }

  setMute(source: MuteSource, muted: boolean): void {
    this.muteSources[source] = muted;
    this.syncContext();
  }

  playLaunch(power: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 180 + power * 260;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.9, now + 0.11);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playImpact(velocity: number, isBumper = false): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const clamped = Math.min(Math.max(velocity / 14, 0.15), 1);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isBumper ? 'sine' : 'triangle';
    const freq = isBumper ? 340 + clamped * 320 : 140 + clamped * 220;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(isBumper ? freq * 1.4 : freq * 0.55, now + 0.12);
    gain.gain.setValueAtTime(0.22 * clamped, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playGlassShatter(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [1100, 1480, 1920, 2400];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f + Math.random() * 200, now + idx * 0.015);
      osc.frequency.exponentialRampToValueAtTime(f * 0.6, now + 0.18 + idx * 0.02);
      gain.gain.setValueAtTime(0.09, now + idx * 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2 + idx * 0.02);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.015);
      osc.stop(now + 0.22 + idx * 0.02);
    });
  }

  playPortal(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  playWin(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = now + i * 0.09;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }

  playFail(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.28);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }
}

export const soundEngine = new SoundEngine();
