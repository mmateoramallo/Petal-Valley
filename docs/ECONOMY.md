# Economía y Progresión — Petal Valley 2.0

## 1. Moneda virtual: Pétalos

- Los **Pétalos** son una moneda 100% interna y gratuita obtenida al entregar encargos florales.
- No existen compras con dinero real, publicidad, microtransacciones ni cajas aleatorias.
- Durante la Fase 6, los Pétalos se acumulan y persisten en `localStorage` para el futuro **Mercado Botánico** (reservado para una fase posterior).

### Rangos de recompensa

| Categoría | Pétalos | Experiencia (XP) | Afinidad |
| :--- | :--- | :--- | :--- |
| Pedido sencillo / Cap. 1 | `60 – 120` | `40 – 55` | `+10 a +20` |
| Pedido intermedio / Cap. 2–3 | `120 – 200` | `65 – 100` | `+14 a +25` |
| Pedido avanzado / Cap. 3–4 | `200 – 350` | `100 – 165` | `+18 a +40` |

## 2. Experiencia y niveles de florista

La curva de experiencia (`src/features/progression/progressionConfig.js`) crece de forma gradual:

$$\text{XP}_{\text{siguiente}}(\text{nivel}) = \text{round}\big(90 + (\text{nivel} - 1)\cdot 40 + (\text{nivel} - 1)^{1.35}\cdot 12\big)$$

### Títulos de florista

- **Nivel 1**: Aprendiz de jardinería
- **Nivel 3**: Jardinero del valle
- **Nivel 5**: Florista
- **Nivel 10**: Artista botánico
- **Nivel 15**: Maestro florista
- **Nivel 20**: Guardián de Petal Valley

El nivel ajusta la variedad y escala de encargos recurrentes y desbloquea capítulos avanzados, **sin restringir jamás ninguna de las 8 especies ni la creación de regalos personales**.

## 3. Persistencia y migración v1 → v2

- El invernadero e inventario continúan guardándose en `petal-valley-save-v1` sin cambios destructivos.
- La progresión narrativa, Pétalos, XP, afinidad, pedidos y cartas se guardan de forma versionada en `petal-valley-progression-v2` (`version: 2`).
- Los jugadores de Petal Valley 1.0 migran automáticamente conservando todas sus plantas, inventario, configuración gráfica y audio.
- Ante JSON corrupto o almacenamiento no disponible, el sistema se recupera de forma segura sin perder el invernadero.


## 4. Uso de Pétalos en el Mercado Botánico (Fase 7)

Los Pétalos acumulados se utilizan para desbloqueos permanentes en el puesto de Amelia (`docs/MARKET.md`):
- **Semillas**: `250` – `350` Pétalos (Peonía Rosa, Hortensia Azul).
- **Herramientas**: `300` – `650` Pétalos (Regadera de Cobre, Regadera Botánica).
- **Papelería**: `60` – `180` Pétalos (3 envoltorios exclusivos y 3 cintas de seda).

La persistencia extiende `petal-valley-progression-v2` de forma retrocompatible conservando Pétalos, XP, nivel, afinidad, pedidos y cartas anteriores.
