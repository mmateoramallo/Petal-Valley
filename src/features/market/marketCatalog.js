/**
 * Catálogo centralizado del Mercado Botánico de Amelia.
 * Todos los precios, niveles y desbloqueos permanentes se configuran aquí.
 */

export const MARKET_CATEGORIES = [
  { id: 'seeds', label: 'Semillas', icon: '🌱' },
  { id: 'tools', label: 'Herramientas', icon: '🚿' },
  { id: 'stationery', label: 'Papelería', icon: '🎀' },
];

export const MARKET_CATALOG = [
  // === SEMILLAS ===
  {
    id: 'seed_peony',
    category: 'seeds',
    unlockType: 'species',
    targetId: 'peony',
    name: 'Semillas de Peonía Rosa',
    locationHint: 'Invernadero (entrada)',
    description:
      'Desbloquea permanentemente la Peonía Rosa (Paeonia lactiflora) y habilita dos macetas soleadas junto a la entrada.',
    price: 250,
    requiredLevel: 1,
    accentColor: '#f2a4b8',
  },
  {
    id: 'seed_hydrangea',
    category: 'seeds',
    unlockType: 'species',
    targetId: 'hydrangea',
    name: 'Semillas de Hortensia Azul',
    locationHint: 'Invernadero (entrada)',
    description:
      'Desbloquea permanentemente la Hortensia Azul (Hydrangea macrophylla) y habilita dos macetas junto a la entrada.',
    price: 350,
    requiredLevel: 3,
    accentColor: '#7da8e3',
  },
  {
    id: 'seed_cosmos',
    category: 'seeds',
    unlockType: 'species',
    targetId: 'cosmos',
    name: 'Semillas de Cosmos Rosado',
    locationHint: 'Jardín de Colección',
    description:
      'Desbloquea el Cosmos Rosado (Cosmos bipinnatus) en el Jardín de Colección.',
    price: 280,
    requiredLevel: 2,
    accentColor: '#f08ca8',
  },
  {
    id: 'seed_gypsophila',
    category: 'seeds',
    unlockType: 'species',
    targetId: 'gypsophila',
    name: 'Semillas de Gypsophila Blanca',
    locationHint: 'Jardín de Colección',
    description:
      'Nube ligera de flores blancas de relleno (Gypsophila paniculata) en el Jardín de Colección.',
    price: 350,
    requiredLevel: 3,
    accentColor: '#fffdf7',
  },
  {
    id: 'seed_iris',
    category: 'seeds',
    unlockType: 'species',
    targetId: 'iris',
    name: 'Semillas de Iris Violeta',
    locationHint: 'Jardín de Colección',
    description:
      'Desbloquea el Iris Violeta (Iris germanica) en los canteros del Jardín de Colección.',
    price: 420,
    requiredLevel: 4,
    accentColor: '#7d5ac7',
  },
  {
    id: 'seed_dahlia',
    category: 'seeds',
    unlockType: 'species',
    targetId: 'dahlia',
    name: 'Semillas de Dalia Coral',
    locationHint: 'Jardín de Colección',
    description:
      'Desbloquea la Dalia Coral (Dahlia pinnata) de simetría cálida en el Jardín de Colección.',
    price: 500,
    requiredLevel: 5,
    accentColor: '#eb6c54',
  },
  {
    id: 'seed_orchid',
    category: 'seeds',
    unlockType: 'species',
    targetId: 'orchid',
    name: 'Semillas de Orquídea Violeta',
    locationHint: 'Jardín de Colección',
    description:
      'Desbloquea la Orquídea Violeta (Phalaenopsis) en el Jardín de Colección.',
    price: 650,
    requiredLevel: 7,
    accentColor: '#b06bd4',
  },
  {
    id: 'seed_forget_me_not',
    category: 'seeds',
    unlockType: 'species',
    targetId: 'forget_me_not',
    name: 'Semillas de Nomeolvides',
    locationHint: 'Jardín de Colección',
    description:
      'Racimos azul cielo de relleno (Myosotis sylvatica) en el Jardín de Colección.',
    price: 750,
    requiredLevel: 8,
    accentColor: '#6ea8e8',
  },
  {
    id: 'seed_midnight_rose',
    category: 'seeds',
    unlockType: 'species',
    targetId: 'midnight_rose',
    name: 'Semillas de Rosa de Medianoche',
    locationHint: 'Jardín de Colección',
    description:
      'Elegante rosa púrpura-carmesí (Rosa hybrida) cultivada en el Jardín de Colección.',
    price: 950,
    requiredLevel: 10,
    accentColor: '#4a2348',
  },
  {
    id: 'seed_cherry_blossom',
    category: 'seeds',
    unlockType: 'species',
    targetId: 'cherry_blossom',
    name: 'Brote de Cerezo Ornamental',
    locationHint: 'Jardín de Colección',
    description:
      'Habilita cerezos ornamentales (Prunus serrulata) en el Jardín de Colección para recolectar ramitas florales.',
    price: 1200,
    requiredLevel: 12,
    accentColor: '#f7bfd0',
  },

  // === HERRAMIENTAS ===
  {
    id: 'tool_copper_can',
    category: 'tools',
    unlockType: 'tool',
    targetId: 'copper_can',
    name: 'Regadera de Cobre',
    description:
      'Herramienta artesanal en cobre tibio. Riega hasta 3 plantas cercanas elegibles en una sola acción.',
    price: 300,
    requiredLevel: 2,
    accentColor: '#c97b49',
  },
  {
    id: 'tool_botanical_can',
    category: 'tools',
    unlockType: 'tool',
    targetId: 'botanical_can',
    name: 'Regadera Botánica',
    description:
      'Regadera de maestra florista con roseta ancha. Hidrata hasta 5 plantas cercanas en una sola acción.',
    price: 650,
    requiredLevel: 5,
    accentColor: '#3f7a5c',
  },

  // === PAPELERÍA ===
  {
    id: 'wrap_vintage_floral',
    category: 'stationery',
    unlockType: 'wrapping',
    targetId: 'vintage_floral',
    name: 'Papel Floral Vintage',
    description:
      'Papel crema artesanal decorado con delicados motivos botánicos prensados para el Taller Botánico.',
    price: 80,
    requiredLevel: 1,
    accentColor: '#e8d5b5',
  },
  {
    id: 'ribbon_silk_sage',
    category: 'stationery',
    unlockType: 'ribbon',
    targetId: 'silk_sage',
    name: 'Cinta de Seda Verde Salvia',
    description:
      'Cinta suave con brillo satinado en verde salvia natural para realzar cualquier ramo.',
    price: 60,
    requiredLevel: 1,
    accentColor: '#8ab082',
  },
  {
    id: 'ribbon_silk_lavender',
    category: 'stationery',
    unlockType: 'ribbon',
    targetId: 'silk_lavender',
    name: 'Cinta de Seda Lavanda',
    description:
      'Lazo de seda en tono lavanda suave, ideal para composiciones aromáticas y románticas.',
    price: 90,
    requiredLevel: 2,
    accentColor: '#a88bd1',
  },
  {
    id: 'wrap_celestial',
    category: 'stationery',
    unlockType: 'wrapping',
    targetId: 'celestial',
    name: 'Papel Celestial',
    description:
      'Envoltorio azul noche con sutiles destellos dorados y estrellados para regalos inolvidables.',
    price: 150,
    requiredLevel: 3,
    accentColor: '#2c3d63',
  },
  {
    id: 'wrap_watercolor',
    category: 'stationery',
    unlockType: 'wrapping',
    targetId: 'watercolor',
    name: 'Papel de Acuarela Botánica',
    description:
      'Papel artístico en tonos pasteles pintados a la acuarela con trazos suaves de hojas.',
    price: 180,
    requiredLevel: 4,
    accentColor: '#b7d4be',
  },
  {
    id: 'ribbon_silk_gold',
    category: 'stationery',
    unlockType: 'ribbon',
    targetId: 'silk_gold',
    name: 'Cinta de Seda Dorada',
    description:
      'Cinta festiva de seda dorada con reflejo cálido para celebraciones y momentos especiales.',
    price: 120,
    requiredLevel: 4,
    accentColor: '#e8b948',
  },
];

const PRODUCT_BY_ID = Object.fromEntries(MARKET_CATALOG.map((p) => [p.id, p]));

export function getMarketProductById(productId) {
  return PRODUCT_BY_ID[productId] || null;
}

export function getMarketProductsByCategory(categoryId) {
  return MARKET_CATALOG.filter((p) => p.category === categoryId);
}
