# Bucle de Juego — Petal Valley 2.0

## 1. Dos experiencias que conviven libremente

Petal Valley 2.0 mantiene intacto el **modo libre original** y suma la **gestión floral narrativa** dentro del mismo invernadero y con el mismo inventario compartido:

- **Regalo personal (siempre desbloqueado)**: recolectar cualquiera de las 8 especies, componer ramos en el Taller Botánico, escribir dedicatoria y compartir un enlace `#/gift/...` (v1/v2/v3), incluso si hay un encargo activo.
- **Encargos del valle (opcional)**: leer cartas en el tablón físico **Cartas del valle** (`X = -2.95, Z = -4.70`), aceptar un encargo a la vez, cultivar las flores necesarias, prepararlo en el Taller Botánico en modo encargo y entregarlo para avanzar historias y progresar.

## 2. Flujo de un encargo

1. **Explorar el tablón** (en 2D o 3D con `[E]`, clic o toque): la primera vez aparece una carta de bienvenida.
2. **Leer cartas y aceptar**: hasta 3 cartas disponibles simultáneamente (priorizando siempre capítulos narrativos desbloqueados sobre encargos recurrentes). Aceptar o devolver un encargo **nunca consume flores** ni tiene penalizaciones.
3. **Cultivar y recolectar**: las 38 plantas y 8 especies del invernadero alimentan la misma mochila compartida.
4. **Preparar en el Taller Botánico**:
   - Desde **«Preparar encargo»** en el tablón: abre directamente en modo encargo.
   - Desde la **mesa física**: permite alternar libremente entre *Regalo personal* y *Encargo de \<Cliente\>* cuando hay un pedido activo.
   - Requisitos objetivos verificados en tiempo real (especies exactas, mínimos, rango total, variedad de especies, etiquetas de color, envoltorio y cinta).
5. **Entregar de forma atómica (`orderService.js`)**:
   - Revalida requisitos y stock real.
   - Descuenta flores, acredita Pétalos, experiencia y afinidad una única vez (con protección contra doble clic y duplicados).
   - Muestra una secuencia emotiva de agradecimiento con retrato, ramo terminado y recompensas.
   - Desbloquea el siguiente capítulo y entrega cartas de seguimiento en el buzón y en el **Diario del valle** (`[J]`).
