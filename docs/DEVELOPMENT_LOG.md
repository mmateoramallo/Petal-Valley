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
