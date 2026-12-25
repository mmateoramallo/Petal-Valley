# Petal Valley

**Petal Valley** es una florería e invernadero virtual interactivo disponible en **Invernadero 3D** (Three.js / React Three Fiber) y en **Modo 2D Pixel Art RPG** (HTML5 Canvas 2D sin dependencia de WebGL), desarrollado 100% en frontend sin backend ni bases de datos externas.

## Estado actual

- **Fase 1**: Prototipo del mundo virtual 3D *(Completada)*
- **Fase 2**: Jardinería, inventario persistente, ramos, regalos compartibles y controles móviles *(Completada)*
- **Fase 3**: Rediseño 2D RPG, animaciones, audio procedural, estabilidad WebGL2 y acceso LAN *(Completada)*
- **Fase 4**: Dirección artística 2D detallada, spritesheet multi-frame, taller de ramos en 4 pasos, formato de regalo v2 y **Lirio Araña Rojo** (*Lycoris radiata*) *(Completada)*
- **Fase 4.1**: Rediseño artístico integral 2D (activos externos en `public/assets/`, muro oblicuo con ventanales, estación de regadera accesible, exhibición de flor recolectada) y nuevo **Taller Botánico** de pantalla completa *(Completada)*
- **Fase 4.2**: Corrección responsive horizontal/vertical del Taller Botánico y compatibilidad de audio en iOS *(Completada)*
- **Fase 5**: Proporciones finales del Taller Botánico, formato de regalos compacto v3, experiencia de regalo en 5 etapas y preparación para despliegue en Cloudflare Pages *(Completada)*
- **Fase 5.1**: Ampliación de variedad floral (+50% flores por cantero, 38 plantas totales) con **Crisantemo Coral** (`chrysanthemum`) y **Lirio Blanco** (`white_lily`) *(Completada)*
- **Fase 6 (Petal Valley 2.0)**: **Cartas del valle**, narrativa extensible con 5 personajes originales, 15 retratos pixel art, 20 capítulos narrativos, tablón físico 2D/3D, encargos narrativos y recurrentes, Taller Botánico en modo encargo y modo libre simultáneo, Pétalos, niveles de florista, afinidad y **Diario del valle** *(Completada · Pendiente de aprobación local antes de desplegar)*

## Instalación y ejecución

```bash
npm install
npm run dev
```

Ejecución en red local (LAN) para probar desde celulares:

```bash
npm run dev:lan
```

Pruebas y compilación de producción:

```bash
npm test
npm run build
```

## Especies disponibles

1. **Rosa de Terciopelo** (`rose`)
2. **Tulipán Dorado** (`tulip`)
3. **Margarita Silvestre** (`daisy`)
4. **Girasol Alegre** (`sunflower`)
5. **Lavanda Aromática** (`lavender`)
6. **Lirio Araña Rojo** (`red_spider_lily` · *Lycoris radiata*)
7. **Crisantemo Coral** (`chrysanthemum` · *Chrysanthemum morifolium*)
8. **Lirio Blanco** (`white_lily` · *Lilium candidum*)

## Documentación

- [Visión del proyecto](docs/PROJECT_VISION.md)
- [Arquitectura](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Recursos y licencias](docs/ASSETS.md)
- [Registro de desarrollo](docs/DEVELOPMENT_LOG.md)
- [Guía de despliegue (Cloudflare Pages)](docs/DEPLOYMENT.md)
- [Narrativa y 20 capítulos](docs/NARRATIVE.md)
- [Personajes y retratos](docs/CHARACTERS.md)
- [Bucle de juego](docs/GAMEPLAY_LOOP.md)
- [Economía y progresión](docs/ECONOMY.md)
