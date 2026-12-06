# AGENTS.md — Reglas de Desarrollo Web 1990s (GeoCities / Estética '98 Auténtica)

Este repositorio contiene un sitio personal estático alojado en **Neocities** con estética y experiencia auténtica de la Web de finales de los años 90 (era GeoCities / Tripod / Netscape Communicator 4.0 / Internet Explorer 4, ~1996–1999).

La regla madre es simple: **el look & feel debe ser 100% de los años 90, sin concesiones a la estética moderna**. Priorizamos HTML clásico de la época, y solo permitimos "trampas" técnicas modernas (CSS/JS puntual) cuando son **estrictamente necesarias porque los navegadores actuales o el hosting estático mataron la tecnología original de 1998**.

---

## 1. Estructura e Infraestructura del Repositorio

- **`public/`**: Contiene todo el sitio estático que se publica en Neocities.
- **`.github/workflows/deploy.yml`**: Despliega automáticamente la carpeta `public/` al hacer push a `main` (`cleanup: false`).
  - *Nota importante*: como `cleanup` está en `false`, eliminar o renombrar archivos en `public/` no los borra automáticamente del servidor de Neocities si ya fueron subidos antes.
- **Archivos intocables**: No borrar ni modificar `public/google9e7e593af57f372d.html` ni `.github/workflows/deploy.yml` salvo pedido explícito.
- **Sin tooling moderno**: Prohibido agregar `package.json`, `node_modules`, bundlers (Vite, Webpack, Parcel), frameworks (React, Tailwind, etc.) o pasos de build. Todo en `public/` se sirve tal cual está en HTML/CSS/JS plano.

---

## 2. Principio de Diseño: HTML Clásico Primero, CSS Mínimo Solo Como Soporte

### Cómo se maqueta y diseña (lo auténtico de los 90)
- **Maquetación con tablas (`<table>`)**: La estructura principal (barra lateral + contenido, grillas, cajas, barras de encuesta) se arma con `<table>`, `<tr>`, `<td>`, `border`, `bordercolor`, `bgcolor`, `cellpadding`, `cellspacing`, `valign`, `align`.
- **Elementos y atributos clásicos**: Usar `<center>`, `<font>`, `<b>`, `<i>`, `<u>`, `<hr>`, `<marquee>`, `<blink>`, `<a name="...">`, fondos tileados (`bg_stars.gif`, `marble.gif`), colores primarios vibrantes sobre negro (`#000000`, `#FFFF00`, `#00FF00`, `#00FFFF`, `#FF66FF`, `#000080`, `#C0C0C0`).
- **Tipografía de sistema noventosa**: `Comic Sans MS`, `Times New Roman`, `Arial`, `Verdana`, `Courier New`, `Impact`, `MS Sans Serif`. Prohibido cargar Google Fonts, `@font-face` o fuentes modernas.
- **Diseño pensado para 800×600**: Contenedor principal centrado de ~800px. Si se incluye alguna regla `@media` mínima para que no se rompa por completo en un celular actual, no debe cambiar la estética clásica de tabla en escritorio.

### Lo que está ESTRICTAMENTE PROHIBIDO (rompe el look & feel 90s)
- **Nada de estética web moderna ni "retro-hipster"**:
  - **PROHIBIDO** Flexbox (`display: flex`) y CSS Grid (`display: grid`).
  - **PROHIBIDO** `border-radius` (esquinas redondeadas), `box-shadow` difuminadas, `text-shadow` moderno, `backdrop-filter`, opacidades/glassmorphism o transiciones suaves (`transition`).
  - **PROHIBIDO** iconos vectoriales (`<svg>`), iconos modernos tipo Lucide/FontAwesome, o **emojis Unicode modernos** (🚀, 🔥, 💻, ✨, etc.). Usar emoticones ASCII (`:-)`, `8-)`, `:-D`, `[*]`, `>>`) o gráficos `.gif`.
  - **PROHIBIDO** formatos de imagen modernos (`.webp`, `.avif`, `.svg`). Solo `.gif` y `.jpg`.

---

## 3. "Trampas" Permitidas (Polyfills de Tecnologías Muertas de los 90)

Porque hoy nadie navega con Netscape 4 ni tenemos un servidor CGI Perl de GeoCities, **solo se permiten** recursos modernos de CSS o JS (`style.css` / `retro.js`) en estos casos puntuales para que el sitio funcione de verdad:

