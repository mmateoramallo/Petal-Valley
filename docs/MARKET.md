# Mercado Botánico — Petal Valley 2.0 (Fase 7)

## 1. Ubicación física y acceso

El **Mercado Botánico** de Amelia se ubica en **`X = +2.95, Z = -4.70`**, en espejo simétrico al tablón *Cartas del valle* (`X = -2.95, Z = -4.70`) y a la derecha de la mesa del Taller Botánico (`X = 0, Z = -4.70`).

- **Colisionador**: `{ id: 'botanical-market', minX: 2.25, maxX: 3.65, minZ: -5.05, maxZ: -4.35 }`.
- **Accesos**: interacción directa en 2D y 3D (`[E]`, clic o toque), botón `🏪` en HUD / barra móvil y botón complementario **«🏪 Mercado Botánico»** en el Menú de Pausa.

## 2. Catálogo completo de productos (Desbloqueos permanentes)

| ID | Categoría | Producto | Precio | Nivel | Efecto permanente |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `seed_peony` | Semillas | **Peonía Rosa** (`peony`) | `250 🌸` | `1` | Habilita 2 macetas (`pot-peony-1/2`) y cultivo perpetuo |
| `seed_hydrangea` | Semillas | **Hortensia Azul** (`hydrangea`) | `350 🌸` | `3` | Habilita 2 macetas (`pot-hydrangea-1/2`) y cultivo perpetuo |
| `tool_copper_can` | Herramientas | **Regadera de Cobre** (`copper_can`) | `300 🌸` | `2` | Riega hasta 3 plantas cercanas elegibles por acción |
| `tool_botanical_can` | Herramientas | **Regadera Botánica** (`botanical_can`) | `650 🌸` | `5` | Riega hasta 5 plantas cercanas elegibles por acción |
| `wrap_vintage_floral` | Papelería | **Papel Floral Vintage** | `80 🌸` | `1` | Envoltorio crema con motivos florales en Taller y GiftView |
| `ribbon_silk_sage` | Papelería | **Cinta de Seda Verde Salvia** | `60 🌸` | `1` | Cinta satinada salvia con reflejo sedoso |
| `ribbon_silk_lavender` | Papelería | **Cinta de Seda Lavanda** | `90 🌸` | `2` | Cinta satinada lavanda |
| `wrap_celestial` | Papelería | **Papel Celestial** | `150 🌸` | `3` | Envoltorio azul noche con estrellas doradas |
| `wrap_watercolor` | Papelería | **Acuarela Botánica** | `180 🌸` | `4` | Envoltorio de acuarela pastel con hojas suaves |
| `ribbon_silk_gold` | Papelería | **Cinta de Seda Dorada** | `120 🌸` | `4` | Cinta festiva de seda dorada |

## 3. Reglas comerciales (`marketService.js`)

- Los precios se leen exclusivamente desde `src/features/market/marketCatalog.js`.
- Todas las compras requieren confirmación explícita (`PurchaseConfirmation.jsx`).
- Se valida existencia, nivel requerido, saldo real de Pétalos, ausencia de duplicados y bloqueo anti doble-clic (`isPurchasing`).
- Ninguna compra es consumible ni utiliza dinero real.
