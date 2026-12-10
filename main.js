/**
 * Buscador de viajes — main.js
 * -----------------------------------------------------------------------------
 * Herramienta de trabajo de Juan Felipe Olivar Londoño, agente de viajes.
 * Reúne en una sola página la consulta de un viaje: vuelos y alojamiento con
 * precios dentro de la propia web, ficha del destino y accesos a proveedores.
 *
 * Organización del archivo
 *   1. Configuración y datos de referencia
 *   2. Utilidades (texto, fechas, almacenamiento)
 *   3. Formulario del viaje
 *   4. Navegación entre pantallas
 *   5. Pantalla Alojamiento (Stay22 + Booking)
 *   6. Pantalla Más (trenes, excursiones, entradas)
 *   7. Ficha del destino (Open-Meteo, Frankfurter, Nager.Date, OpenStreetMap)
 *   8. Arranque y eventos
 *
 * Privacidad: los datos del viaje solo se guardan en el navegador
 * (localStorage). Nunca se envían a un servidor propio. A los servicios
 * externos solo les llega el destino, las fechas y el número de viajeros.
 *
 * Sin dependencias ni compilación: JavaScript estándar (ES2017) que funciona
 * directamente en GitHub Pages.
 */
(() => {
  'use strict';

  /* ===========================================================================
   * 1. Configuración y datos de referencia
   * ======================================================================== */

  /** Claves de localStorage. Cambiarlas borra lo guardado en los navegadores. */
  const ALMACEN = {
    viaje: 'buscador-viajes',
    cookies: 'buscador-viajes-cookies'
  };

  /** Identificador de afiliado en Stay22 (mapa de alojamientos). */
  const STAY22_AID = 'jfolivarl';
  /** Etiqueta de campaña para distinguir en Stay22 las visitas de esta web. */
  const STAY22_CAMPANA = 'buscador-de-viajes';

  /** Pantallas disponibles; coinciden con el hash de la URL (#vuelos, …). */
  const VISTAS = ['viaje', 'vuelos', 'alojamiento', 'mas'];

  /** Campos del formulario que se guardan entre visitas. */
  const CAMPOS = ['origen', 'destino', 'ida', 'vuelta', 'adultos', 'ninos', 'habitaciones'];

  /** Edad máxima que cuenta como niño al calcular plazas. */
  const EDAD_MAX_NINO = 17;

  /** Espera tras la última tecla antes de pedir la ficha del destino (ms). */
  const RETARDO_FICHA_MS = 700;

  /** Milisegundos de un día, para cálculos con fechas. */
  const DIA_MS = 864e5;

  /**
   * Aeropuertos frecuentes para la lista de sugerencias: [código IATA, ciudad].
   * Se puede escribir cualquier otro código o ciudad aunque no esté aquí.
   */
  const AEROPUERTOS = [
    ['ZAZ', 'Zaragoza'], ['MAD', 'Madrid'], ['BCN', 'Barcelona'], ['VLC', 'Valencia'], ['SVQ', 'Sevilla'],
    ['AGP', 'Málaga'], ['ALC', 'Alicante'], ['BIO', 'Bilbao'], ['PMI', 'Palma de Mallorca'], ['IBZ', 'Ibiza'],
    ['MAH', 'Menorca'], ['TFN', 'Tenerife Norte'], ['TFS', 'Tenerife Sur'], ['LPA', 'Gran Canaria'], ['ACE', 'Lanzarote'],
    ['FUE', 'Fuerteventura'], ['SCQ', 'Santiago de Compostela'], ['OVD', 'Asturias'], ['GRX', 'Granada'], ['LIS', 'Lisboa'],
    ['OPO', 'Oporto'], ['PAR', 'París'], ['LON', 'Londres'], ['ROM', 'Roma'], ['MIL', 'Milán'],
    ['VCE', 'Venecia'], ['AMS', 'Ámsterdam'], ['BER', 'Berlín'], ['MUC', 'Múnich'], ['BRU', 'Bruselas'],
    ['DUB', 'Dublín'], ['PRG', 'Praga'], ['VIE', 'Viena'], ['BUD', 'Budapest'], ['ATH', 'Atenas'],
    ['IST', 'Estambul'], ['RAK', 'Marrakech'], ['NYC', 'Nueva York'], ['MIA', 'Miami'], ['CUN', 'Cancún'],
    ['MEX', 'Ciudad de México'], ['BOG', 'Bogotá'], ['MDE', 'Medellín'], ['CTG', 'Cartagena de Indias'], ['LIM', 'Lima'],
    ['EZE', 'Buenos Aires'], ['SCL', 'Santiago de Chile'], ['PUJ', 'Punta Cana'], ['HAV', 'La Habana'], ['TYO', 'Tokio'],
    ['BKK', 'Bangkok'], ['DXB', 'Dubái']
  ];

  /** Países que usan el euro (código ISO 3166-1 alfa-2). */
  const PAISES_EURO = new Set('ES PT FR IT DE NL BE AT IE GR FI LU MT CY SK SI EE LV LT HR AD MC SM VA ME XK BG'.split(' '));

  /** Moneda oficial del resto de países habituales (ISO 3166 → ISO 4217). */
  const MONEDA_POR_PAIS = {
    GB: 'GBP', CH: 'CHF', LI: 'CHF', NO: 'NOK', SE: 'SEK', DK: 'DKK', IS: 'ISK', PL: 'PLN', CZ: 'CZK', HU: 'HUF',
    RO: 'RON', RS: 'RSD', AL: 'ALL', BA: 'BAM', MK: 'MKD', TR: 'TRY', MA: 'MAD', TN: 'TND', EG: 'EGP', US: 'USD',
    PR: 'USD', EC: 'USD', PA: 'USD', SV: 'USD', CA: 'CAD', MX: 'MXN', CU: 'CUP', DO: 'DOP', CR: 'CRC', GT: 'GTQ',
    CO: 'COP', VE: 'VES', PE: 'PEN', BO: 'BOB', CL: 'CLP', AR: 'ARS', UY: 'UYU', PY: 'PYG', BR: 'BRL', JP: 'JPY',
    CN: 'CNY', KR: 'KRW', TH: 'THB', VN: 'VND', ID: 'IDR', MY: 'MYR', SG: 'SGD', PH: 'PHP', IN: 'INR', LK: 'LKR',
    MV: 'MVR', AE: 'AED', QA: 'QAR', SA: 'SAR', JO: 'JOD', IL: 'ILS', ZA: 'ZAR', KE: 'KES', TZ: 'TZS', SN: 'XOF',
    CV: 'CVE', AU: 'AUD', NZ: 'NZD', UA: 'UAH', GE: 'GEL', AM: 'AMD', AZ: 'AZN', MU: 'MUR', SC: 'SCR', HK: 'HKD'
  };

  /**
   * Códigos de tiempo WMO de Open-Meteo agrupados: [código máximo, descripción].
   * Se toma el primer tramo cuyo código máximo es ≥ al recibido.
   */
  const TIEMPO_WMO = [
    [0, 'Despejado'], [2, 'Poco nuboso'], [3, 'Nublado'], [48, 'Niebla'], [57, 'Llovizna'],
    [67, 'Lluvia'], [77, 'Nieve'], [82, 'Chubascos'], [86, 'Chubascos de nieve'], [99, 'Tormenta']
  ];

  /**
   * Proveedores de la pantalla «Más», agrupados por tipo.
   * - conDestino: true si el enlace se abre ya con la ciudad de destino.
   * - inicio: página que se abre si todavía no hay destino.
   * @type {Array<{id: string, titulo: string, proveedores: Array<{nombre: string, descripcion: string, conDestino: boolean, inicio: string, enlace: function(Viaje): string}>}>}
   */
  const PROVEEDORES_MAS = [
    {
      id: 'trenes', titulo: 'Trenes', proveedores: [
        { nombre: 'Renfe', descripcion: 'Trenes en España: AVE, Avlo y regionales', conDestino: false, inicio: 'https://www.renfe.com/es/es', enlace: () => 'https://www.renfe.com/es/es' },
        { nombre: 'RailClick', descripcion: 'Trenes por Europa y el mundo', conDestino: false, inicio: 'https://railclick.com/es', enlace: () => 'https://railclick.com/es' }
      ]
    },
    {
      id: 'excursiones', titulo: 'Excursiones', proveedores: [
        { nombre: 'Civitatis', descripcion: 'Excursiones y visitas en español', conDestino: true, inicio: 'https://www.civitatis.com/es/', enlace: (v) => `https://www.civitatis.com/es/${slug(v.destino.ciudad)}/` },
        { nombre: 'GetYourGuide', descripcion: 'Tours, entradas y actividades', conDestino: true, inicio: 'https://www.getyourguide.es/', enlace: (v) => `https://www.getyourguide.es/s/?q=${enc(v.destino.ciudad)}` }
      ]
    },
    {
      id: 'entradas', titulo: 'Conciertos y entradas', proveedores: [
        { nombre: 'Ticketmaster', descripcion: 'Conciertos, teatro y deporte', conDestino: true, inicio: 'https://www.ticketmaster.es/', enlace: (v) => `https://www.ticketmaster.es/search?q=${enc(v.destino.ciudad)}` }
      ]
    }
  ];

  /* ===========================================================================
   * 2. Utilidades
   * ======================================================================== */

  /** @param {string} id @returns {HTMLElement} */
  const $ = (id) => document.getElementById(id);
  /** @param {string} selector @returns {HTMLElement[]} */
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  const enc = encodeURIComponent;

  /** Minúsculas sin tildes, para comparar nombres de ciudades. */
  const normalizar = (texto) => texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

  /** Texto apto para una URL: «Nueva York» → «nueva-york». */
  const slug = (texto) => normalizar(texto).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  /** Búsqueda de Google en español. */
  const enlaceGoogle = (consulta) => `https://www.google.com/search?q=${enc(consulta)}&hl=es`;

  /**
   * Lee un valor de localStorage. Devuelve null si no existe o si el
   * navegador no permite almacenamiento (modo privado, bloqueos, etc.).
   */
  function leerLocal(clave) {
    try { return JSON.parse(localStorage.getItem(clave)); } catch (e) { return null; }
  }

  /** Guarda un valor en localStorage; si no se puede, la web sigue funcionando. */
  function guardarLocal(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) { /* almacenamiento no disponible */ }
  }

  /** Fecha local → «AAAA-MM-DD» (sin pasar por UTC, para no cambiar de día). */
  const aISO = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;

  /** «AAAA-MM-DD» → Date a las 00:00 hora local. */
  function deISO(texto) {
    const [a, m, d] = texto.split('-').map(Number);
    return new Date(a, m - 1, d);
  }

  const hoy = () => { const f = new Date(); return new Date(f.getFullYear(), f.getMonth(), f.getDate()); };
  const sumarDias = (base, dias) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + dias);
  const diasEntre = (desde, hasta) => Math.round((hasta - desde) / DIA_MS);

  /** «AAAA-MM-DD» → «DD/MM/AAAA». */
  const fechaLarga = (texto) => (texto ? `${texto.slice(8, 10)}/${texto.slice(5, 7)}/${texto.slice(0, 4)}` : '—');
  /** «AAAA-MM-DD» → «20 dic». */
  const fechaCorta = (texto) => deISO(texto).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });

  /** Número entero dentro de unos límites; si no es válido, el valor por defecto. */
  function entero(valor, min, max, porDefecto) {
    const n = parseInt(valor, 10);
    return Number.isNaN(n) ? porDefecto : Math.min(max, Math.max(min, n));
  }

  /** Crea un enlace externo seguro (otra pestaña, sin acceso a esta ventana). */
  function enlaceExterno(href) {
    const a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }

  /* ===========================================================================
   * 3. Formulario del viaje
   * ======================================================================== */

  /**
   * @typedef {Object} Lugar
   * @property {string} codigo  Código IATA si se conoce; si no, el texto escrito.
   * @property {string} ciudad  Nombre de la ciudad.
   *
   * @typedef {Object} Viaje
   * @property {Lugar}    origen
   * @property {Lugar}    destino
   * @property {string}   ida          «AAAA-MM-DD» o vacío.
   * @property {string}   vuelta       «AAAA-MM-DD» o vacío (vacío si es solo ida).
   * @property {boolean}  soloIda
   * @property {number}   adultos      1–9.
   * @property {number[]} edadesNinos  Edades de 0 a 17.
   * @property {number}   habitaciones 1–9.
   */

  const ciudadPorCodigo = new Map(AEROPUERTOS);
  const codigoPorCiudad = new Map(AEROPUERTOS.map(([codigo, ciudad]) => [normalizar(ciudad), codigo]));

  /**
   * Interpreta lo escrito en Origen o Destino.
   * Acepta «MAD · Madrid», «mad» o «Madrid».
   * @param {string} texto
   * @returns {Lugar}
   */
  function interpretarLugar(texto) {
    const limpio = texto.trim();
    const m = limpio.match(/^([A-Za-z]{3})(?:\s*[·-]\s*(.+))?$/);
    if (m) {
      const codigo = m[1].toUpperCase();
      if (m[2] || ciudadPorCodigo.has(codigo)) {
        return { codigo, ciudad: m[2] ? m[2].trim() : ciudadPorCodigo.get(codigo) };
      }
    }
    return { codigo: codigoPorCiudad.get(normalizar(limpio)) || limpio, ciudad: limpio };
  }

  /**
   * Lee el formulario y devuelve el viaje ya validado.
   * @returns {Viaje}
   */
  function leerViaje() {
    const soloIda = $('soloida').checked;
    const edadesNinos = ($('ninos').value.match(/\d+/g) || [])
      .map(Number)
      .filter((edad) => edad <= EDAD_MAX_NINO)
      .slice(0, 8);
    return {
      origen: interpretarLugar($('origen').value),
      destino: interpretarLugar($('destino').value),
      ida: $('ida').value,
      vuelta: soloIda ? '' : $('vuelta').value,
      soloIda,
      adultos: entero($('adultos').value, 1, 9, 2),
      edadesNinos,
      habitaciones: entero($('habitaciones').value, 1, 9, 1)
    };
  }

  /** Noches de estancia (0 si falta alguna fecha). */
  const noches = (v) => (v.ida && v.vuelta ? diasEntre(deISO(v.ida), deISO(v.vuelta)) : 0);

  /** «2 adultos, 2 niños (5, 8 años)». */
  function textoViajeros(v) {
    const n = v.edadesNinos.length;
    let texto = `${v.adultos} ${v.adultos === 1 ? 'adulto' : 'adultos'}`;
    if (n) texto += `, ${n} ${n === 1 ? 'niño' : 'niños'} (${v.edadesNinos.join(', ')} años)`;
    return texto;
  }

  /** Avisos para el usuario; cadena vacía si todo está bien. */
  function avisosViaje(v) {
    const avisos = [];
    if (!v.destino.ciudad) avisos.push('Escribe el destino.');
    if (v.ida && v.vuelta && v.vuelta < v.ida) avisos.push('La vuelta es antes de la ida.');
    return avisos.join(' ');
  }

  /** Copia del formulario tal cual, para guardarla en el navegador. */
  function valoresFormulario() {
    const valores = { soloida: $('soloida').checked };
    CAMPOS.forEach((campo) => { valores[campo] = $(campo).value; });
    return valores;
  }

  /** Rellena el formulario con valores guardados. */
  function rellenarFormulario(valores) {
    CAMPOS.forEach((campo) => { $(campo).value = typeof valores[campo] === 'string' ? valores[campo] : ''; });
    if (!$('adultos').value) $('adultos').value = '2';
    if (!$('habitaciones').value) $('habitaciones').value = '1';
    $('soloida').checked = Boolean(valores.soloida);
  }

  /** Fechas de partida para un viaje nuevo: ida en 14 días, vuelta en 21. */
  function fechasPorDefecto() {
    $('ida').value = aISO(sumarDias(hoy(), 14));
    $('vuelta').value = aISO(sumarDias(hoy(), 21));
  }

  /** Carga el último viaje guardado o prepara uno nuevo. */
  function cargarViajeGuardado() {
    const guardado = leerLocal(ALMACEN.viaje);
    if (guardado) rellenarFormulario(guardado);
    else fechasPorDefecto();
  }

  /** Rellena la lista de sugerencias de aeropuertos. */
  function cargarSugerencias() {
    const lista = $('aeropuertos');
    AEROPUERTOS.forEach(([codigo, ciudad]) => {
      const opcion = document.createElement('option');
      opcion.value = `${codigo} · ${ciudad}`;
      lista.appendChild(opcion);
    });
  }

  /**
   * Se ejecuta en cada cambio del formulario: guarda, valida y actualiza
   * lo que depende del viaje en todas las pantallas.
   */
  function alCambiarViaje() {
    const v = leerViaje();
    guardarLocal(ALMACEN.viaje, valoresFormulario());
    $('aviso').textContent = avisosViaje(v);
    $('campo-vuelta').classList.toggle('oculto', v.soloIda);
    $('vuelta').disabled = v.soloIda;
    pintarResumenViaje(v);
    pintarProveedoresMas(v);
    if (vistaActual === 'alojamiento') pintarAlojamiento();
    programarFicha();
  }

  /* ===========================================================================
   * 4. Navegación entre pantallas
   * ----------------------------------------------------------------------------
   * Cada pantalla tiene su propio hash (#viaje, #vuelos…). Así funcionan los
   * botones Atrás/Adelante y se puede abrir una pantalla con un enlace directo.
   * ======================================================================== */

  let vistaActual = '';

  /** Muestra la pantalla indicada en la URL (o Viaje si no hay ninguna). */
  function mostrarVista() {
    const pedida = location.hash.slice(1);
    const vista = VISTAS.includes(pedida) ? pedida : 'viaje';

    $$('section.vista').forEach((seccion) => { seccion.hidden = seccion.dataset.vista !== vista; });
    $$('.pestanas a').forEach((enlace) => {
      if (enlace.dataset.vista === vista) enlace.setAttribute('aria-current', 'page');
      else enlace.removeAttribute('aria-current');
    });

    if (vistaActual && vista !== vistaActual) window.scrollTo(0, 0);
    vistaActual = vista;

    // El mapa de alojamientos solo se carga cuando se va a ver.
    if (vista === 'alojamiento') pintarAlojamiento();
  }

  /** Tarjeta con el resumen del viaje (cabecera de Vuelos, Alojamiento y Más). */
  function pintarResumenViaje(v) {
    const ruta = v.destino.ciudad ? `${v.origen.ciudad || '¿Origen?'} → ${v.destino.ciudad}` : 'Aún sin destino';
    const fechas = v.ida
      ? fechaCorta(v.ida) + (v.vuelta ? ` – ${fechaCorta(v.vuelta)}` : ' · solo ida')
      : 'sin fechas';
    const detalle = `${fechas} · ${textoViajeros(v)} · ${v.habitaciones} hab.`;
    $$('[data-chip="ruta"]').forEach((el) => { el.textContent = ruta; });
    $$('[data-chip="datos"]').forEach((el) => { el.textContent = detalle; });
  }

  /** Fecha de hoy en la cabecera («miércoles, 10 de diciembre»). */
  function pintarFechaHoy() {
    $('hoy').textContent = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  /* ===========================================================================
   * 5. Pantalla Alojamiento
   * ----------------------------------------------------------------------------
   * Mapa de Stay22 (hoteles y apartamentos con precio) dentro de la página,
   * más un enlace a Booking con la misma búsqueda.
   * Documentación del mapa: https://dev.stay22.com/docs/maps/parameters
   * ======================================================================== */

  let urlMapaCargado = '';

  /** Búsqueda de Booking con destino, fechas, adultos, edades y habitaciones. */
  function enlaceBooking(v) {
    const q = new URLSearchParams({
      ss: v.destino.ciudad,
      group_adults: String(v.adultos),
      group_children: String(v.edadesNinos.length),
      no_rooms: String(v.habitaciones)
    });
    v.edadesNinos.forEach((edad) => q.append('age', String(edad)));
    if (v.ida && v.vuelta) { q.set('checkin', v.ida); q.set('checkout', v.vuelta); }
    return `https://www.booking.com/searchresults.es.html?${q}`;
  }

  /**
   * URL del mapa de Stay22. Usa coordenadas si se conocen (más precisas);
   * si no, la dirección escrita.
   * @param {Viaje} v
   * @param {?{latitude: number, longitude: number, name: string}} geo
   */
  function enlaceMapaStay22(v, geo) {
    const q = new URLSearchParams({ aid: STAY22_AID, campaign: STAY22_CAMPANA, adults: String(v.adultos) });
    if (geo) {
      q.set('lat', String(geo.latitude));
      q.set('lng', String(geo.longitude));
      q.set('venue', geo.name);
    } else {
      q.set('address', v.destino.ciudad);
    }
    if (v.edadesNinos.length) q.set('children', String(v.edadesNinos.length));
    if (v.ida) q.set('checkin', v.ida);
    if (v.ida && v.vuelta) q.set('checkout', v.vuelta);
    return `https://www.stay22.com/embed/gm?${q}`;
  }

  /** Prepara el mapa y el botón de Booking para el viaje actual. */
  function pintarAlojamiento() {
    const v = leerViaje();
    const marco = $('mapa-hoteles');
    const botonBooking = $('comparar-booking');
    const hayDestino = Boolean(v.destino.ciudad);

    botonBooking.href = enlaceBooking(v);
    botonBooking.hidden = !hayDestino;
    $('hoteles-vacio').hidden = hayDestino;
    $('caja-hoteles').hidden = !hayDestino;
    if (!hayDestino) return;

    geocodificar(v.destino.ciudad)
      .catch(() => null)
      .then((geo) => {
        const url = enlaceMapaStay22(v, geo);
        // Solo se recarga el mapa si ha cambiado algo del viaje.
        if (url !== urlMapaCargado) { urlMapaCargado = url; marco.src = url; }
      });
  }

  /* ===========================================================================
   * 6. Pantalla Más
   * ======================================================================== */

  /** Tarjetas de los proveedores de trenes, excursiones y entradas. */
  function pintarProveedoresMas(v) {
    const contenedor = $('mas-lista');
    const fragmento = document.createDocumentFragment();

    PROVEEDORES_MAS.forEach((grupo) => {
      const bloque = document.createElement('div');
      bloque.className = 'bloque-mas';

      const cabecera = document.createElement('div');
      cabecera.className = 'head';
      cabecera.innerHTML = '<i></i><h2></h2>';
      cabecera.querySelector('h2').textContent = grupo.titulo;

      const lista = document.createElement('div');
      lista.className = 'lista';

      grupo.proveedores.forEach((p) => {
        const usaDestino = p.conDestino && Boolean(v.destino.ciudad);
        const tarjeta = enlaceExterno(usaDestino ? p.enlace(v) : p.inicio);
        tarjeta.className = 'prov';
        tarjeta.setAttribute('aria-label', `${p.nombre} (se abre en otra pestaña)`);
        tarjeta.innerHTML =
          `<span class="circ"><svg class="ico" aria-hidden="true"><use href="#i-${grupo.id}"/></svg></span>` +
          `<span class="tx"><b></b><small></small><span class="tag ${p.conDestino ? 'dest' : 'web'}"></span></span>` +
          '<svg class="ico ir" aria-hidden="true"><use href="#i-flecha"/></svg>';
        tarjeta.querySelector('b').textContent = p.nombre;
        tarjeta.querySelector('small').textContent = p.descripcion;
        tarjeta.querySelector('.tag').textContent = p.conDestino ? 'Con tu destino' : 'Web';
        lista.appendChild(tarjeta);
      });

      bloque.append(cabecera, lista);
      fragmento.appendChild(bloque);
    });

    contenedor.replaceChildren(fragmento);
  }

  /* ===========================================================================
   * 7. Ficha del destino
   * ----------------------------------------------------------------------------
   * Servicios públicos y gratuitos, sin clave:
   *   - Open-Meteo: ubicación (geocodificación), previsión e histórico del tiempo.
   *   - Frankfurter: tipo de cambio del día (datos del BCE).
   *   - Nager.Date: festivos nacionales.
   *   - OpenStreetMap: mapa.
   * Si alguno falla, su bloque lo indica y el resto sigue funcionando.
   * Cada petición lleva un «turno»: si el usuario cambia el destino mientras
   * llegan las respuestas, las respuestas antiguas se descartan.
   * ======================================================================== */

  const cacheGeo = new Map();
  let turnoFicha = 0;
  let temporizadorFicha = null;

  /** GET que devuelve JSON o falla si la respuesta no es correcta. */
  async function pedirJSON(url) {
    const respuesta = await fetch(url);
    if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
    return respuesta.json();
  }

  /**
   * Coordenadas, país y zona horaria de una ciudad (con caché en memoria).
   * @returns {Promise<?Object>} null si no se encuentra.
   */
  async function geocodificar(nombre) {
    const clave = normalizar(nombre || '');
    if (!clave) return null;
    if (cacheGeo.has(clave)) return cacheGeo.get(clave);
    const datos = await pedirJSON(`https://geocoding-api.open-meteo.com/v1/search?count=1&language=es&format=json&name=${enc(nombre)}`);
    const lugar = datos && datos.results && datos.results[0] ? datos.results[0] : null;
    cacheGeo.set(clave, lugar);
    return lugar;
  }

  /** Distancia en línea recta entre dos puntos (fórmula del haversine), en km. */
  function distanciaKm(a, b) {
    const rad = Math.PI / 180;
    const dLat = (b.latitude - a.latitude) * rad;
    const dLon = (b.longitude - a.longitude) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  }

  /**
   * Duración aproximada de un vuelo directo: 800 km/h de crucero más
   * media hora de despegue y aterrizaje. Redondeada a 10 minutos.
   * @returns {?{horas: number, minutos: number}} null si es mejor ir por tierra.
   */
  function duracionVuelo(km) {
    if (km <= 150) return null;
    const totalMin = Math.round((km / 800 + 0.5) * 6) * 10;
    return { horas: Math.floor(totalMin / 60), minutos: totalMin % 60 };
  }

  /** Diferencia horaria del destino respecto al dispositivo, en horas (admite medias). */
  function diferenciaHoraria(zona) {
    const ahora = new Date();
    const enDestino = new Date(ahora.toLocaleString('en-US', { timeZone: zona }));
    const enLocal = new Date(ahora.toLocaleString('en-US'));
    return Math.round(((enDestino - enLocal) / 36e5) * 2) / 2;
  }

  const descripcionTiempo = (codigo) => (TIEMPO_WMO.find(([max]) => codigo <= max) || [0, ''])[1];

  function nombreMoneda(codigo) {
    try { return new Intl.DisplayNames(['es'], { type: 'currency' }).of(codigo); } catch (e) { return codigo; }
  }

  /** Recuadro de dato: título, valor y nota. */
  function crearDato(titulo, valor, nota) {
    const caja = document.createElement('div');
    caja.className = 'dato';
    caja.innerHTML = '<span></span><b></b><small></small>';
    caja.querySelector('span').textContent = titulo;
    caja.querySelector('b').textContent = valor;
    caja.querySelector('small').textContent = nota || '';
    return caja;
  }

  /** Mensaje de estado dentro de un bloque (cargando, sin datos, error). */
  function mensajeEstado(contenedor, texto, etiqueta = 'p') {
    const el = document.createElement(etiqueta);
    el.className = 'estado';
    el.textContent = texto;
    contenedor.replaceChildren(el);
  }

  /** Espera a que el usuario deje de escribir antes de pedir la ficha. */
  function programarFicha() {
    clearTimeout(temporizadorFicha);
    temporizadorFicha = setTimeout(cargarFicha, RETARDO_FICHA_MS);
  }

  /** Busca el destino (y el origen, para la distancia) y pinta la ficha. */
  async function cargarFicha() {
    const v = leerViaje();
    const turno = ++turnoFicha;
    const estado = $('ficha-estado');

    if (!v.destino.ciudad) {
      $('ficha').hidden = true;
      estado.hidden = false;
      estado.textContent = 'Escribe un destino para ver su ficha.';
      return;
    }
    estado.hidden = false;
    estado.textContent = `Cargando la ficha de ${v.destino.ciudad}…`;

    let destino;
    let origen = null;
    try {
      [destino, origen] = await Promise.all([
        geocodificar(v.destino.ciudad),
        geocodificar(v.origen.ciudad).catch(() => null)
      ]);
    } catch (e) {
      if (turno !== turnoFicha) return;
      $('ficha').hidden = true;
      estado.textContent = 'No se ha podido cargar la ficha ahora. Revisa la conexión.';
      return;
    }
    if (turno !== turnoFicha) return;
    if (!destino) {
      $('ficha').hidden = true;
      estado.textContent = `No encuentro «${v.destino.ciudad}». Prueba con el nombre de la ciudad.`;
      return;
    }
    pintarFicha(v, destino, origen, turno);
  }

  /** Pinta los datos del destino y lanza las peticiones de cada bloque. */
  function pintarFicha(v, destino, origen, turno) {
    $('ficha-estado').hidden = true;
    $('ficha').hidden = false;
    $('ficha-titulo').textContent = destino.name +
      (destino.admin1 && destino.admin1 !== destino.name ? `, ${destino.admin1}` : '') +
      (destino.country ? ` · ${destino.country}` : '');

    const datos = $('datos');
    datos.replaceChildren();

    if (destino.timezone) {
      const hora = new Date().toLocaleTimeString('es-ES', { timeZone: destino.timezone, hour: '2-digit', minute: '2-digit' });
      const dif = diferenciaHoraria(destino.timezone);
      const nota = dif === 0 ? 'Misma hora que aquí' : `${dif > 0 ? '+' : ''}${String(dif).replace('.', ',')} h respecto a aquí`;
      datos.appendChild(crearDato('Hora local', hora, nota));
    }

    const n = noches(v);
    if (n > 0) datos.appendChild(crearDato('Duración', `${n} ${n === 1 ? 'noche' : 'noches'}`, `${fechaLarga(v.ida)} – ${fechaLarga(v.vuelta)}`));

    if (origen && origen.latitude !== undefined) {
      const km = distanciaKm(origen, destino);
      const vuelo = duracionVuelo(km);
      const nota = vuelo ? `Vuelo directo aprox. ${vuelo.horas} h${vuelo.minutos ? ` ${vuelo.minutos} min` : ''}` : 'Mejor por tierra';
      datos.appendChild(crearDato('Distancia', `${Math.round(km).toLocaleString('es-ES')} km`, nota));
    }

    const pais = (destino.country_code || '').toUpperCase();
    const moneda = PAISES_EURO.has(pais) ? 'EUR' : MONEDA_POR_PAIS[pais];
    if (moneda) {
      const caja = crearDato('Moneda', nombreMoneda(moneda), moneda === 'EUR' ? 'Sin cambio de moneda' : 'Buscando el cambio…');
      datos.appendChild(caja);
      if (moneda !== 'EUR') cargarCambio(moneda, caja.querySelector('small'), turno);
    }

    cargarTiempo(v, destino, turno);
    cargarFestivos(v, pais, turno);
    pintarMapaDestino(destino);
    pintarEnlacesDestino(v, destino);
  }

  /** Cambio del euro a la moneda del destino (Frankfurter, con respaldo v1). */
  async function cargarCambio(moneda, nota, turno) {
    let tasa = null;
    try {
      tasa = (await pedirJSON(`https://api.frankfurter.dev/v2/rate/eur/${moneda.toLowerCase()}`)).rate;
    } catch (e) {
      try {
        tasa = (await pedirJSON(`https://api.frankfurter.dev/v1/latest?base=EUR&symbols=${moneda}`)).rates[moneda];
      } catch (e2) { tasa = null; }
    }
    if (turno !== turnoFicha) return;
    nota.textContent = typeof tasa === 'number'
      ? `1 € = ${tasa.toLocaleString('es-ES', { maximumFractionDigits: tasa < 10 ? 3 : 0 })} ${moneda}`
      : moneda;
  }

  /**
   * Tiempo del viaje (máximo 14 días):
   *   - si empieza en menos de 15 días, previsión de Open-Meteo;
   *   - si no, el tiempo real de esas mismas fechas el año anterior.
   */
  async function cargarTiempo(v, destino, turno) {
    const contenedor = $('tiempo');
    const titulo = $('tiempo-titulo');
    if (!v.ida) {
      titulo.textContent = 'Tiempo';
      mensajeEstado(contenedor, 'Pon la fecha de ida para ver el tiempo.');
      return;
    }

    const ida = deISO(v.ida);
    let fin = v.vuelta ? deISO(v.vuelta) : sumarDias(ida, 6);
    if (diasEntre(ida, fin) > 13) fin = sumarDias(ida, 13);

    const esPrevision = diasEntre(hoy(), ida) >= 0 && diasEntre(hoy(), fin) <= 15;
    const params = `?latitude=${destino.latitude}&longitude=${destino.longitude}` +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto';

    let url;
    if (esPrevision) {
      titulo.textContent = 'Previsión del tiempo';
      url = `https://api.open-meteo.com/v1/forecast${params}&start_date=${aISO(ida)}&end_date=${aISO(fin)}`;
    } else {
      // El histórico tarda unos días en publicarse: si el año anterior aún no
      // está completo, se usa el de hace dos años.
      let atras = 1;
      if (new Date(fin.getFullYear() - 1, fin.getMonth(), fin.getDate()) > sumarDias(hoy(), -6)) atras = 2;
      const desde = new Date(ida.getFullYear() - atras, ida.getMonth(), ida.getDate());
      const hasta = new Date(fin.getFullYear() - atras, fin.getMonth(), fin.getDate());
      titulo.textContent = `Tiempo en esas fechas (año ${desde.getFullYear()})`;
      url = `https://archive-api.open-meteo.com/v1/archive${params}&start_date=${aISO(desde)}&end_date=${aISO(hasta)}`;
    }

    mensajeEstado(contenedor, 'Cargando…');
    let diario;
    try {
      diario = (await pedirJSON(url)).daily;
    } catch (e) {
      if (turno === turnoFicha) mensajeEstado(contenedor, 'No se ha podido cargar el tiempo ahora.');
      return;
    }
    if (turno !== turnoFicha) return;
    if (!diario || !diario.time || !diario.time.length) {
      mensajeEstado(contenedor, 'Sin datos del tiempo.');
      return;
    }

    const maximas = diario.temperature_2m_max;
    const minimas = diario.temperature_2m_min;
    const lluvia = diario.precipitation_sum || [];
    const codigos = diario.weather_code || [];
    const piezas = [];

    if (!esPrevision) {
      const media = (valores) => {
        const validos = valores.filter((x) => typeof x === 'number');
        return validos.length ? Math.round(validos.reduce((s, x) => s + x, 0) / validos.length) : '—';
      };
      const diasLluvia = lluvia.filter((mm) => mm >= 1).length;
      const resumen = document.createElement('p');
      resumen.className = 'resumen-tiempo';
      resumen.textContent = `Máximas de unos ${media(maximas)} °C y mínimas de ${media(minimas)} °C. Llovió ${diasLluvia} de ${diario.time.length} días.`;
      piezas.push(resumen);
    }

    const fila = document.createElement('div');
    fila.className = 'dias';
    diario.time.forEach((dia, i) => {
      const caja = document.createElement('div');
      caja.className = 'dia';
      caja.innerHTML = '<span></span><b></b><small></small>';
      caja.querySelector('span').textContent = deISO(dia).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' });
      caja.querySelector('b').textContent = `${Math.round(maximas[i])}° / ${Math.round(minimas[i])}°`;
      caja.querySelector('small').textContent = descripcionTiempo(codigos[i]) + (lluvia[i] >= 1 ? ` · ${Math.round(lluvia[i])} mm` : '');
      fila.appendChild(caja);
    });
    piezas.push(fila);
    contenedor.replaceChildren(...piezas);
  }

  /** Festivos nacionales del país de destino que caen dentro del viaje. */
  async function cargarFestivos(v, pais, turno) {
    const lista = $('festivos');
    if (!pais || !v.ida) {
      mensajeEstado(lista, 'Pon las fechas para ver los festivos.', 'li');
      return;
    }
    const desde = v.ida;
    const hasta = v.vuelta || v.ida;
    const anios = [...new Set([desde.slice(0, 4), hasta.slice(0, 4)])];

    // Servicio principal y, si falla, su versión nueva como respaldo.
    const festivosDelAnio = (anio) => pedirJSON(`https://date.nager.at/api/v3/PublicHolidays/${anio}/${pais}`)
      .catch(() => pedirJSON(`https://nagerholidays.com/api/v4/Holidays/${pais}/${anio}`));

    let respuestas;
    try {
      respuestas = await Promise.all(anios.map(festivosDelAnio));
    } catch (e) {
      if (turno === turnoFicha) mensajeEstado(lista, 'No se han podido cargar los festivos ahora.', 'li');
      return;
    }
    if (turno !== turnoFicha) return;

    const vistos = new Set();
    const festivos = [];
    respuestas.forEach((respuesta) => {
      (Array.isArray(respuesta) ? respuesta : []).forEach((f) => {
        const dia = String(f.date).slice(0, 10);
        const nombre = f.localName || f.name;
        if (dia < desde || dia > hasta || vistos.has(dia + nombre)) return;
        vistos.add(dia + nombre);
        const regional = f.global === false || (Array.isArray(f.subdivisionCodes) && f.subdivisionCodes.length > 0);
        festivos.push({ dia, nombre, regional });
      });
    });
    festivos.sort((a, b) => a.dia.localeCompare(b.dia));

    if (!festivos.length) {
      mensajeEstado(lista, 'No hay festivos nacionales en esas fechas.', 'li');
      return;
    }
    lista.replaceChildren(...festivos.map((f) => {
      const li = document.createElement('li');
      li.innerHTML = '<b></b> <span></span>';
      li.querySelector('b').textContent = fechaLarga(f.dia);
      li.querySelector('span').textContent = f.nombre + (f.regional ? ' (solo en algunas zonas)' : '');
      return li;
    }));
  }

  /** Mapa de OpenStreetMap centrado en el destino. */
  function pintarMapaDestino(destino) {
    const margen = 0.08;
    const caja = [
      destino.longitude - margen * 1.6, destino.latitude - margen,
      destino.longitude + margen * 1.6, destino.latitude + margen
    ].join('%2C');
    $('mapa').src = `https://www.openstreetmap.org/export/embed.html?bbox=${caja}&layer=mapnik&marker=${destino.latitude}%2C${destino.longitude}`;
  }

  /** Enlaces útiles del destino: Exteriores, Wikiviajes y Google Maps. */
  function pintarEnlacesDestino(v, destino) {
    const enlaces = [
      ['Recomendaciones de viaje (Exteriores)', enlaceGoogle(`recomendaciones de viaje ${destino.country || v.destino.ciudad} site:exteriores.gob.es`)],
      ['Guía Wikiviajes', `https://es.wikivoyage.org/w/index.php?search=${enc(destino.name)}`],
      ['Ver en Google Maps', `https://www.google.com/maps/search/?api=1&query=${destino.latitude}%2C${destino.longitude}`]
    ];
    $('enlaces-destino').replaceChildren(...enlaces.map(([texto, href]) => {
      const a = enlaceExterno(href);
      a.className = 'pill';
      a.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-flecha"/></svg><span></span>';
      a.lastChild.textContent = texto;
      return a;
    }));
  }

  /* ===========================================================================
   * 8. Arranque y eventos
   * ======================================================================== */

  /** Vacía el formulario para empezar otro viaje. */
  function nuevoViaje() {
    rellenarFormulario({ adultos: '2', habitaciones: '1' });
    fechasPorDefecto();
    alCambiarViaje();
    if (location.hash !== '#viaje') location.hash = '#viaje';
    $('origen').focus();
  }

  /** Intercambia origen y destino. */
  function intercambiarRuta() {
    const origen = $('origen').value;
    $('origen').value = $('destino').value;
    $('destino').value = origen;
    alCambiarViaje();
  }

  /** Si la ida pasa a ser posterior a la vuelta, la vuelta se iguala a la ida. */
  function ajustarVuelta() {
    const ida = $('ida').value;
    const vuelta = $('vuelta').value;
    if (ida && vuelta && vuelta < ida) {
      $('vuelta').value = ida;
      alCambiarViaje();
    }
  }

  /** Aviso de cookies de terceros (Travelpayouts y Stay22); se muestra una vez. */
  function iniciarAvisoCookies() {
    if (!leerLocal(ALMACEN.cookies)) $('cookies').hidden = false;
    $('cookies-ok').addEventListener('click', () => {
      guardarLocal(ALMACEN.cookies, true);
      $('cookies').hidden = true;
    });
  }

  function iniciar() {
    cargarSugerencias();
    cargarViajeGuardado();
    pintarFechaHoy();
    mostrarVista();
    alCambiarViaje();
    cargarFicha();
    iniciarAvisoCookies();

    $('form').addEventListener('input', alCambiarViaje);
    $('form').addEventListener('submit', (e) => e.preventDefault());
    $('ida').addEventListener('change', ajustarVuelta);
    $('cambiar').addEventListener('click', intercambiarRuta);
    $('limpiar').addEventListener('click', nuevoViaje);
    window.addEventListener('hashchange', mostrarVista);
  }

  iniciar();
})();
