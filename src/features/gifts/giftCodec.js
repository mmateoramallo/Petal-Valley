import LZString from 'lz-string';
import {
  FLOWER_SPECIES,
  GIFT_LIMITS,
  RIBBON_OPTIONS,
  WRAPPING_OPTIONS,
} from '../../constants/gameConfig.js';
import {
  buildDefaultCompositionFromSummary,
  clampNum,
  summarizeFlowerCounts,
} from '../bouquet/bouquetEditorLogic.js';

const VALID_SPECIES = new Set(Object.keys(FLOWER_SPECIES));
const VALID_WRAPPINGS = new Set(WRAPPING_OPTIONS.map((w) => w.id));
const VALID_RIBBONS = new Set(RIBBON_OPTIONS.map((r) => r.id));

export const GIFT_FORMAT_V2 = 2;

function sanitizeText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

/**
 * Validates and normalizes both v1 (summary-only) and v2 (custom composition) gift payloads.
 */
export function validateGiftPayload(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'El formato del regalo no es válido.' };
  }

  if (raw.version !== 1 && raw.version !== GIFT_FORMAT_V2) {
    return {
      ok: false,
      error: 'Esta versión del enlace de regalo no es compatible.',
    };
  }

  let validatedItems = [];
  let flowersSummary = [];

  if (raw.version === GIFT_FORMAT_V2 && Array.isArray(raw.items)) {
    if (raw.items.length === 0 || raw.items.length > GIFT_LIMITS.maxTotalFlowers) {
      return {
        ok: false,
        error: `El ramo debe tener entre 1 y ${GIFT_LIMITS.maxTotalFlowers} flores.`,
      };
    }

    for (let idx = 0; idx < raw.items.length; idx++) {
      const it = raw.items[idx];
      if (!it || typeof it !== 'object' || !VALID_SPECIES.has(it.type)) {
        return { ok: false, error: 'Datos de flores inválidos en la composición.' };
      }

      const x = Number(it.x);
      const y = Number(it.y);
      const rotation = Number(it.rotation ?? 0);
      const scale = Number(it.scale ?? 1);
      const zIndex = Number(it.zIndex ?? idx + 1);

      if (
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        !Number.isFinite(rotation) ||
        !Number.isFinite(scale) ||
        !Number.isFinite(zIndex)
      ) {
        return { ok: false, error: 'Coordenadas de flores inválidas en el enlace.' };
      }

      validatedItems.push({
        uid: `gift-${idx}`,
        type: it.type,
        x: Number(clampNum(x, -0.85, 0.85).toFixed(2)),
        y: Number(clampNum(y, -0.85, 0.85).toFixed(2)),
        rotation: Math.round(clampNum(rotation, -45, 45)),
        scale: Number(clampNum(scale, 0.65, 1.4).toFixed(2)),
        zIndex: Math.round(clampNum(zIndex, 0, 100)),
      });
    }

    flowersSummary = summarizeFlowerCounts(validatedItems);
  } else {
    // Legacy v1 compatibility
    if (!Array.isArray(raw.flowers) || raw.flowers.length === 0) {
      return { ok: false, error: 'El ramo no contiene flores válidas.' };
    }

    const mergedFlowers = new Map();
    let totalCount = 0;

    for (const item of raw.flowers) {
      if (!item || typeof item !== 'object') {
        return { ok: false, error: 'Datos de flores inválidos en el enlace.' };
      }
      if (!VALID_SPECIES.has(item.type)) {
        return { ok: false, error: `Especie de flor desconocida: ${String(item.type)}` };
      }
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > GIFT_LIMITS.maxFlowersPerSpecies) {
        return { ok: false, error: 'Cantidad de flores fuera de los límites permitidos.' };
      }
      totalCount += qty;
      mergedFlowers.set(item.type, (mergedFlowers.get(item.type) || 0) + qty);
    }

    if (totalCount < 1 || totalCount > GIFT_LIMITS.maxTotalFlowers) {
      return {
        ok: false,
        error: `El ramo debe tener entre 1 y ${GIFT_LIMITS.maxTotalFlowers} flores.`,
      };
    }

    flowersSummary = Array.from(mergedFlowers.entries()).map(([type, quantity]) => ({
      type,
      quantity,
    }));
    validatedItems = buildDefaultCompositionFromSummary(flowersSummary);
  }

  const wrapping = VALID_WRAPPINGS.has(raw.wrapping) ? raw.wrapping : 'kraft';
  const ribbon = VALID_RIBBONS.has(raw.ribbon) ? raw.ribbon : 'white';

  const sender = sanitizeText(raw.sender, GIFT_LIMITS.maxSenderLength) || 'Un amigo';
  const recipient = sanitizeText(raw.recipient, GIFT_LIMITS.maxRecipientLength) || 'Ti';
  const message =
    sanitizeText(raw.message, GIFT_LIMITS.maxMessageLength) ||
    'Un pequeño ramo de Petal Valley para alegrar tu día.';

  return {
    ok: true,
    gift: {
      version: raw.version === 1 ? 1 : GIFT_FORMAT_V2,
      sender,
      recipient,
      message,
      flowers: flowersSummary,
      items: validatedItems,
      wrapping,
      ribbon,
    },
  };
}

