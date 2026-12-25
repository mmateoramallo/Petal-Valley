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
