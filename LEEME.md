# Adelitas Mexican Restaurant — sitio web (demo)

Sitio estático: HTML + CSS + JavaScript vanilla. **Sin build, sin npm, sin frameworks.**
Se sube tal cual por FTP a Hostinger (o se arrastra a Netlify) y funciona.

```
adelitas/
├── index.html        Home (scroll largo)
├── menu.html         Menú completo en TEXTO (indexable, con buscador)
├── credits.html      Créditos de las fotos de stock (borrar cuando entren las fotos reales)
├── styles.css        Todo el CSS, por secciones comentadas
├── main.js           Todo el JS (IIFE, sin dependencias)
├── lib/manifest.js   Datos de marca: horarios, textos del módulo de chile, i18n
├── .htaccess         Cabeceras de caché para Hostinger (¡no borrar!)
├── favicon.ico
└── assets/
    ├── img/          Todas las imágenes en WebP (2,5 MB en total)
    ├── photos/source/ Originales sin comprimir (no hace falta subirlos al hosting)
    └── credits.json  Metadatos de licencia de cada foto de stock
```

---

## 1. Lo que hay que confirmar con el cliente antes de publicar

Todo esto está en el código marcado con `<!-- VERIFICAR CON CLIENTE -->`.
Buscá esa cadena en `index.html` y `menu.html` y vas a caer en cada punto.

| # | Qué | Dónde |
|---|-----|-------|
| 1 | **Precios del menú.** Sólo 3 están confirmados: Dos Huevos $14.50, Menudo $14.50, Chuleta con Huevos $20.80. El resto son valores plausibles puestos para la maqueta. | `menu.html`, tarjetas de "House favorites" en `index.html` |
| 2 | **Happy hour**: días, horario y precios exactos. Van publicados sin letra chica (hay reseñas quejándose de cobros inesperados). | sección `#bar` |
| 3 | **Mariachi**: día y horario real. | sección `#mariachi` |
| 4 | **Texto de la familia**: dos o tres frases del dueño sobre 1998, la receta del chile y por qué siguen en la misma esquina. | sección `#story` |
| 5 | **3 reseñas reales de Google** (texto + nombre + estrellas). No se inventan. | sección de reseñas |
| 6 | **Especial de cada día de la semana.** | `menu.html` → `#weekly` |
| 7 | **Estacionamiento**: confirmar si es propio, gratis, cuántos lugares. | sección `#visit` |
| 8 | **Dominio definitivo**: hoy está puesto `adelitassantafe.com` en canonical, hreflang, Open Graph y schema. Cambiarlo en los 3 archivos HTML. | `<head>` de cada página |
| 9 | **aggregateRating** (4.1 / 1.400+): confirmar contra el perfil de Google antes de dejarlo en el schema. | JSON-LD de `index.html` |

Dato ya corregido: el código postal es **87507** (la web vieja dice 87505). Está bien en todo el sitio y en el schema.

---

## 2. Fotos

**Fotos reales del cliente que ya están puestas:** el patio (`assets/img/patio.webp`), en la sección "Visit us".

**Todo lo demás es stock con licencia Creative Commons** (vía Openverse), puesto para mostrar cómo queda la composición. Cada una está atribuida en `credits.html` y en `assets/credits.json`.

Las dos fotos que mencionaste (el plato del hero y el cartel/fachada) **no estaban en la carpeta** — quedaron con stock:

- `assets/img/hero.webp` → reemplazar por la foto real del plato.
- No hay foto de fachada en el sitio todavía; el lugar natural es la sección "Visit us", al lado del mapa.

### Cómo reemplazar una foto

1. Poné la foto nueva en `assets/photos/source/` con el mismo nombre (por ejemplo `hero.jpg`).
2. Convertila a WebP (cualquier conversor online sirve) y guardala en `assets/img/` con el mismo nombre `.webp`.
3. Si cambia la proporción, actualizá `width` y `height` en el `<img>` correspondiente — están puestos para que no salte el layout al cargar.
4. Cuando ya no quede ninguna foto de stock: borrá `credits.html` y el link "Photo credits" del footer de las dos páginas.

---

## 3. Idioma EN / ES

El sitio es **en inglés por defecto**. El español se elige, no se adivina.

- El inglés vive en el HTML; el español va en el atributo `data-es` del mismo elemento.
- Para textos con markup adentro (`<strong>`), el elemento lleva además `data-html`.
- Para textos que arma el JavaScript (píldora de abierto/cerrado, descripciones del chile, mensajes del formulario y del buscador) las dos versiones están en `lib/manifest.js`.
- La elección se guarda en `localStorage` y también funciona por URL: `?lang=es`.

**Para editar un texto hay que tocar los dos idiomas**, o el toggle va a mostrar contenido desparejo.

---

## 4. Detalles que funcionan solos

- **Abierto / cerrado en tiempo real**, calculado con la hora de Santa Fe (`America/Denver`), no con la del visitante. Los horarios se editan en un solo lugar: `hours` en `lib/manifest.js`.
- **Reloj de Santa Fe** en la sección de desayuno + el aviso "Breakfast is being served right now" antes de las 11 AM.
- **Día de hoy resaltado** en la tabla de horarios y en los especiales de la semana.
- **Barra inferior fija en móvil** (Menu · Call · Directions) que aparece a los 400px de scroll.
- **Buscador del menú**: filtra por nombre, descripción o ingrediente, en inglés y en español, sin importar los acentos ("camarón" y "camaron" traen lo mismo).

El formulario de eventos abre la app de correo del visitante con el mensaje ya armado (un sitio estático no puede enviar mails por sí solo). Si el cliente quiere que llegue directo a la casilla, hace falta un servicio tipo Formspree — son 5 minutos de trabajo.

---

## 5. Subir a Hostinger

1. Subí **todo el contenido** de `adelitas/` a `public_html/` (podés dejar afuera `assets/photos/source/`, `tools/` y este `LEEME.md`).
2. Verificá que `.htaccess` haya subido (es un archivo oculto; en FileZilla hay que activar "mostrar archivos ocultos").
3. **Cada vez que edites CSS o JS, cambiá el número de versión** en las etiquetas de las tres páginas HTML:
   `styles.css?v=20260815` → `styles.css?v=20260816`, y lo mismo en `main.js` y `lib/manifest.js`.
   Sin eso, Hostinger sigue sirviendo la versión vieja durante días y parece que el cambio no funcionó.

---

## 6. Probarlo en local

```bash
python -m http.server 8791
```

Y abrís `http://localhost:8791/`. También funciona haciendo doble clic en `index.html` (no se usan módulos ES), aunque el mapa de Google puede no cargar bajo `file://`.
