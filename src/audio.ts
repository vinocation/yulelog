import type { AudioStateSnapshot } from './types';

// Musical note frequencies (Hz) for gentle winter music-box arrangement
const N = {
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  Fs5: 739.99,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
} as const;

type ScoreStep = readonly [beats: number, notes: readonly number[], bass: number | null];

// Gentle looping winter music-box score:
// Part A: "We Wish You a Merry Christmas" (lullaby waltz in G major)
// Part B: "Silent Night" opening phrase (warm lullaby cadence in G major)
const BGM_SCORE: readonly [ScoreStep, ...ScoreStep[]] = [
  // --- We Wish You a Merry Christmas ---
  [1.0, [N.D5], null],
  [1.0, [N.G5, N.B4], N.G3],
  [0.5, [N.G5], null],
  [0.5, [N.A5], null],
  [0.5, [N.G5], null],
  [0.5, [N.Fs5], null],
  [1.0, [N.E5, N.C5], N.C4],
  [1.0, [N.E5], null],
  [1.0, [N.E5], null],

  [1.0, [N.A5, N.C5], N.A3],
  [0.5, [N.A5], null],
  [0.5, [N.B5], null],
  [0.5, [N.A5], null],
  [0.5, [N.G5], null],
  [1.0, [N.Fs5, N.D5], N.D4],
  [1.0, [N.D5], null],
  [1.0, [N.D5], null],

  [1.0, [N.B5, N.D5], N.G3],
  [0.5, [N.B5], null],
  [0.5, [N.C6], null],
  [0.5, [N.B5], null],
  [0.5, [N.A5], null],
  [1.0, [N.G5, N.B4], N.E4],
  [1.0, [N.E5], null],
  [0.5, [N.D5], null],
  [0.5, [N.D5], null],

  [1.0, [N.E5, N.C5], N.C4],
  [1.0, [N.A5, N.C5], N.D4],
  [1.0, [N.Fs5, N.D5], N.D4],
  [2.5, [N.G5, N.B4], N.G3],
  [1.5, [], null],

  // --- Silent Night (Stille Nacht) gentle winter bridge ---
  [1.5, [N.D5, N.B4], N.G3],
  [0.5, [N.E5], null],
  [1.0, [N.D5], null],
  [3.0, [N.B4, N.G4], N.G3],

  [1.5, [N.D5, N.B4], N.G3],
  [0.5, [N.E5], null],
  [1.0, [N.D5], null],
  [3.0, [N.B4, N.G4], N.G3],

  [2.0, [N.A5, N.Fs5], N.D4],
  [1.0, [N.A5], null],
  [3.0, [N.Fs5, N.D5], N.D4],

  [2.0, [N.G5, N.D5], N.G3],
  [1.0, [N.G5], null],
  [3.0, [N.D5, N.B4], N.G3],

  [2.0, [N.E5, N.C5], N.C4],
  [1.0, [N.E5], null],
  [1.5, [N.G5, N.C5], N.C4],
  [0.5, [N.Fs5], null],
  [1.0, [N.E5], null],
  [1.5, [N.D5, N.B4], N.G3],
  [0.5, [N.E5], null],
  [1.0, [N.D5], null],
  [3.0, [N.B4, N.G4], N.G3],

  [1.5, [N.A5, N.Fs5], N.D4],
  [0.5, [N.A5], null],
  [1.0, [N.C6, N.Fs5], N.D4],
  [1.5, [N.A5], null],
  [0.5, [N.Fs5], null],
  [1.0, [N.G5, N.B4], N.G3],
  [3.0, [N.B5, N.G5], N.G3],
  [2.0, [], null],
];

const CHIME_MELODY: readonly [number, ...number[]] = [
  N.D5, N.G5, N.G5, N.A5, N.G5, N.Fs5, N.E5, N.E5,
  N.E5, N.A5, N.A5, N.B5, N.A5, N.G5, N.Fs5, N.D5,
  N.D5, N.B5, N.B5, N.C6, N.B5, N.A5, N.G5, N.E5,
];

