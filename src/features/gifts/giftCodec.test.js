import { describe, expect, it } from 'vitest';
import {
  decodeGiftFromEncoded,
  encodeGiftToHash,
  extractGiftTokenFromHash,
  GIFT_FORMAT_V2,
  validateGiftPayload,
} from './giftCodec.js';

describe('giftCodec', () => {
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

  it('rejects invalid, empty, or unknown-species gift tokens', () => {
    expect(decodeGiftFromEncoded('').ok).toBe(false);
    expect(decodeGiftFromEncoded('invalid-token-123').ok).toBe(false);

    const badSpecies = encodeGiftToHash({
      sender: 'A',
      recipient: 'B',
      message: 'Hola',
      flowers: [{ type: 'orchid', quantity: 1 }],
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

  it('encodes and decodes v2 custom composition including red_spider_lily', () => {
    const encoded = encodeGiftToHash({
      sender: 'Mateo',
      recipient: 'Lucía',
      message: 'Diseño único para ti',
      items: [
        { type: 'red_spider_lily', x: -0.3, y: 0.1, rotation: -15, scale: 1.15, zIndex: 2 },
        { type: 'rose', x: 0.25, y: -0.2, rotation: 18, scale: 0.9, zIndex: 1 },
      ],
      wrapping: 'sage',
      ribbon: 'coral',
    });

    expect(encoded.ok).toBe(true);
    const decoded = decodeGiftFromEncoded(encoded.encoded);
    expect(decoded.ok).toBe(true);
    expect(decoded.gift.version).toBe(GIFT_FORMAT_V2);
    expect(decoded.gift.items).toHaveLength(2);
    expect(decoded.gift.items[0].type).toBe('red_spider_lily');
    expect(decoded.gift.items[0].rotation).toBe(-15);
  });

  it('maintains backward compatibility with legacy v1 payloads', () => {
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
  });
});
