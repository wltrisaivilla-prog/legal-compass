# Preparación y aplicación manual en Hostinger

## Preparar el build

Usar Node 22 o 24 y el lockfile npm versionado: `npm ci`, `npm run build`,
`npm run lint`, `npm test` y `git diff --check`.
Copiar `.env.example` a `.env` y completar los valores localmente antes del build.
Nunca subir ninguno de estos archivos de entorno a `public_html`.
Las variables `VITE_*` se incorporan al navegador: solo admiten configuración pública,
nunca credenciales privadas de PayPal ni claves Supabase service-role.
Los secretos de backend deben configurarse en el proveedor del backend.
Cualquier secreto previamente expuesto en Git debe rotarse manualmente; quitar `.env`
del seguimiento no lo elimina del historial. El archivo local se conserva.

## Aplicación manual en Hostinger

1. Hacer una copia completa del contenido actual de `public_html`, incluidos archivos
   ocultos y `.htaccess`, fuera de la raíz pública. Conservar la copia del último build
   y su configuración. No iniciar el reemplazo sin este respaldo.
2. Subir el **contenido** de `dist/` a `public_html`: `index.html`, `spa.html`, las carpetas de rutas (incluidas las seis áreas dentro de servicios/), `assets/`, `.htaccess`,
   `robots.txt`, `sitemap.xml`, `llms.txt`, favicon, documentos PDF/DOC/DOCX/ZIP y demás
   archivos públicos generados. No subir la carpeta `dist` como subcarpeta.
3. Subir primero assets y documentos; reemplazar después los doce HTML de ruta, `spa.html` y los archivos
   de rastreo. Reemplazar únicamente archivos correspondientes a esta aplicación.
4. **No borrar** otros sitios, subdirectorios, `.well-known`, archivos de validación,
   configuración de Hostinger, uploads, documentos existentes ni los assets del build
   anterior durante la transición. No subir `.env`, fuentes, `.git` o `node_modules`.
5. Antes de reemplazar `.htaccess`, comprobar si ya existe en `public_html` y comparar
   sus reglas. Integrar la prioridad de HTML estático y el fallback SPA después de reglas específicas existentes;
   conservar HTTPS, redirecciones, caché, seguridad y reglas de otras aplicaciones.
   La propuesta requiere Apache 2.4, `mod_rewrite` y permiso de overrides. Si no hay
   archivo previo, instalar el generado. Activar la visualización de archivos ocultos
   en el administrador/cliente de archivos para no omitirlo.
6. Abrir directamente y recargar `/`, `/quienes-somos`, `/servicios`, `/documentos`,
   `/faq` y `/contacto`. Probar navegación, búsquedas de servicios, FAQ, modal de compra
   y vistas previas. Abrir también las seis URLs /servicios/ por área legal.
   Comprobar títulos, canonical y FAQPage propio solo en /faq y las seis landings.
   Revisar los archivos de rastreo, imágenes y documentos y que un asset inexistente
   devuelva 404. Formspree y PayPal requieren una prueba autorizada separada de envío
   y pago reales; no realizar operaciones reales como parte de una prueba de humo.
7. Para rollback, restaurar desde la copia previa todos los HTML y carpetas de rutas, assets, documentos,
   archivos de rastreo y el `.htaccess` original como un conjunto. Limpiar caché de
   Hostinger/CDN si corresponde y repetir las comprobaciones de rutas y archivos.

`_redirects` se conserva para otros hosts; Apache usa `.htaccess`.
El postbuild copia explícitamente ambos y los tres archivos de rastreo a `dist`.
No se ha desplegado ni cambiado la configuración de producción desde esta rama.

## Videos destacados

### Ubicación

Los MP4 no forman parte del repositorio ni de `dist/`. Van en
`public_html/media/videos/` con nombre versionado, por ejemplo
`01-prevencion-convivios-v1.mp4`. Las miniaturas (JPG) sí están en
`src/assets/videos/` y se publican con el build.

El catálogo está en `src/data/videos.ts`. Todo cambio del catálogo requiere
recompilar y volver a publicar.

### Configuración de producción

El build necesita un `.env` local (ignorado por Git) con `VITE_PAYPAL_CLIENT_ID`,
`VITE_SUPABASE_PROJECT_ID`, `VITE_SUPABASE_PUBLISHABLE_KEY` y `VITE_SUPABASE_URL`.
Son valores públicos que ya viajan en el JavaScript del sitio publicado. Tomarlos
de los paneles de PayPal (app en modo Live) y Supabase (Settings > API) de este
proyecto, o del bundle publicado en `fuentes-asociados.com`. Usar solo la clave
`anon`/publishable, nunca `service_role` ni secretos de PayPal.

### Primera publicación

Hacerla solo con la rama ya aprobada y fusionada en `main`.

