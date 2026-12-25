/**
 * External 2D Asset Catalog & Asynchronous Loader.
 * Loads sprites and tilesets from `public/assets/...` so any asset can be replaced
 * by external PNG/SVG artwork without modifying game logic.
 */
export const ASSET_MANIFEST_2D = {
  woodFloor: {
    url: './assets/tilesets/wood_floor.svg',
    width: 64,
    height: 64,
    anchor: [0, 0],
  },
  meadowGrass: {
    url: './assets/tilesets/meadow_grass.svg',
    width: 96,
    height: 96,
    anchor: [0, 0],
  },
  treeCanopy: {
    url: './assets/objects/tree_canopy.svg',
    width: 80,
    height: 96,
    anchor: [0.5, 0.88],
  },
  wateringStation: {
    url: './assets/objects/watering_station.svg',
    width: 64,
    height: 68,
    anchor: [0.5, 0.82],
  },
  wateringCan: {
    url: './assets/objects/watering_can.svg',
    width: 64,
    height: 64,
    anchor: [0.5, 0.8],
  },
  workbench: {
    url: './assets/objects/workbench_2d.svg',
    width: 144,
    height: 76,
    anchor: [0.5, 0.82],
  },
  shelfBotanical: {
    url: './assets/objects/shelf_botanical.svg',
    width: 44,
    height: 136,
    anchor: [0.5, 0.85],
  },
  hangingVine: {
    url: './assets/objects/hanging_vine.svg',
    width: 56,
    height: 52,
    anchor: [0.5, 0.1],
  },
  orderBoard: {
    url: './assets/objects/order_board_2d.svg',
    width: 96,
    height: 88,
    anchor: [0.5, 0.85],
  },
  botanicalMarket: {
    url: './assets/objects/botanical_market_2d.svg',
    width: 112,
    height: 96,
    anchor: [0.5, 0.85],
  },
  greenhouseExterior: {
    url: './assets/objects/greenhouse_exterior_2d.svg',
    width: 192,
    height: 128,
    anchor: [0.5, 0.88],
  },
  marketExterior: {
    url: './assets/objects/market_exterior_2d.svg',
    width: 176,
    height: 128,
    anchor: [0.5, 0.88],
  },
  plazaFountain: {
    url: './assets/objects/fountain_2d.svg',
    width: 96,
    height: 88,
    anchor: [0.5, 0.72],
  },
};

const loadedImages = new Map();
let preloadPromise = null;

export function getLoadedAsset2D(key) {
  return loadedImages.get(key) || null;
}

export function preloadAssets2D() {
  if (typeof Image === 'undefined') {
    return Promise.resolve(loadedImages);
  }
  if (preloadPromise) return preloadPromise;

  const entries = Object.entries(ASSET_MANIFEST_2D);
  preloadPromise = Promise.all(
    entries.map(
      ([key, meta]) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            loadedImages.set(key, img);
            resolve();
          };
          img.onerror = () => {
            // Keep null so fallback procedural sprite can still render safely
            resolve();
          };
          img.src = meta.url;
        })
    )
  ).then(() => loadedImages);

  return preloadPromise;
}
