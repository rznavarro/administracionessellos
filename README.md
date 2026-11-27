# ADMINOR — landing en Astro + React Bits

Sitio de ADMINOR ("Somos tu norte en Administración"), administración de edificios y condominios.
Está armado como plantilla: el contenido y la marca viven en un solo archivo.

- **Astro 7** genera el HTML estático, así que todo el contenido queda en el HTML y sirve para SEO.
- **React 19** se usa solo en las "islas" animadas o interactivas.
- **React Bits** aporta: SpotlightCard, StarBorder, ClickSpark, Magnet, LogoLoop y AnimatedContent.
- **Tailwind CSS 4** para los estilos.

## Comandos

Requiere Node 22.12 o superior.

```sh
npm install
npm run dev       # http://localhost:4321 — incluye formulario y panel (datos en memoria, clave de .env.local o "demo")
npm run build     # genera dist/
npm run preview   # sirve dist/ (sin las funciones de api/: el formulario muestra error, es esperable)
npm run check     # revisión de tipos
```

## Pendiente de completar con datos de ADMINOR

Todo se edita en [src/data/site.ts](src/data/site.ts). Lo que queda vacío no se muestra.

| Dato | Campo en `site.ts` | Qué aparece al completarlo |
|---|---|---|
| Teléfono | `contact.phoneDisplay`, `contact.phoneHref` | En el nav, el FAQ, el footer y el menú móvil |
| WhatsApp | `contact.whatsapp` | Botón flotante, barra móvil, CTA final, footer, FAQ y éxito del formulario |
| Correo | `contact.email` | En el footer y el menú móvil |
| Inscripción en el Registro de Administradores | `contact.registry`, `contact.registryNumber` | En la hero y el footer |
| Comunas donde opera | `comunas` | Sección de cobertura, footer y JSON-LD |
| Dominio | `seo.canonical`, `seo.ogImage` | Canonical, `og:url` y `og:image` |
| Google Search Console | `seo.googleVerification` | Metaetiqueta de verificación |
| Analítica | `seo.measurementScript` | `<script>` en el `<head>` |
| Endpoint del formulario | `form.endpoint` (por defecto `/api/contacto`) | Recibe un POST JSON y debe responder `{"ok": true}` |
| Testimonios | `testimonios.items` | Sección de testimonios |
| Guías PDF | `recursos.items` (archivos en `public/`) | Sección de recursos |
| Redes, enlaces legales, crédito | `socials`, `footer.legal`, `brand.credit` | Footer |

Los textos de servicio (respuesta en 24 h, visita semanal, informe con fotos) son contenido de plantilla y hay que validarlos con ADMINOR. Por ejemplo: respuesta en
menos de 24 horas, visitas semanales, supervisión 24/7 y convenios de seguridad. Las personas de las fotos
parecen generadas con IA: no se presentan como "nuestro equipo" ni como clientes, y conviene reemplazarlas por
fotos propias cuando existan.

## Marca

- **Logo:** `public/logo-adminor.webp`, en blanco con fondo transparente para el nav y el footer oscuros.
  Se generó desde el JPEG original de `logo/`, calculando la transparencia según la luminosidad.
- **Favicon e ícono de iOS:** `favicon-adminor.png` y `logo-adminor-touch.png`, la "A" del logo.
- **Colores:** tokens en `@theme` de [src/styles/global.css](src/styles/global.css) (`--color-b1…`). Los fondos
  WebGL usan además `brand.colors` en `site.ts`; hay que mantener ambos sincronizados.
- **Íconos:** se nombran en `site.ts` y se registran en [src/lib/icons.ts](src/lib/icons.ts) (Lucide).

## Estructura de la página

La página es corta y va directo a la conversión: **6 bloques**, todos con un CTA al formulario o a WhatsApp.

1. **Hero:** propuesta de valor, 3 beneficios y formulario de 3 campos (nombre, teléfono y correo).
2. **Por qué ADMINOR:** 4 tarjetas con foto.
3. **Cómo funciona:** 3 pasos junto a una foto.
4. **Qué cubrimos:** mosaico de 6 fotos (ascensores, accesos, proveedores, visita semanal, edificios, condominios).
5. **Preguntas clave:** 5 objeciones (se genera también el JSON-LD de FAQPage).
6. **CTA final** con foto de fondo.

Los testimonios, la cobertura y los recursos (guías PDF) se muestran solo cuando tienen datos en `site.ts`.

```
src/data/site.ts            contenido y marca
src/layouts/Base.astro      <head>: SEO, OG, JSON-LD, analítica opcional y fuentes
src/pages/index.astro       orden de las secciones
src/components/sections/    una sección por archivo (.astro, HTML estático)
src/components/islands/     componentes React con estado (formulario, fondo, línea de tiempo, testimonios)
src/components/reactbits/   componentes copiados de React Bits
src/components/ui/          botón, encabezados, tarjetas, carpeta de recursos
src/lib/leads.ts            envío del formulario (POST JSON a form.endpoint)
```

## Imágenes

Los originales (PNG pesados) van en `Imagenes/`, que **no se sube al repositorio**. `npm run imagenes` los convierte a
WebP (máx. 1920 px) en `src/assets/imagenes/` y genera `public/og.jpg` (1200×630, desde la foto 01). Astro sirve
cada foto en AVIF/WebP con varios anchos.

Para cambiar una foto: reemplaza el PNG en `Imagenes/` con el mismo nombre, ejecuta `npm run imagenes` y listo. Para
usar otra, agrégala, ejecuta el script y referencia su nombre (sin extensión) y su `alt` en
[src/data/site.ts](src/data/site.ts). `public/og.jpg` se usa en `seo.ogImage` cuando exista el dominio.

## Formulario

El formulario pide solo **nombre, teléfono y correo**: menos campos, más conversión. Hace **un POST** al endpoint
(`form.endpoint`). Los campos que el servidor puede exigir, y que ya no se piden (`comuna`, `comite`, `tipo`),
viajan como `"Sin indicar"`; el resto del contrato JSON no cambia. Si la página tiene `gtag`, se dispara
`generate_lead` una vez y `whatsapp_click` en los botones de WhatsApp.

## Panel de inscritos

**Ctrl + G** abre un menú oculto que lleva a `/panel/` (en el celular se entra escribiendo la dirección). El panel pide
una clave y muestra a quienes completaron el formulario, con botones para llamar o escribir por WhatsApp.
El formulario no envía correos de aviso: los inscritos se revisan en el panel.

## Despliegue

**Vercel:** [vercel.json](vercel.json) fija el framework, el build y la carpeta `dist/`, así que cada push a `main`
se construye solo. Las funciones de `api/` necesitan, una sola vez:

1. En el proyecto de Vercel, en **Storage**, crear una base **Upstash for Redis** y conectarla al proyecto
   (agrega las variables `KV_REST_API_URL` y `KV_REST_API_TOKEN`).
2. En **Settings → Environment Variables**, crear `ADMIN_PASSWORD` con una clave larga para el panel.
   No se escribe en el código ni se sube al repositorio.
3. Volver a desplegar (**Redeploy**).

En un hosting sin Vercel, el formulario y el panel no funcionan.

## Rendimiento

