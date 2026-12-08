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
