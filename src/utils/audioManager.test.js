import { describe, expect, it } from 'vitest';
import {
  AUDIO_STORAGE_KEY,
  loadAudioPrefs,
  saveAudioPrefs,
} from './audioManager.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  };
}

describe('audioManager preferences persistence', () => {
  it('saves, loads, and clamps audio preferences', () => {
    const storage = createMemoryStorage();
    saveAudioPrefs(
      { musicVolume: 0.7, ambientVolume: 0.2, sfxVolume: 0.9, muted: true },
      storage
    );
    const loaded = loadAudioPrefs(storage);
    expect(loaded).toEqual({
      musicVolume: 0.7,
      ambientVolume: 0.2,
      sfxVolume: 0.9,
      muted: true,
    });
  });

  it('recovers safely from corrupted storage', () => {
    const storage = createMemoryStorage();
    storage.setItem(AUDIO_STORAGE_KEY, 'not-valid-json');
    const loaded = loadAudioPrefs(storage);
    expect(loaded.muted).toBe(false);
    expect(loaded.musicVolume).toBeGreaterThan(0);
  });
});
