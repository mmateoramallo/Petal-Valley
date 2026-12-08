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
