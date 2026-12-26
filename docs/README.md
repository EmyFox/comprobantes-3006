# Documentación — Oficina 3006 · Comprobantes

Índice de la documentación del proyecto. El punto de entrada del repositorio es
[`../README.md`](../README.md).

| Documento | Para qué sirve |
|---|---|
| [`arquitectura.md`](arquitectura.md) | Flujo de la aplicación, módulos, generación del PDF y PWA |
| [`uso.md`](uso.md) | Guía para la persona usuaria y para la oficina |
| [`privacidad.md`](privacidad.md) | Qué datos se tratan, dónde se guardan y qué nunca sale del dispositivo |
| [`desarrollo.md`](desarrollo.md) | Entorno, comandos, pruebas y cómo extender el catálogo de materias |
| [`despliegue.md`](despliegue.md) | Publicación estática en Netlify y cabeceras de seguridad |
| [`../SECURITY.md`](../SECURITY.md) | Política de seguridad (obligatoria) |
| [`../CONTRIBUTING.md`](../CONTRIBUTING.md) | Cómo contribuir |
| [`../CHANGELOG.md`](../CHANGELOG.md) | Historial de versiones |

## Regla de oro

El proyecto **no tiene backend**: todo el procesamiento ocurre en el navegador.
Nunca agregues servicios externos, analítica ni envío de archivos sin
autorización y sin actualizar [`privacidad.md`](privacidad.md).

No subas al repositorio comprobantes reales, fotografías de personas, datos
personales, `.env`, `node_modules`, `dist`, `dev-dist` ni logs.