/**
 * Compresses a validated gift (v2 when `items` provided, or v1) into `#/gift/...`.
 */
export function encodeGiftToHash(rawGift) {
  const version = Array.isArray(rawGift?.items) && rawGift.items.length > 0 ? GIFT_FORMAT_V2 : 1;
  const validated = validateGiftPayload({
    ...rawGift,
    version,
  });

  if (!validated.ok) {
    return { ok: false, error: validated.error };
  }

  const compactPayload =
    validated.gift.version === GIFT_FORMAT_V2
      ? {
          version: GIFT_FORMAT_V2,
          sender: validated.gift.sender,
          recipient: validated.gift.recipient,
          message: validated.gift.message,
          items: validated.gift.items.map(({ type, x, y, rotation, scale, zIndex }) => ({
            type,
            x,
            y,
            rotation,
            scale,
            zIndex,
          })),
          wrapping: validated.gift.wrapping,
          ribbon: validated.gift.ribbon,
        }
      : {
          version: 1,
          sender: validated.gift.sender,
          recipient: validated.gift.recipient,
          message: validated.gift.message,
          flowers: validated.gift.flowers,
          wrapping: validated.gift.wrapping,
          ribbon: validated.gift.ribbon,
        };

  const json = JSON.stringify(compactPayload);
  const compressed = LZString.compressToEncodedURIComponent(json);

  if (!compressed || compressed.length > GIFT_LIMITS.maxUrlEncodedLength) {
    return {
      ok: false,
      error: 'El regalo supera el tamaño máximo permitido para el enlace.',
    };
  }

  return {
    ok: true,
    encoded: compressed,
    hash: `#/gift/${compressed}`,
  };
}

export function decodeGiftFromEncoded(encoded) {
  if (!encoded || typeof encoded !== 'string') {
    return { ok: false, error: 'El enlace de regalo está vacío.' };
  }

  if (encoded.length > GIFT_LIMITS.maxUrlEncodedLength) {
    return { ok: false, error: 'El enlace de regalo es demasiado largo o fue alterado.' };
  }

  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) {
      return { ok: false, error: 'No se pudo leer el enlace de regalo. Puede estar incompleto.' };
    }
    const parsed = JSON.parse(json);
    return validateGiftPayload(parsed);
  } catch {
    return { ok: false, error: 'El enlace de regalo es inválido o está dañado.' };
  }
}

export function extractGiftTokenFromHash(hashString) {
  if (typeof hashString !== 'string') return null;
  const match = hashString.match(/^#\/gift\/([^?#]+)$/);
  return match ? match[1] : null;
}
