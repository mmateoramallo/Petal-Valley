# Registro de Desarrollo — Petal Valley

## 2026-12-08 — Fase 4.1 (Rediseño artístico integral y corrección de experiencia visual)

### Problemas corregidos y mejoras implementadas
- **Recursos externos 2D (`public/assets/` + `assetLoader2D.js`)**: Se reemplazaron los patrones ruidosos y rectángulos básicos por tilesets y sprites SVG pixel-art externos (`wood_floor.svg`, `meadow_grass.svg`, `tree_canopy.svg`, `watering_station.svg`, `watering_can.svg`, `workbench_2d.svg`, `shelf_botanical.svg`, `hanging_vine.svg`, `ceramic_vase.svg`), documentando la especificación exacta para reemplazo artístico externo en `docs/ASSETS.md`.
- **Profundidad arquitectónica y ambientación 2D**: Muro norte oblicuo con zócalo de madera, 5 ventanales con reflejos, cestas colgantes de hiedra, sendero exterior de piedra, sombras suaves, mariposas animadas, polen dorado en haces de sol y balanceo suave de flores.
- **Estación de regadera visible y accesible**: Ubicada en `(x=4.18, z=2.25)` sobre su propio pedestal fuera del colisionador del estante (`x >= 4.65`), con indicador flotante, animación de recogida y transporte visible en mano.
- **Corrección del Lirio Araña Rojo (`red_spider_lily`)**: Reubicado en el borde frontal junto al pasillo central de las jardineras centrales (`pl2-f5` en `x=+0.62`, `pr2-f5` en `x=-0.62`), sprite `28×36` rediseñado con pétalos rojos curvados y largos estambres, prioridad direccional en `findNearestInteractable2D` y selección por toque/clic directo (`findTappedInteractable2D`).
- **Animación de recolección con flor en alto (~900ms)**: El personaje (`32×44` px) realiza el gesto de recolección, sostiene sobre su cabeza el sprite exacto de la especie recolectada con destellos dorados y muestra una notificación con el icono de la flor y el total acumulado.
- **Rediseño completo del Taller de Ramos (`BouquetModal.jsx`, `BouquetPreview.jsx`, `FloralIllustration.jsx`)**:
  - Experiencia creativa de pantalla casi completa (`97vw × 94dvh` en escritorio, `100vw × 100dvh` en móvil) compartida entre 2D y 3D.
  - Catálogo visual de tarjetas botánicas con clic directo y **arrastre desde el catálogo hacia el jarrón** mediante Pointer Events.
  - Jarrón de cerámica esmaltada ilustrado sobre mesa de madera, ilustraciones botánicas de tallo completo, barra flotante discreta de iconos, transición animada del jarrón al papel envolvente y moño de cinta, y tarjeta de papelería para la dedicatoria.
- **Modo 3D preservado**: No se modificó la cámara, iluminación, movimiento ni estética del escenario 3D aprobado.
- **Pruebas**: 12 archivos, 37 pruebas unitarias aprobadas (`npm test`) y compilación exitosa (`npm run build`).

## 2026-12-08 — Fase 4.2 (Corrección responsive horizontal y compatibilidad de audio en iOS)

### Causas identificadas
1. **Taller Botánico en horizontal (iPhone)**: Solo existía un breakpoint `max-width: 767px` (orientado a vertical) y `stageSize` usaba un mínimo fijo (`250px`/`330px`) basado en `window.innerHeight`, provocando que el catálogo ocupara la altura y recortara el jarrón en pantallas anchas pero bajas (`667×375`, `844×390`, `932×430`).
2. **Audio silencioso en iOS WebKit**: No se reproducía un buffer silencioso sincrónico dentro del gesto inicial del usuario, no se gestionaba el estado `interrupted` propio de Safari iOS (ni `pageshow`/`focus`), y la ganancia de la onda seno de la música (`0.08`) era excesivamente baja para parlantes móviles.

