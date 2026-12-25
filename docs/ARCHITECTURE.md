# Arquitectura Técnica — Petal Valley

## Módulos añadidos o extendidos en Fase 4

- `src/game2d/assetLoader2D.js`: Catálogo y cargador asíncrono de sprites y tilesets externos ubicados en `public/assets/` (`ASSET_MANIFEST_2D`).
- `src/game2d/characterSpritesheet.js`: Spritesheet multi-frame `32×44` (`idle`, `walk`, `equip`, `water`, `harvest` con exhibición de la especie exacta recolectada, `hold_bouquet`, `craft`).
- `src/game2d/pixelSprites2D.js`: Sprites detallados `28×36` para las 6 especies × 4 etapas e integración con los recursos externos cargados.
- `src/game2d/world2dInteractions.js`: Selección contextual con prioridad direccional y soporte de toque/clic directo (`findTappedInteractable2D`).
- `src/features/bouquet/FloralIllustration.jsx`: Ilustraciones botánicas vectoriales de tallo completo (`100×155`) compartidas entre el Taller Botánico y `GiftView.jsx`.
- `src/features/bouquet/bouquetEditorLogic.js`: Lógica pura de composición individual (`x`, `y`, `rotation`, `scale`, `zIndex`), límites de inventario, ordenamiento de profundidad y soporte de deshacer/rehacer.
- `src/features/gifts/giftCodec.js`: Formato v2 (`version: 2`) con posiciones/rotaciones/escalas/zIndex individuales, validación estricta y conversión automática de enlaces v1.
- `src/features/inventory/storage.js`: Migración segura de partidas guardadas v1 sin reiniciar el progreso del usuario al incorporar `red_spider_lily`.


## Módulos añadidos o extendidos en Fase 6 (Petal Valley 2.0)

- `src/features/characters/`: Catálogo de 5 personajes (`characterCatalog.js`), afinidad (`characterAffinity.js`) y motor de diálogos (`dialogueEngine.js`).
- `src/features/narrative/`: 20 capítulos narrativos en archivos separados (`elenaStory.js`, `oliverStory.js`, `violetaStory.js`, `arthurStory.js`, `claraStory.js`) y motor de desbloqueo secuencial (`narrativeEngine.js`).
- `src/features/orders/`: Validación objetiva flexible (`orderValidation.js`), generador narrativo + recurrente (`orderGenerator.js`), cálculo de recompensas (`orderRewards.js`) y servicio atómico de entrega (`orderService.js`).
- `src/features/progression/`: Configuración de curva XP y rangos (`progressionConfig.js`), sistema de niveles (`levelSystem.js`), economía de Pétalos (`economy.js`) y persistencia versionada `petal-valley-progression-v2` con migración segura desde v1.0 (`progressionStorage.js`).
- `src/features/journal/journalLogic.js`: Construcción sin spoilers del **Diario del valle**.
- `src/stores/useProgressionStore.js`: Estado Zustand independiente del modo gráfico para pedidos, Pétalos, XP, afinidad y cartas.
- `src/game/objects/OrderBoard.jsx` y `public/assets/objects/order_board_2d.svg`: Tablón físico artesanal **Cartas del valle** ubicado en `X = -2.95, Z = -4.70` en 3D y 2D con colisionador `{ minX: -3.65, maxX: -2.25, minZ: -5.05, maxZ: -4.35 }`.
- `src/components/ui/`: `OrderBoardModal.jsx`, `OrderCard.jsx`, `OrderRequirements.jsx`, `OrderCompletionModal.jsx`, `CharacterPortrait.jsx`, `CharacterDialogue.jsx`, `JournalModal.jsx` e integración de doble contexto (*Regalo personal* / *Encargo de cliente*) en `BouquetModal.jsx`.


## Módulos añadidos o extendidos en Fase 7 (Mercado Botánico y mejoras)

- `src/features/market/`: Catálogo centralizado (`marketCatalog.js`), validación de estado (`marketValidation.js`), desbloqueos (`unlockLogic.js`) y servicio atómico de compras (`marketService.js`).
- `src/features/tools/`: Catálogo de regaderas (`toolCatalog.js`) y lógica compartida 2D/3D de riego múltiple (`wateringToolLogic.js`).
- `src/game/objects/BotanicalMarket.jsx` y `public/assets/objects/botanical_market_2d.svg`: Puesto físico en `X = +2.95, Z = -4.70`.
- `src/game/objects/UnlockableFlowerPots.jsx`: 4 macetas cerámicas desbloqueables (`pot-peony-1/2`, `pot-hydrangea-1/2`) junto a la entrada.
- `src/components/ui/`: `BotanicalMarketModal.jsx`, `MarketProductCard.jsx`, `PurchaseConfirmation.jsx`, selector de herramientas en `InventoryModal.jsx` y soporte de papelería desbloqueable con patrones SVG en `BouquetPreview.jsx` / `BouquetModal.jsx`.
- Códec `giftCodec.js`: conserva índices `0..7` y agrega `peony` (`8`), `hydrangea` (`9`) y la nueva papelería sin romper compatibilidad v1/v2/v3.


## Fase 8 — Arquitectura multiescena, habitantes físicos y entrega presencial
- **Zonas y carga diferida**: `src/features/world/zoneCatalog.js` centraliza `greenhouse`, `village_garden` y `botanical_market`. `GreenhouseCanvas.jsx` mantiene un único `<Canvas>` WebGL cargando `VillageGardenScene.jsx` y `BotanicalMarketScene.jsx` con `React.lazy`.
- **Habitantes físicos y comportamiento**:
  - `src/features/npcs/npcAppearance.js`: paletas, alturas y accesorios de Elena, Oliver, Violeta, Arthur y Clara.
  - `src/features/npcs/npcBehavior.js`: rutas de waypoints libres de colisionadores, `stepNpcRuntime`, priorización de cliente activo y pistas de ubicación.
  - `src/game/objects/StylizedNpc3D.jsx` + `ValleyResidents3D.jsx` (3D) y `src/game2d/residentSpritesheet.js` + `world2dInteractions.js` (2D).
- **Señalización real**: `src/game/materials/signTextures.js` (`THREE.CanvasTexture` en caché) y etiquetas nítidas en `src/game2d/zoneRenderers2D.js`.
- **Reserva y entrega física de ramos**: `pendingDelivery` persistido en `progressionStorage.js`, gestionado atómicamente en `orderService.js` junto a `useGardenStore.refundFlowersToInventory`, visualizado en primera persona con `src/game/player/HeldBouquet3D.jsx` y en 2D dentro de `Greenhouse2DView.jsx`.

## 3. Jardín de Colección y catálogo de 18 especies (Fase 9)
- `src/constants/gameConfig.js`: amplía `FLOWER_SPECIES` a 18 entradas manteniendo los índices `0..9` del códec `giftCodec.js` v3 y define `COLLECTION_POTS_CONFIG` (16 estaciones).
- `src/features/world/zoneCatalog.js`: añade `collection_garden` (`CollectionGardenScene.jsx` en 3D y `renderCollectionGarden2D` en 2D) con el mismo inventario, riego múltiple (`wateringToolLogic.js`) y crecimiento persistente de `useGardenStore`.
- `src/stores/useProgressionStore.js`: genera cartas automáticas de Amelia sin duplicados cuando un ascenso de nivel habilita nuevas semillas o herramientas en `MARKET_CATALOG`.
