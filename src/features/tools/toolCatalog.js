/**
 * Catálogo extensible de herramientas de riego de Petal Valley 2.0.
 */
export const WATERING_TOOLS = {
  basic_can: {
    id: 'basic_can',
    name: 'Regadera clásica',
    shortName: 'Clásica',
    description: 'Tu regadera artesanal de siempre. Hidrata una planta con cuidado.',
    maxTargets: 1,
    radius: 0,
    unlockable: false,
    bodyColor: '#67946c',
    trimColor: '#c97a4b',
    accentColor: '#d89262',
    handleColor: '#58805c',
    particleColor: '#76c7f0',
  },
  copper_can: {
    id: 'copper_can',
    name: 'Regadera de cobre',
    shortName: 'Cobre',
    description: 'Forjada en cobre tibio. Riega hasta 3 plantas cercanas en una sola acción.',
    maxTargets: 3,
    radius: 1.55,
    unlockable: true,
    bodyColor: '#c97b49',
    trimColor: '#e8b44c',
    accentColor: '#f2cc72',
    handleColor: '#9e5a31',
    particleColor: '#7fd4f5',
  },
  botanical_can: {
    id: 'botanical_can',
    name: 'Regadera botánica',
    shortName: 'Botánica',
    description: 'Obra maestra con roseta amplia. Hidrata hasta 5 plantas cercanas a la vez.',
    maxTargets: 5,
    radius: 2.25,
    unlockable: true,
    bodyColor: '#3f7a5c',
    trimColor: '#e5b84b',
    accentColor: '#f7df8b',
    handleColor: '#2e5c45',
    particleColor: '#8ee3d5',
  },
};

export const WATERING_TOOL_IDS = Object.keys(WATERING_TOOLS);

export function getWateringTool(toolId = 'basic_can') {
  return WATERING_TOOLS[toolId] || WATERING_TOOLS.basic_can;
}
