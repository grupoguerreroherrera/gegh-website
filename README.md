# GEGH — Un solo trazo (v8.2)

Sitio de **Grupo Empresarial Guerrero Herrera S.A.S.** · [grupoguerreroherrera.com](https://www.grupoguerreroherrera.com/) · Bucaramanga.

Página estática, sin build ni npm. El dominio apunta a **Vercel**, que publica automáticamente lo que haya en la rama `main` del repositorio de GitHub. El archivo `vercel.json` es el que pone las cabeceras de seguridad; sin él, el sitio funciona igual pero sin esa capa.

## Concepto

**216 piezas, cuatro oficios, un solo trazo.** La escena 3D ocupa toda la pantalla. Los mismos 216 bloques forman el monograma (la G que acoge la H) y, con el scroll, se desarman y se vuelven a armar en una formación distinta por capítulo:

| Capítulo | Formación | Fondo |
|---|---|---|
| 00 Inicio | monograma GH | tinta |
| 01 Manifiesto | las piezas flotando sueltas | tinta |
| 02 Diseño gráfico | retícula de 18 × 12 | bermellón |
| 03 Software y desarrollo web | matriz de 6 × 6 × 6 con bordes encendidos | tinta |
| 04 Multimedia | onda de 72 barras (sigue el espectro de la música) | hueso |
| 05 Formación virtual (Aulea Viva) | aula de 6 gradas | tinta |
| 06 Proceso | escalera de cinco escalones | bermellón |
| 07 Colaboración | tres torres de 4, 8 y 12 niveles | hueso |
| 08 Contacto | el monograma, de nuevo | tinta |

- **Los titulares viven dentro de la escena**: son planos con texto colocados detrás de las piezas, que los tapan y pasan por delante. Al cambiar de capítulo, las líneas se deslizan en direcciones opuestas. El mismo titular existe en el HTML (oculto a la vista cuando hay 3D) para buscadores y lectores de pantalla.
- **Cada dato es una etiqueta unida a un bloque** por una línea fina (servicios, fases, contacto). Al llegar al capítulo el texto de la etiqueta se descifra.
- **Los planes** muestran su nombre bajo cada torre; "Ver qué incluye" abre un panel con el detalle.
- **Interacción**: las piezas se apartan del puntero, se puede arrastrar para girar la formación y entre capítulos hay una interferencia breve en la imagen.
- **Compuerta**: se entra con sonido o en silencio; al entrar, las piezas sueltas arman el monograma.
- **Paleta**: tinta `#0b0a0d`, hueso `#efe8da` y bermellón `#f2431a` / `#ff4a1c`. **Tipografía**: una sola familia, Archivo (variable en ancho y peso): expandida y pesada en titulares y etiquetas, ancho normal en lectura.

La banda sonora (`assets/audio`, 3,5 MB) suena en bucle continuo: dos reproductores se alternan con un fundido cruzado de cuatro segundos antes del final, así nunca se oye el corte. Entra enfocándose junto con la cámara, se pausa al cambiar de pestaña y continúa al volver. Se activa con "Entrar con sonido" o con el botón **Sonido** de abajo a la izquierda. Quedan dos gestos de ruido (sin notas, para no chocar con la música): un soplo al cambiar de capítulo y un tic al pulsar.

## Archivos

```
index.html                 contenido y metadatos (SEO, Open Graph, JSON-LD)
assets/css/site.css        estilos del sitio (noscript.css: ajuste para navegadores sin JavaScript)
vercel.json                cabeceras de seguridad y caché (las aplica Vercel)
assets/js/audio.js         banda sonora (bucle con fundido cruzado), espectro y gestos de ruido
assets/audio/              pista del sitio (guarda aparte su licencia o recibo)
assets/js/app.js           compuerta, scroll → capítulo, etiquetas, panel de planes, sonido, reloj
assets/js/scene.js         escena 3D: formaciones, titulares, líneas, cámara, post-proceso
assets/js/three.r160.min.js  Three.js r160 con sus complementos, en un solo archivo local
assets/fonts/              tipografía propia (WOFF2, licencia OFL en LICENCIAS-OFL.txt)
assets/brand/              identidad: isotipo (la G acoge la H) y logo horizontal en SVG/PNG
assets/favicon.svg · assets/og.jpg · robots.txt · sitemap.xml · google*.html
.well-known/security.txt   contacto para reportes de seguridad (RFC 9116)
SECURITY.md                política de seguridad (GitHub la muestra en la pestaña Security)
scripts/verificar.py       verificación previa a publicar (la corre GitHub Actions)
.github/workflows/         verificación automática en cada cambio
.github/dependabot.yml     mantiene al día las acciones de GitHub que corren la verificación
```

## Marcas

- **GEGH** es el paraguas: diseño, software y multimedia.
- **Aulea Viva** ([auleaviva.com](https://auleaviva.com/)) es la marca de formación virtual del grupo. En este sitio el capítulo 05 la presenta y enlaza; los servicios de LMS, diseño instruccional y auditoría de aulas se venden bajo ella, no en paralelo.
- La identidad de marca (isotipo G-acoge-H, logo horizontal) vive en `assets/brand/`; el favicon y la imagen Open Graph la usan. El sitio dibuja el isotipo con sus propios colores (hueso y bermellón) sobre su tema.

## Dónde tocar

- **Textos**: `index.html`, por capítulos (`#hero`, `#manifiesto`, `#servicios`, `#software`, `#multimedia`, `#aprendizaje`, `#proceso`, `#colaboracion`, `#contacto`). Cada capítulo tiene su titular (`.tt`), sus etiquetas (`.call`) y su línea de acción (`.bc`).
- **Titulares de la escena**: si cambias un titular en el HTML, cámbialo también en el arreglo `TITLES` de `scene.js` (una entrada por capítulo, una cadena por línea; la última línea va en el color de acento).
- **WhatsApp**: busca `573025280632`; cada botón lleva un mensaje prellenado distinto.
- **Colores**: variables al inicio de `assets/css/site.css` (`--ink`, `--bone`, `--field`, `--red`, `--signal`) y, para la escena, las constantes `INK`, `BONE`, `FIELD`, `RED` y `SIG` de `scene.js`.
- **Tipografía**: se sirve desde `assets/fonts` (sin Google Fonts). Para cambiarla, añade su WOFF2 ahí, ajusta el `@font-face` de `assets/css/site.css` y el nombre de la familia en `buildTitles` (`scene.js`).
- **Música**: reemplaza el archivo en `assets/audio/` y actualiza `TRACK` al inicio de `audio.js` (ruta, cola de silencio final que se recorta del bucle, duración del fundido y nivel). Si cambias la pista con el mismo nombre, los visitantes recientes pueden oír la anterior hasta siete días (caché).
- **Escena**: `scene.js`. Cada formación es una función que devuelve 216 huecos (`monogram`, `exploded`, `grid`, `lattice`, `wave`, `aula`, `stairs`, `towers`); el arreglo `P` define cámara, colores y luz por capítulo.
- **Three.js**: `three.r160.min.js` es three.js r160 más `RoundedBoxGeometry`, `EffectComposer`, `RenderPass`, `GTAOPass`, `UnrealBloomPass`, `ShaderPass` y `OutputPass`, empaquetados una sola vez con esbuild (`--bundle --format=esm --minify`). No hace falta volver a generarlo para editar el sitio.
- **Regla de oro**: nada de `<script>` ni `<style>` inline, ni atributos `onclick` o `style=""` en el HTML (la CSP los bloquea); nada de `innerHTML`, `eval`, `localStorage` ni cookies en el JavaScript. Todo el JavaScript va en `assets/js` y todos los estilos en `assets/css`. `scripts/verificar.py` avisa si se rompe cualquiera de estas reglas.

## Seguridad

El sitio es estático: no tiene servidor propio, base de datos, cuentas, formularios, API ni cookies, y no guarda datos de los visitantes. Eso deja fuera la mayoría de los riesgos clásicos (inyección SQL, contraseñas, tokens, subida de archivos, CORS de APIs, rate limiting). Lo que sí aplica está cubierto así:

| Medida | Dónde | Qué evita |
|---|---|---|
| **Content-Security-Policy** estricta: solo scripts y estilos del propio dominio (nada inline), sin `eval`, sin iframes, sin objetos, `base-uri` y `form-action` cerrados, **Trusted Types** | `vercel.json` | XSS e inyección de estilos: aunque alguien lograra inyectar HTML, el navegador no ejecutaría su script ni aplicaría su CSS |
| `frame-ancestors 'none'` + `X-Frame-Options: DENY` | `vercel.json` | clickjacking (meter el sitio en un iframe ajeno) |
| `X-Content-Type-Options: nosniff` | `vercel.json` | que el navegador "adivine" tipos de archivo |
| `Referrer-Policy: strict-origin-when-cross-origin` | `vercel.json` | filtrar la URL completa a terceros |
| `Permissions-Policy`: cámara, micrófono, geolocalización, sensores, pagos, USB y Topics desactivados | `vercel.json` | que cualquier código futuro pida esos permisos |
| HSTS (2 años, subdominios, preload) + HTTPS forzado | `vercel.json` + Vercel | degradar a HTTP |
| COOP / CORP `same-origin`; CORS acotado al dominio | `vercel.json` | que otros orígenes lean o embeban los recursos |
| **Sin terceros**: Three.js, la tipografía y la música viven en `assets/` | `index.html` | dependencia y fuga de datos a CDNs/Google Fonts (relevante para visitantes europeos: RGPD) |
| `.well-known/security.txt` y `SECURITY.md` | raíz | que alguien que encuentre un fallo no sepa a quién avisar |
| `scripts/verificar.py` en GitHub Actions | `.github/` | subir secretos, archivos `.env`, scripts o estilos inline, recursos `http://`, `innerHTML`/`eval`, datos guardados en el navegador o un CORS abierto (`*`) por descuido |
| Dependabot para las acciones de GitHub | `.github/dependabot.yml` | que la verificación corra con acciones desactualizadas |
| Sin almacenamiento en el navegador: ni cookies, ni `localStorage` | `assets/js` | que haya tokens o datos de visitantes que robar |
| `.gitignore` con `.env`, llaves y `.vercel/` | raíz | versionar secretos sin querer |

Three.js se incluye fijado en r160 junto con sus complementos (`assets/js/three.r160.min.js`, un solo archivo local); solo se usa para dibujar, sin cargar archivos de terceros ni entrada del usuario, así que no tiene superficie de ataque. Actualizarlo es opcional y un cambio de API, no de seguridad.

**Pendientes que no se hacen desde el código** (se configuran en las cuentas y el DNS):

- Activar verificación en dos pasos en GitHub y en Vercel, y en el buzón de la empresa (en Namecheap ya está activa desde diciembre de 2026).
- En GitHub: *Settings → Code security* → activar *Secret scanning* y *Push protection*; opcionalmente proteger la rama `main` para que todo cambio entre por pull request.
- En el DNS (Namecheap): el correo ya tiene **SPF**, **DKIM** (`privateemail._domainkey`) y **DMARC** (`_dmarc` TXT, `v=DMARC1; p=none`) desde el 15 de diciembre de 2026. DMARC está en modo de observación: tras unas semanas de uso normal del buzón, pasarlo a `p=quarantine` para que los correos que suplanten el dominio se marquen como sospechosos. Sigue pendiente un registro **CAA** `0 issue "letsencrypt.org"` (Vercel emite con Let's Encrypt).
- El buzón `direccioncomercial@` vive en Private Email de Namecheap (plan Launch, con renovación automática anual). Si el cobro de la renovación falla, el buzón se elimina y los mensajes no se recuperan: mantener un medio de pago vigente en la cuenta.
- Renovar la fecha `Expires` de `.well-known/security.txt` cada año (la verificación avisa 30 días antes).
- Opcional: enviar el dominio a hstspreload.org (una vez hecho, es muy difícil volver a HTTP).

## Accesibilidad y rendimiento

- `prefers-reduced-motion`: sin animación de entrada, sin interferencia ni movimiento en reposo; las formaciones siguen al scroll.
- Sin WebGL: fondo de color por capítulo y todo el contenido visible, con los titulares en HTML.
- Sin JavaScript: no hay compuerta y el contenido queda visible.
- Calidad adaptativa: si el equipo no sostiene los cuadros, baja la densidad de píxeles y apaga la oclusión ambiental.
- El contenido es HTML real (indexable); el 3D va detrás.
- Una sola conexión: todo sale de `www.grupoguerreroherrera.com` (sin DNS ni TLS extra hacia terceros).
- En pantallas angostas la escena es la misma y las etiquetas bajan a una franja inferior, sin líneas.

© 2026 Grupo Empresarial Guerrero Herrera S.A.S.
