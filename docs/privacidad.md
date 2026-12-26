# Privacidad y tratamiento de datos

**Oficina 3006 · Comprobantes** es una aplicación **sin backend**. Todo el
procesamiento (imagen, PDF y validaciones) ocurre **en el navegador de la persona
usuaria**; la aplicación no sube archivos ni datos a ningún servidor propio ni de
terceros.

## Qué datos se tratan

| Dato | Uso | Se guarda? |
|---|---|---|
| Comprobante de pago (imagen/PDF) | Se muestra y se incrusta en el PDF generado | **No**. Vive solo en memoria mientras la pestaña está abierta. |
| Nombre, matrícula, etapa, oficina | Se imprimen en el PDF y en el mensaje de WhatsApp | Solo si se activa «Recordar mis datos» (nombre, matrícula, etapa y oficina; nunca materias ni comprobante). |
| Materias | Se imprimen en el PDF | No. |
| Perfil y preferencias | Comodidad para la siguiente solicitud | IndexedDB del navegador (`baucher:last-profile`, `baucher:settings`) solo con «Recordar». |

## Qué sale del dispositivo

- **Nada** de forma automática.
- Al pulsar **Enviar por WhatsApp**, la app abre un enlace `wa.me` con un texto
  predefinido (nombre, matrícula, etapa, oficina y materias). El envío del PDF y
  del mensaje lo realiza la persona usuaria desde WhatsApp; a partir de ese
  momento aplican las condiciones y la política de WhatsApp/Meta.
- El sitio se sirve como archivos estáticos desde Netlify; como cualquier sitio
  web, el proveedor puede registrar métricas técnicas básicas (IP, fecha) según
  su propia política. La aplicación no usa cookies de analítica ni rastreadores.

## Sin rastreadores

- No hay analítica, píxeles publicitarios, cookies de seguimiento ni scripts de
  terceros.
- Las fuentes se cargan del sistema o de Google Fonts con caché local
  (`workbox`), sin envío de datos de la solicitud.
- El Service Worker solo almacena en caché los recursos estáticos de la app
  (`dist/`).

## Datos de demostración

- Las capturas de `docs/capturas/` usan datos ficticios (`ALUMNA DEMO`,
  `263000000001`, `2609B`) y un comprobante generado para documentación marcado
  **COMPROBANTE DEMO — SIN VALOR**.
- Los casos de `scripts/check-pdf.mjs` y `tests/` son sintéticos.

## Recomendaciones para la persona usuaria

- Usa la app en un dispositivo personal y confiable.
- Si usas un equipo compartido, pulsa **Borrar mis datos** al terminar y cierra
  la pestaña; también puedes borrar los datos del sitio desde la configuración
  del navegador.
- Envía el PDF solo al WhatsApp oficial de la Oficina 3006
  (+52 1 783 208 5248). No lo publiques en redes ni lo compartas con terceros.
- Verifica el PDF antes de enviarlo: contiene tu nombre, matrícula y tu
  comprobante de pago.

## Para quien desarrolla

1. No agregues backend, analítica, telemetría ni servicios externos sin
   autorización y sin actualizar este documento.
2. No subas capturas, comprobantes ni datos reales al repositorio.
3. Cualquier función nueva que guarde datos debe: ser opcional, estar documentada
   aquí, poder borrarse desde la app y limitarse a lo mínimo necesario.
4. Reporta problemas de seguridad por el canal interno (ver `SECURITY.md`), sin
   abrir issues públicos con datos personales.