### Soluciones implementadas
- **3 distribuciones responsive** en `global.css`: Escritorio, Celular Vertical (`max-width: 767px` + `portrait`) y Celular Horizontal / altura reducida (`(orientation: landscape) and (max-height: 540px)` / `max-height: 500px`) con catálogo lateral izquierdo (`clamp(178px, 29%, 250px)`), área de composición a la derecha, safe areas aplicadas una sola vez y scroll interno en paneles de pasos 2–4 para soportar el teclado virtual.
- **Escalado dinámico con `ResizeObserver`** en `BouquetModal.jsx` (sobre `.pv-stage-fit-box`) y ajuste responsive en `GiftView.jsx`, conservando coordenadas normalizadas, historial undo/redo e inventario al rotar el dispositivo.
- **Audio compatible con iOS (`audioManager.js`)**: `masterGain` / `musicGain` / `ambientGain` / `sfxGain`, pulso silencioso sincrónico de 1 muestra al desbloquear, escucha de `onstatechange`, recuperación de `suspended` e `interrupted` en `visibilitychange`/`pageshow`/`focus`, y timbre triangular más cálido y audible.
- **Control rápido de sonido (`QuickSoundButton.jsx`)** compartido en el HUD 2D y 3D con 3 estados (`Sonido`, `Silencio`, `Activar`) + panel de diagnóstico de audio en `AudioSettingsModal.jsx` para desarrollo.
- **Pruebas**: 12 archivos, 38 pruebas aprobadas (`npm test`) y compilación exitosa (`npm run build`). Pendiente de verificación en iPhone físico.

## 2026-12-08 — Fase 5 (Ajustes finales, experiencia de regalo y preparación para producción)

### Implementado
- **Proporciones del Taller Botánico**: Se dio `flex: 1 1 auto; height: 100%` al workspace en vertical para eliminar el espacio vacío superior, se reequilibró el jarrón cerámico (`y=144..242`), se ubicó el aviso de jarrón vacío arriba del borde sin superponerse y se eliminó el recorte de las ilustraciones del catálogo (`.pv-card-art svg { max-height: 100%; width: auto; }`).
- **Códec de regalos compacto v3 (`giftCodec.js`)**: Codificación en tuplas compactas `[speciesIdx, x*100, y*100, rot, scale*100, zIndex]` comprimida con `lz-string` (retrocompatible con v1 y v2), más límite máximo decodificado de 12.000 caracteres.
- **Experiencia del destinatario en 5 etapas (`GiftView.jsx`)**: Sobre sellado con lacre (sin spoilers), apertura con desbloqueo de audio iOS y efecto sonoro, revelación protagonista del ramo con `ResizeObserver`, tarjeta artesanal de dedicatoria y botones de continuación (volver a ver, compartir, entrar al invernadero / crear ramo propio).
- **Preparación para Cloudflare Pages**: Favicon (`public/favicon.svg`), tarjeta Open Graph (`public/og-preview.svg`), metadatos en `index.html`, guía en `docs/DEPLOYMENT.md` y 38 pruebas unitarias aprobadas.

## 2026-12-08 — Fase 5.1 (Ampliación de variedad floral)

### Implementado
- **Dos nuevas especies**: `chrysanthemum` (*Crisantemo Coral*) y `white_lily` (*Lirio Blanco*), añadidas al final de `FLOWER_SPECIES` (índices `6` y `7` en el códec v3, manteniendo intactos los índices `0..5` de enlaces previos).
- **Densidad floral ampliada (+46% / ~50% por cantero)**: De 26 a **38 flores** (6–7 por cantero) distribuidas equilibradamente entre las 8 especies dentro de los 6 canteros existentes sin superposiciones y manteniendo los IDs previos para migrar partidas guardadas sin pérdida.
- **Arte completo**: Texturas 3D (`pixelTextures.js`), sprites 2D `28×36` (`pixelSprites2D.js`), iconos de mochila/notificación (`PixelFlowerIcon.jsx`) e ilustraciones botánicas de tallo completo (`FloralIllustration.jsx`).
- **Pruebas y compilación**: 12 archivos, 40 pruebas unitarias aprobadas (`npm test`) y `npm run build` exitoso (`2.02s`).


## 2026-12-25 — Fase 6 (Petal Valley 2.0: Cartas del valle, narrativa y gestión floral)

