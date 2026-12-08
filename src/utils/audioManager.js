export const AUDIO_STORAGE_KEY = 'petal-valley-audio-v1';

const DEFAULT_PREFS = {
  musicVolume: 0.45,
  ambientVolume: 0.35,
  sfxVolume: 0.65,
  muted: false,
};

export function loadAudioPrefs(customStorage) {
  const storage =
    customStorage ||
    (typeof window !== 'undefined' && window.localStorage ? window.localStorage : null);
  if (!storage) return { ...DEFAULT_PREFS };

  try {
    const raw = storage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw);
    return {
      musicVolume:
        typeof parsed.musicVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.musicVolume))
          : DEFAULT_PREFS.musicVolume,
      ambientVolume:
        typeof parsed.ambientVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.ambientVolume))
          : DEFAULT_PREFS.ambientVolume,
      sfxVolume:
        typeof parsed.sfxVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.sfxVolume))
          : DEFAULT_PREFS.sfxVolume,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function saveAudioPrefs(prefs, customStorage) {
  const storage =
    customStorage ||
    (typeof window !== 'undefined' && window.localStorage ? window.localStorage : null);
  if (!storage) return false;
  try {
    storage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}

/**
 * Centralized procedural Web Audio manager independent of 2D/3D engines.
 * Unlocks only on explicit user gesture and preserves playback across mode switches.
 */
class CozyAudioManager {
  constructor() {
    this.ctx = null;
    this.prefs = loadAudioPrefs();
    this.unlocked = false;
    this.musicTimer = null;
    this.ambientTimer = null;
    this.noteIndex = 0;
    this.isPaused = false;
    this.listeners = new Set();
  }

  subscribe(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  notify() {
    this.listeners.forEach((cb) => cb({ ...this.prefs, unlocked: this.unlocked }));
  }

  getPrefs() {
    return { ...this.prefs };
  }

  setPrefs(partial) {
    this.prefs = { ...this.prefs, ...partial };
    saveAudioPrefs(this.prefs);
    this.notify();
  }

  unlock() {
    if (typeof window === 'undefined') return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    this.startLoops();
    this.notify();
    return true;
  }

  setTabPaused(paused) {
    this.isPaused = Boolean(paused);
    if (!this.ctx) return;
    if (this.isPaused && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    } else if (!this.isPaused && this.unlocked && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  startLoops() {
    if (this.musicTimer || !this.ctx) return;

    // Gentle cozy pentatonic melody loop (C major 9 / F major 7 feel)
    const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46];
    this.musicTimer = setInterval(() => {
      if (this.isPaused || this.prefs.muted || this.prefs.musicVolume <= 0.01) return;
      const freq = melody[this.noteIndex % melody.length];
      this.noteIndex += 1;
      this.playTone(freq, 0.9, 'sine', this.prefs.musicVolume * 0.08);
    }, 950);

    // Occasional gentle garden bird chirp
    this.ambientTimer = setInterval(() => {
      if (this.isPaused || this.prefs.muted || this.prefs.ambientVolume <= 0.01) return;
      if (Math.random() < 0.55) {
        this.playBirdChirp(this.prefs.ambientVolume * 0.07);
      }
    }, 3200);
  }

  playTone(freq, durationSec, type = 'sine', gainVal = 0.1) {
    if (!this.ctx || !this.unlocked || this.prefs.muted || gainVal <= 0) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  playBirdChirp(vol) {
    if (!this.ctx || !this.unlocked || this.prefs.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const base = 1850 + Math.random() * 500;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.28, now + 0.09);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playSfx(kind) {
    if (!this.ctx || !this.unlocked || this.prefs.muted) return;
    const v = this.prefs.sfxVolume;
    if (v <= 0.01) return;

    switch (kind) {
      case 'water':
        this.playTone(620, 0.14, 'sine', v * 0.12);
        setTimeout(() => this.playTone(780, 0.16, 'sine', v * 0.1), 70);
        break;
      case 'harvest':
        this.playTone(587.33, 0.15, 'triangle', v * 0.14);
        setTimeout(() => this.playTone(880, 0.22, 'triangle', v * 0.14), 80);
        break;
      case 'equip':
        this.playTone(420, 0.1, 'triangle', v * 0.12);
        break;
      case 'menu':
        this.playTone(520, 0.08, 'sine', v * 0.09);
        break;
      case 'paper':
        this.playTone(340, 0.09, 'triangle', v * 0.08);
        break;
      case 'bouquet':
      case 'giftOpen':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          setTimeout(() => this.playTone(f, 0.35, 'sine', v * 0.12), idx * 90);
        });
        break;
      case 'step':
        this.playTone(145, 0.06, 'triangle', v * 0.04);
        break;
      default:
        break;
    }
  }
}

export const audioManager = new CozyAudioManager();
