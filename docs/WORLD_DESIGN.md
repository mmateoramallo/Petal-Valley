# Diseño del Mundo — Petal Valley 2.0

Petal Valley 2.0 organiza su mundo explorable en **tres zonas físicas conectadas** que comparten un único inventario, cultivos, progresión, encargos y compras, disponibles tanto en **3D (React Three Fiber)** como en **2D (HTML5 Canvas)**.

## 1. Zonas y dimensiones

| Zona (`id`) | Nombre visible | Dimensiones | Propósito |
| --- | --- | --- | --- |
| `greenhouse` | **Invernadero** | `11 m × 15 m` | Cultivo de las 10 especies (38 plantas base + 4 macetas desbloqueables), Taller Botánico, tablón *Cartas del valle*, estación de regadera y salida sur al jardín. |
| `village_garden` | **Jardín del Valle** | `17.4 m × 15.2 m` | Plaza exterior cozy con cielo azul de valle y colinas suaves, 3 variantes de árboles frondosos, fuente central animada, bancos, cercas, senderos de piedra, cartel direccional real (`← Invernadero` / `Mercado Botánico →`) y los 5 habitantes físicos paseando. |
| `botanical_market` | **Mercado Botánico** | `9.2 m × 9.6 m` | Tienda independiente de Amelia con mostrador artesanal (`Mercado de Amelia`), estanterías de semillas, herramientas, regaderas, rollos de papel, cintas y conversación física con Amelia. |

## 2. Señalización física real (3D y 2D)

Todas las placas y carteles utilizan texto legible integrado (mediante `src/game/materials/signTextures.js` con `THREE.CanvasTexture` + `polygonOffset` en 3D y texto pixel art nítido en `src/game2d/zoneRenderers2D.js` en 2D):

- **Cartel direccional central**: tabla izquierda `← Invernadero`, tabla derecha `Mercado Botánico →`.
- **Fachada del Invernadero**: placa `Petal Valley`.
- **Fachada del Mercado Botánico**: placa `Mercado Botánico`.
- **Interior del Mercado**: placa artesanal `Mercado de Amelia`.

## 3. Conexiones físicas

- **Invernadero → Jardín del Valle**: puerta sur (`z = 7.1`) → aparición frente al invernadero (`from_greenhouse`, `[-4.4, -3.7]`).
- **Jardín del Valle → Invernadero**: puerta oeste (`[-4.4, -6.1]`) → aparición dentro del invernadero (`from_garden`, `[0, 5.6]`).
- **Jardín del Valle → Mercado Botánico**: puerta este (`[4.6, -5.9]`) → aparición en la entrada del mercado (`from_garden`, `[0, 3.3]`).
- **Mercado Botánico → Jardín del Valle**: puerta sur (`[0, 4.5]`) → aparición frente al mercado (`from_market`, `[4.6, -3.6]`).
- **Viaje rápido opcional**: el menú de pausa conserva el acceso directo al Mercado Botánico como atajo complementario.

## 4. Jardín de Colección (`collection_garden` — Fase 9B)
- **Ubicación**: conectado al arco sur del Jardín del Valle (`[0, 9.2]` -> `from_garden` `[0, 5.6]`).
- **Distribución**: cuatro canteros elevados de madera + dos jardineras norte para los cerezos ornamentales (`cherry_blossom`) + banco de descanso y cartel artesanal, alojando las 16 estaciones de cultivo desbloqueables (`COLLECTION_POTS_CONFIG`).
