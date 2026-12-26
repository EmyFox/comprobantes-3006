# Desarrollo

## Requisitos

- Node.js **20 o superior** (probado con 24) y npm 10+.
- Un navegador moderno (Chrome/Edge para probar la PWA e instalación).
- No se necesita backend ni base de datos.

## Puesta en marcha

```bash
npm ci             # Instala dependencias exactas del lockfile
npm run dev        # Servidor Vite en http://localhost:5173
```

Para probar la PWA instalada y el Service Worker conviene `npm run build` +
`npm run preview` (Vite sirve `dist/` con HTTPS/localhost).

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo de Vite. |
| `npm run build` | Compila a `dist/` y genera el Service Worker (`sw.js`, Workbox). |
| `npm run preview` | Sirve localmente la compilación de producción. |
| `npm test` | Pruebas de validación y catálogo con `node:test` (sin navegador). |
| `npm run check:pdf` | Prueba de estrés del PDF: ~28 casos límite; todos deben dar **una hoja** de 612×792 pt o un error claro. Puede tardar varios minutos porque genera documentos grandes. |

Antes de publicar: `npm test`, `npm run check:pdf`, `npm run build` y prueba
manual en móvil y escritorio de: subir foto, subir PDF, subir PDF de 2 hojas
(debe rechazarse), generar PDF, descargar e instalar la PWA.

## Estructura

```text
src/
  App.jsx                Flujo de 3 pasos, estado, WhatsApp y descarga
  main.jsx               Bootstrap de React y registro del Service Worker
  styles.css             Estilos, accesibilidad y responsive
  components/
    Progress.jsx         Indicador de pasos
    Confidence.jsx       Indicador de validación
    PWAInstall.jsx       Instalación Android / guía iOS
  lib/
    known.js             22 módulos (KNOWN_EXAMS), DEFAULT_EXAMS, REQUIRED_FIELDS
    pdf.js               planLayout + createVoucherPdf + downloadPdf
    storage.js           Perfil y preferencias con idb-keyval
    validation.js        voucherSchema (Zod)
public/                  Iconos de la PWA (png, ico, svg)
scripts/check-pdf.mjs    Prueba de estrés del generador
tests/validation.test.mjs Pruebas unitarias
docs/                    Documentación, capturas y comprobante demo
```

## Cómo extender

### Cambiar o agregar materias

Edita `KNOWN_EXAMS` en `src/lib/known.js` (clave numérica → nombre en
mayúsculas). El catálogo se usa para autocompletar y para resolver números; el
texto libre sigue permitido. Actualiza `tests/validation.test.mjs` si cambia el
total o algún nombre canónico.

### Tocar el PDF

- `planLayout` elige fuente y columnas; `flowFits` decide si cabe en una hoja.
- Los márgenes, colores y textos están en `pdf.js` (`drawHeader`, `drawFooter`,
  `drawBlocks`).
- Mantén la garantía: **una sola página**; si no cabe, lanza
  `CONTENT_TOO_LONG`. Agrega casos a `scripts/check-pdf.mjs` si cambias reglas.
- El nombre del archivo descargado es `baucher_<nombre>.pdf`.

### Cambiar textos o marca

- Título y metadatos: `index.html` (`<title>`, `description`, `theme-color`).
- Manifest PWA: `vite.config.js` (`name`, `short_name`, `description`,
  `theme_color`, iconos, atajos).
- Encabezado visible: `src/App.jsx` (bloque `topbar`).
- Colores: variables y clases en `src/styles.css` (guinda `#9B2247`, verde y
  dorado).

### Validaciones

`src/lib/validation.js` define `voucherSchema` con Zod: nombre ≥ 5, matrícula
8–16 dígitos, etapa ≥ 4, oficina 3–6 dígitos y al menos una materia con número y
nombre ≥ 3. `parseExamInput` en `App.jsx` normaliza lo que escribe la persona
(`4`, `4 - Nombre`, nombre exacto o texto libre).

## Convenciones

- **Privacidad primero:** sin backend, sin analítica, sin envío de archivos. Los
  cambios que toquen datos deben reflejarse en `docs/privacidad.md`.
- **Sin dependencias innecesarias:** la app pesa poco y funciona offline; evita
  librerías que rompan el Service Worker o el bundle.
- **Español** en interfaz, documentación y mensajes de error; sin códigos
  técnicos visibles para la persona usuaria.
- **Accesibilidad:** botones grandes, foco visible, `prefers-reduced-motion`,
  contraste adecuado.
- **Datos sintéticos** en pruebas, capturas y documentación.
- Un cambio de comportamiento = prueba nueva o actualizada + entrada en
  `CHANGELOG.md`.

## Solución de problemas

| Problema | Causa | Solución |
|---|---|---|
| El Service Worker no se actualiza | Caché del navegador | `npm run build`, recarga forzada; el registro usa `autoUpdate`. |
| `npm test` falla al resolver `zod` | No se ejecutó `npm ci` | Instala dependencias; las pruebas corren en Node, no en navegador. |
| `npm run check:pdf` tarda mucho | Genera decenas de PDFs grandes | Es normal; en equipos lentos puede tardar varios minutos. |
| PDF rechazado como `PDF_MULTIPLE_PAGES` | Comprobante en PDF de varias hojas | Sube solo la hoja del pago o una foto. |
