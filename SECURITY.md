# Política de seguridad

**Oficina 3006 · Comprobantes** procesa comprobantes de pago y datos personales
básicos (nombre, matrícula, etapa) **íntegramente en el navegador de la persona
usuaria**. Este documento resume las reglas para mantenerlo así.

## Principios

1. **Sin backend:** no hay servidor, base de datos ni API propios. No agregues
   uno sin autorización de la oficina y sin actualizar `docs/privacidad.md`.
2. **Sin rastreadores:** no hay analítica, cookies de seguimiento ni scripts de
   terceros. Las únicas conexiones salen del enlace `wa.me` que abre la persona
   usuaria.
3. **Mínimo dato:** el comprobante y las materias nunca se guardan. «Recordar
   mis datos» es opcional y solo guarda nombre, matrícula, etapa y oficina en
   IndexedDB; se borra desde la app o el navegador.
4. **Datos sintéticos:** pruebas, capturas y documentación usan datos ficticios
   (`ALUMNA DEMO`, `263000000001`, `2609B`, comprobante marcado como demo).

## Lo que nunca se publica en Git

- Comprobantes de pago reales, fotografías de personas, listas de alumnos,
  matrículas o cualquier dato personal.
- `node_modules/`, `dist/`, `dev-dist/`, `.netlify/`, `.env*`, logs.
- Material de difusión local (`docs/linkedin/`, ignorado a propósito).
- Archivos del sistema (`.DS_Store`, `Thumbs.db`).

Antes de cada `push`:

```bash
git status --ignored
git diff --cached --stat
```

## Dependencias y cadena de suministro

- Instala siempre con `npm ci` (lockfile) y revisa `npm audit` antes de
  actualizar dependencias.
- Mantén el proyecto sin dependencias de servidor; las de desarrollo (`sharp`)
  no se incluyen en el bundle.
- El Service Worker solo precachea recursos del propio sitio; no agregues
  `runtimeCaching` de terceros sin revisarlo.

## Sitio publicado

- Sirve siempre por **HTTPS** (los Service Workers lo exigen fuera de
  `localhost`).
- `netlify.toml` aplica cabeceras de seguridad (`nosniff`, `DENY`,
  `no-referrer`, `Permissions-Policy` con cámara únicamente, etc.). Mantenlas al
  cambiar de hosting.
- No hay variables de entorno ni secretos que rotar. Si se agrega un backend,
  sus credenciales vivirán fuera del repositorio (`.env` ignorado + gestor de
  secretos del hosting).

## Reportar un problema

No abras issues públicos con datos personales. Repórtalo por el canal interno de
la Oficina 3006 indicando qué se expuso, dónde y cuándo.
