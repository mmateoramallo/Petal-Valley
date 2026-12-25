# Sistema de Herramientas — Petal Valley 2.0 (Fase 7)

## 1. Catálogo de regaderas (`src/features/tools/toolCatalog.js`)

| ID | Nombre | Capacidad | Radio | Disponibilidad |
| :--- | :--- | :---: | :---: | :--- |
| `basic_can` | **Regadera clásica** | `1 planta` | — | Gratuita desde el inicio |
| `copper_can` | **Regadera de cobre** | Hasta `3 plantas` | `1.55 m` | Mercado Botánico (`300 🌸`, Nv. 2) |
| `botanical_can` | **Regadera botánica** | Hasta `5 plantas` | `2.25 m` | Mercado Botánico (`650 🌸`, Nv. 5) |

## 2. Reglas compartidas de riego múltiple (`wateringToolLogic.js`)

Tanto el mundo 3D (`PixelFlower.jsx`) como el mundo 2D (`Greenhouse2DView.jsx`) delegan en `useGardenStore.waterPlant(plantId, true, nowMs, equippedToolId)` → `selectPlantsForWatering`:

1. Riega siempre primero la planta principal seleccionada.
2. Busca hasta `maxTargets - 1` plantas elegibles adicionales (aún sin regar y no maduras) ordenadas por cercanía dentro de `tool.radius`.
3. Respeta el pasillo central (`Math.sign(pos.x) === Math.sign(origin.x)`) para no atravesar obstáculos ni lados opuestos del invernadero.
4. Nunca recolecta flores maduras automáticamente.
5. El jugador puede cambiar entre las regaderas adquiridas desde la **Mochila** (`InventoryModal.jsx`) o desde el **Mercado Botánico**, manteniendo `[Q]` y los controles táctiles intactos.
