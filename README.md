# Buscador de viajes

Rellenas el viaje una vez y la web abre cada buscador ya con esos datos (vuelos, alojamiento, trenes y buses, coches, traslados, excursiones y cruceros). También enseña la ficha del destino, hace el presupuesto con tu margen y guarda los viajes.

Web: https://jfolivarl.github.io/buscador-de-viajes/

## Pantallas
- Cabecera como Mi espacio: logo, «Nuevo viaje», «Guardar» y botones Viaje · Buscar · Precio · Guardados.
- **Viaje**: el formulario y la ficha del destino.
- **Buscar**: el viaje arriba con «Editar», las pestañas y las webs.
- **Precio**: presupuesto con margen y «Copiar para el cliente».
- **Guardados**: tus viajes; tocar uno lo abre.
- Cada pantalla tiene su enlace (#viaje, #buscar, #presupuesto, #guardados, #vuelos…).

## Cómo funciona
- No busca precios por su cuenta: monta el enlace de cada web (Google Flights, Skyscanner, Kayak, Booking, Airbnb…) con tus datos y lo abre en otra pestaña.
- Cada tarjeta dice qué lleva:
  - **Con tus datos**: abre la búsqueda hecha.
  - **Con destino**: lleva el destino; las fechas se eligen allí.
  - **Web**: abre la página del proveedor.
- El último viaje se guarda solo en el navegador (nada sale del móvil).
- **Copiar resumen** copia el viaje en texto para pegarlo en un correo o WhatsApp.
- Para vuelos conviene el código del aeropuerto (MAD, BCN…). La lista sugiere los más usados.

## Ficha del destino (gratis, sin claves)
- Hora local y diferencia horaria, noches, distancia y tiempo de vuelo aproximado, moneda y cambio del día.
- Tiempo: previsión si el viaje es en menos de 15 días; si no, el tiempo de esas fechas el año anterior.
- Festivos durante el viaje, mapa y enlaces a Exteriores, Wikiviajes y Google Maps.
- Servicios: Open-Meteo (lugar y tiempo), Frankfurter (cambio), Nager.Date (festivos) y OpenStreetMap (mapa). Si alguno falla, la web lo dice y sigue funcionando.

## Presupuesto y viajes guardados
- Apunta el coste de cada parte y el margen; calcula precio al cliente y por persona. «Copiar para el cliente» no enseña costes ni margen.
- «Guardar» guarda el viaje y su presupuesto con el nombre del cliente. Tocar uno lo abre; la papelera pide dos toques.
- «Compartir enlace» crea un enlace con el viaje ya rellenado.

## Archivos (todos en la raíz)
| Archivo | Qué es |
|---|---|
| `index.html` | La página |
| `style.css` | Estilos (siempre modo oscuro) |
| `main.js` | Lógica: aeropuertos, buscadores y enlaces |
| `manifest.webmanifest` | Para instalarla como app |
| `icon-192.png`, `icon-512.png`, `icon-maskable.png`, `apple-touch-icon.png` | Iconos (logo Buscador de viajes) |
| `paso-*.webp` | Imágenes de los 3 pasos (Viaje, Buscar, Precio) |
| `vuelos.webp`, `alojamiento.webp`, `trenes.webp`, `coches.webp`, `traslados.webp`, `excursiones.webp`, `cruceros.webp` | Imagen de cada pestaña de Buscar |

## Cómo actualizar
- **Añadir o quitar un buscador**: en `main.js`, bloque `BUSCADORES`. Cada uno tiene nombre (`n`), descripción (`d`), `modo` (`todo`, `dest` o `web`) y la función que monta el enlace (`url`).
- **Añadir un aeropuerto a la lista**: en `main.js`, bloque `AEROPUERTOS`, con `['CÓDIGO', 'Ciudad']`.
- **Textos de la página**: en `index.html`.
- Subir: **Add file › Upload files**, elegir los archivos cambiados, commit y esperar el tic verde en Actions.
