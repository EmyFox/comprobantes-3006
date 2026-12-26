# Historial de versiones

Formato `MAYOR.MENOR.PARCHE`.

## 1.2.0 — 2026-12-26

Renombre final para portafolio, licencia y limpieza de código.

- **Repositorio:** `comprobantes-3006` (antes `oficina-3006-comprobantes`).
- **Licencia:** pasa a **uso con permiso — todos los derechos reservados**
  (`LICENSE`); se retira MIT. El código se publica únicamente para consulta y
  evaluación de portafolio.
- **Limpieza:** se elimina el componente sin uso `Confidence.jsx`, sus estilos y
  la persistencia muerta de preferencias (`baucher:settings`); se retira el icono
  sin uso `public/icon-64.png`.
- **README:** nueva sección «Retos técnicos del proyecto» y enlaces al
  repositorio nuevo.

## 1.1.0 — 2026-12-26

Renombre y documentación profesional. Sin cambios de comportamiento para la
persona usuaria (mismo flujo de 3 pasos, mismo PDF).

- **Nombre del proyecto:** `oficina-3006-comprobantes`; el título visible pasa a
  **Oficina 3006 · Comprobantes** (encabezado, `<title>`, manifest PWA y
  metadatos).
- **Documentación:** nueva carpeta `docs/` (índice, arquitectura, uso,
  privacidad, desarrollo, despliegue), README reescrito, `CHANGELOG.md`,
  `SECURITY.md` y `CONTRIBUTING.md`.
- **Capturas:** se mueven de `docs/screenshots/` a `docs/capturas/` (con
  `demo-voucher.png`).
- **Pruebas:** primeras pruebas unitarias con `node:test` (`npm test`) para las
  reglas de validación y el catálogo de 22 módulos.
- **Repositorio:** `.editorconfig`, metadatos de `package.json` (`license`,
  `engines`, `private`), nombre/versión alineados en `package-lock.json` y
  `docs/linkedin/` fuera de Git (material de difusión local).

## 1.0.0 — 2026-08-28

- Primera versión publicada: PWA offline que convierte un comprobante de pago
  en una solicitud de examen (1 comprobante por solicitud, catálogo de 22
  materias, PDF con `pdf-lib`, instalación PWA, colores guinda/verde/dorado).
- 2026-09-24: documentación con capturas del flujo usando datos sintéticos y
  comprobante demo.
- 2026-11-11: PDF de **una sola hoja** con ajuste automático de fuente y
  columnas; interfaz móvil más limpia; validación de PDF de varias hojas y
  errores claros de contenido imposible.