1. **Compilar:** `git switch main`, `git pull`, `npm ci`, `npm run lint`,
   `npm test`, `npm run build`. Anotar el SHA con `git rev-parse HEAD`.
2. **Verificar configuración:** confirmar que `.env` tiene las cuatro variables y
   que en `dist/` abre la vista de compra de `/documentos` con los botones de PayPal
   (`npm run preview`), sin pagar.
3. **Respaldar:** en el Administrador de archivos de Hostinger, con archivos ocultos
   visibles, comprimir todo `public_html` de `fuentes-asociados.com`, descargar el
   ZIP y guardarlo fuera de la raíz pública. Comprobar que abre y contiene
   `.htaccess`.
4. **Subir videos primero:** crear `public_html/media/videos/` y subir los cinco
   `*-v1.mp4`. Verificar tamaño de cada uno.
5. **Validar videos antes de publicar:** ejecutar los comandos de "Comprobar después
   de publicar" para los cinco. Si alguno falla, detenerse: el sitio actual no cambia.
6. **Publicar el build:** subir el contenido de `dist/` en este orden: `assets/`,
   documentos, y al final los HTML de rutas, `spa.html` y archivos de rastreo.
   Comparar `.htaccess` antes de reemplazarlo; esta fase no lo modifica.
7. **Limpiar caché** de Hostinger/CDN y repetir las comprobaciones.

### Agregar, actualizar, ordenar y desactivar

- **Agregar:** subir el MP4, guardar su miniatura en `src/assets/videos/` y añadir
  una entrada al catálogo.
- **Actualizar:** subir el archivo con la versión siguiente (`-v2`), cambiar `src`
  y la miniatura. No sobrescribir `-v1`: evita copias en caché y permite revertir.
- **Ordenar:** mover la entrada en la lista; ese es el orden en pantalla.
- **Desactivar:** `active: false`. Sin videos activos se ocultan la sección y el
  botón de acceso en móvil.

Formato recomendado: MP4 H.264 + AAC con `faststart`; vertical 9:16 u horizontal 16:9.
Los videos con texto de temporada (diciembre 2026, "comience el 2027") conviene
revisarlos en enero de 2027.

### Conservar y respaldar

No borrar `public_html/media/` al desplegar ni al hacer rollback, e incluirla en el
respaldo previo. Guardar los originales fuera del repositorio, en al menos dos
lugares, y comprobar su integridad con SHA-256.

### Revertir

Revertir si la portada no carga, fallan la compra o el formulario, o los videos no
reproducen.

1. Restaurar desde el ZIP de respaldo los HTML (incluidas las carpetas de rutas),
   `spa.html`, `assets/`, `robots.txt`, `sitemap.xml`, `llms.txt` y `.htaccess`.
   Restaurar `index.html` es lo que retira la galería.
2. Limpiar caché de Hostinger/CDN y comprobar las doce rutas, la compra (sin pagar)
   y el formulario (sin enviar).
3. `media/` puede quedarse: el sitio anterior no la referencia.
4. En Git, `git revert -m 1 <commit de merge>` y volver a compilar si hace falta.

### Comprobar después de publicar

```bash
curl -sI https://fuentes-asociados.com/media/videos/01-prevencion-convivios-v1.mp4
curl -s -D - -o /dev/null -H "Range: bytes=0-99" https://fuentes-asociados.com/media/videos/01-prevencion-convivios-v1.mp4
```

El primero debe responder 200 con `Content-Type: video/mp4`; el segundo,
`206 Partial Content` con `Content-Range`. Repetir con los demás archivos,
reproducir los cinco en un teléfono con sonido y cerrar el reproductor. En la
pestaña Red del navegador no debe haber solicitudes `.mp4` antes de pulsar reproducir.

## SEO y rastreo por IA

Las doce rutas comparten una gestión reusable de metadatos, sin duplicación al
navegar. LegalService y WebSite conservan los datos originales. FAQPage utiliza
exactamente las preguntas y respuestas visibles de `/faq` y se retira al salir. Las seis landings tienen su propio FAQPage y Service,
enlazado a la misma entidad #firma; no se crean entidades empresariales nuevas.
El sitemap ya contiene las doce rutas reales y ninguna fecha lastmod inventada.
robots.txt y llms.txt mantienen los bots permitidos y las URLs actuales.
Los permisos de robots permiten rastreo, pero no garantizan indexación ni citas por IA.

## Prerender/SSG implementado

El build compila el cliente con Vite, compila un entry SSR temporal en
.prerender/ y ejecuta scripts/prerender.mjs. React renderToString y StaticRouter
generan doce páginas sin navegador ni servidor en producción. El generador bloquea
fetch y conexiones HTTP/TCP: una petición durante el render falla el build.
No se agregaron dependencias ni se cambió de framework.

