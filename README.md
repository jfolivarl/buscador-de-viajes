# Buscador de viajes

Mi buscador de viajes personal: vuelos y alojamiento con precios **dentro de la página**, ficha del destino y accesos directos a trenes, excursiones y entradas.

Web: https://jfolivarl.github.io/buscador-de-viajes/

## Pantallas
- **Viaje**: origen, destino, fechas, adultos, edades de los niños y habitaciones (se guarda solo en el navegador). Debajo, la ficha del destino.
- **Vuelos**: buscador y resultados con precios de Travelpayouts (White Label, widget 25626). Al elegir un vuelo se abre la web donde se compra.
- **Alojamiento**: mapa de Stay22 con hoteles y apartamentos y su precio, con el destino, las fechas y los viajeros del viaje (AID `jfolivarl`). Botón «Comparar en Booking» con la búsqueda hecha.
- **Más**: Renfe y RailClick (trenes), Civitatis y GetYourGuide (excursiones) y Ticketmaster (conciertos y entradas). Se abren en otra pestaña con el destino cuando la web lo permite.

## Ficha del destino (gratis, sin claves)
- Hora local, noches, distancia y tiempo de vuelo aproximado, moneda y cambio del día.
- Tiempo: previsión si el viaje es en menos de 15 días; si no, el de esas fechas el año anterior.
- Festivos durante el viaje y mapa.
- Servicios: Open-Meteo, Frankfurter, Nager.Date y OpenStreetMap.

## Códigos de terceros (en `index.html`)
- Travelpayouts Drive (verificación de la web): `tp-em.com/NjEzOTEw.js`
- Travelpayouts White Label (vuelos): script `tpwdgt.com/wl_web/main.js?wl_id=25626` y las cajas `tpwl-search` y `tpwl-tickets`.
- Stay22 (alojamiento): el mapa se monta en `main.js` con el AID `jfolivarl`.

## Archivos (todos en la raíz)
| Archivo | Qué es |
|---|---|
| `index.html` | La página |
| `style.css` | Estilos (siempre modo oscuro, escala hasta TV 4K) |
| `main.js` | Pantallas, formulario, mapa de alojamiento, accesos y ficha del destino |
| `manifest.webmanifest` | Para instalarla como app |
| `icon-192.png`, `icon-512.png`, `icon-maskable.png`, `apple-touch-icon.png` | Iconos con el logo |
| `paso-viaje.webp`, `vuelos.webp`, `alojamiento.webp`, `excursiones.webp` | Imágenes de las pantallas |

## Cómo actualizar
- **Añadir o quitar un acceso de «Más»**: en `main.js`, bloque `MAS`.
- **Añadir un aeropuerto a la lista**: en `main.js`, bloque `AEROPUERTOS`.
- **Cambiar colores del buscador de vuelos**: en Travelpayouts › Etiqueta blanca › WL Web.
- Subir: **Add file › Upload files**, elegir los archivos cambiados, commit y esperar el tic verde en Actions.
