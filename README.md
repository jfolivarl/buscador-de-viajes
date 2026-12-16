# Buscador de viajes

Herramienta de trabajo de **Juan Felipe Olivar Londoño**, agente de viajes.
Reúne en una sola página la consulta de un viaje: vuelos y alojamiento con
precios dentro de la propia web, información práctica del destino y accesos
directos a los proveedores que uso a diario.

**Web:** https://jfolivarl.github.io/buscador-de-viajes/ (portada)
**Buscador directo:** https://jfolivarl.github.io/buscador-de-viajes/buscador.html

---

## Portada (`index.html`)

Recorrido que avanza con el scroll, como un vídeo: una ventanilla minimalista (dibujada
en SVG, nítida a cualquier tamaño) sube la persiana con el logo, la cámara atraviesa la ventanilla, sale a la costa y baja hasta la playa y sigue a montaña
y desierto, hasta «¿A dónde vamos?». En cada escena hay un cuadrado de Vuelos,
Hoteles o Extras y una barra fija abajo con los tres; al pulsarlos se abre
`buscador.html` en un panel dentro de la misma página.

- Las direcciones `#vuelos`, `#hoteles` y `#extras` de la portada abren ese panel,
  así que los enlaces antiguos siguen funcionando. Atrás y Escape lo cierran.
- Imágenes en WebP, cada una en tres tamaños (`-1920`, `-2560`, `-3840`):
  descenso en dos fotos (`escena-1a-vista`: nubes y bahía vistas por la ventanilla;
  `escena-1m-costa`: costa con nubes más cerca), playa, montaña, desierto y noche. Cada pantalla
  descarga solo el tamaño que necesita. Para cambiar una, convierte la foto 4K a
  esos tres anchos con el mismo nombre. `og-portada.jpg` es la imagen al compartir.
- En el móvil en vertical, cada foto del descenso tiene un punto de la playa (`OBJETIVOS`
  en el script): todas se colocan para que ese punto caiga en el mismo sitio de la pantalla
  y el zoom va hacia él, así la bajada parece una sola. En tablet y mayores, encuadre normal.
- Inicio: en vertical, una ventanilla; en horizontal (tablet, ordenador, tele, móvil girado), tres.
- Nubes recortadas con fondo transparente: `nubes-densas.webp` (muchas nubes al abrir la
  ventanilla, que se apartan al bajar) y `nubes-paso.webp` (centro despejado, pasan por los lados).
- Ambiente sutil con paralaje: tres jirones de niebla en la montaña, uno junto a la cumbre en la
  playa (con zoom suave hacia la montaña) y destello de sol tipo objetivo de cámara en el desierto
  (`colocarAmbiente` los coloca sobre la foto).
- El guion sigue al scroll con un poco de inercia y curvas suaves, para que todo se mueva con naturalidad.
- La animación está en el objeto `guion` del script de `index.html`: cada elemento
  tiene puntos clave `[progreso del scroll, valor]` (0 = arriba, 1 = final).
- La app instalada (`manifest.webmanifest`) abre directamente el buscador.
- Dentro del panel, `buscador.html` oculta su marca (clase `incrustado`).

### Aspecto del buscador de vuelos

El widget de Travelpayouts va sobre el cristal de la sección. Los colores de
dentro solo se cambian en **Travelpayouts › White Label › Design** (el estilo de
la web no llega a sus campos):

| Ajuste | Valor |
|---|---|
| Fondo de las tarjetas de billetes | `#FFFFFF` |
| Fondo del botón | `#14808A` |
| Texto del botón | `#FFFFFF` |
| Enlaces | `#127A83` |
| Iconos del formulario | `#8C6D24` |
| Texto principal (ciudades, fechas, pasajeros) | `#172D43` |
| Texto secundario (clase, códigos de aeropuerto) | `#5B6B7B` |
| Bordes | `#C9D6E2` |
| Radio de las esquinas | 12 px · fuente Roboto si está en la lista |

### Tu viaje primero

- En la portada, la ficha «Tu viaje» es una **tarjeta de embarque** con origen, destino, fechas y viajeros de lo buscado.

- **Tu viaje** (`#viaje`) es la primera pantalla y la primera tarjeta de la portada: origen (Zaragoza de serie), destino, fechas y viajeros una sola vez. Vuelos, Hoteles y Extras usan esos mismos datos.
- Al pasar a **Vuelos**, la página se abre con `?flightSearch=` armado con esos datos (`codigoDeVuelo` en `main.js`) para que el widget salga ya buscado. Con ciudades fuera de la lista `AEROPUERTOS`, el código se pide a Travelpayouts.
- La tarjeta «Tu viaje» de la portada muestra el resumen de lo buscado (destino · fechas · viajeros), leído del navegador.
- **Volver al recorrido:** en el panel, el botón «Volver» deja la portada donde estabas; en el buscador abierto aparte, el logo lleva a `index.html#volver`, que recupera el punto del scroll (si es de las últimas 6 horas).

### Viajeros

- **Adultos y habitaciones:** contadores − / +. Nunca más habitaciones que adultos.
- **Niños:** contador − / + y un desplegable de edad por niño (hasta 6). Las edades se guardan en el campo oculto `ninos`.
- **Tope:** 9 viajeros por reserva de vuelo (adultos + niños), como en las aerolíneas; los adultos se ajustan solos si se pasa.
- **Bebés:** en Vuelos va un bebé (menor de 2) por adulto; los que sobren se buscan como niños con asiento, con aviso.
- **Hoteles:** Stay22 recibe adultos, número de niños (no admite edades) y habitaciones.

