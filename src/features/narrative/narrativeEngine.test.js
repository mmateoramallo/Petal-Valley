import { describe, expect, it } from 'vitest';
import {
  FLOWER_COLOR_LABELS,
  FLOWER_SPECIES,
  RIBBON_OPTIONS,
  WRAPPING_OPTIONS,
} from '../../constants/gameConfig.js';
import { CHARACTER_EXPRESSIONS, CHARACTER_IDS } from '../characters/characterCatalog.js';
import {
  ALL_NARRATIVE_CHAPTERS,
  getAvailableNarrativeChapters,
  getChapterById,
  getCharacterChapters,
  getCharacterStoryProgress,
  getNextAvailableChapterForCharacter,
  isChapterUnlocked,
  WELCOME_BOARD_LETTER,
} from './narrativeEngine.js';

describe('narrativeEngine & 20-chapter story integrity', () => {
  it('contains exactly 20 chapters (4 per character) using only valid catalog species, wrappings, ribbons, and color tags', () => {
    expect(ALL_NARRATIVE_CHAPTERS).toHaveLength(20);

    const validSpecies = new Set(Object.keys(FLOWER_SPECIES));
    const validWrappings = new Set(WRAPPING_OPTIONS.map((w) => w.id));
    const validRibbons = new Set(RIBBON_OPTIONS.map((r) => r.id));
    const validColors = new Set(Object.keys(FLOWER_COLOR_LABELS));
    const seenIds = new Set();

    for (const charId of CHARACTER_IDS) {
      const chapters = getCharacterChapters(charId);
      expect(chapters).toHaveLength(4);

      chapters.forEach((ch, idx) => {
        expect(ch.characterId).toBe(charId);
        expect(ch.chapterNumber).toBe(idx + 1);
        expect(seenIds.has(ch.chapterId)).toBe(false);
        seenIds.add(ch.chapterId);

        expect(ch.title.length).toBeGreaterThan(2);
        expect(ch.letterText.length).toBeGreaterThan(40);
        expect(CHARACTER_EXPRESSIONS).toContain(ch.acceptDialogue.expression);
        expect(CHARACTER_EXPRESSIONS).toContain(ch.deliveryDialogue.expression);
        expect(ch.rewards.petals).toBeGreaterThan(0);
        expect(ch.rewards.xp).toBeGreaterThan(0);
        expect(ch.rewards.affinity).toBeGreaterThan(0);

        const req = ch.requirements;
        if (req.exactSpecies) {
          for (const [sp, qty] of Object.entries(req.exactSpecies)) {
            expect(validSpecies.has(sp)).toBe(true);
            expect(qty).toBeGreaterThan(0);
          }
        }
        if (req.minSpecies) {
          for (const [sp, qty] of Object.entries(req.minSpecies)) {
            expect(validSpecies.has(sp)).toBe(true);
            expect(qty).toBeGreaterThan(0);
          }
        }
        if (req.wrapping) {
          const list = Array.isArray(req.wrapping) ? req.wrapping : [req.wrapping];
          list.forEach((w) => expect(validWrappings.has(w)).toBe(true));
        }
        if (req.ribbon) {
          const list = Array.isArray(req.ribbon) ? req.ribbon : [req.ribbon];
          list.forEach((r) => expect(validRibbons.has(r)).toBe(true));
        }
        if (req.colorTags) {
          req.colorTags.tags.forEach((tag) => expect(validColors.has(tag)).toBe(true));
        }

        if (idx === 0) {
          expect(ch.requiredPreviousChapters).toEqual([]);
        } else {
          expect(ch.requiredPreviousChapters).toContain(chapters[idx - 1].chapterId);
        }

        if (idx < 3) {
          expect(ch.nextChapterId).toBe(chapters[idx + 1].chapterId);
        } else {
          expect(ch.nextChapterId).toBeNull();
        }
      });
    }

    expect(WELCOME_BOARD_LETTER.text.length).toBeGreaterThan(50);
  });

  it('unlocks chapters strictly in sequence, respects minLevel, and prevents replaying completed chapters', () => {
    const initial = getAvailableNarrativeChapters([], 1);
    expect(initial.map((c) => c.chapterId)).toEqual([
      'elena_ch1',
      'oliver_ch1',
      'violeta_ch1',
      'arthur_ch1',
      'clara_ch1',
    ]);

    const elenaCh1 = getChapterById('elena_ch1');
    const elenaCh2 = getChapterById('elena_ch2');
    const elenaCh3 = getChapterById('elena_ch3');

    expect(isChapterUnlocked(elenaCh2, [], 1)).toBe(false);
    expect(isChapterUnlocked(elenaCh1, ['elena_ch1'], 1)).toBe(false);
    expect(isChapterUnlocked(elenaCh2, ['elena_ch1'], 1)).toBe(true);

    // Chapter 3 requires level 2
    expect(isChapterUnlocked(elenaCh3, ['elena_ch1', 'elena_ch2'], 1)).toBe(false);
    expect(isChapterUnlocked(elenaCh3, ['elena_ch1', 'elena_ch2'], 2)).toBe(true);

    const nextAfterCh1 = getNextAvailableChapterForCharacter('elena', ['elena_ch1'], 1);
    expect(nextAfterCh1?.chapterId).toBe('elena_ch2');

    const progress = getCharacterStoryProgress('elena', ['elena_ch1', 'elena_ch2']);
    expect(progress.completedCount).toBe(2);
    expect(progress.totalCount).toBe(4);
    expect(progress.isArcComplete).toBe(false);
    expect(progress.completedChapters.map((c) => c.chapterId)).toEqual(['elena_ch1', 'elena_ch2']);
  });
});