### Implementado
- **Personajes y retratos (6A)**: Catálogo de 5 habitantes originales (`elena`, `oliver`, `violeta`, `arthur`, `clara`), 15 retratos pixel art SVG (`neutral`, `happy`, `emotional`) + `manifest.json` en `public/assets/characters/npcs/`, afinidad en 4 niveles y 20 capítulos narrativos completos con cartas de seguimiento.
- **Tablón físico 2D/3D (6B)**: `OrderBoard.jsx` (3D) y `order_board_2d.svg` (2D) ubicados en `X = -2.95, Z = -4.70` junto al Taller Botánico, con colisionador propio sin obstruir pasillos ni canteros, e indicador flotante discreto cuando hay novedades.
- **Pedidos y validación (6C)**: Pedidos narrativos prioritarios + encargos recurrentes escalados por nivel, aceptación/abandono sin pérdida de flores y validación en tiempo real de especies exactas, mínimos, rangos totales, variedad, etiquetas de color, envoltorios y cintas.
- **Taller Botánico y entrega emotiva (6D)**: Doble contexto (*Regalo personal* y *Encargo de cliente*) en `BouquetModal.jsx` sin alterar el modo libre ni el códec de regalos v1/v2/v3, servicio atómico `orderService.js` anti-duplicados y modal cálido `OrderCompletionModal.jsx`.
- **Progresión, Diario y persistencia (6E/6F)**: Pétalos, curva de experiencia y 6 rangos de florista, **Diario del valle** (`JournalModal.jsx`), HUD actualizado en 2D/3D/móvil, SFX adicionales sobre el mismo `AudioContext`, persistencia `petal-valley-progression-v2` con migración intacta de `petal-valley-save-v1`, 17 archivos / 57 pruebas aprobadas (`npm test`) y `npm run build` exitoso (`2.11s`).


## 2026-12-25 — Fase 6.1 (Corrección de Pointer Lock, foco de pestaña y saldo en Menú de Pausa)

### Causa raíz identificada
- Al cambiar de pestaña/ventana (`Alt+Tab`, minimizar o abrir un enlace de regalo), `window.blur` solo limpiaba teclas pero no liberaba Pointer Lock ni pausaba la exploración 3D, mientras que `visibilitychange` detenía `frameloop` dejando `activeHitRef` desactualizado en `InteractionRaycaster.jsx`.
- No existía manejo de `pointerlockerror` ni de la promesa rechazada de `requestPointerLock()` en Chrome tras `ESC`/cambio de pestaña, ni tecla `Escape` de respaldo cuando el cursor ya estaba desbloqueado.
- Al desmontar `GreenhouseCanvas.jsx` (cambio 3D ↔ 2D), `canvasRef` no se limpiaba y `setRenderMode` no liberaba Pointer Lock.

### Soluciones implementadas
- **Gestión centralizada (`src/utils/pointerLockManager.js`)**: `document.pointerLockElement` como fuente de verdad, manejo seguro de `requestPointerLock()` (síncrono y promesa), `exitPointerLockSafe()`, política pura `shouldPauseOnFocusLoss` (nunca superpone Pausa sobre modales abiertos) y `resolvePointerLockTransition`.
- **Ciclo de foco unificado en `App.jsx` y `useGameStore.js`**: `visibilitychange`, `blur`, `focus` y `pageshow` limpian teclas/joystick, liberan Pointer Lock y pausan exploración 3D sin auto-capturar el cursor al volver.
- **Restauración de raycasting y recuperación (`InteractionRaycaster.jsx`, `FirstPersonController.jsx`, `GameHUD.jsx`)**: limpieza inmediata de objetivos al perder foco/pausar, recálculo instantáneo al reanudar, respaldo de `Escape` cuando está desbloqueado y aviso discreto en HUD para retomar la cámara con un clic.
- **Menú de Pausa (`PauseMenu.jsx`)**: nueva tarjeta compacta debajo del título con saldo real de **Pétalos** (`useProgressionStore`), nivel, título de florista y barra de experiencia (con indicador especial en nivel máximo) más scroll interno responsive.
- **Pruebas**: 18 archivos, 63 pruebas aprobadas (`npm test`) y `npm run build` exitoso.


