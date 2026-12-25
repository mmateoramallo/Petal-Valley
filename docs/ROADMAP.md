# Roadmap de Desarrollo — Petal Valley

- **Fase 1 — Prototipo del mundo virtual 3D** *(Completada)*
- **Fase 2 — Jugabilidad, optimización y compatibilidad multiplataforma** *(Completada)*
- **Fase 3 — Rediseño 2D RPG, animaciones, audio y estabilidad multiplataforma** *(Completada)*
- **Fase 4 — Dirección artística 2D y rediseño del taller de ramos** *(Completada)*
  - **4A/4B/4C**: Tilesets 2D detallados, corrección de visibilidad/profundidad de flores, spritesheet multi-frame de personaje y bloqueo de acciones.
  - **4D**: Taller de ramos en 4 pasos con arrastre Pointer Events, rotación, escala, profundidad, deshacer/rehacer y controles accesibles.
  - **4E**: Nueva especie **Lirio Araña Rojo** (*Lycoris radiata*) con migración segura sin pérdida de progreso.
  - **4F/4G**: Formato de regalo v2 compatible con v1, `GiftView.jsx` actualizado, audio integrado y 34 pruebas unitarias.
- **Fase 4.1 — Rediseño artístico integral y corrección de experiencia visual** *(Completada)*
- **Fase 4.2 — Corrección responsive y compatibilidad de audio en iOS** *(Completada)*
- **Fase 5 — Ajustes finales, experiencia de regalo y preparación para producción** *(Completada)*
- **Fase 5.1 — Ampliación de variedad floral** *(Completada · Listo para despliegue en Cloudflare Pages)*
  - +50% de flores por cantero (38 plantas distribuidas equilibradamente en 6 jardineras).
  - Dos nuevas especies (`chrysanthemum` y `white_lily`) en 2D, 3D, inventario, Taller Botánico y regalos v3 manteniendo los índices `0..5` intactos.
  - Proporciones del Taller Botánico corregidas en vertical y horizontal, texto vacío sin superposición y tarjetas del catálogo sin recortes.
  - Códec de regalos compacto v3 (retrocompatible con v1 y v2) con protección contra enlaces manipulados o sobredimensionados.
  - Experiencia del destinatario rediseñada en 5 etapas (`GiftView.jsx`) sin cargar motores 2D/3D.
  - Metadatos Open Graph, favicon, vista previa social y documentación lista para Cloudflare Pages (`docs/DEPLOYMENT.md`).

- **Fase 6 — Petal Valley 2.0: Cartas del valle, narrativa y gestión floral** *(Completada · En verificación local)*
  - **6A**: Auditoría, etiquetas de color en `FLOWER_SPECIES`, catálogo de 5 personajes, 15 retratos originales pixel art SVG en `public/assets/characters/npcs/`, 20 capítulos narrativos y motor secuencial.
  - **6B**: Tablón físico artesanal **Cartas del valle** en `X = -2.95, Z = -4.70` (objeto 3D `OrderBoard.jsx` + sprite 2D `order_board_2d.svg` + colisionador e interacción unificada) e interfaz epistolar inmersiva.
  - **6C**: Pedidos narrativos + recurrentes adaptados al nivel, aceptación/abandono sin penalización y validador flexible de 6 tipos de requisitos objetivos.
  - **6D**: Integración de doble contexto (*Regalo personal* y *Encargo*) en `BouquetModal.jsx` con requisitos en tiempo real, entrega atómica sin duplicados (`orderService.js`) y secuencia emotiva `OrderCompletionModal.jsx`.
  - **6E**: Moneda **Pétalos**, experiencia y niveles de florista (1–20), afinidad con vecinos, **Diario del valle** (`JournalModal.jsx`) y persistencia versionada v2 con migración segura desde v1.0.
  - **6F**: Nuevos efectos de sonido reutilizando el único `AudioContext` compatible con iOS/Android, responsive móvil/escritorio, 57 pruebas unitarias aprobadas y documentación completa.
