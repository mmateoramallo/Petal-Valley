# Personajes de Petal Valley 2.0

Los cinco habitantes iniciales viven en `src/features/characters/characterCatalog.js`, con retratos originales pixel art SVG (`32×32` lógico / `64×64` base) en `public/assets/characters/npcs/` y metadatos en `public/assets/characters/npcs/manifest.json`.

Cada personaje dispone de 3 expresiones intercambiables: `neutral`, `happy` y `emotional`.

## 1. Elena — La guardiana de los recuerdos
- **ID**: `elena`
- **Personalidad**: Amable, paciente, afectuosa y nostálgica.
- **Flores favoritas**: Rosa de Terciopelo (`rose`), Margarita Silvestre (`daisy`), Lirio Blanco (`white_lily`).
- **Estilo**: Cálido y evocador; conserva fotografías, cartas y pequeños recuerdos de distintas etapas de su vida.

## 2. Oliver — El romántico del valle
- **ID**: `oliver`
- **Personalidad**: Tímido, soñador, atento y sincero.
- **Flores favoritas**: Tulipán Dorado (`tulip`), Lirio Blanco (`white_lily`), Rosa de Terciopelo (`rose`).
- **Estilo**: Tierno y detallista; confía en el lenguaje de las flores para decir aquello que le cuesta expresar en voz alta.

## 3. Violeta — La coleccionista botánica
- **ID**: `violeta`
- **Personalidad**: Reservada, elegante, observadora y curiosa.
- **Flores favoritas**: Lirio Araña Rojo (`red_spider_lily`), Lavanda Aromática (`lavender`), Crisantemo Coral (`chrysanthemum`).
- **Estilo**: Sobrio y poético; documenta la morfología y el simbolismo de la flora local en su herbario.

## 4. Arthur — El viejo jardinero
- **ID**: `arthur`
- **Personalidad**: Tranquilo, sabio, humilde y algo bromista.
- **Flores favoritas**: Girasol Alegre (`sunflower`), Margarita Silvestre (`daisy`), Crisantemo Coral (`chrysanthemum`).
- **Estilo**: Cercano y bonachón; comparte consejos de jardinería y celebra la continuidad del invernadero.

## 5. Clara — La artista del pueblo
- **ID**: `clara`
- **Personalidad**: Creativa, alegre, inquieta y perfeccionista.
- **Flores favoritas**: Crisantemo Coral (`chrysanthemum`), Tulipán Dorado (`tulip`), Lavanda Aromática (`lavender`).
- **Estilo**: Expresivo y visual; busca paletas de color y contraste para preparar su primera exposición.

## Niveles de afinidad (`characterAffinity.js`)

| Nivel | Puntos mínimos | Indicador |
| :--- | :--- | :--- |
| Nuevo conocido | `0` | 🌿 |
| Cliente habitual | `25` | 🌿🌿 |
| Amistad | `60` | 🌿🌿🌿 |
| Persona de confianza | `100` | 🌿🌿🌿🌿 |


## 6. Amelia — Comerciante botánica (Fase 7)
- **ID**: `amelia`
- **Rol**: Encargada del Mercado Botánico (`isMerchant: true`).
- **Personalidad**: Curiosa, entusiasta, emprendedora y amable. Conoce a Arthur desde hace años y recorrió pueblos vecinos reuniendo semillas, herramientas y papelería artesanal.
- **Retratos**: `amelia_neutral.svg`, `amelia_happy.svg`, `amelia_emotional.svg` en `public/assets/characters/npcs/`.
- **Diario del valle**: Reconocida como comerciante sin mostrar capítulos narrativos inexistentes (preparada para expansión futura).


## Representación física en el valle (Fase 8)
Los cinco habitantes narrativos y Amelia ahora están físicamente presentes en el mundo en **3D** (`StylizedNpc3D.jsx` / `ValleyResidents3D.jsx`) y **2D** (`residentSpritesheet.js` / `ameliaSpritesheet.js`), respetando sus retratos SVG originales:
- **Elena**: cabello plateado recogido en rodete, cárdigan malva y detalle floral.
- **Oliver**: cabello castaño, gafas redondas, chaleco azul marino y corbata terracota.
- **Violeta**: cabello oscuro ciruela, abrigo elegante, pañuelo crema y broche botánico.
- **Arthur**: sombrero de paja, barba blanca y overol verde oliva.
- **Clara**: cabello cobrizo, boina terracota y delantal artístico.
- **Amelia**: cabello castaño, gafas redondas, delantal verde salvia y accesorio floral detrás del mostrador del Mercado Botánico.
