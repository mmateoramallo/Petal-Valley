import { GRAPHICS_PROFILES } from '../constants/gameConfig.js';

/**
 * Detects WebGL2 support (required by Three.js 0.187+) and hardware hints
 * without relying solely on userAgent. Properly releases the probe context.
 */
export function detectGraphicsCapabilities(env = {}) {
  const hasWindow = typeof window !== 'undefined';
  const hasDocument = typeof document !== 'undefined';

  let webgl2 = Boolean(env.webgl2);
  let webgl1 = Boolean(env.webgl1);

  if (env.webgl2 === undefined && hasDocument) {
    try {
      const canvas = document.createElement('canvas');
      const gl2 = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
      webgl2 = Boolean(gl2);
      if (gl2) {
        webgl1 = true;
        gl2.getExtension('WEBGL_lose_context')?.loseContext();
      } else {
        const gl1 =
          canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        webgl1 = Boolean(gl1);
        if (gl1) {
          gl1.getExtension('WEBGL_lose_context')?.loseContext();
        }
      }
    } catch {
      webgl2 = false;
      webgl1 = false;
    }
  }

  const cores =
    env.cores ??
    (typeof navigator !== 'undefined' && navigator.hardwareConcurrency
      ? navigator.hardwareConcurrency
      : 4);

  const memoryGb =
    env.memoryGb ??
    (typeof navigator !== 'undefined' && navigator.deviceMemory
      ? navigator.deviceMemory
      : 4);

  const isCoarsePointer =
    env.isCoarsePointer ??
    (hasWindow && typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false);

  const maxTouchPoints =
    env.maxTouchPoints ??
    (typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0);

  const isTouch = Boolean(isCoarsePointer || maxTouchPoints > 0);
  const pixelRatio =
    env.pixelRatio ?? (hasWindow ? window.devicePixelRatio || 1 : 1);

  return {
    webgl2,
    webgl1,
    // Three.js 0.187+ requires WebGL2
    hasWebGL: webgl2,
    cores,
    memoryGb,
    isTouch,
    pixelRatio,
  };
}

/**
 * Resolves 'auto' or an explicit profile name ('low' | 'medium' | 'high')
 * into a concrete graphics configuration object.
 */
export function resolveGraphicsProfile(selectedProfile, capabilities) {
  if (selectedProfile && selectedProfile !== 'auto' && GRAPHICS_PROFILES[selectedProfile]) {
    return GRAPHICS_PROFILES[selectedProfile];
  }

  const caps = capabilities || detectGraphicsCapabilities();

  if (!caps.webgl2 || caps.cores <= 2 || caps.memoryGb <= 2) {
    return GRAPHICS_PROFILES.low;
  }

  if (caps.isTouch || caps.cores <= 4 || caps.memoryGb <= 4) {
    return GRAPHICS_PROFILES.medium;
  }

  return GRAPHICS_PROFILES.high;
}

/**
 * Detects if the page is likely opened inside an embedded in-app browser
 * (WhatsApp, Instagram, Facebook) to offer a gentle tip if needed.
 */
export function isEmbeddedInAppBrowser(uaString) {
  const ua =
    uaString ?? (typeof navigator !== 'undefined' ? navigator.userAgent || '' : '');
  return /Instagram|FBAN|FBAV|WhatsApp|Line\/|MicroMessenger/i.test(ua);
}
