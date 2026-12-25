# Narrativa — Petal Valley 2.0 (Fase 6)

## 1. Universo narrativo

En Petal Valley 2.0, el invernadero funciona como la pequeña florería artesanal de un valle tranquilo rodeado de naturaleza. El pueblo no es físicamente explorable todavía; su vida cotidiana se transmite a través de **Cartas del valle**, retratos originales, recuerdos compartidos, agradecimientos y cartas de seguimiento.

Cada encargo representa una pequeña historia humana: un aniversario, un recuerdo de infancia, una primera cita, una investigación botánica, una celebración comunitaria o una exposición artística.

## 2. Arquitectura narrativa extensible

El contenido narrativo está completamente separado de los componentes React y del motor de pedidos:

- `src/features/narrative/elenaStory.js` — 4 capítulos de Elena
- `src/features/narrative/oliverStory.js` — 4 capítulos de Oliver
- `src/features/narrative/violetaStory.js` — 4 capítulos de Violeta
- `src/features/narrative/arthurStory.js` — 4 capítulos de Arthur
- `src/features/narrative/claraStory.js` — 4 capítulos de Clara
- `src/features/narrative/narrativeEngine.js` — desbloqueo secuencial, consulta sin spoilers y carta de bienvenida

### Reglas de desbloqueo

1. Los capítulos se desbloquean **en orden estricto** por personaje (`requiredPreviousChapters`).
2. Cada capítulo narrativo puede completarse **una sola vez** (no repetible para recompensas ilimitadas).
3. Los capítulos 3 y 4 requieren nivel mínimo suave (`minLevel: 2` y `minLevel: 3`) para acompañar la progresión natural sin bloquear el modo libre.
4. Los encargos recurrentes **nunca bloquean ni sustituyen** capítulos narrativos desbloqueados.

## 3. Resumen de los 20 capítulos implementados

| Personaje | Cap. 1 | Cap. 2 | Cap. 3 | Cap. 4 (Especial) |
| :--- | :--- | :--- | :--- | :--- |
| **Elena** | *Cuarenta primaveras* (3 rosas, 2 margaritas) | *El jardín de mi infancia* (3 margaritas, 2 girasoles) | *Una visita inesperada* (3 crisantemos, 2 tulipanes, 2 margaritas) | *La caja de los recuerdos* (10 flores con 2 espacios libres) |
| **Oliver** | *La primera cita* (2 tulipanes, 3 lirios blancos) | *Las palabras que faltaban* (3 rosas, 2 lavandas) | *Un año de pequeñas cosas* (4 tulipanes, 3 rosas, 2 lirios blancos) | *Una pregunta importante* (12–15 flores + envoltorio Crema/Rosa; desenlace en carta posterior) |
| **Violeta** | *La flor entre las sombras* (2 lirios araña, 2 lavandas) | *El lenguaje silencioso* (2 lirios araña, 3 crisantemos, 2 lirios blancos) | *El herbario incompleto* (6+ flores, 5+ especies) | *Los secretos del valle* (las 8 especies + anotación del diario botánico) |
| **Arthur** | *El primer brote* (2 girasoles, 3 margaritas) | *Semillas de otros tiempos* (3 girasoles, 3 crisantemos) | *El festival de las flores* (10 flores, 4+ especies) | *Lo que dejamos crecer* (10–14 flores, 5+ especies + carta de reconocimiento) |
| **Clara** | *Un lienzo vacío* (5–8 flores, tonos coral/amarillo/rosado) | *Colores del atardecer* (6–10 flores con crisantemos, tulipanes y girasoles) | *Algo completamente distinto* (7–12 flores, 4+ especies) | *La primera exposición* (12–15 flores, 5+ especies) |


## Conversaciones y encargos presenciales (Fase 8)
- Los 20 capítulos narrativos y sus cartas de seguimiento permanecen intactos y accesibles desde el tablón **Cartas del valle**.
- Además, ahora puedes **conversar físicamente** con cada habitante en el Jardín del Valle (`NpcDialogueModal.jsx`), consultar y aceptar su encargo disponible (misma instancia del tablón, sin duplicados), revisar vuestra afinidad y capítulos completados, y **entregar el ramo preparado en persona** reutilizando el mismo cierre emotivo (`OrderCompletionModal.jsx`).