interface WebkitAudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

const GESTURE_EVENTS = ['pointerdown', 'click', 'keydown', 'touchstart'] as const;

/**
 * Pure Web Audio crystalline music-box synthesizer (continuous looping BGM + interactive SFX).
 */
export class MusicBoxAudio {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  public enabled = true;
  public isPlaying = false;
  public waitingGesture = false;
  public onStateChange: ((snapshot: AudioStateSnapshot) => void) | null = null;

  private bgmPausedByVisibility = false;
  private readonly beatSec = 0.56;
  private stepIndex = 0;
  private nextNoteTime = 0;
  private schedulerId: number | null = null;
  private melodyIndex = 0;
  private gestureAttached = false;
  private readonly boundUnlock: () => void;

  constructor() {
    this.boundUnlock = () => this.handleUserGesture();
  }

  private emitState(): void {
    this.onStateChange?.({
      enabled: this.enabled,
      isPlaying: this.isPlaying,
      waitingGesture: this.waitingGesture,
    });
  }

  private initGraph(): void {
    if (this.ctx) return;
    const AudioCtor = window.AudioContext ?? (window as WebkitAudioWindow).webkitAudioContext;
    if (!AudioCtor) return;

    const ctx = new AudioCtor();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);

    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.27;
    const echoFilter = ctx.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.value = 2350;
    const echoFeedback = ctx.createGain();
    echoFeedback.gain.value = 0.24;
    const echoWet = ctx.createGain();
    echoWet.gain.value = 0.3;

    delay.connect(echoFilter);
    echoFilter.connect(echoFeedback);
    echoFeedback.connect(delay);
    echoFilter.connect(echoWet);
    echoWet.connect(master);

    const bgmGain = ctx.createGain();
    bgmGain.gain.value = 0.68;
    bgmGain.connect(master);
    bgmGain.connect(delay);

    const sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.92;
    sfxGain.connect(master);
    sfxGain.connect(delay);

