# Guía de Despliegue Estático — Cloudflare Workers Static Assets / Pages

**Petal Valley** es una aplicación 100% frontend compilada con Vite. No requiere servidores, bases de datos ni variables de entorno privadas.

## Despliegue en Cloudflare Workers Static Assets (recomendado)

1. Conecta el repositorio en **Cloudflare Dashboard → Workers & Pages → Create → Workers** (o mediante Wrangler con `assets: { directory: "./dist" }`).
2. Configura:
   - **Build command**: `npm run build`
   - **Static assets directory**: `dist`
   - **Environment variables**: Ninguna requerida.

## Alternativa: Cloudflare Pages

1. Conecta tu repositorio Git (GitHub / GitLab) en **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Configura los parámetros de compilación:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Production branch**: `main` (o la rama principal de tu repositorio)
   - **Environment variables**: Ninguna requerida (no almacenar secretos en variables `VITE_*`).

## Enlaces de regalo `#/gift/...` en hosting estático

- Los enlaces utilizan el fragmento de URL (`#/gift/<datos_comprimidos>`), por lo que el navegador siempre solicita el `index.html` raíz sin necesitar reglas de rewrite en el servidor.
- Todas las rutas de recursos utilizan `./assets/...` y `base: './'` en `vite.config.js`, garantizando compatibilidad tanto en dominios raíz como en subcarpetas.
- **Nota sobre vistas previas (Open Graph)**: Al ser un sitio estático sin backend donde el ramo viaja en el fragmento `#`, aplicaciones como WhatsApp o Instagram mostrarán la vista previa general de Petal Valley (`index.html` + `og-preview.svg`) y al abrir el enlace se reconstruirá el ramo personalizado exacto.

## Verificación local antes de publicar

```bash
npm test
npm run build
npm run preview
```
