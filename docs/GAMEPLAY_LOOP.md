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


## 3. Progresión con el Mercado Botánico (Fase 7)

Completar encargos otorga **Pétalos** y **nivel de florista**, que ahora pueden invertirse en el **Mercado Botánico** de Amelia (`X = +2.95, Z = -4.70`) para desbloquear permanentemente:
- **Peonía Rosa** y **Hortensia Azul** (aparecen 4 macetas soleadas junto a la entrada sin alterar las 38 plantas base, y luego pueden aparecer en encargos recurrentes).
- **Regadera de Cobre** (riega hasta 3 plantas) y **Regadera Botánica** (riega hasta 5 plantas).
- **Papelería exclusiva** (3 envoltorios ilustrados y 3 cintas de seda) utilizable tanto en encargos como en regalos personales `#/gift/...`.


## 4. Exploración del valle y entrega presencial (Fase 8)

El invernadero se conecta físicamente por su puerta sur con el **Jardín del Valle** y con el edificio independiente del **Mercado Botánico**:
- **Conversaciones y encargos en persona**: puedes saludar y conversar con Elena, Oliver, Violeta, Arthur y Clara en el jardín, consultar o aceptar sus encargos directamente (sincronizados con *Cartas del valle* sin duplicados) y visitar a Amelia en su tienda.
- **Dos formas de entregar un encargo**: en el Taller Botánico puedes elegir **«💐 Entregar ahora»** (flujo directo) o **«🚶 Llevar en persona»** (reserva las flores, te permite transportar el ramo en 3D y 2D y entregarlo físicamente al vecino en el jardín, o cancelar la reserva recuperando todas las flores).
- **Modo libre intacto**: incluso mientras transportas un ramo reservado, puedes guardar visualmente el ramo para regar o preparar regalos personales `#/gift/...` con tus flores disponibles.

## 5. Expansión botánica y Herbario (Fase 9)
- Al subir de nivel, Amelia envía una carta anunciando las nuevas variedades disponibles en el Mercado Botánico, donde pueden filtrarse por disponibles, compradas o próximos desbloqueos.
- Cada semilla adquirida habilita permanentemente sus estaciones de cultivo en el **Jardín de Colección** (al sur del Jardín del Valle) y se suma al **Herbario** del Diario y a los futuros encargos recurrentes, manteniendo intacto e ilimitado el **Regalo personal** libre con las 18 especies.
