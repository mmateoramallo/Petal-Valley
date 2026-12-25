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

- **Fase 6.1 — Corrección de Pointer Lock y Menú de Pausa** *(Completada)*
- **Fase 7 — Mercado Botánico, nuevas especies y mejoras** *(Completada · En verificación local)*
  - **7A**: Nueva habitante **Amelia** (3 retratos pixel art), catálogo comercial, puesto físico 2D/3D en `X = +2.95, Z = -4.70`, interfaz del Mercado Botánico y servicio seguro de compras permanentes.
  - **7B**: **Peonía Rosa** (`peony`, índice `8`) y **Hortensia Azul** (`hydrangea`, índice `9`) con arte completo (3D, 2D, iconos, ilustraciones botánicas, `GiftView`), 4 macetas desbloqueables junto a la entrada sin tocar las 38 plantas originales e integración segura con encargos recurrentes.
  - **7C**: **Regadera de Cobre** (hasta 3 plantas) y **Regadera Botánica** (hasta 5 plantas) con lógica compartida 2D/3D (`wateringToolLogic.js`), representación visual diferenciada y selector de herramientas en la Mochila.
  - **7D**: 3 envoltorios con patrones visuales (`vintage_floral`, `celestial`, `watercolor`) y 3 cintas de seda (`silk_sage`, `silk_lavender`, `silk_gold`) visibles para cualquier destinatario en `GiftView.jsx`.
  - **7E**: 20 archivos / 73 pruebas aprobadas (`npm test`), compilación exitosa (`npm run build`) y documentación completa (`MARKET.md`, `TOOLS.md`).

- **Fase 8 — Un valle vivo** *(Completada · 23 archivos / 85 pruebas aprobadas)*
  - **8A / 8B / 8.1**: Arquitectura multiescena (`greenhouse`, `village_garden`, `botanical_market`), salida física del invernadero, Jardín del Valle con cielo azul/horizonte, 3 variantes de árboles frondosos, fuente animada, fachadas rediseñadas, Mercado Botánico independiente y Amelia físicamente presente en 2D y 3D (pies anclados en `y = 0.00`).
  - **Señalización real**: carteles de madera legibles en 2D y 3D (`← Invernadero`, `Mercado Botánico →`, `Petal Valley`, `Mercado Botánico`, `Mercado de Amelia`).
  - **8C**: Los 5 habitantes narrativos (**Elena, Oliver, Violeta, Arthur y Clara**) presentes físicamente en 3D (`StylizedNpc3D.jsx` + `ValleyResidents3D.jsx`) y 2D (`residentSpritesheet.js`) con navegación por waypoints y rutinas acordes a su personalidad.
  - **8D**: Conversaciones presenciales (`NpcDialogueModal.jsx`), aceptación presencial de encargos sin duplicados, preparación de ramos para entrega física con reserva/devolución de flores (`orderService.js`), representación del ramo transportado en 3D (`HeldBouquet3D.jsx`) y 2D, y entrega presencial atómica.
  - **8E**: Pulido de HUD, limpieza de avisos al cambiar de zona, SFX `npcGreet`, 85 pruebas automatizadas, compilación limpia (`npm run build`) y documentación completa (`WORLD_DESIGN.md`, `NPC_BEHAVIOR.md`, `SCENE_TRANSITIONS.md`).

- **Fase 8.3 — Cierre de «Un valle vivo» y unificación artística** *(Completada)*
  - Todos los 6 habitantes físicos (**Amelia, Elena, Oliver, Violeta, Arthur y Clara**) unificados bajo la dirección artística compacta cozy low-poly aprobada en `AmeliaPilot3D.jsx`, conservando su vestimenta, edad, complexión, peinados y accesorios únicos.
  - Galería de personajes de desarrollo (`?debug=npcs`, excluida en producción) con órbita 360°, zoom, 8 animaciones, fase manual, pivotes/colisionadores y comparación 2D/3D.
  - Separación física garantizada (`>= 0.72 m`), `findSafeNavPath` sin saltos directos, limpieza de registros al desmontar y caminata básica preservada en `reduceAnimations`.
- **Fase 9 — Expansión del Mercado Botánico y Jardín de Colección (9A–9E)** *(Completada · 24 archivos / 92 pruebas aprobadas)*
  - **9A**: Ampliación a **18 especies** manteniendo intactos los índices `0..9` del códec de regalos (`cosmos`, `gypsophila`, `iris`, `dahlia`, `orchid`, `forget_me_not`, `midnight_rose`, `cherry_blossom`) con arte propio en 2D, 3D, iconos, ilustraciones botánicas y cerezos ornamentales.
  - **9B**: Nueva zona **Jardín de Colección** (`collection_garden`) accesible por el arco sur del Jardín del Valle en 2D y 3D con 16 estaciones de cultivo desbloqueables.
  - **9C**: Filtros en el Mercado Botánico (`Todas`, `Disponibles`, `Compradas`, `Próximos desbloqueos`), ubicación de cultivo, cartas automáticas de Amelia al subir de nivel (sin duplicados) y **Herbario / Colección Botánica** en el Diario.
  - **9D / 9E**: Integración progresiva con encargos recurrentes (sin requerir especies bloqueadas), retrocompatibilidad total de enlaces de regalo y 92 pruebas automatizadas + compilación limpia.