1. **Revivir `<blink>` y detalles visuales de navegador viejo**:
   - Los navegadores actuales ignoran `<blink>`. Se permite `@keyframes` exclusivamente para hacer parpadear texto como en Netscape.
   - Se permite `image-rendering: pixelated` para que los `.gif` de baja resolución no se vean borrosos en pantallas HiDPI modernas.
   - Se permite CSS clásico de bordes biselados (`ridge`, `outset`, `inset`, bordes Windows 95 `#FFFFFF`/`#404040`) y estilos puntuales para recrear controles de Windows 95 / Winamp / display LED que no existen nativamente.
2. **Reproducción de música estilo MIDI**:
   - Los navegadores modernos eliminaron el soporte nativo para `<embed src="...mid">` y `<bgsound>`.
   - Se permite usar JS (por ejemplo `Web Audio API` en `retro.js`) para emular un sintetizador FM tipo **SoundBlaster 16** dentro del reproductor estilo Winamp, **siempre** acompañando archivos `.mid` reales en `public/audio/` con su enlace de descarga directa.
3. **Simular CGI estático (Guestbook, Encuesta, Contador de visitas, Webring)**:
   - Neocities es un host estático sin scripts CGI (`counter.cgi`, `guestbook.pl`).
   - Se permite JS en vanilla JavaScript (sin librerías externas) y `localStorage` para que el Libro de Visitas, la Encuesta de la Semana, el contador LED y el Webring funcionen de forma interactiva en el navegador, manteniendo el renderizado con estética y tablas de 1998.

> **Regla de oro para las trampas:** Si algo se puede lograr con HTML clásico de los 90 de forma fiel y funcional (por ejemplo, centrar texto, armar tablas, poner colores de enlaces, usar `<marquee>` o botones `88×31` en `.gif` real), preferir el HTML clásico o GIF real antes que inventar CSS moderno.

---

## 4. Multimedia: GIFs y MIDIs

- **GIFs animados (`public/images/*.gif`)**:
  - Carteles *"Under Construction"*, separadores animados (`rainbow_line.gif`), fondos tileados (`bg_stars.gif`, `marble.gif`), muñequitos 3D (`baby.gif`), botones **`88×31` reales en `.gif`** (`netscape.gif`, `800x600.gif`, `notepad.gif`).
  - Siempre que agreguemos nuevos botones `88×31` o íconos, preferir archivos `.gif` auténticos antes que replicarlos en CSS.
- **Audio MIDI (`public/audio/*.mid`)**:
  - Mantener archivos `.mid` reales descargables desde la interfaz del reproductor.

---

## 5. Tono, Idioma y Contenido

- **Idioma**: Español rioplatense (argentino) nostálgico de finales de los 90 (*"che"*, *"vos"*, *"copado"*, *"groso"*, conexión 0610 por módem 56k/33.6k, locutorios/cibers, ICQ, mIRC `#argentina`, Ciudad Internet, El Sitio, Clarín Digital '98, AltaVista, TUCOWS, SoundBlaster 16, Winamp, Windows 95/98).
- **Enlaces**: Rutas relativas limpias dentro de `public/` (`index.html`, `intereses.html`, `gifs.html`, `links.html`).
- **Consistencia entre páginas**: Toda página nueva dentro de `public/` debe mantener la misma estructura de tabla principal, barra lateral, marquesina y estética del resto del sitio.

---

## 6. Checklist de Verificación Antes de Terminar Cambios

1. Confirmar que el resultado visual es **indistinguible de una web personal de GeoCities de 1996–1999** (sin esquinas redondeadas, sin Flexbox/Grid, sin tipografías modernas ni sombras suaves).
2. Confirmar que **no se usaron emojis Unicode modernos** ni formatos `.webp`/`.avif`/`.svg`.
3. Confirmar que cualquier CSS o JS agregado cumple únicamente el rol de **polyfill técnico** (audio estilo MIDI, `<blink>`, `pixelated`, interactividad local sin CGI, compatibilidad mínima móvil sin alterar el layout 800×600).
4. Confirmar que todas las rutas a `images/*.gif`, `audio/*.mid` y páginas `.html` existen dentro de `public/`.
5. Confirmar que no se modificaron archivos protegidos (`public/google9e7e593af57f372d.html`, `.github/workflows/deploy.yml`).
