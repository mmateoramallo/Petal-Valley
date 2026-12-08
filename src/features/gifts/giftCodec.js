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

const SPECIES_LIST = Object.keys(FLOWER_SPECIES);
const VALID_SPECIES = new Set(SPECIES_LIST);
const VALID_WRAPPINGS = new Set(WRAPPING_OPTIONS.map((w) => w.id));
const VALID_RIBBONS = new Set(RIBBON_OPTIONS.map((r) => r.id));

export const GIFT_FORMAT_V2 = 2;
export const GIFT_FORMAT_V3 = 3;
const MAX_DECODED_JSON_LENGTH = 12000;

function sanitizeText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

/**
 * Validates and normalizes gift payloads across v1 (summary), v2 (object items),
 * and v3 (compact tuple items) formats. Treats all URL data as untrusted.
 */
export function validateGiftPayload(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'El formato del regalo no es válido.' };
  }

  const version = raw.v ?? raw.version;
  if (version !== 1 && version !== GIFT_FORMAT_V2 && version !== GIFT_FORMAT_V3) {
    return {
      ok: false,
      error: 'Esta versión del enlace de regalo no es compatible.',
    };
  }

  let validatedItems = [];
  let flowersSummary = [];

  if (version === GIFT_FORMAT_V3 && Array.isArray(raw.i)) {
    if (raw.i.length === 0 || raw.i.length > GIFT_LIMITS.maxTotalFlowers) {
      return {
        ok: false,
        error: `El ramo debe tener entre 1 y ${GIFT_LIMITS.maxTotalFlowers} flores.`,
      };
    }

    for (let idx = 0; idx < raw.i.length; idx++) {
      const tuple = raw.i[idx];
      if (!Array.isArray(tuple) || tuple.length < 6) {
        return { ok: false, error: 'Datos de flores inválidos en el enlace.' };
      }
      const species = SPECIES_LIST[tuple[0]];
      if (!species || !VALID_SPECIES.has(species)) {
        return { ok: false, error: 'Especie de flor desconocida en el enlace.' };
      }

      const x = Number(tuple[1]) / 100;
      const y = Number(tuple[2]) / 100;
      const rotation = Number(tuple[3]);
      const scale = Number(tuple[4]) / 100;
      const zIndex = Number(tuple[5]);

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
        type: species,
        x: Number(clampNum(x, -0.85, 0.85).toFixed(2)),
        y: Number(clampNum(y, -0.85, 0.85).toFixed(2)),
        rotation: Math.round(clampNum(rotation, -45, 45)),
        scale: Number(clampNum(scale, 0.65, 1.4).toFixed(2)),
        zIndex: Math.round(clampNum(zIndex, 0, 100)),
      });
    }

    flowersSummary = summarizeFlowerCounts(validatedItems);
  } else if (version === GIFT_FORMAT_V2 && Array.isArray(raw.items)) {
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

  const rawWrap = version === GIFT_FORMAT_V3 ? raw.w : raw.wrapping;
  const rawRibbon = version === GIFT_FORMAT_V3 ? raw.b : raw.ribbon;
  const rawSender = version === GIFT_FORMAT_V3 ? raw.s : raw.sender;
  const rawRecipient = version === GIFT_FORMAT_V3 ? raw.r : raw.recipient;
  const rawMessage = version === GIFT_FORMAT_V3 ? raw.m : raw.message;

  const wrapping = VALID_WRAPPINGS.has(rawWrap) ? rawWrap : 'kraft';
  const ribbon = VALID_RIBBONS.has(rawRibbon) ? rawRibbon : 'white';

  const sender = sanitizeText(rawSender, GIFT_LIMITS.maxSenderLength) || 'Un amigo';
  const recipient = sanitizeText(rawRecipient, GIFT_LIMITS.maxRecipientLength) || 'Ti';
  const message =
    sanitizeText(rawMessage, GIFT_LIMITS.maxMessageLength) ||
    'Un pequeño ramo de Petal Valley para alegrar tu día.';

  return {
    ok: true,
    gift: {
      version,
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
 * Compresses a validated gift into a URL-safe LZString fragment (`#/gift/...`).
 * Uses compact v3 tuple encoding when `items` are present, keeping even 30-flower
 * bouquets short and shareable across WhatsApp, Instagram, and iMessage.
 */
export function encodeGiftToHash(rawGift) {
  const hasCustomItems = Array.isArray(rawGift?.items) && rawGift.items.length > 0;

  const validated = validateGiftPayload(
    hasCustomItems
      ? { ...rawGift, version: GIFT_FORMAT_V2 }
      : { ...rawGift, version: 1 }
  );

  if (!validated.ok) {
    return { ok: false, error: validated.error };
  }

  const payload = hasCustomItems
    ? {
        v: GIFT_FORMAT_V3,
        s: validated.gift.sender,
        r: validated.gift.recipient,
        m: validated.gift.message,
        w: validated.gift.wrapping,
        b: validated.gift.ribbon,
        i: validated.gift.items.map((it) => [
          SPECIES_LIST.indexOf(it.type),
          Math.round(it.x * 100),
          Math.round(it.y * 100),
          it.rotation,
          Math.round(it.scale * 100),
          it.zIndex,
        ]),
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

  const json = JSON.stringify(payload);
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
    if (!json || json.length > MAX_DECODED_JSON_LENGTH) {
      return { ok: false, error: 'No se pudo leer el enlace de regalo. Puede estar incompleto o dañado.' };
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
