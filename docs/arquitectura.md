# Arquitectura

**Oficina 3006 · Comprobantes** es una **PWA sin backend**: una aplicación React
que se instala en el navegador y hace todo el trabajo en el dispositivo.

```text
┌──────────────────────────── Navegador / PWA (sin servidor) ────────────────────────────┐
│                                                                                        │
│  App.jsx  (flujo de 3 pasos)                                                           │
│   │                                                                                    │
│   ├── Paso 1 · Subir comprobante                                                       │
│   │     archivo (JPG, PNG, WEBP, PDF; ≤ 12 MB) → validación de tipo/tamaño             │
│   │                                                                                    │
│   ├── Paso 2 · Anotar datos                                                            │
│   │     nombre, matrícula (8–16 dígitos), etapa, oficina (3006), materias              │
│   │     catálogo de 22 módulos (lib/known.js) con búsqueda sin acentos                │
│   │                                                                                    │
│   └── Paso 3 · Generar y enviar                                                        │
│         lib/pdf.js  →  PDF de una sola hoja (carta 612 × 792 pt)                        │
│         → descarga + enlace wa.me a Oficina 3006                                       │
│                                                                                        │
│  lib/validation.js (Zod)      lib/storage.js (idb-keyval)      lib/known.js           │
│  components/ (Progress, Confidence, PWAInstall)                                        │
│  Service Worker + manifest (vite-plugin-pwa / Workbox)                                 │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

## Flujo de la aplicación

1. **Paso 1 — Subir el comprobante.** `App.jsx` acepta una imagen (JPG, PNG,
   WEBP) o un PDF; rechaza más de 12 MB y avisa si es HEIC/HEIF (iPhone) porque
   no se puede incrustar directamente. Mantiene una vista previa (objeto URL) y
   solo un archivo activo.
2. **Paso 2 — Anotar datos.** El formulario arranca con `oficina: '3006'`. Las
   materias se capturan por número o nombre: `parseExamInput` reconoce
   `4`, `4 - Ser social…`, el nombre exacto del catálogo o texto libre; si no
   hay número, se asigna uno correlativo. La validación final la hace `zod`
   (`voucherSchema`): nombre ≥ 5, matrícula 8–16 dígitos, etapa ≥ 4 caracteres,
   oficina 3–6 dígitos y al menos una materia con número y nombre ≥ 3.
3. **Paso 3 — Generar y enviar.** `createVoucherPdf` construye el documento;
   `downloadPdf` lo descarga como `baucher_<nombre>.pdf` y el botón de WhatsApp
   abre `wa.me/5217832085248` con el resumen de la solicitud. **Sin enviar el PDF
   por WhatsApp la solicitud no es válida.**

## Generación del PDF (`src/lib/pdf.js`)

- **Objetivo:** una única hoja carta (612 × 792 pt) con encabezado
  “OFICINA 3006”, datos de la persona, tabla de materias y pie.
- **Diseño adaptable:** `planLayout` prueba combinaciones de tamaño de letra y
  número de columnas; `flowFits` comprueba que todo quepa en una página. Si el
  contenido es imposible de encajar, lanza `CONTENT_TOO_LONG` en lugar de crear
  una segunda hoja o recortar texto.
- **Comprobante:** las imágenes se redibujan en el navegador a JPEG (canvas,
  `fileToJpegBytes`); los PDF se incrustan con `pdf-lib` (`embedPage`) y se
  rechazan si tienen más de una página (`PDF_MULTIPLE_PAGES`) o si no se pueden
  leer (`PDF_UNREADABLE`).
- **Metadatos:** autor y creador `Oficina 3006`.
- **Prueba de estrés:** `scripts/check-pdf.mjs` (`npm run check:pdf`) genera
  decenas de casos límite (muchas materias, textos de 1000–2000 caracteres,
  acentos, emojis, PDF de 2 páginas, PDF corrupto) y verifica que **todos** den
  una sola hoja de 612 × 792 pt o un error claro.

## Catálogo de materias (`src/lib/known.js`)

- `KNOWN_EXAMS`: 22 módulos de Preparatoria Abierta (clave numérica `1`–`22`).
- `DEFAULT_EXAMS`: fila vacía inicial.
- `REQUIRED_FIELDS`: `name`, `matricula`, `etapa`, `oficina`.

Para agregar o corregir una materia se edita `KNOWN_EXAMS`; la app y el PDF la
toman de ahí. El módulo 22 es `INFORMÁTICA` (texto libre permitido para
cualquier otra materia).

## Persistencia local (`src/lib/storage.js`)

- `idb-keyval` sobre IndexedDB: claves `baucher:last-profile` (sin `exams`) y
  `baucher:settings`.
- `rememberProfile` está **desactivado por defecto**; si se activa solo guarda
  `nombre`, `matrícula`, `etapa` y `oficina`. Se puede borrar con
  «Borrar mis datos».
- No se guarda el comprobante ni el PDF generado.

## PWA y sin conexión

- `vite-plugin-pwa` con `registerType: 'autoUpdate'`; Workbox precachea
  `js, css, html, svg, png, ico, woff2` y usa `navigateFallback: index.html`.
- `main.jsx` registra el Service Worker (`virtual:pwa-register`) y muestra avisos
  en consola.
- Manifest (`vite.config.js`): nombre **Oficina 3006 · Comprobantes**,
  `short_name` Oficina 3006, tema guinda `#9B2247`, orientación vertical,
  atajos «Nueva solicitud» y «Enviar por WhatsApp», y `file_handlers` para abrir
  JPG/PNG/WEBP/PDF.
- Iconos en `public/` (`pwa-192x192.png`, `pwa-512x512.png`, `icon.svg`, etc.).
- `PWAInstall.jsx` ofrece instalar en Android y una guía para iOS.

## Seguridad y cabeceras

- Todo el cómputo es local; la única salida es el enlace a WhatsApp que abre la
  persona usuaria.
- `netlify.toml` aplica `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy: no-referrer`, `Permissions-Policy` (solo cámara) y cachés
  adecuadas para `sw.js`, `manifest.webmanifest`, iconos y assets.
- Sin backend no hay claves ni `.env`. Si en el futuro se agrega uno, debe
  documentarse aquí y en [`privacidad.md`](privacidad.md).
