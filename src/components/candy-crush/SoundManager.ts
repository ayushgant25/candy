class SoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  constructor() {
    // AudioContext will be initialized on first user interaction due to browser policies
  }

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  private playTone(
    freqs: number[],
    durations: number[],
    type: OscillatorType = 'sine',
    gainValues: number[] = [0.1, 0]
  ) {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = type;
    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    // Schedule frequencies
    let timeAccumulator = now;
    if (freqs.length === 1) {
      osc.frequency.setValueAtTime(freqs[0], now);
    } else {
      freqs.forEach((freq, idx) => {
        osc.frequency.setValueAtTime(freq, timeAccumulator);
        if (idx > 0 && durations[idx - 1]) {
          timeAccumulator += durations[idx - 1];
        }
      });
    }

    // Schedule gain
    gainNode.gain.setValueAtTime(gainValues[0], now);
    const totalDuration = durations.reduce((a, b) => a + b, 0);
    gainNode.gain.exponentialRampToValueAtTime(Math.max(gainValues[1], 0.0001), now + totalDuration);

    osc.start(now);
    osc.stop(now + totalDuration);
  }

  public playSwap() {
    // Swap: slide from 300Hz to 600Hz in 0.1s
    this.playTone([300, 600], [0.1], 'triangle', [0.15, 0.01]);
  }

  public playMatch() {
    // Match: a cheerful major triad quick arpeggio (C5 -> E5 -> G5)
    this.playTone([523.25, 659.25, 783.99], [0.06, 0.06, 0.08], 'sine', [0.12, 0.01]);
  }

  public playSpecial() {
    // Special Candy: sparkling sweep up and down
    this.playTone([600, 1200, 800, 1600], [0.08, 0.08, 0.08, 0.12], 'triangle', [0.2, 0.01]);
  }

  public playCascade(comboCount: number) {
    // Pitch gets higher with higher combos
    const baseFreq = 440 * Math.pow(1.15, comboCount);
    this.playTone([baseFreq, baseFreq * 1.25, baseFreq * 1.5], [0.08, 0.08, 0.12], 'sine', [0.15, 0.01]);
  }

  public playCandyExplode() {
    // Explosion sound synthesized with noise or deep square wave
    this.playTone([180, 80, 30], [0.1, 0.1, 0.15], 'sawtooth', [0.25, 0.001]);
  }

  public playVictory() {
    // Victory fanfare arpeggio: C5 -> E5 -> G5 -> C6 -> E6 -> G6 -> C7
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98, 2093.00];
    const durs = [0.08, 0.08, 0.08, 0.08, 0.08, 0.08, 0.4];
    this.playTone(notes, durs, 'sine', [0.2, 0.001]);
  }

  public playDefeat() {
    // Defeat: descending sad notes
    const notes = [392.00, 349.23, 311.13, 261.63];
    const durs = [0.15, 0.15, 0.15, 0.45];
    this.playTone(notes, durs, 'sawtooth', [0.2, 0.001]);
  }
}

export const soundManager = new SoundManager();
