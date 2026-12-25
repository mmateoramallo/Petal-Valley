import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FLOWER_SPECIES } from '../../constants/gameConfig.js';
import {
  addAffinityPoints,
  AFFINITY_TIERS,
  createInitialAffinityMap,
  getAffinityProgress,
  getAffinityTier,
} from './characterAffinity.js';
import {
  CHARACTER_CATALOG,
  CHARACTER_EXPRESSIONS,
  CHARACTER_IDS,
  getAllCharacters,
  getCharacterById,
  getCharacterPortrait,
} from './characterCatalog.js';
import {
  buildDialogueLine,
  getCharacterTip,
  getRecurringGreeting,
  getRecurringThankYou,
} from './dialogueEngine.js';

describe('characterCatalog, affinity & dialogueEngine', () => {
  it('defines the 5 original characters with valid favorite flowers and 3 portrait expressions', () => {
    expect(CHARACTER_IDS).toEqual(['elena', 'oliver', 'violeta', 'arthur', 'clara']);
    const all = getAllCharacters();
    expect(all).toHaveLength(5);

    const validSpecies = new Set(Object.keys(FLOWER_SPECIES));
    for (const char of all) {
      expect(char.name.length).toBeGreaterThan(0);
      expect(char.epithet.length).toBeGreaterThan(0);
      expect(char.bio.length).toBeGreaterThan(30);
      expect(char.favoriteFlowers.length).toBeGreaterThanOrEqual(2);
      for (const sp of char.favoriteFlowers) {
        expect(validSpecies.has(sp)).toBe(true);
      }

      for (const expr of CHARACTER_EXPRESSIONS) {
        const relPath = getCharacterPortrait(char.id, expr);
        expect(relPath).toBe(`./assets/characters/npcs/${char.id}_${expr}.svg`);
        const absPath = path.resolve(process.cwd(), 'public', relPath.replace('./', ''));
        expect(fs.existsSync(absPath)).toBe(true);
      }
    }

    expect(getCharacterById('unknown')).toBeNull();
    expect(getCharacterPortrait('elena', 'nonexistent')).toBe(
      CHARACTER_CATALOG.elena.portraits.neutral
    );
  });

  it('tracks affinity tiers and progression without exceeding cap', () => {
    const map = createInitialAffinityMap();
    expect(Object.keys(map)).toEqual(CHARACTER_IDS);
    expect(map.elena).toBe(0);

    expect(getAffinityTier(0).id).toBe(AFFINITY_TIERS[0].id);
    expect(getAffinityTier(25).id).toBe('regular_customer');
    expect(getAffinityTier(60).id).toBe('friendship');
    expect(getAffinityTier(100).id).toBe('trusted_friend');

    const gained = addAffinityPoints(20, 10);
    expect(gained.after).toBe(30);
    expect(gained.tierUp).toBe(true);
    expect(gained.tierAfter.id).toBe('regular_customer');

    const prog = getAffinityProgress(30);
    expect(prog.tier.id).toBe('regular_customer');
    expect(prog.nextTier.id).toBe('friendship');
    expect(prog.pointsToNext).toBe(30);
  });

  it('produces contextual dialogues, recurring greetings, thanks, and botanical tips', () => {
    const line = buildDialogueLine('elena', 'Gracias por las flores.', 'emotional');
    expect(line.speakerName).toBe('Elena');
    expect(line.portrait).toContain('elena_emotional.svg');

    expect(getRecurringGreeting('oliver', 1).length).toBeGreaterThan(10);
    const trustedThanks = getRecurringThankYou('arthur', 0, 110);
    expect(trustedThanks).toContain('invernadero');

    expect(getCharacterTip('arthur', 0)).toBeTruthy();
    expect(getCharacterTip('violeta', 0)).toBeTruthy();
    expect(getCharacterTip('elena', 0)).toBeNull();
  });
});