## 2026-12-25 — Fase 7 (Mercado Botánico, nuevas especies, herramientas y papelería)

### Implementado
- **Amelia y Mercado Botánico (7A)**: Nueva habitante comerciante (`amelia`) con 3 retratos pixel art SVG, puesto físico 2D/3D en `X = +2.95, Z = -4.70` simétrico al tablón de cartas, interfaz compartida `BotanicalMarketModal.jsx`, confirmación de compra `PurchaseConfirmation.jsx` y servicio seguro `marketService.js`.
- **Peonía Rosa y Hortensia Azul (7B)**: Especies `peony` (índice `8`) y `hydrangea` (índice `9`) con arte completo (3D, 2D, iconos, ilustraciones botánicas y `GiftView`), 4 macetas desbloqueables junto a la entrada sin tocar las 38 plantas originales e integración segura en encargos recurrentes (solo cuando están desbloqueadas).
- **Herramientas mejoradas (7C)**: `copper_can` (3 plantas) y `botanical_can` (5 plantas) con lógica compartida 2D/3D (`wateringToolLogic.js`), representación visual en primera persona/2D y selector de regaderas en `InventoryModal.jsx`.
- **Papelería exclusiva (7D)**: Envoltorios `vintage_floral`, `celestial` y `watercolor` con patrones SVG reales + cintas de seda `silk_sage`, `silk_lavender` y `silk_gold`, visibles para cualquier destinatario en `GiftView.jsx`.
- **Pruebas y documentación (7E)**: 20 archivos / 73 pruebas aprobadas (`npm test`), `npm run build` exitoso (`2.42s`) y documentación completa (`MARKET.md`, `TOOLS.md`, `DEPLOYMENT.md` con Cloudflare Workers Static Assets).


## 2026-12-25 — Fase 8.1A y 8.1B (Corrección artística: anclaje de Amelia, cielo azul, árboles frondosos y fachadas)

### Diagnóstico y correcciones
- **Causa raíz de Amelia flotando**: `<Interactable position={[0, 1.15, 0.35]}>` en `AmeliaNPC3D.jsx` envolvía todos los meshes hijos en un `<group position={[0, 1.15, 0.35]}>`, elevando sus pies `+1.15 m` por encima del suelo. Se creó el rig reutilizable `StylizedNpc3D.jsx` con `<Interactable position={[0, 0, 0]}>`, zapatos anclados exactamente en `y = 0.00`, cuerpo volumétrico (hombros, cilindros articulados, gafas redondas, accesorio floral y delantal salvia) oculto naturalmente bajo el mostrador (`0.95 m`) y 4 estados de animación reales (`idle`, `working`, `greeting`, `talking`) tanto en 3D como en 2D (`ameliaSpritesheet.js`).
- **Causa raíz del cielo blanco**: `<color attach="background" />` estaba dentro de un `<group>` en lugar de la raíz de la escena (`<>`), dejando `scene.background = null`. Se corrigió usando Fragment raíz + `ValleySkyHorizon.jsx` (cielo azul `#8ec8ed`, colinas verdes lejanas y nubes estilizadas).
- **Árboles frondosos (`ValleyTrees.jsx`)**: 3 variantes volumétricas sólidas (`lush`, `garden`, `blossom`) con troncos cónicos, ramas conectadas y 4–6 masas de follaje superpuestas sin hojas flotantes.
- **Fachadas, fuente e interior**: fachada del invernadero con zócalo de piedra, profundidad vegetal tras cristales tintados, montantes de madera, faroles y cartel *Petal Valley*; fachada e interior del Mercado Botánico enriquecidos con ventanas divididas, cortinas, estantes y frascos; fuente central escalonada con ondas y gotas animadas.
- **Pruebas**: 22 archivos, 78 pruebas aprobadas (`npm test`) y `npm run build` exitoso. En espera de aprobación visual antes de replicar el rig a los 5 habitantes (Fase 8C).


