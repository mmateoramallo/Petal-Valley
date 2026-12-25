# Recursos Gráficos, Especificaciones y Licencias — Petal Valley

## 1. Estado artístico y transparencia (Fase 4.1)

Todos los recursos incluidos en el repositorio son **100% originales** (licencia propia del proyecto, libres de derechos de terceros y sin activos extraídos de *Stardew Valley*, *Minecraft*, *Habbo Hotel* u otros juegos comerciales).

- **Recursos externos vectoriales/pixel-art cargados desde `public/assets/`** mediante `src/game2d/assetLoader2D.js`:
  - `public/assets/tilesets/wood_floor.svg` — Resolución lógica `32×32` (escalado `64×64`), punto de anclaje `(0, 0)`. Tablones cálidos de roble sin ruido aleatorio.
  - `public/assets/tilesets/meadow_grass.svg` — Resolución lógica `48×48` (escalado `96×96`), punto de anclaje `(0, 0)`. Césped botánico suave con tréboles y pequeñas margaritas.
  - `public/assets/objects/tree_canopy.svg` — `40×48` px (`80×96`), anclaje `(0.5, 0.88)`. Árbol frondoso multicapa con sombra proyectada.
  - `public/assets/objects/watering_station.svg` — `32×34` px (`64×68`), anclaje `(0.5, 0.82)`. Estación/pedestal de madera accesible en el pasillo derecho `(x=4.18, z=2.25)`.
  - `public/assets/objects/watering_can.svg` — `32×32` px (`64×64`), anclaje `(0.5, 0.80)`. Regadera verde salvia con bordes y roseta de cobre.
  - `public/assets/objects/workbench_2d.svg` — `72×38` px (`144×76`), anclaje `(0.5, 0.82)`. Mesa artesanal de ramos con tapete, tijeras, rollos de papel, cintas y jarrón.
  - `public/assets/objects/shelf_botanical.svg` — `22×68` px (`44×136`), anclaje `(0.5, 0.85)`. Estantería vertical con macetas de terracota, cerámica y enredaderas.
  - `public/assets/objects/hanging_vine.svg` — `28×26` px (`56×52`), anclaje `(0.5, 0.10)`. Maceta colgante con hiedra para el muro norte del invernadero.
  - `public/assets/bouquet/ceramic_vase.svg` — `240×260` px, anclaje central. Jarrón de cerámica esmaltada con asas y banda botánica.

- **Spritesheets generados en `Canvas` con paleta artesanal controlada** (provisionales de alta cohesión, listos para sustituirse por PNGs de artista pixel art):
  - `src/game2d/characterSpritesheet.js` — Frame base `32×44` px (renderizado a `60×82` px), anclaje inferior-central `(0.5, 0.92)`.
  - `src/game2d/pixelSprites2D.js` (`getFlowerSprite2D`) — Frame base `28×36` px (renderizado a `44×54` px), anclaje inferior-central `(0.5, 0.94)`, 6 especies × 4 etapas.

- **Ilustraciones botánicas del Taller de Ramos y Regalos**:
  - `src/features/bouquet/FloralIllustration.jsx` — Vectores botánicos detallados (`viewBox="0 0 100 155"`, fondo transparente, tallo completo, nervaduras y sombreado multicapa) compartidos entre catálogo, jarrón, ramo envuelto y `GiftView.jsx`.

---

## 2. Especificación técnica para producción artística externa (PNG / SVG)

Si un ilustrador o artista pixel art desea reemplazar los recursos actuales por arte final hecho a mano sin tocar la lógica del juego, debe respetar las siguientes medidas y puntos de anclaje:

