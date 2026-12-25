export const MAX_PETALS = 999999;

export function sanitizePetals(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return 0;
  return Math.max(0, Math.min(MAX_PETALS, Math.floor(amount)));
}

export function addPetals(currentPetals = 0, delta = 0) {
  const before = sanitizePetals(currentPetals);
  const safeDelta =
    typeof delta === 'number' && Number.isFinite(delta) ? Math.max(0, Math.floor(delta)) : 0;
  const after = sanitizePetals(before + safeDelta);
  return {
    before,
    after,
    gained: after - before,
  };
}

export function formatPetals(amount = 0) {
  return `${sanitizePetals(amount).toLocaleString('es-AR')} Pétalos`;
}