    this.bgmGain = bgmGain;
    this.sfxGain = sfxGain;
  }

  private attachGestureUnlock(): void {
    if (this.gestureAttached) return;
    this.gestureAttached = true;
    for (const evt of GESTURE_EVENTS) {
      window.addEventListener(evt, this.boundUnlock, { capture: true, passive: true });
    }
  }

  private detachGestureUnlock(): void {
    if (!this.gestureAttached) return;
    this.gestureAttached = false;
    for (const evt of GESTURE_EVENTS) {
      window.removeEventListener(evt, this.boundUnlock, { capture: true });
    }
  }

  private handleUserGesture(): void {
    if (!this.enabled) {
      this.detachGestureUnlock();
      return;
    }
    this.startBgm();
  }

  public startBgm(): void {
    if (!this.enabled) return;
    this.initGraph();
    if (!this.ctx) return;

    const beginLoop = (): void => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      this.waitingGesture = false;
      this.isPlaying = true;
      this.detachGestureUnlock();

      if (this.bgmGain) {
        const now = this.ctx.currentTime;
        this.bgmGain.gain.cancelScheduledValues(now);
        this.bgmGain.gain.setTargetAtTime(0.68, now, 0.14);
      }

      if (this.schedulerId === null) {
        this.nextNoteTime = this.ctx.currentTime + 0.08;
        this.schedulerId = window.setInterval(() => this.scheduleBgm(), 80);
        this.scheduleBgm();
      }
      this.emitState();
    };

    if (this.ctx.state === 'running') {
      beginLoop();
    } else {
      this.waitingGesture = true;
      this.attachGestureUnlock();
      this.emitState();
      this.ctx
        .resume()
        .then(() => {
          if (this.ctx && this.ctx.state === 'running') {
            beginLoop();
          }
        })
        .catch(() => {
          // Still waiting for user gesture
        });
    }
  }

  public stopBgm(): void {
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    this.isPlaying = false;
    this.waitingGesture = false;
    if (this.ctx && this.bgmGain) {
      const now = this.ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(0.0001, now, 0.08);
    }
    this.emitState();
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (this.enabled) {
      this.startBgm();
    } else {
      this.detachGestureUnlock();
      this.stopBgm();
    }
  }

  public toggle(): void {
    if (this.enabled && !this.isPlaying) {
      this.startBgm();
      return;
    }
    this.setEnabled(!this.enabled);
  }

  public handleVisibilityChange(hidden: boolean): void {
    if (hidden) {
      if (this.isPlaying) {
        this.bgmPausedByVisibility = true;
        if (this.schedulerId !== null) {
          window.clearInterval(this.schedulerId);
          this.schedulerId = null;
        }
        if (this.ctx && this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      }
    } else if (this.bgmPausedByVisibility && this.enabled) {
      this.bgmPausedByVisibility = false;
      this.startBgm();
    }
  }

  private scheduleBgm(): void {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running' || !this.bgmGain) return;
    const lookahead = 0.24;
    while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
      const step = BGM_SCORE[this.stepIndex % BGM_SCORE.length] ?? BGM_SCORE[0];
      const [beats, notes, bass] = step;
      const durSec = Math.max(0.45, beats * this.beatSec);
      const t = this.nextNoteTime;

      notes.forEach((freq, idx) => {
        const vol = idx === 0 ? 0.044 : 0.024;
        const tail = Math.min(2.2, durSec * 1.45 + 0.65);
        this.playVoice(freq, t + idx * 0.012, tail, vol, this.bgmGain!, true);
      });
      if (bass !== null) {
        this.playVoice(bass, t, Math.min(2.6, durSec * 1.6 + 0.8), 0.028, this.bgmGain, false);
      }

      this.nextNoteTime += beats * this.beatSec;
      this.stepIndex = (this.stepIndex + 1) % BGM_SCORE.length;
    }
  }

  private playVoice(
    freq: number,
    startTime: number,
    duration: number,
    volume: number,
    dest: GainNode,
    withMetallicTine: boolean,
  ): void {
    if (!this.ctx) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.011);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);

    if (withMetallicTine) {
      const overtone = ctx.createOscillator();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2.0, startTime);

      const overGain = ctx.createGain();
      overGain.gain.setValueAtTime(0.0001, startTime);
      overGain.gain.exponentialRampToValueAtTime(volume * 0.24, startTime + 0.007);
      overGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.42);

      overtone.connect(overGain);
      overGain.connect(dest);
      overtone.start(startTime);
      overtone.stop(startTime + duration * 0.46 + 0.04);
    }
  }

  public playTone(freq: number, delay = 0, duration = 1.25, volume = 0.068): void {
    if (!this.enabled) return;
    this.initGraph();
    if (!this.ctx) return;

    const trigger = (): void => {
      if (!this.enabled || !this.ctx || !this.sfxGain) return;
      const startTime = this.ctx.currentTime + delay;
      this.playVoice(freq, startTime, duration, volume, this.sfxGain, true);
    };

    if (this.ctx.state === 'running') {
      trigger();
    } else {
      this.ctx
        .resume()
        .then(() => {
          if (this.enabled && !this.isPlaying) this.startBgm();
          trigger();
        })
        .catch(() => {});
    }
  }

  public playChime(): void {
    const freq = CHIME_MELODY[this.melodyIndex % CHIME_MELODY.length] ?? CHIME_MELODY[0];
    this.melodyIndex += 1;
    this.playTone(freq, 0, 1.15, 0.052);
    this.playTone(freq * 1.5, 0.055, 0.78, 0.018);
  }

  public playUnwrapChord(): void {
    const chord = [N.D5, N.Fs5, N.A5, N.D6];
    chord.forEach((f, i) => this.playTone(f, i * 0.065, 1.45, 0.052));
  }

  public playSparkleCascade(): void {
    const notes = [N.D6, N.B5, N.A5, N.G5, N.C6, N.E6];
    notes.forEach((f, i) => this.playTone(f, i * 0.072, 1.15, 0.046));
  }
}
