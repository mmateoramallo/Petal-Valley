import { describe, expect, it } from 'vitest';
import {
  decodeGiftFromEncoded,
  encodeGiftToHash,
  extractGiftTokenFromHash,
  GIFT_FORMAT_V2,
  GIFT_FORMAT_V3,
  validateGiftPayload,
} from './giftCodec.js';

describe('giftCodec (v1, v2, and compact v3)', () => {
  it('encodes and decodes a bouquet with accents and emojis', () => {
    const payload = {
      sender: 'Mateo 🌱',
      recipient: 'Sofía 💖',
      message: '¡Feliz día! Un ramo con cariño desde Petal Valley 💐🌸',
      flowers: [
        { type: 'rose', quantity: 3 },
        { type: 'lavender', quantity: 2 },
      ],
      wrapping: 'pink',
      ribbon: 'gold',
    };

    const encoded = encodeGiftToHash(payload);
    expect(encoded.ok).toBe(true);
    expect(encoded.hash.startsWith('#/gift/')).toBe(true);

    const token = extractGiftTokenFromHash(encoded.hash);
    expect(token).toBe(encoded.encoded);

    const decoded = decodeGiftFromEncoded(token);
    expect(decoded.ok).toBe(true);
    expect(decoded.gift.sender).toBe('Mateo 🌱');
    expect(decoded.gift.recipient).toBe('Sofía 💖');
    expect(decoded.gift.message).toBe('¡Feliz día! Un ramo con cariño desde Petal Valley 💐🌸');
    expect(decoded.gift.flowers).toEqual([
      { type: 'rose', quantity: 3 },
      { type: 'lavender', quantity: 2 },
    ]);
  });

  it('rejects invalid, empty, oversized, or unknown-species gift tokens', () => {
    expect(decodeGiftFromEncoded('').ok).toBe(false);
    expect(decodeGiftFromEncoded('invalid-token-123').ok).toBe(false);
    expect(decodeGiftFromEncoded('A'.repeat(2500)).ok).toBe(false);

    const badSpecies = encodeGiftToHash({
      sender: 'A',
      recipient: 'B',
      message: 'Hola',
      flowers: [{ type: 'venus_flytrap', quantity: 1 }],
    });
    expect(badSpecies.ok).toBe(false);
  });

  it('rejects quantities exceeding limits', () => {
    const tooMany = encodeGiftToHash({
      sender: 'A',
      recipient: 'B',
      message: 'Hola',
      flowers: [{ type: 'rose', quantity: 99 }],
    });
    expect(tooMany.ok).toBe(false);
  });

  it('encodes custom compositions in compact v3 including red_spider_lily and keeps max 30-flower URLs short', () => {
    const speciesList = ['rose', 'tulip', 'daisy', 'sunflower', 'lavender', 'red_spider_lily'];
    const maxItems = Array.from({ length: 30 }, (_, idx) => ({
      type: speciesList[idx % speciesList.length],
      x: Number((((idx % 7) - 3) * 0.22).toFixed(2)),
      y: Number((((idx % 5) - 2) * 0.25).toFixed(2)),
      rotation: ((idx % 9) - 4) * 9,
      scale: Number((0.8 + (idx % 4) * 0.12).toFixed(2)),
      zIndex: idx + 1,
    }));

    const maxMessage =
      '¡Feliz cumpleaños, Sofía! 🌸✨ Cultivé cada una de estas 30 flores en Petal Valley pensando en ti. Espero que este ramo digital llene tu día de calma, sol, alegría y mucho cariño. Gracias por compartir tantos momentos inolvidables juntos. 💐';

    const encoded = encodeGiftToHash({
      sender: 'Mateo González de Petal Valley',
      recipient: 'Sofía Martínez',
      message: maxMessage.slice(0, 240),
      items: maxItems,
      wrapping: 'sage',
      ribbon: 'coral',
    });

    expect(encoded.ok).toBe(true);
    expect(encoded.encoded.length).toBeLessThan(1000);

    const decoded = decodeGiftFromEncoded(encoded.encoded);
    expect(decoded.ok).toBe(true);
    expect(decoded.gift.version).toBe(GIFT_FORMAT_V3);
    expect(decoded.gift.items).toHaveLength(30);
    expect(decoded.gift.items[5].type).toBe('red_spider_lily');
  });

  it('maintains backward compatibility with legacy v1 and v2 payloads', () => {
    const v1 = validateGiftPayload({
      version: 1,
      sender: 'Ana',
      recipient: 'Leo',
      message: 'Hola',
      flowers: [{ type: 'tulip', quantity: 2 }],
      wrapping: 'kraft',
      ribbon: 'white',
    });
    expect(v1.ok).toBe(true);
    expect(v1.gift.items).toHaveLength(2);

    const v2 = validateGiftPayload({
      version: GIFT_FORMAT_V2,
      sender: 'Mateo',
      recipient: 'Lucía',
      message: 'Diseño v2',
      items: [
        { type: 'red_spider_lily', x: -0.3, y: 0.1, rotation: -15, scale: 1.15, zIndex: 2 },
      ],
      wrapping: 'pink',
      ribbon: 'gold',
    });
    expect(v2.ok).toBe(true);
    expect(v2.gift.items[0].type).toBe('red_spider_lily');
  });

  it('supports chrysanthemum & white_lily while preserving legacy v3 species indices 0..5', () => {
    const encoded = encodeGiftToHash({
      sender: 'Mateo',
      recipient: 'Sofía',
      message: 'Con crisantemos y lirios blancos',
      items: [
        { type: 'chrysanthemum', x: -0.25, y: 0.05, rotation: -12, scale: 1.05, zIndex: 1 },
        { type: 'white_lily', x: 0.25, y: -0.1, rotation: 14, scale: 1.1, zIndex: 2 },
      ],
      wrapping: 'cream',
      ribbon: 'sage',
    });
    expect(encoded.ok).toBe(true);

    const decoded = decodeGiftFromEncoded(encoded.encoded);
    expect(decoded.ok).toBe(true);
    expect(decoded.gift.items.map((i) => i.type)).toEqual(['chrysanthemum', 'white_lily']);

    // Verify indices 0..5 still decode to the exact original 6 species
    const legacyV3 = validateGiftPayload({
      v: GIFT_FORMAT_V3,
      s: 'A',
      r: 'B',
      m: 'Test',
      w: 'pink',
      b: 'white',
      i: [
        [0, 0, 0, 0, 100, 1],
        [1, 0, 0, 0, 100, 2],
        [2, 0, 0, 0, 100, 3],
        [3, 0, 0, 0, 100, 4],
        [4, 0, 0, 0, 100, 5],
        [5, 0, 0, 0, 100, 6],
      ],
    });
    expect(legacyV3.ok).toBe(true);
    expect(legacyV3.gift.items.map((i) => i.type)).toEqual([
      'rose',
      'tulip',
      'daisy',
      'sunflower',
      'lavender',
      'red_spider_lily',
    ]);
  });

  it('encodes & decodes Phase 7 peony, hydrangea, exclusive wrappings & silk ribbons while preserving indices 0..7', () => {
    const encoded = encodeGiftToHash({
      sender: 'Amelia',
      recipient: 'Visitante',
      message: 'Un ramo con peonías, hortensias y papel celestial',
      items: [
        { type: 'peony', x: -0.2, y: 0.05, rotation: -8, scale: 1.05, zIndex: 1 },
        { type: 'hydrangea', x: 0.22, y: -0.04, rotation: 10, scale: 1.08, zIndex: 2 },
      ],
      wrapping: 'celestial',
      ribbon: 'silk_gold',
    });
    expect(encoded.ok).toBe(true);

    const decoded = decodeGiftFromEncoded(encoded.encoded);
    expect(decoded.ok).toBe(true);
    expect(decoded.gift.items.map((i) => i.type)).toEqual(['peony', 'hydrangea']);
    expect(decoded.gift.wrapping).toBe('celestial');
    expect(decoded.gift.ribbon).toBe('silk_gold');
  });
});
