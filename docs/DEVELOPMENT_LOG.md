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