### Mapas y fechas compartidas

- **Mapa del destino (Tu viaje, en la ficha «Tu destino»):** Leaflet (`leaflet.js`, `leaflet.css`, licencia en `LICENSE-leaflet.txt`), con el mismo aspecto que el visor de viajes: fondo gris oscuro de Esri teñido de azul o satélite, botones redondos y chincheta turquesa. En móvil se mueve con dos dedos para no atrapar el scroll.
- **Mapa de hoteles (Stay22):** destino, fechas y viajeros, más `maincolor=14808A` (botones y precios en turquesa). Otros parámetros de estilo dejaron el mapa en blanco («Hello World!»), así que no se usan.
- **Ciudades fuera de la lista:** si origen o destino no están en `AEROPUERTOS`, su código se pide al buscador de lugares de Travelpayouts para que Vuelos salga igualmente buscado.
- **Versiones:** `buscador.html` carga `style.css`, `main.js` y Leaflet con `?v=AAAAMMDD…`. Al cambiarlos, sube ese número para que los móviles no usen la copia guardada.
- **Del vuelo a Hoteles y Extras:** al buscar un vuelo, el widget pone `?flightSearch=…` en la URL; de ahí salen destino, fechas de ida y vuelta y adultos para Hoteles y Extras. Se pueden cambiar a mano después.

## Qué hace

| Pantalla | Contenido | Origen de los datos |
|---|---|---|
| **Tu viaje** | Origen, destino, fechas y viajeros para todo el buscador. Debajo, la ficha del destino: hora local, duración, moneda y cambio del día, tiempo, festivos y mapa. | Open-Meteo, Frankfurter (BCE), Nager.Date, Esri y OpenStreetMap |
| **Vuelos** | Buscador y resultados con precios de aerolíneas y agencias, dentro de la página. La compra se completa en la web del vendedor. | Travelpayouts · White Label (widget 25626) |
| **Hoteles** | Destino, fechas, adultos, edades de los niños y habitaciones. Mapa con hoteles y apartamentos y su precio, y botón «Comparar en Booking» con la misma búsqueda. | Stay22 (AID `jfolivarl`), Booking |
| **Extras** | Destino y fechas, y el mosaico con el logo de cada proveedor: trenes (Renfe, RailClick), excursiones (Civitatis, GetYourGuide) y entradas (Ticketmaster). | Webs de cada proveedor |

Hoteles y Extras comparten destino y fechas: lo que se escribe en una pantalla
aparece en la otra. Vuelos tiene su propio formulario, el de Travelpayouts.

Cada pantalla tiene su propia dirección (`#vuelos`, `#hoteles`, `#extras`):
funcionan los botones Atrás y Adelante y se puede abrir una pantalla directamente.

## Privacidad y datos

- La búsqueda se guarda **solo en el navegador** (`localStorage`). No hay
  servidor propio ni base de datos.
- A los servicios externos solo se envía lo necesario para la consulta: destino,
  fechas y número de viajeros. Nunca nombres ni datos de contacto.
- Travelpayouts y Stay22 usan cookies propias; la web lo avisa la primera vez.
- Los precios son orientativos y se confirman siempre en la web donde se reserva.

## Diseño

- Estilo común de mis proyectos: siempre en modo oscuro, azul `#172D43`,
  turquesa `#1DA0AB` y dorado `#D6AD55`, logo propio con brújula.
- Adaptada a cualquier pantalla: del móvil (320 px) a televisores 4K (3840 px).
  Todas las medidas van en `rem`; en pantallas grandes sube la letra base y,
  con ella, todo en proporción, incluidos el buscador de vuelos y los mapas.
- Accesible: contraste mínimo 4,5:1, navegación con teclado, textos alternativos
  y sin animaciones si el sistema lo pide.
- Instalable como app en iPhone y Android.

## Técnica

- HTML, CSS y JavaScript estándar (ES2017). Sin dependencias ni compilación.
- Publicada con GitHub Pages desde la rama `main`, carpeta raíz.
- Estructura plana (todo en la raíz) para poder mantenerla desde el iPhone.

| Archivo | Contenido |
|---|---|
| `index.html` | Estructura de las pantallas y códigos de Travelpayouts |
| `style.css` | Estilos, ordenados por secciones con índice al principio |
| `main.js` | Lógica, documentada por secciones (búsqueda compartida, pantallas, hoteles, proveedores, ficha del destino) |
| `manifest.webmanifest` | Datos para instalarla como app |
| `icon-192.png`, `icon-512.png`, `icon-maskable.png`, `apple-touch-icon.png` | Iconos con el logo |
| `vuelos.webp`, `alojamiento.webp`, `excursiones.webp` | Ilustraciones de las pantallas |

## Mantenimiento

| Para… | Dónde |
|---|---|
| Añadir o quitar un proveedor de Extras | `main.js` → `PROVEEDORES_EXTRAS` (con su `logo`: PNG en blanco, recortado, en la raíz) |
| Añadir un destino a las sugerencias | `main.js` → `AEROPUERTOS` |
| Añadir la moneda de un país | `main.js` → `MONEDA_POR_PAIS` |
| Cambiar colores o tipografía del buscador de vuelos | Travelpayouts → Etiqueta blanca → WL Web |
| Cambiar el afiliado de Stay22 | `main.js` → `STAY22_AID` |
| Cambiar colores de la web | `style.css` → sección 1, variables |

Los cambios se preparan en una rama aparte y se pasan a `main` tras revisarlos.
GitHub Pages publica `main` en uno o dos minutos.