| Archivo destino sugerido | Dimensiones base | Formato | Punto de anclaje | Contenido / Frames requeridos |
| :--- | :--- | :--- | :--- | :--- |
| `public/assets/tilesets/wood_floor.png` | `64×64` px | PNG/SVG | `(0, 0)` | Tile repetible (`seamless`) de tablones cálidos. |
| `public/assets/tilesets/meadow_grass.png` | `96×96` px | PNG/SVG | `(0, 0)` | Tile repetible de jardín exterior sin ruido de 1px. |
| `public/assets/characters/gardener_sheet.png` | `32×44` px por frame | PNG transparente | `(0.5, 0.92)` | Filas por acción: `idle` (4 dirs × 4f), `walk` (4 dirs × 4f), `walk_can` (4 dirs × 4f), `equip` (4f), `water` (6f), `harvest` (6f), `hold_bouquet` (4f). |
| `public/assets/flowers/<species>_sheet.png` | `28×36` px por etapa | PNG transparente | `(0.5, 0.94)` | 4 columnas horizontales: `sprout`, `growing`, `bud`, `mature` para `rose`, `tulip`, `daisy`, `sunflower`, `lavender`, `red_spider_lily`. |
| `public/assets/objects/watering_station.png` | `64×68` px | PNG/SVG | `(0.5, 0.82)` | Mesa auxiliar de herramientas. |
| `public/assets/objects/watering_can.png` | `64×64` px | PNG/SVG | `(0.5, 0.80)` | Regadera independiente. |
| `public/assets/objects/workbench_2d.png` | `144×76` px | PNG/SVG | `(0.5, 0.82)` | Mesa de taller floral. |
| `public/assets/bouquet/<species>.svg` | `200×310` px (`100:155`) | SVG/PNG transp. | Tallo en `(0.5, 0.96)` | Ilustración botánica de tallo completo para el Taller de Ramos. |


---

## 3. Recursos añadidos en Fase 6 (Petal Valley 2.0)

- `public/assets/objects/order_board_2d.svg` — `48×44` lógico (`96×88` px), anclaje `(0.5, 0.85)`. Tablón artesanal de madera con cartas, sobres, sellos de lacre y enredadera botánica.
- `public/assets/characters/npcs/<id>_<expression>.svg` — `32×32` lógico (`64×64` px), 15 retratos originales pixel art para `elena`, `oliver`, `violeta`, `arthur` y `clara` × `neutral`, `happy`, `emotional`.
- `public/assets/characters/npcs/manifest.json` — Metadatos versionados de resolución, formato y rutas para reemplazar o ampliar expresiones sin modificar la lógica narrativa.


---

## 4. Recursos añadidos en Fase 7 (Mercado Botánico y nuevas especies)

- `public/assets/objects/botanical_market_2d.svg` — `56×48` lógico (`112×96` px), anclaje `(0.5, 0.85)`. Puesto artesanal con toldo verde salvia/crema, sobres de semillas, regadera de cobre y rollos de papel.
- `public/assets/characters/npcs/amelia_{neutral,happy,emotional}.svg` — 3 retratos originales pixel art `32×32` lógico (`64×64` px) para Amelia, registrados en `manifest.json`.
- Arte completo para `peony` y `hydrangea` en `pixelTextures.js` (3D), `pixelSprites2D.js` (2D), `PixelFlowerIcon.jsx` (inventario/HUD) y `FloralIllustration.jsx` (Taller Botánico y `GiftView`).


## Recursos originales incorporados en Fase 8
- **Señalización en madera procedural (`src/game/materials/signTextures.js`)**: texturas `CanvasTexture` originales en memoria para `← Invernadero`, `Mercado Botánico →`, `Petal Valley`, `Mercado Botánico` y `Mercado de Amelia`.
- **Spritesheets 2D de habitantes (`src/game2d/residentSpritesheet.js` y `src/game2d/ameliaSpritesheet.js`)**: frames `32×44` generados proceduralmente con estética pixel art original para Elena, Oliver, Violeta, Arthur, Clara y Amelia.
- **Modelos 3D volumétricos (`src/game/objects/StylizedNpc3D.jsx`, `ValleyResidents3D.jsx`, `HeldBouquet3D.jsx`)**: geometrías low-poly originales con materiales mates cálidos.
- **Audio procedural (`src/utils/audioManager.js`)**: ambientación diferenciada por zona y SFX `doorTransition`, `shopBell` y `npcGreet` sin activos externos con derechos de terceros.
