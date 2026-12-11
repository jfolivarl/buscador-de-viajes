# Buscador de viajes

Herramienta de trabajo de **Juan Felipe Olivar Londoño**, agente de viajes.
Reúne en una sola página la consulta de un viaje: vuelos y alojamiento con
precios dentro de la propia web, información práctica del destino y accesos
directos a los proveedores que uso a diario.

**Web:** https://jfolivarl.github.io/buscador-de-viajes/

---

## Qué hace

| Pantalla | Contenido | Origen de los datos |
|---|---|---|
| **Vuelos** | Buscador y resultados con precios de aerolíneas y agencias, dentro de la página. La compra se completa en la web del vendedor. | Travelpayouts · White Label (widget 25626) |
| **Hoteles** | Destino, fechas, adultos, edades de los niños y habitaciones. Mapa con hoteles y apartamentos y su precio, y botón «Comparar en Booking» con la misma búsqueda. | Stay22 (AID `jfolivarl`), Booking |
| **Extras** | Ficha del destino: hora local, duración, moneda y cambio del día, tiempo, festivos y mapa. Accesos a trenes (Renfe, RailClick), excursiones (Civitatis, GetYourGuide) y entradas (Ticketmaster). | Open-Meteo, Frankfurter (BCE), Nager.Date, OpenStreetMap y webs de cada proveedor |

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
| Añadir o quitar un proveedor de Extras | `main.js` → `PROVEEDORES_EXTRAS` |
| Añadir un destino a las sugerencias | `main.js` → `AEROPUERTOS` |
| Añadir la moneda de un país | `main.js` → `MONEDA_POR_PAIS` |
| Cambiar colores o tipografía del buscador de vuelos | Travelpayouts → Etiqueta blanca → WL Web |
| Cambiar el afiliado de Stay22 | `main.js` → `STAY22_AID` |
| Cambiar colores de la web | `style.css` → sección 1, variables |

Los cambios se preparan en una rama aparte y se pasan a `main` tras revisarlos.
GitHub Pages publica `main` en uno o dos minutos.
