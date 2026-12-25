export const AUDIO_STORAGE_KEY = 'petal-valley-audio-v1';

const DEFAULT_PREFS = {
  musicVolume: 0.5,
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
 * Designed for Safari iOS, Chrome iOS, Android, and Desktop:
 * - Creates & resumes a single AudioContext directly inside an explicit user gesture.
 * - Plays a 1-sample silent buffer synchronously during unlock to wake iOS WebKit audio hardware.
 * - Handles `suspended`, `running`, `interrupted`, and `closed` states cleanly.
 * - Uses dedicated master/music/ambient/sfx GainNodes.
 */
class CozyAudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.ambientGain = null;
    this.sfxGain = null;

    this.prefs = loadAudioPrefs();
    this.unlocked = false;
    this.musicActive = false;
    this.musicTimer = null;
    this.ambientTimer = null;
    this.noteIndex = 0;
    this.isPaused = false;
    this.currentZone = 'greenhouse';
    this.lastResumeResult = 'none';
    this.lastError = null;
    this.listeners = new Set();
  }

  subscribe(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  notify() {
    const snap = this.getStatus();
    this.listeners.forEach((cb) => cb(snap));
  }

  getPrefs() {
    return { ...this.prefs };
  }

  getStatus() {
    const contextState = this.ctx ? this.ctx.state : 'uninitialized';
    const needsUnlock =
      !this.prefs.muted &&
      (!this.unlocked || contextState === 'suspended' || contextState === 'interrupted');

    return {
      ...this.prefs,
      unlocked: this.unlocked,
      contextState,
      needsUnlock,
      musicActive: this.musicActive && !this.prefs.muted && contextState === 'running',
      lastResumeResult: this.lastResumeResult,
      lastError: this.lastError,
    };
  }

  applyGainLevels() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const masterVal = this.prefs.muted ? 0 : 1;
    this.masterGain.gain.setTargetAtTime(masterVal, now, 0.03);
    this.musicGain.gain.setTargetAtTime(this.prefs.musicVolume, now, 0.03);
    this.ambientGain.gain.setTargetAtTime(this.prefs.ambientVolume, now, 0.03);
    this.sfxGain.gain.setTargetAtTime(this.prefs.sfxVolume, now, 0.03);
  }

  setPrefs(partial) {
    this.prefs = { ...this.prefs, ...partial };
    saveAudioPrefs(this.prefs);
    this.applyGainLevels();
    this.notify();
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (this.ctx && this.ctx.state !== 'closed') {
      return this.ctx;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      this.lastError = 'Web Audio API no soportada en este navegador.';
      this.notify();
      return null;
    }

    try {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      const music = ctx.createGain();
      const ambient = ctx.createGain();
      const sfx = ctx.createGain();

      music.connect(master);
      ambient.connect(master);
      sfx.connect(master);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = master;
      this.musicGain = music;
      this.ambientGain = ambient;
      this.sfxGain = sfx;

      this.applyGainLevels();

      ctx.onstatechange = () => {
        if (ctx.state === 'running') {
          this.unlocked = true;
          this.lastError = null;
        }
        this.notify();
      };

      return ctx;
    } catch (err) {
      this.lastError = err?.message || 'Error al inicializar AudioContext.';
      this.notify();
      return null;
    }
  }

  /**
   * Must be called directly inside a user gesture handler (click / pointerdown / touchend).
   */
  unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    try {
      // Synchronous 1-sample silent buffer kick required by iOS WebKit to engage audio hardware
      const buffer = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.start(0);
    } catch (err) {
      this.lastError = err?.message || 'Error en desbloqueo silencioso.';
    }

    if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
      this.lastResumeResult = 'pending';
      try {
        const res = ctx.resume();
        if (res && typeof res.then === 'function') {
          res
            .then(() => {
              this.unlocked = true;
              this.lastResumeResult = `ok (${ctx.state})`;
              this.lastError = null;
              this.startLoops();
              this.notify();
            })
            .catch((err) => {
              this.lastResumeResult = 'error';
              this.lastError = err?.message || 'No se pudo reanudar el audio.';
              this.notify();
            });
        }
      } catch (err) {
        this.lastResumeResult = 'error';
        this.lastError = err?.message || 'Error llamando a resume().';
      }
    } else if (ctx.state === 'running') {
      this.unlocked = true;
      this.lastResumeResult = 'ok (running)';
      this.lastError = null;
    }

    this.unlocked = true;
    this.isPaused = false;
    this.applyGainLevels();
    this.startLoops();
    // Play the very first gentle note immediately within the gesture if unmuted
    if (!this.prefs.muted && this.prefs.musicVolume > 0.01 && ctx.state === 'running') {
      this.playMusicNote(523.25);
    }
    this.notify();
    return true;
  }

  /**
   * Quick toggle for HUD button:
   * - If audio needs unlock/resume, unlocks & unmutes.
   * - Otherwise toggles muted state cleanly.
   */
  toggleQuickMute() {
    const status = this.getStatus();
    if (status.needsUnlock) {
      this.unlock();
      if (this.prefs.muted) {
        this.setPrefs({ muted: false });
      }
      this.playSfx('menu');
      return;
    }

    if (this.prefs.muted) {
      this.setPrefs({ muted: false });
      this.unlock();
      this.playSfx('menu');
    } else {
      this.setPrefs({ muted: true });
    }
  }

  setTabPaused(paused) {
    this.isPaused = Boolean(paused);
    if (!this.ctx) return;

    if (this.isPaused && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    } else if (
      !this.isPaused &&
      this.unlocked &&
      !this.prefs.muted &&
      (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted')
    ) {
      this.ctx
        .resume()
        .then(() => {
          this.lastResumeResult = `recovered (${this.ctx.state})`;
          this.notify();
        })
        .catch(() => {
          // On iOS, returning from background may require a new tap; HUD button will show `Activar`
          this.lastResumeResult = 'needs-gesture';
          this.notify();
        });
    }
    this.notify();
  }

  startLoops() {
    if (this.musicTimer || !this.ctx) return;
    this.musicActive = true;

    // Warm cozy botanical arpeggio (C major 9 -> F major 7 -> G6 -> Em7)
    const melody = [
      523.25, 659.25, 783.99, 987.77,
      698.46, 880.0, 659.25, 587.33,
      440.0, 523.25, 659.25, 783.99,
      587.33, 659.25, 523.25, 392.0,
    ];

    this.musicTimer = setInterval(() => {
      if (
        !this.ctx ||
        this.ctx.state !== 'running' ||
        this.isPaused ||
        this.prefs.muted ||
        this.prefs.musicVolume <= 0.01
      ) {
        return;
      }
      const freq = melody[this.noteIndex % melody.length];
      this.noteIndex += 1;
      this.playMusicNote(freq);
    }, 920);

    this.ambientTimer = setInterval(() => {
      if (
        !this.ctx ||
        this.ctx.state !== 'running' ||
        this.isPaused ||
        this.prefs.muted ||
        this.prefs.ambientVolume <= 0.01
      ) {
        return;
      }
      if (this.currentZone === 'village_garden') {
        if (Math.random() < 0.72) this.playBirdChirp();
        if (Math.random() < 0.45) this.playFountainDrop();
      } else if (this.currentZone === 'botanical_market') {
        // Calm warm indoor atmosphere with occasional soft breeze chime
        if (Math.random() < 0.25) this.playSoftChime();
      } else if (Math.random() < 0.55) {
        this.playBirdChirp();
      }
    }, 3400);
  }

  setZoneAmbience(zoneId = 'greenhouse') {
    this.currentZone = zoneId;
  }

  playFountainDrop() {
    if (!this.ctx || !this.ambientGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    const base = 760 + Math.random() * 240;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.18, now + 0.12);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.06, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(env);
    env.connect(this.ambientGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playSoftChime() {
    if (!this.ctx || !this.ambientGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1046.5, now);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.05, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    osc.connect(env);
    env.connect(this.ambientGain);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  playMusicNote(freq) {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    // Warm kalimba-like fundamental (triangle) + soft harmonic (sine)
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.16, now + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

    osc.connect(env);
    env.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 0.98);
  }

  playBirdChirp() {
    if (!this.ctx || !this.ambientGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    const base = 1850 + Math.random() * 480;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.26, now + 0.09);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.11, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(env);
    env.connect(this.ambientGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playSfxTone(freq, durationSec, type = 'sine', peak = 0.2) {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running' || this.prefs.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  playSfx(kind) {
    if (!this.ctx || !this.unlocked || this.prefs.muted || this.prefs.sfxVolume <= 0.01) {
      return;
    }
    if (this.ctx.state !== 'running') return;

    switch (kind) {
      case 'water':
        this.playSfxTone(620, 0.14, 'sine', 0.22);
        setTimeout(() => this.playSfxTone(780, 0.16, 'sine', 0.18), 70);
        break;
      case 'harvest':
        this.playSfxTone(587.33, 0.15, 'triangle', 0.24);
        setTimeout(() => this.playSfxTone(880, 0.22, 'triangle', 0.24), 80);
        break;
      case 'equip':
        this.playSfxTone(420, 0.1, 'triangle', 0.2);
        break;
      case 'menu':
        this.playSfxTone(520, 0.08, 'sine', 0.16);
        break;
      case 'paper':
        this.playSfxTone(340, 0.09, 'triangle', 0.15);
        break;
      case 'letterOpen':
        this.playSfxTone(420, 0.08, 'triangle', 0.14);
        setTimeout(() => this.playSfxTone(560, 0.11, 'sine', 0.14), 60);
        break;
      case 'orderAccept':
        this.playSfxTone(523.25, 0.12, 'triangle', 0.18);
        setTimeout(() => this.playSfxTone(659.25, 0.18, 'triangle', 0.18), 85);
        break;
      case 'orderDeliver':
      case 'bouquet':
      case 'giftOpen':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          setTimeout(() => this.playSfxTone(f, 0.35, 'sine', 0.2), idx * 90);
        });
        break;
      case 'levelUp':
        [587.33, 739.99, 880, 1174.66].forEach((f, idx) => {
          setTimeout(() => this.playSfxTone(f, 0.32, 'triangle', 0.2), idx * 95);
        });
        break;
      case 'marketBuy':
        this.playSfxTone(659.25, 0.12, 'triangle', 0.2);
        setTimeout(() => this.playSfxTone(880, 0.18, 'sine', 0.2), 75);
        break;
      case 'unlock':
        [523.25, 659.25, 987.77, 1318.5].forEach((f, idx) => {
          setTimeout(() => this.playSfxTone(f, 0.28, 'sine', 0.18), idx * 80);
        });
        break;
      case 'doorTransition':
        this.playSfxTone(320, 0.12, 'triangle', 0.14);
        setTimeout(() => this.playSfxTone(440, 0.14, 'sine', 0.14), 70);
        break;
      case 'shopBell':
        this.playSfxTone(1174.66, 0.28, 'sine', 0.16);
        setTimeout(() => this.playSfxTone(1567.98, 0.36, 'sine', 0.14), 95);
        break;
      case 'npcGreet':
        this.playSfxTone(493.88, 0.11, 'sine', 0.15);
        setTimeout(() => this.playSfxTone(659.25, 0.16, 'triangle', 0.15), 75);
        break;
      case 'step':
        this.playSfxTone(145, 0.06, 'triangle', 0.07);
        break;
      default:
        break;
    }
  }
}

export const audioManager = new CozyAudioManager();
