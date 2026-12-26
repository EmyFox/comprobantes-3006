# Oficina 3006 · Comprobantes

PWA instalable y **100 % offline** que convierte un **comprobante de pago** en
una **solicitud de examen** para la **Oficina 3006 de Preparatoria Abierta,
Tuxpan, Veracruz**.

El procesamiento ocurre en el navegador: no requiere backend, no sube
fotografías y no envía datos automáticamente a terceros.

**Repositorio:** `EmyFox/comprobantes-3006` · **Stack:** React 18 + Vite 6 + `pdf-lib` + PWA · **Licencia:** uso con permiso (ver [`LICENSE`](LICENSE))

## Funcionalidades

- Carga de un comprobante en **JPG, PNG, WEBP o PDF** (máximo 12 MB), con vista
  previa y detección de HEIC de iPhone.
- Captura de **nombre, matrícula, etapa, oficina y una o más materias**, con
  catálogo de los 22 módulos y búsqueda tolerante a mayúsculas y acentos.
- Generación del **PDF de solicitud en una sola hoja**: el texto se ajusta solo
  y el comprobante se escala completo, sin recortes ni páginas extra.
- **Envío por WhatsApp** a la Oficina 3006 con el resumen de la solicitud; sin
  ese envío la solicitud no es válida.
- **Instalación como PWA** en Android, iOS y navegadores de escritorio, con
  funcionamiento sin conexión.
- Recordar datos básicos es **opcional** (desactivado por defecto, solo
  `nombre`, `matrícula`, `etapa` y `oficina`).
- Interfaz accesible: objetivos táctiles amplios, foco visible y respeto por
  `prefers-reduced-motion`.

## Retos técnicos del proyecto

- **PDF garantizado en una sola hoja:** `planLayout` prueba tamaños de fuente y
  columnas y `flowFits` verifica que todo quepa en una página carta; si el
  contenido es imposible lanza `CONTENT_TOO_LONG` en lugar de recortar o crear
  una segunda hoja. Lo respalda una prueba de estrés con ~28 casos límite.
- **Offline-first real:** PWA con Workbox que precachea la app y funciona sin
  conexión; sin backend, sin cuentas y sin envío de archivos.
- **Incrustar comprobantes de cualquier tipo:** imágenes redibujadas a JPEG en
  canvas y PDF de una página incrustados con `pdf-lib`; PDF de varias hojas,
  archivos corruptos y HEIC se detectan con mensajes claros.
- **Validación y catálogo:** esquemas Zod para todos los campos, catálogo de los
  22 módulos con búsqueda sin acentos y texto libre controlado.
- **Calidad:** pruebas unitarias con `node:test` y verificación automática del
  generador de PDF.

## Capturas

Flujo completo en tres pasos, capturado de la app real (escritorio 1280×800 y
móvil 390×844):

| Paso 1 · Sube tu comprobante | Paso 2 · Anota tus datos | Paso 3 · Descarga y envía |
|---|---|---|
| ![Paso 1 en escritorio](docs/capturas/inicio-escritorio.png) | ![Paso 2 en escritorio](docs/capturas/captura-datos-escritorio.png) | ![Paso 3 en escritorio](docs/capturas/descarga-escritorio.png) |

![Paso 1 en móvil](docs/capturas/inicio-movil.png)

> **Datos ficticios:** todas las capturas usan datos sintéticos de demostración
> (`ALUMNA DEMO`, matrícula `263000000001`, etapa `2609B`) y el comprobante
> visible es `docs/capturas/demo-voucher.png`, una imagen generada solo para la
> documentación y marcada como **COMPROBANTE DEMO — SIN VALOR**. No contiene
> datos de ninguna persona real.

## Uso en 3 pasos

1. **Sube tu comprobante:** foto (JPG, PNG, WEBP) o PDF del pago, máximo 12 MB.
   Sin comprobante no se puede continuar. Si la foto es HEIC de iPhone, cambia a
   «Más compatible» en Ajustes → Cámara y vuelve a tomarla.
2. **Anota tus datos:** nombre completo, matrícula (8 a 16 dígitos), etapa
   (p. ej. `2609B`) y materias (escribe el número o el nombre y elige de la
   lista). La oficina ya viene con `3006`.
3. **Descarga y envía:** la app genera el PDF y lo descarga. **Obligatorio:**
   envíalo por WhatsApp a la Oficina 3006; sin ese envío la solicitud **no es
   válida**.

