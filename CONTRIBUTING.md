# Cómo contribuir

Gracias por ayudar a mejorar **Oficina 3006 · Comprobantes**. Antes de abrir un
issue o un pull request:

1. **Lee** [`README.md`](README.md), [`docs/arquitectura.md`](docs/arquitectura.md)
   y esta guía.
2. **Privacidad primero:** nunca incluyas comprobantes reales, fotografías de
   personas, nombres, matrículas ni capturas con datos personales. Usa los datos
   sintéticos de `docs/capturas/` o inventa los tuyos (`ALUMNA DEMO`).
3. **Sin backend:** el proyecto debe seguir siendo una PWA estática y offline.
   Cualquier propuesta que agregue servidor, analítica o servicios externos debe
   discutirse primero en un issue y actualizar `docs/privacidad.md`.
4. **Pruebas:** ejecuta antes de enviar:
   ```bash
   npm ci
   npm test
   npm run check:pdf
   npm run build
   ```
5. **Estilo:** español en interfaz, documentación y mensajes; sin códigos
   técnicos visibles; accesibilidad (botones grandes, foco visible,
   `prefers-reduced-motion`).
6. **Documentación:** si cambias comportamiento, actualiza el documento de
   `docs/` que corresponda y agrega una entrada en `CHANGELOG.md`.
7. **Commits:** mensajes claros y atómicos (por ejemplo `feat:`, `fix:`,
   `docs:`). No mezcles cambios de formato con cambios funcionales.

## Reportar un error

Incluye:

- Qué intentabas hacer y qué pasó (pasos).
- Navegador/dispositivo (Chrome Android, Safari iOS, escritorio…).
- Tipo de comprobante (JPG, PNG, WEBP, PDF) y tamaño aproximado.
- **Nunca** adjuntes el comprobante real ni datos personales; describe el caso o
  usa uno de demostración.

## Proponer una mejora

Abre un issue describiendo el problema o la necesidad, la alternativa propuesta
y su impacto en privacidad y accesibilidad.

## Licencia

El proyecto se publica bajo una licencia de **uso con permiso — todos los
derechos reservados** (`LICENSE`): se puede consultar y evaluar, pero cualquier
uso, copia, modificación o distribución requiere autorización previa y por
escrito del autor. Al enviar una contribución aceptas que se incorpore al
proyecto bajo esos mismos términos.
