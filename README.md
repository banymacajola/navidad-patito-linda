# Un regalo con corazón

Una experiencia de Navidad interactiva, adaptable a móviles y construida con HTML, CSS y JavaScript sin dependencias.

## Cómo abrirla

Abre `index.html` en un navegador. Para servirla localmente, también puedes ejecutar `python3 -m http.server` en esta carpeta y visitar `http://localhost:8000`.

## Cómo personalizarla

- Edita los textos de la carta y las seis leyendas de recuerdos en `content.js`.
- Para añadir fotos, abre la galería y toca un espacio para elegir una imagen, o escribe su ruta en la propiedad `image` de la tarjeta correspondiente en `content.js` (por ejemplo, `images/recuerdo-1.jpg`). También puedes editar cada leyenda directamente.
- El temporizador está visible en modo de demostración terminado. Para volver a la cuenta real, deja `countdownEnabled` en `true` y cambia `countdownPreviewComplete` a `false` en `content.js`.
- La portada usa `assets/cover-grinch.jpg`; publícala solo si tienes los derechos necesarios para usar esa imagen. Las demás ilustraciones del personaje son SVG originales incluidas en `index.html`.
- Cuando está activado, el contador usa la fecha y hora locales del dispositivo y cuenta hasta la medianoche del 24 de diciembre.