## Fase 8C / 8D / 8E — Finalización de «Un valle vivo»
- **Señalización física real (2D y 3D)**: `src/game/materials/signTextures.js` genera placas de madera con texto real (`← Invernadero`, `Mercado Botánico →`, `Petal Valley`, `Mercado Botánico`, `Mercado de Amelia`) en `VillageGardenScene.jsx` y `BotanicalMarketScene.jsx`, con equivalente nítido en `src/game2d/zoneRenderers2D.js`.
- **Habitantes físicos 3D y 2D**: `src/features/npcs/npcAppearance.js`, `src/features/npcs/npcBehavior.js`, `src/game/objects/ValleyResidents3D.jsx`, extensión de `StylizedNpc3D.jsx` (piernas articuladas, accesorios individuales, enfriamiento de saludo, pies en `y = 0.00`) y `src/game2d/residentSpritesheet.js` integrado en `Greenhouse2DView.jsx` y `world2dInteractions.js`.
- **Conversaciones y encargos presenciales**: `NpcDialogueModal.jsx` admite a Amelia y a los 5 vecinos con opciones dinámicas (consultar/aceptar encargo exacto del tablón, entregar ramo preparado, conversar, ver progreso y despedirse).
- **Reserva, transporte y entrega física de ramos**: `orderService.js` (`prepareBouquetForPhysicalDelivery`, `cancelPendingPhysicalDelivery`, `deliverPendingBouquetInPerson`), persistencia de `pendingDelivery` en `progressionStorage.js`, devolución de flores en `useGardenStore.js`, opción **«🚶 Llevar en persona»** en `BouquetModal.jsx`, gestión/cancelación en `OrderBoardModal.jsx`, y ramo transportado en `HeldBouquet3D.jsx` (3D) y `Greenhouse2DView.jsx` (2D).
- **Pulido y pruebas**: limpieza de `interactionNotice` al cambiar de zona, insignia de entrega pendiente y ubicación del cliente en HUD 2D/3D y Diario, SFX `npcGreet`, nueva suite `src/features/npcs/npcsAndDelivery.test.js`. Resultado final: **23 archivos / 85 pruebas aprobadas** y `vite build` limpio en `2.40s`.


## Fase 8.3 & Fase 9 (9A–9E) — Unificación de personajes, 18 especies y Jardín de Colección
- **Cierre 8.3**: `StylizedNpc3D.jsx` unificado con las proporciones compactas cozy de `AmeliaPilot3D.jsx` (~1.44 m, cabeza expresiva, rodillas y codos articulados, parpadeo y accesorios únicos por vecino). `npcBehavior.js` garantiza separación física `>= 0.72 m`, `findSafeNavPath` devuelve `[]` si no existe camino conectado, `ValleyResidents3D.jsx` limpia `allRuntimesRef` al desmontar, y `reduceAnimations` conserva una caminata básica sin deslizamientos. Galería `?debug=npcs` protegida bajo `import.meta.env.DEV`.
- **9A (18 especies)**: Añadidas `cosmos`, `gypsophila`, `iris`, `dahlia`, `orchid`, `forget_me_not`, `midnight_rose` y `cherry_blossom` al final de `FLOWER_SPECIES` (índices `10..17`), con texturas 3D (`pixelTextures.js`), cerezos ornamentales 3D (`PixelFlower.jsx`), sprites 2D (`pixelSprites2D.js`), iconos (`PixelFlowerIcon.jsx`) e ilustraciones (`FloralIllustration.jsx`).
- **9B (Jardín de Colección)**: Nueva zona `collection_garden` en `zoneCatalog.js`, `CollectionGardenScene.jsx` (3D), `renderCollectionGarden2D` en `zoneRenderers2D.js`, `world2dInteractions.js` y `Greenhouse2DView.jsx`, accesible desde el arco sur de `village_garden`.
- **9C / 9D / 9E**: Filtros en `BotanicalMarketModal.jsx`, ubicación de cultivo en `MarketProductCard.jsx`, cartas automáticas de Amelia al subir de nivel en `useProgressionStore.js`, Herbario en `JournalModal.jsx`, nueva suite `collectionExpansion.test.js`. Resultado: **24 archivos / 92 pruebas aprobadas** y `vite build` limpio en `2.39s`.