src/seo/routes.ts sigue siendo la fuente de títulos/descripciones. El HTML y el
cliente comparten src/seo/metadata.ts. El schema empresarial original se conserva
en la plantilla; FAQPage se genera para /faq y para cada landing con sus FAQ propias. El build comprueba cuerpos
y títulos distintos, metadatos únicos, canonical, schema, imágenes y contenido
visible. Los tests verifican SSR sin navegador e hidratación de las doce páginas.

El cliente usa hydrateRoot y continúa con BrowserRouter. Un contexto mantiene el
primer render igual al HTML: las animaciones de entrada dejan el contenido visible
inicialmente; animaciones posteriores, hover, carrusel y modales continúan.
El año del build se transmite al cliente y se actualiza tras hidratar; los horarios
se calculan en un efecto con zona America/Guatemala. PayPal se carga después de
hidratar y Supabase se importa dentro del evento de aprobación de pago.
FAQ y Servicios incluyen una alternativa noscript desde sus mismos datos para
mostrar respuestas y catálogo sin JS. Con JS mantienen sus controles originales.
Búsqueda, formulario, mapa, compra y descarga requieren el cliente y sus proveedores.

Estructura final:

```text
dist/
  index.html
  quienes-somos/index.html
  servicios/index.html
  servicios/derecho-laboral/index.html
  servicios/derecho-penal/index.html
  servicios/derecho-mercantil/index.html
  servicios/derecho-familiar/index.html
  servicios/bienes-raices/index.html
  servicios/servicios-notariales/index.html
  documentos/index.html
  faq/index.html
  contacto/index.html
  spa.html
  assets/
  .htaccess
  robots.txt
  sitemap.xml
  llms.txt
  _redirects
  [favicon, imágenes públicas y documentos existentes]
```

Apache 2.4 sirve primero los HTML de rutas conocidas, preserva archivos reales y
entrega spa.html para rutas desconocidas sin extensión. React muestra su 404 con
noindex; la respuesta conserva HTTP 200 (soft 404), limitación del fallback estático.
Recursos inexistentes con extensión deben responder 404. Accesos explícitos a
/servicios/index.html, etc., redirigen al canonical. Vite preview incorpora
middleware equivalente para comprobar la prioridad de rutas. Las reglas reales
deben verificarse manualmente en Hostinger: no se utilizó Apache local ni se aplicó
este build a producción.

Las seis carpetas nuevas dentro de servicios/ son derecho-laboral, derecho-penal,
derecho-mercantil, derecho-familiar, bienes-raices y servicios-notariales, cada una
con index.html. Subirlas junto con todos los HTML y assets nuevos. Para rollback a
la fase anterior, retirar esas seis carpetas nuevas y restaurar el conjunto previo.

Subir únicamente dist/: .prerender/ contiene código de servidor temporal y no se
despliega. Recompilar al cambiar contenido/configuración; no hay SSR en vivo.
Después de comprobar producción y dejar pasar cachés/sesiones anteriores, pueden
retirarse solamente assets con hashes antiguos que ningún HTML vigente referencie.
Conservar el respaldo para rollback. No borrar documentos, uploads, .well-known,
reglas del hosting ni carpetas ajenas. Si el respaldo no tenía las cinco carpetas
de rutas o spa.html, retirarlas al hacer rollback para evitar prioridad del HTML nuevo.

Referencias: [Vite SSR](https://vite.dev/guide/ssr),
[React hydrateRoot](https://react.dev/reference/react-dom/client/hydrateRoot),
[Apache rewrite flags](https://httpd.apache.org/docs/2.4/rewrite/flags.html).

## Imágenes y preparación de medición

`lawyer-portrait.png` y `licenciado.png` eran idénticos byte a byte (1.029.017 bytes).
Ambos componentes ahora usan `licenciado.png`, sin recomprimir ni alterar calidad.
El retrato de inicio permanece eager porque está en el primer viewport. El de Quiénes
Somos conserva lazy y el carrusel debajo del bloque inicial usa lazy. Se conservaron
las demás imágenes, incluidos logo y fotografías; una conversión WebP/AVIF con
comparación visual queda para una fase posterior (logo PNG: 284.078 bytes).

No se instala Analytics ni se envían datos nuevos. Los elementos usan `data-event`:
`whatsapp_click`, `phone_click`, `contact_submit` (intento), `document_purchase_start`
y `document_download` (clic). Las consultas específicas llevan `data-intent="service_inquiry"`
y `data-service`. Los documentos llevan `data-document` con su identificador público.
El evento DOM `site:conversion` marca `contact_submit_success` solo tras respuesta
exitosa y `document_purchase_verified` solo tras verificación del backend. No incluye
nombre, correo, mensaje, ID de orden ni URL firmada. La compra inicial no cuenta como
venta; el clic de descarga no demuestra descarga completada. Un integrador futuro
puede escuchar estos eventos/atributos sin modificar los flujos actuales.
