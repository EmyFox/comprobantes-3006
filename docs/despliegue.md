# Despliegue

La app es un sitio estático: **no requiere backend ni variables de entorno**.
El resultado de `npm run build` (`dist/`) se publica en cualquier hosting
estático con HTTPS (necesario para Service Workers fuera de `localhost`).

## Netlify

El repositorio incluye `netlify.toml` listo para usar:

```toml
[build]
  command = "npm run build"
  publish = "dist"
```

Pasos:

1. En Netlify: **Add new site → Import an existing project** y elige el
   repositorio `EmyFox/oficina-3006-comprobantes`.
2. Netlify detecta `netlify.toml`; no hay que capturar variables de entorno.
3. Publica. Cada push a la rama principal (o un deploy manual) reconstruye el
   sitio.

También puedes desplegar manualmente:

```bash
npm ci
npm run build
# subir el contenido de dist/ a cualquier hosting estático con HTTPS
```

## Cabeceras y caché (`netlify.toml`)

| Ruta | Cabecera |
|---|---|
| `/*` | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy: camera=(self), microphone=(), geolocation=()`, `X-XSS-Protection: 1; mode=block` |
| `/sw.js`, `/workbox-*.js` | `Cache-Control: no-cache, no-store, must-revalidate` (el Service Worker debe refrescarse) |
| `/manifest.webmanifest` | `Content-Type: application/manifest+json`, `Cache-Control: public, max-age=0, must-revalidate` |
| `/pwa-*.png`, `/icon.svg`, `/assets/*` | `Cache-Control: public, max-age=31536000, immutable` |
| `/*` (redirección) | `200` → `/index.html` (SPA) |

## Verificación después de publicar

- Abre la URL en una ventana de incógnito: la app debe cargar y permitir subir
  un comprobante de prueba.
- En Chrome DevTools → **Application → Service Workers** debe aparecer el
  Service Worker activo y el manifest **Oficina 3006 · Comprobantes**.
- Activa **Offline** en DevTools y recarga: la app debe seguir abriendo.
- Prueba en un teléfono: instalar la PWA, subir foto y PDF, generar y descargar
  el PDF, y abrir el enlace de WhatsApp.

## Notas

- Si algún día se agrega backend, dominio propio o analítica, actualiza también
  `docs/privacidad.md` y las cabeceras CSP/permisos.
- El nombre del repositorio o del sitio puede cambiar sin afectar a la app: el
  `manifest.id` es `/` y el Service Worker se registra con rutas relativas al
  origen.
