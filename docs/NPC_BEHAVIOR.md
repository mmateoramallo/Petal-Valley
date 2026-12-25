# Comportamiento de Habitantes (NPCs) — Petal Valley 2.0

## 1. Arquitectura reutilizable

Todos los habitantes físicos comparten una arquitectura común:
- **3D**: `src/game/objects/StylizedNpc3D.jsx` (rig articulado con pies anclados en `y = 0.00`, extremidades con pivotes, accesorios diferenciados y estados `idle`, `walk`, `greet`, `talk`, `activity`, `receivingBouquet`, `goodbye`).
- **Configuración visual**: `src/features/npcs/npcAppearance.js` define la paleta, altura, velocidad y accesorios de **Elena, Oliver, Violeta, Arthur y Clara** en coherencia estricta con sus retratos SVG.
- **2D**: `src/game2d/residentSpritesheet.js` (`32×44` multi-frame en 4 direcciones) y `src/game2d/ameliaSpritesheet.js` para Amelia.
- **Navegación por waypoints**: `src/features/npcs/npcBehavior.js` (`RESIDENT_GARDEN_ROUTES`, `stepNpcRuntime`, `getActiveResidentsForZone`, `getResidentLocationHint`).

## 2. Identidad y rutinas individuales

| Habitante | Zona principal | Actividad característica |
| --- | --- | --- |
| **Amelia** | `botanical_market` | Atiende detrás del mostrador, revisa sobres de semillas, saluda y abre el Mercado Botánico. |
| **Elena** | `village_garden` (sector oeste) | Camina despacio cerca de los bancos y contempla el jardín. |
| **Oliver** | `village_garden` (sendero central y fuente) | Pasea por los senderos observando flores cerca de la fuente. |
| **Violeta** | `village_garden` (sector este) | Inspecciona especies ornamentales y arbustos con postura observadora. |
| **Arthur** | `village_garden` (sendero sur) | Recorre las zonas verdes e inspecciona los setos con calma. |
| **Clara** | `village_garden` (fuente central) | Se detiene junto a la fuente bocetando armonías de color. |

## 3. Garantías de colisiones y presencia del cliente

- Todos los waypoints están verificados automáticamente por pruebas unitarias (`src/features/npcs/npcsAndDelivery.test.js`) para permanecer estrictamente dentro de `VILLAGE_GARDEN_BOUNDS` y fuera de todos los `VILLAGE_GARDEN_COLLIDERS`.
- Ningún NPC modifica el inventario, riega ni cosecha plantas del jugador.
- Cuando existe un encargo activo o un ramo preparado (`pendingDelivery`), `getActiveResidentsForZone` prioriza al cliente correspondiente en el Jardín del Valle, y tanto el HUD, *Cartas del valle* como el *Diario del valle* muestran una referencia discreta de su ubicación (`getResidentLocationHint`).

## 4. Garantías técnicas de Fase 8.3
- **Separación mínima física**: `NPC_MIN_PEER_DIST = 0.72 m` (`2 * NPC_COLLISION_RADIUS`), verificada mediante simulación simultánea de 600 pasos.
- **Rutas sin conexión**: `findSafeNavPath` devuelve `[]` si no existe ruta válida, sin saltos directos ni divisiones por cero.
- **Limpieza de registro**: `ValleyResidents3D.jsx` registra y elimina cada habitante de `allRuntimesRef` al montar/desmontar.
- **Reducción de animaciones**: `StylizedNpc3D.jsx` y `AmeliaPilot3D.jsx` conservan el paso básico de piernas y brazos cuando `reduceAnimations` está activo.