Costo de referencia: **$101 por examen** (p. ej. 2 materias = $202). Pagos en
banco o banca electrónica solo de **lunes a viernes, 9:00 AM a 5:00 PM**; fuera
de ese horario el pago no se hace válido. Verifica siempre los requisitos
vigentes con la oficina antes de pagar.

## Privacidad

- Los archivos seleccionados **se procesan en el dispositivo** y no se envían a
  ningún servidor desde esta aplicación.
- Si se activa «recordar datos», solo se guardan localmente `nombre`,
  `matrícula`, `etapa` y `oficina` en IndexedDB; se puede borrar desde la app o
  el navegador.
- Esta aplicación **genera un documento**: la persona usuaria debe verificar los
  datos, requisitos, costos, horarios y canales de entrega vigentes. No
  sustituye las instrucciones oficiales de la institución.

Detalle completo en [`docs/privacidad.md`](docs/privacidad.md) y
[`SECURITY.md`](SECURITY.md).

## Tecnología

| Pieza | Uso |
|---|---|
| React 18 + Vite 6 | Interfaz y compilación |
| `vite-plugin-pwa` (Workbox) | Service Worker, manifest e instalación offline |
| `pdf-lib` | Generación del PDF de una hoja e incrustación del comprobante |
| `zod` | Validación de nombre, matrícula, etapa, oficina y materias |
| `idb-keyval` | Perfil y preferencias locales opcionales (IndexedDB) |
| `lucide-react` | Iconografía |
| `sharp` (dev) | Generación local de imágenes de documentación (no entra al bundle) |

## Desarrollo

Requisitos: **Node.js 20+** y npm 10+.

```bash
npm ci            # Instalar dependencias
npm run dev       # Servidor de desarrollo (http://localhost:5173)
npm test          # Pruebas de validación (node:test)
npm run check:pdf # Verifica que el PDF siempre sea una sola hoja
npm run build     # Compilación de producción en dist/
npm run preview   # Sirve dist/ localmente
```

Antes de publicar, ejecuta `npm run build` y prueba en el navegador objetivo la
carga de imágenes/PDF, la generación del PDF y la instalación de la PWA.

## Estructura

```text
├── src/
│   ├── App.jsx              Flujo de 3 pasos, estado y descarga
│   ├── main.jsx             Punto de entrada + registro del Service Worker
│   ├── styles.css           Estilos, accesibilidad y responsive
│   ├── components/          Progress, PWAInstall
│   └── lib/
│       ├── known.js         Catálogo de 22 módulos y campos requeridos
│       ├── pdf.js           Plan de diseño y creación del PDF (1 hoja)
│       ├── storage.js       Perfil y preferencias en IndexedDB
│       └── validation.js    Esquemas Zod
├── public/                  Iconos y recursos estáticos de la PWA
├── scripts/check-pdf.mjs    Prueba de estrés del generador de PDF
├── tests/                   Pruebas unitarias (node:test)
├── docs/                    Documentación, capturas y comprobante demo
├── index.html               Metadatos, tema y splash
├── vite.config.js           Configuración de Vite + PWA (manifest, Workbox)
└── netlify.toml             Cabeceras de seguridad y despliegue estático
```

## Documentación

| Documento | Contenido |
|---|---|
| [`docs/README.md`](docs/README.md) | Índice de la documentación |
| [`docs/arquitectura.md`](docs/arquitectura.md) | Flujo de datos, módulos, PDF y PWA |
| [`docs/uso.md`](docs/uso.md) | Guía para la persona usuaria y la oficina |
| [`docs/privacidad.md`](docs/privacidad.md) | Tratamiento de datos personales y del comprobante |
| [`docs/desarrollo.md`](docs/desarrollo.md) | Entorno, comandos, pruebas y cómo extender el catálogo |
| [`docs/despliegue.md`](docs/despliegue.md) | Publicación estática (Netlify) y cabeceras |
| [`CHANGELOG.md`](CHANGELOG.md) | Historial de versiones |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Cómo contribuir sin romper la privacidad |
| [`SECURITY.md`](SECURITY.md) | Política de seguridad |

## Licencia

**Uso con permiso — todos los derechos reservados.** Ver [`LICENSE`](LICENSE).
El código se publica únicamente para consulta y evaluación de portafolio;
cualquier uso (comercial, institucional, interno o en producción), copia,
modificación o distribución requiere autorización previa y por escrito del
autor. Las dependencias de terceros conservan sus propias licencias.
