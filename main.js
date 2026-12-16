/**
 * Buscador de viajes — main.js
 * -----------------------------------------------------------------------------
 * Herramienta de trabajo de Juan Felipe Olivar Londoño, agente de viajes.
 * Reúne en una sola página la consulta de un viaje, en tres pantallas:
 *   - Vuelos: buscador de Travelpayouts (se carga desde index.html; este
 *     archivo no interviene).
 *   - Hoteles: mapa de Stay22 con precios y enlace a Booking.
 *   - Extras: ficha práctica del destino y accesos a proveedores.
 *
 * Organización del archivo
 *   1. Configuración y datos de referencia
 *   2. Utilidades (texto, fechas, almacenamiento)
 *   3. Búsqueda compartida por Hoteles y Extras
 *   4. Navegación entre pantallas
 *   5. Pantalla Hoteles (Stay22 + Booking)
 *   6. Pantalla Extras: proveedores (trenes, excursiones, entradas)
 *   7. Pantalla Extras: ficha del destino (Open-Meteo, Frankfurter, Nager.Date, OpenStreetMap)
 *   8. Arranque y eventos
 *
 * Privacidad: la búsqueda solo se guarda en el navegador (localStorage).
 * Nunca se envía a un servidor propio. A los servicios externos solo les
 * llega el destino, las fechas y el número de viajeros.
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
    busqueda: 'buscador-viajes-busqueda',
    cookies: 'buscador-viajes-cookies',
    iata: 'buscador-viajes-iata'
  };

  /** Identificador de afiliado en Stay22 (mapa de alojamientos). */
  const STAY22_AID = 'jfolivarl';
  /** Etiqueta de campaña para distinguir en Stay22 las visitas de esta web. */
  const STAY22_CAMPANA = 'buscador-de-viajes';


  /** Pantallas disponibles; coinciden con el hash de la URL (#vuelos, …). */
  const VISTAS = ['viaje', 'vuelos', 'hoteles', 'extras'];
  const VISTA_INICIAL = 'viaje';

  /**
   * Campos de la búsqueda compartida. Cada uno puede aparecer en varias
   * pantallas (atributo data-campo); al escribir en uno se copian al resto.
   */
  const CAMPOS = ['origen', 'destino', 'entrada', 'salida', 'adultos', 'ninos', 'habitaciones'];

  /** Origen por defecto de los vuelos (se puede cambiar en Tu viaje). */
  const ORIGEN_POR_DEFECTO = 'Zaragoza';

  /** Edad máxima que cuenta como niño al calcular plazas. */
  const EDAD_MAX_NINO = 17;

  /** Espera tras la última tecla antes de pedir la ficha del destino (ms). */
  const RETARDO_FICHA_MS = 700;

  /** Milisegundos de un día, para cálculos con fechas. */
  const DIA_MS = 864e5;

  /**
   * Destinos frecuentes: [código IATA, ciudad]. Las ciudades salen como
   * sugerencias; el código permite escribir «TFS» y entender «Tenerife Sur».
   */
  const AEROPUERTOS = [
    ['ZAZ', 'Zaragoza'], ['MAD', 'Madrid'], ['BCN', 'Barcelona'], ['VLC', 'Valencia'], ['SVQ', 'Sevilla'],
    ['AGP', 'Málaga'], ['ALC', 'Alicante'], ['BIO', 'Bilbao'], ['PMI', 'Palma de Mallorca'], ['IBZ', 'Ibiza'],
    ['MAH', 'Menorca'], ['TFN', 'Tenerife'], ['TFS', 'Tenerife'], ['LPA', 'Gran Canaria'], ['ACE', 'Lanzarote'],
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
   * Proveedores de la pantalla Extras, agrupados por tipo.
   * - conDestino: true si el enlace se abre ya con la ciudad de destino.
   * - inicio: página que se abre si todavía no hay destino.
   * - ambito (opcional): alcance, en letra pequeña bajo el tipo (ej. España / Internacional).
   * - logo: archivo PNG del logo (en blanco, para fondo oscuro).
   * @type {Array<{id: string, titulo: string, proveedores: Array<{nombre: string, ambito?: string, logo: string, descripcion: string, conDestino: boolean, inicio: string, enlace: function(Busqueda): string}>}>}
   */
  const PROVEEDORES_EXTRAS = [
    {
      id: 'trenes', titulo: 'Trenes', proveedores: [
        { nombre: 'Renfe', ambito: 'España', logo: 'logo-renfe.png', descripcion: 'Trenes en España: AVE, Avlo y regionales', conDestino: false, inicio: 'https://www.renfe.com/es/es', enlace: () => 'https://www.renfe.com/es/es' },
        { nombre: 'RailClick', ambito: 'Internacional', logo: 'logo-railclick.png', descripcion: 'Trenes por Europa y el mundo', conDestino: false, inicio: 'https://railclick.com/es', enlace: () => 'https://railclick.com/es' }
      ]
    },
    {
      id: 'excursiones', titulo: 'Excursiones', proveedores: [
        { nombre: 'Civitatis', logo: 'logo-civitatis.png', descripcion: 'Excursiones y visitas en español', conDestino: true, inicio: 'https://www.civitatis.com/es/', enlace: (b) => `https://www.civitatis.com/es/${slug(b.destino)}/` },
        { nombre: 'GetYourGuide', logo: 'logo-getyourguide.png', descripcion: 'Tours, entradas y actividades', conDestino: true, inicio: 'https://www.getyourguide.es/', enlace: (b) => `https://www.getyourguide.es/s/?q=${enc(b.destino)}` }
      ]
    },
    {
      id: 'entradas', titulo: 'Conciertos y entradas', proveedores: [
        { nombre: 'Ticketmaster', logo: 'logo-ticketmaster.png', descripcion: 'Conciertos, teatro y deporte', conDestino: true, inicio: 'https://www.ticketmaster.es/', enlace: (b) => `https://www.ticketmaster.es/search?q=${enc(b.destino)}` }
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

  /** Número entero dentro de unos límites; si no es válido, el valor por defecto. */
  function entero(valor, min, max, porDefecto) {
    const n = parseInt(valor, 10);
    return Number.isNaN(n) ? porDefecto : Math.min(max, Math.max(min, n));
  }

  /**
   * Carga una URL en un iframe sin añadir entradas al historial.
   * Cambiar el src de un iframe ya cargado crea un paso en el historial y el
   * botón Atrás movería el mapa en vez de la página; por eso se sustituye
   * el iframe por uno nuevo con la URL ya puesta.
   * @param {string} id  id del iframe
   * @param {string} url
   */
  function cargarMarco(id, url) {
    const actual = $(id);
    if (!actual || actual.getAttribute('src') === url) return;
    const nuevo = actual.cloneNode(false);
    nuevo.setAttribute('src', url);
    actual.replaceWith(nuevo);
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
   * 3. Búsqueda compartida por Hoteles y Extras
   * ======================================================================== */

  /**
   * @typedef {Object} Busqueda
   * @property {string}   origen       Ciudad o código de salida de los vuelos.
   * @property {string}   destino      Ciudad o zona («Tenerife Sur»).
   * @property {string}   entrada      «AAAA-MM-DD» o vacío.
   * @property {string}   salida       «AAAA-MM-DD» o vacío.
   * @property {number}   adultos      1–9.
   * @property {number[]} edadesNinos  Edades de 0 a 17.
   * @property {number}   habitaciones 1–9.
   */

  const ciudadPorCodigo = new Map(AEROPUERTOS);

  /** Todos los campos de un tipo (puede haber uno por pantalla). */
  const camposDe = (nombre) => $$(`[data-campo="${nombre}"]`);
  /** Valor actual de un campo (todas sus copias tienen el mismo). */
  const valorDe = (nombre) => (camposDe(nombre)[0] || { value: '' }).value;

  /** Escribe un valor en todas las copias de un campo. */
  function ponerValor(nombre, valor) {
    camposDe(nombre).forEach((campo) => { campo.value = valor; });
    if (nombre === 'ninos') pintarNinos();
  }

  /* ---------------------------------------------------------------------------
   * Niños: contador (− / +) y un desplegable de edad por niño, en vez de
   * escribir «5, 8» (el teclado numérico del móvil no tiene coma).
   * Las edades se guardan igual que antes, en el campo oculto «ninos».
   * ------------------------------------------------------------------------ */
  const MAX_NINOS = 6;
  /** Máximo de viajeros por reserva de vuelo (adultos + niños), como en las aerolíneas. */
  const MAX_VIAJEROS = 9;
  const adultosActuales = () => Math.min(Math.max(parseInt(valorDe('adultos'), 10) || 1, 1), MAX_VIAJEROS);
  const EDAD_POR_DEFECTO = 5;
  const edadesGuardadas = () => (valorDe('ninos').match(/\d+/g) || []).map(Number).filter((n) => n >= 0 && n <= 17);
  const textoEdad = (n) => (n === 0 ? 'Menos de 1 año' : `${n} ${n === 1 ? 'año' : 'años'}`);

  /** Cambia las edades y avisa al formulario (se guarda y se actualiza todo). */
  function cambiarNinos(edades, bloque) {
    ponerValor('ninos', edades.join(', '));
    bloque.querySelector('[data-campo="ninos"]').dispatchEvent(new Event('input', { bubbles: true }));
  }

  /** Dibuja el contador y los desplegables de edad en todas las pantallas. */
  function pintarNinos() {
    const edades = edadesGuardadas();
    $$('.campo-ninos').forEach((bloque) => {
      bloque.querySelector('output').textContent = String(edades.length);
      bloque.querySelector('[data-ninos="-1"]').disabled = edades.length === 0;
      bloque.querySelector('[data-ninos="1"]').disabled = edades.length >= MAX_NINOS || adultosActuales() + edades.length >= MAX_VIAJEROS;
      const lista = bloque.querySelector('.edades');
      lista.replaceChildren(...edades.map((edad, i) => {
        const select = document.createElement('select');
        select.setAttribute('aria-label', `Edad del niño ${i + 1}`);
        for (let n = 0; n <= 17; n += 1) select.add(new Option(textoEdad(n), String(n), false, n === edad));
        return select;
      }));
      // Avisos: tope de 9 viajeros y un bebé por adulto en el avión.
      const bebes = edades.filter((edad) => edad < 2).length;
      const adultos = adultosActuales();
      const aviso = bloque.querySelector('.aviso-ninos');
      if (bebes > adultos) aviso.textContent = `En avión va un bebé por adulto: con ${bebes} bebés y ${adultos} ${adultos === 1 ? 'adulto' : 'adultos'}, ${bebes - adultos === 1 ? 'uno irá' : `${bebes - adultos} irán`} con asiento propio.`;
      else if (adultos + edades.length >= MAX_VIAJEROS) aviso.textContent = `Máximo ${MAX_VIAJEROS} viajeros por reserva de vuelo (adultos y niños).`;
      else aviso.textContent = '';
    });
    // Los adultos no pueden pasar del tope junto con los niños; cada habitación necesita un adulto.
    camposDe('adultos').forEach((campo) => { campo.max = String(Math.max(1, MAX_VIAJEROS - edades.length)); });
    camposDe('habitaciones').forEach((campo) => { campo.max = String(adultosActuales()); });
    actualizarPasos();
  }

  /* ---------------------------------------------------------------------------
   * Contadores − / + de adultos y habitaciones (igual que el de niños).
   * ------------------------------------------------------------------------ */
  function actualizarPasos() {
    $$('.campo-paso').forEach((bloque) => {
      const campo = bloque.querySelector('input');
      const valor = parseInt(campo.value, 10) || 1;
      bloque.querySelector('[data-paso="-1"]').disabled = valor <= Number(campo.min || 1);
      bloque.querySelector('[data-paso="1"]').disabled = valor >= Number(campo.max || 9);
    });
  }

  function iniciarPasos() {
    $$('.campo-paso').forEach((bloque) => {
      bloque.addEventListener('click', (e) => {
        const boton = e.target.closest('[data-paso]');
        if (!boton) return;
        const campo = bloque.querySelector('input');
        const nuevo = Math.min(Math.max((parseInt(campo.value, 10) || 1) + Number(boton.dataset.paso), Number(campo.min || 1)), Number(campo.max || 9));
        campo.value = String(nuevo);
        campo.dispatchEvent(new Event('input', { bubbles: true }));
      });
    });
    camposDe('habitaciones').forEach((campo) => campo.addEventListener('input', corregirHabitaciones));
    actualizarPasos();
  }

  /** Nunca más habitaciones que adultos. */
  function corregirHabitaciones() {
    const tope = adultosActuales();
    if ((parseInt(valorDe('habitaciones'), 10) || 1) > tope) camposDe('habitaciones').forEach((campo) => { campo.value = String(tope); });
    actualizarPasos();
  }

  /** Si al cambiar los adultos se pasa del tope de viajeros, se ajusta. */
  function corregirAdultos() {
    const tope = Math.max(1, MAX_VIAJEROS - edadesGuardadas().length);
    const escrito = parseInt(valorDe('adultos'), 10);
    if (escrito > tope) camposDe('adultos').forEach((campo) => { campo.value = String(tope); });
    pintarNinos();
    corregirHabitaciones();
  }

  function iniciarNinos() {
    $$('.campo-ninos').forEach((bloque) => {
      bloque.addEventListener('click', (e) => {
        const boton = e.target.closest('[data-ninos]');
        if (!boton) return;
        const edades = edadesGuardadas();
        if (boton.dataset.ninos === '1' && edades.length < MAX_NINOS) edades.push(EDAD_POR_DEFECTO);
        if (boton.dataset.ninos === '-1') edades.pop();
        cambiarNinos(edades, bloque);
      });
      bloque.addEventListener('change', (e) => {
        if (e.target.tagName !== 'SELECT') return;
        cambiarNinos([...bloque.querySelectorAll('.edades select')].map((s) => Number(s.value)), bloque);
      });
    });
    camposDe('adultos').forEach((campo) => campo.addEventListener('input', corregirAdultos));
    pintarNinos();
  }

  /** Si se escribe un código IATA conocido («TFS»), se usa su ciudad. */
  function interpretarDestino(texto) {
    const limpio = texto.trim();
    const codigo = limpio.toUpperCase();
    return /^[A-Z]{3}$/.test(codigo) && ciudadPorCodigo.has(codigo) ? ciudadPorCodigo.get(codigo) : limpio;
  }

  /**
   * Lee la búsqueda y la devuelve ya validada.
   * @returns {Busqueda}
   */
  function leerBusqueda() {
    const edadesNinos = (valorDe('ninos').match(/\d+/g) || [])
      .map(Number)
      .filter((edad) => edad <= EDAD_MAX_NINO)
      .slice(0, 8);
    return {
      origen: interpretarDestino(valorDe('origen')),
      destino: interpretarDestino(valorDe('destino')),
      entrada: valorDe('entrada'),
      salida: valorDe('salida'),
      adultos: entero(valorDe('adultos'), 1, 9, 2),
      edadesNinos,
      habitaciones: entero(valorDe('habitaciones'), 1, 9, 1)
    };
  }

  /** Noches de estancia (0 si falta alguna fecha). */
  const noches = (b) => (b.entrada && b.salida ? diasEntre(deISO(b.entrada), deISO(b.salida)) : 0);

  /** Avisos para el usuario; cadena vacía si todo está bien. */
  function avisosBusqueda(b) {
    if (b.entrada && b.salida && b.salida <= b.entrada) return 'La salida tiene que ser posterior a la entrada.';
    return '';
  }

  /** Copia de los campos tal cual, para guardarla en el navegador. */
  function valoresBusqueda() {
    const valores = {};
    CAMPOS.forEach((campo) => { valores[campo] = valorDe(campo); });
    return valores;
  }

  /** Rellena los campos con valores guardados. */
  function rellenarBusqueda(valores) {
    CAMPOS.forEach((campo) => ponerValor(campo, typeof valores[campo] === 'string' ? valores[campo] : ''));
    if (!valorDe('origen')) ponerValor('origen', ORIGEN_POR_DEFECTO);
    if (!valorDe('adultos')) ponerValor('adultos', '2');
    if (!valorDe('habitaciones')) ponerValor('habitaciones', '1');
  }

  /** Fechas de partida para una búsqueda nueva: entrada en 14 días, salida en 21. */
  function fechasPorDefecto() {
    ponerValor('origen', ORIGEN_POR_DEFECTO);
    ponerValor('entrada', aISO(sumarDias(hoy(), 14)));
    ponerValor('salida', aISO(sumarDias(hoy(), 21)));
  }

  /** Carga la última búsqueda guardada o prepara una nueva. */
  function cargarBusquedaGuardada() {
    const guardada = leerLocal(ALMACEN.busqueda);
    if (guardada && typeof guardada.destino === 'string') rellenarBusqueda(guardada);
    else fechasPorDefecto();
  }

  /** Rellena la lista de sugerencias de destinos (sin repetir ciudades). */
  function cargarSugerencias() {
    const lista = $('destinos');
    [...new Set(AEROPUERTOS.map(([, ciudad]) => ciudad))].forEach((ciudad) => {
      const opcion = document.createElement('option');
      opcion.value = ciudad;
      lista.appendChild(opcion);
    });
  }

  /**
   * Se ejecuta al escribir en cualquier campo: copia el valor a las demás
   * pantallas, guarda y actualiza lo que depende de la búsqueda.
   * @param {Event} [evento]
   */
  /** Tarjeta de embarque de Tu viaje: se rellena con lo que llevas escrito. */
  function pintarPase(b) {
    if (!$('pase-destino')) return;
    $('pase-origen').textContent = b.origen || ORIGEN_POR_DEFECTO;
    $('pase-destino').textContent = b.destino || 'Tú eliges';
    $('pase-ida').textContent = b.entrada ? fechaCorta(b.entrada) : '—';
    $('pase-vuelta').textContent = b.salida ? fechaCorta(b.salida) : '—';
    $('pase-viajeros').textContent = String(b.adultos + b.edadesNinos.length);
  }

  function alCambiarBusqueda(evento) {
    const origen = evento && evento.target;
    if (origen && origen.dataset && origen.dataset.campo) {
      camposDe(origen.dataset.campo).forEach((campo) => { if (campo !== origen) campo.value = origen.value; });
    }
    const b = leerBusqueda();
    pintarPase(b);
    guardarLocal(ALMACEN.busqueda, valoresBusqueda());
    $$('[data-aviso]').forEach((el) => { el.textContent = avisosBusqueda(b); });
    pintarProveedores(b);
    if (vistaActual === 'hoteles') pintarHoteles();
    programarFicha();
  }

  /** Si la entrada pasa a ser posterior a la salida, la salida se pone al día siguiente. */
  function ajustarSalida() {
    const entrada = valorDe('entrada');
    const salida = valorDe('salida');
    if (entrada && (!salida || salida <= entrada)) {
      ponerValor('salida', aISO(sumarDias(deISO(entrada), 1)));
      alCambiarBusqueda();
    }
  }

  /* ===========================================================================
   * 4. Navegación entre pantallas
   * ----------------------------------------------------------------------------
   * Cada pantalla tiene su propio hash (#vuelos, #hoteles, #extras). Así
   * funcionan Atrás/Adelante y se puede abrir una pantalla con un enlace.
   * ======================================================================== */

  let vistaActual = '';

  /** Muestra la pantalla indicada en la URL (o Vuelos si no hay ninguna). */
  function mostrarVista() {
    const pedida = location.hash.slice(1);
    const vista = VISTAS.includes(pedida) ? pedida : VISTA_INICIAL;

    // Al pasar a Vuelos desde otra pantalla, o al abrir Vuelos sin búsqueda, sale ya buscado con Tu viaje.
    const sinBusqueda = !new URLSearchParams(window.location.search).get('flightSearch');
    const aVuelos = vista === 'vuelos' && (vistaActual && vistaActual !== 'vuelos' || !vistaActual && sinBusqueda);
    if (aVuelos && abrirVuelosBuscados()) return;
    if (aVuelos) abrirVuelosConCodigos();

    $$('section.vista').forEach((seccion) => { seccion.hidden = seccion.dataset.vista !== vista; });
    $$('.fondo-vista').forEach((fondo) => { fondo.classList.toggle('activo', fondo.dataset.vista === vista); });
    $$('.pestanas a').forEach((enlace) => {
      if (enlace.dataset.vista === vista) enlace.setAttribute('aria-current', 'page');
      else enlace.removeAttribute('aria-current');
    });

    if (vistaActual && vista !== vistaActual) window.scrollTo(0, 0);
    vistaActual = vista;

    // El mapa de hoteles solo se carga cuando se va a ver.
    if (vista === 'hoteles') pintarHoteles();
    if (vista === 'viaje') window.requestAnimationFrame(ajustarMapaDestino);
  }

  /** Fecha de hoy en la cabecera («jueves, 10 de diciembre»). */
  function pintarFechaHoy() {
    $('hoy').textContent = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  /* ===========================================================================
   * 5. Pantalla Hoteles
   * ----------------------------------------------------------------------------
   * Mapa de Stay22 (hoteles y apartamentos con precio) dentro de la página,
   * más un enlace a Booking con la misma búsqueda.
   * Documentación del mapa: https://dev.stay22.com/docs/maps/parameters
   * ======================================================================== */

  /** Búsqueda de Booking con destino, fechas, adultos, edades y habitaciones. */
  function enlaceBooking(b) {
    const q = new URLSearchParams({
      ss: b.destino,
      group_adults: String(b.adultos),
      group_children: String(b.edadesNinos.length),
      no_rooms: String(b.habitaciones)
    });
    b.edadesNinos.forEach((edad) => q.append('age', String(edad)));
    if (b.entrada && b.salida) { q.set('checkin', b.entrada); q.set('checkout', b.salida); }
    return `https://www.booking.com/searchresults.es.html?${q}`;
  }

  /**
   * URL del mapa de Stay22. Usa coordenadas si se conocen (más precisas);
   * si no, el destino escrito.
   * @param {Busqueda} b
   * @param {?{latitude: number, longitude: number, name: string}} geo
   */
  function enlaceMapaStay22(b, geo) {
    // maincolor: botones y precios en el turquesa de la marca en vez del amarillo de Stay22.
    const q = new URLSearchParams({ aid: STAY22_AID, campaign: STAY22_CAMPANA, adults: String(b.adultos), maincolor: '14808A' });
    if (geo) {
      q.set('lat', String(geo.latitude));
      q.set('lng', String(geo.longitude));
      q.set('venue', geo.name);
    } else {
      q.set('address', b.destino);
    }
    if (b.edadesNinos.length) q.set('children', String(b.edadesNinos.length));
    if (b.habitaciones > 1) q.set('rooms', String(b.habitaciones));
    if (b.entrada) q.set('checkin', b.entrada);
    if (b.entrada && b.salida) q.set('checkout', b.salida);
    return `https://www.stay22.com/embed/gm?${q}`;
  }

  /** Prepara el mapa y el botón de Booking para la búsqueda actual. */
  function pintarHoteles() {
    const b = leerBusqueda();
    const hayDestino = Boolean(b.destino);
    const botonBooking = $('comparar-booking');

    botonBooking.href = enlaceBooking(b);
    botonBooking.hidden = !hayDestino;
    $('hoteles-vacio').hidden = hayDestino;
    $('caja-hoteles').hidden = !hayDestino;
    if (!hayDestino) return;

    geocodificar(b.destino)
      .catch(() => null)
      .then((geo) => {
        // cargarMarco solo recarga el mapa si ha cambiado algo de la búsqueda.
        cargarMarco('mapa-hoteles', enlaceMapaStay22(b, geo));
      });
  }

  /* ===========================================================================
   * 6. Pantalla Extras: proveedores
   * ======================================================================== */

  /**
   * Mosaico de proveedores: una pieza por aplicación, con el logo de la marca (que ya lleva
   * su nombre) y el tipo. Si el logo no carga, se ve el nombre escrito.
   */
  function pintarProveedores(b) {
    const cabecera = document.createElement('div');
    cabecera.className = 'head';
    cabecera.innerHTML = '<i></i><h2>Reserva tus extras</h2>';

    const mosaico = document.createElement('div');
    mosaico.className = 'mosaico';

    PROVEEDORES_EXTRAS.forEach((grupo) => {
      grupo.proveedores.forEach((p) => {
        const usaDestino = p.conDestino && Boolean(b.destino);
        const pieza = enlaceExterno(usaDestino ? p.enlace(b) : p.inicio);
        pieza.className = 'pieza';
        pieza.title = p.descripcion;
        pieza.setAttribute('aria-label', `${p.nombre}: ${p.descripcion} (se abre en otra pestaña)`);
        pieza.innerHTML = '<span class="logo"><img alt="" loading="lazy" decoding="async"></span><small></small>';
        const logo = pieza.querySelector('.logo');
        const img = logo.querySelector('img');
        img.addEventListener('error', () => { logo.textContent = p.nombre; logo.classList.add('texto'); }, { once: true });
        img.src = p.logo;
        pieza.querySelector('small').textContent = usaDestino ? `${grupo.titulo} · en ${b.destino}` : grupo.titulo;
        if (p.ambito) {
          const ambito = document.createElement('span');
          ambito.className = 'ambito';
          ambito.textContent = p.ambito;
          pieza.appendChild(ambito);
        }
        mosaico.appendChild(pieza);
      });
    });

    $('extras-lista').replaceChildren(cabecera, mosaico);
  }

  /* ===========================================================================
   * 7. Pantalla Extras: ficha del destino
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

  /** Iconos de trazo fino para los datos del destino. */
  const ICONOS_DATO = {
    reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    luna: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>'
  };

  /**
   * Recuadro de dato: círculo dorado con icono (o un símbolo, como «£»),
   * título, valor grande y nota.
   */
  function crearDato(titulo, valor, nota, icono) {
    const caja = document.createElement('div');
    caja.className = 'dato';
    const circulo = ICONOS_DATO[icono]
      ? `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONOS_DATO[icono]}</svg>`
      : '<em aria-hidden="true"></em>';
    caja.innerHTML = `<i class="dato-ico">${circulo}</i><div><span></span><b></b><small></small></div>`;
    if (!ICONOS_DATO[icono]) caja.querySelector('em').textContent = icono || '';
    caja.querySelector('span').textContent = titulo;
    caja.querySelector('b').textContent = valor;
    caja.querySelector('small').textContent = nota || '';
    return caja;
  }

  /** Símbolo corto de una moneda («£», «$», «¥»…). */
  function simboloMoneda(codigo) {
    try {
      const parte = new Intl.NumberFormat('es-ES', { style: 'currency', currency: codigo, currencyDisplay: 'narrowSymbol' })
        .formatToParts(1).find((p) => p.type === 'currency');
      return parte && parte.value.length <= 3 ? parte.value : codigo;
    } catch (e) { return codigo; }
  }

  /** Fecha corta para leer de un vistazo: «21 jun». */
  const fechaCorta = (iso) => deISO(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '');

  /** Dibujo del tiempo según el código WMO de Open-Meteo. */
  const SOL = '<circle class="t-sol" cx="12" cy="12" r="4"/><path class="t-sol" d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>';
  const NUBE = (x = 0, y = 0) => `<path class="t-nube" transform="translate(${x} ${y})" d="M7.5 18h9a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 7.3 10a4 4 0 0 0 .2 8z"/>`;
  function dibujoTiempo(codigo) {
    let dentro;
    if (codigo <= 0) dentro = SOL;
    else if (codigo <= 2) dentro = '<g transform="translate(-3 -3) scale(.8)">' + SOL + '</g>' + NUBE(2, 2);
    else if (codigo <= 3) dentro = NUBE(0, 0);
    else if (codigo <= 48) dentro = NUBE(0, -3) + '<path class="t-nube" d="M5 19h14M7 22h10"/>';
    else if (codigo <= 57) dentro = NUBE(0, -3) + '<path class="t-agua" d="M9 19v1M13 19v1M17 19v1"/>';
    else if (codigo <= 67 || (codigo >= 80 && codigo <= 82)) dentro = NUBE(0, -3) + '<path class="t-agua" d="m8 18-1 3M12 18l-1 3M16 18l-1 3"/>';
    else if (codigo <= 86) dentro = NUBE(0, -3) + '<path class="t-nieve" d="M8 19.5h.01M12 21h.01M16 19.5h.01"/>';
    else dentro = NUBE(0, -3) + '<path class="t-rayo" d="m12.5 16-2 3.5h3l-2 3.5"/>';
    return `<svg class="tiempo-ico" viewBox="0 0 24 24" aria-hidden="true">${dentro}</svg>`;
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

  /** Busca el destino y pinta la ficha. */
  async function cargarFicha() {
    const b = leerBusqueda();
    const turno = ++turnoFicha;
    const estado = $('ficha-estado');

    if (!b.destino) {
      $('ficha').hidden = true;
      estado.hidden = false;
      estado.textContent = 'Escribe un destino para ver su ficha.';
      return;
    }
    estado.hidden = false;
    estado.textContent = `Cargando la ficha de ${b.destino}…`;

    let destino;
    try {
      destino = await geocodificar(b.destino);
    } catch (e) {
      if (turno !== turnoFicha) return;
      $('ficha').hidden = true;
      estado.textContent = 'No se ha podido cargar la ficha ahora. Revisa la conexión.';
      return;
    }
    if (turno !== turnoFicha) return;
    if (!destino) {
      $('ficha').hidden = true;
      estado.textContent = `No encuentro «${b.destino}». Prueba con el nombre de la ciudad.`;
      return;
    }
    pintarFicha(b, destino, turno);
  }

  /** Pinta los datos del destino y lanza las peticiones de cada bloque. */
  function pintarFicha(b, destino, turno) {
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
      datos.appendChild(crearDato('Hora local', hora, nota, 'reloj'));
    }

    const n = noches(b);
    if (n > 0) datos.appendChild(crearDato('Duración', `${n} ${n === 1 ? 'noche' : 'noches'}`, `${fechaCorta(b.entrada)} – ${fechaCorta(b.salida)}`, 'luna'));

    const pais = (destino.country_code || '').toUpperCase();
    const moneda = PAISES_EURO.has(pais) ? 'EUR' : MONEDA_POR_PAIS[pais];
    if (moneda) {
      const nombre = nombreMoneda(moneda);
      const caja = crearDato('Moneda', nombre.charAt(0).toUpperCase() + nombre.slice(1), moneda === 'EUR' ? 'Sin cambio de moneda' : 'Buscando el cambio…', simboloMoneda(moneda));
      datos.appendChild(caja);
      if (moneda !== 'EUR') cargarCambio(moneda, caja.querySelector('small'), turno);
    }

    cargarTiempo(b, destino, turno);
    cargarFestivos(b, pais, turno);
    pintarMapaDestino(destino);
    pintarEnlacesDestino(b, destino);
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
  async function cargarTiempo(b, destino, turno) {
    const contenedor = $('tiempo');
    const titulo = $('tiempo-titulo');
    if (!b.entrada) {
      titulo.textContent = 'Tiempo';
      mensajeEstado(contenedor, 'Pon las fechas para ver el tiempo.');
      return;
    }

    const ida = deISO(b.entrada);
    let fin = b.salida ? deISO(b.salida) : sumarDias(ida, 6);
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
      const fecha = deISO(dia);
      // Día bien marcado (LUN + 22), el dibujo del tiempo, temperaturas y debajo cómo fue.
      caja.innerHTML = `<span class="dia-sem"></span><strong class="dia-num"></strong>${dibujoTiempo(codigos[i])}<b><i></i> <em></em></b><small></small>`;
      caja.querySelector('.dia-sem').textContent = fecha.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '');
      caja.querySelector('.dia-num').textContent = String(fecha.getDate());
      caja.querySelector('b i').textContent = `${Math.round(maximas[i])}°`;
      caja.querySelector('b em').textContent = `${Math.round(minimas[i])}°`;
      caja.querySelector('small').textContent = descripcionTiempo(codigos[i]) + (lluvia[i] >= 1 ? ` · ${Math.round(lluvia[i])} mm` : '');
      caja.setAttribute('aria-label', `${fecha.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}: ${caja.querySelector('small').textContent}, máxima ${Math.round(maximas[i])} y mínima ${Math.round(minimas[i])} grados`);
      fila.appendChild(caja);
    });
    piezas.push(fila);
    contenedor.replaceChildren(...piezas);
  }

  /** Festivos nacionales del país de destino que caen dentro del viaje. */
  async function cargarFestivos(b, pais, turno) {
    const lista = $('festivos');
    if (!pais || !b.entrada) {
      mensajeEstado(lista, 'Pon las fechas para ver los festivos.', 'li');
      return;
    }
    const desde = b.entrada;
    const hasta = b.salida || b.entrada;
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

  /* ---------------------------------------------------------------------------
   * Mapa del destino con Leaflet, con el mismo aspecto que el visor de viajes
   * (mis-viajes): fondo gris oscuro de Esri teñido de azul, o satélite;
   * botones redondos y chincheta turquesa. Sin claves ni cuentas.
   * ------------------------------------------------------------------------ */
  const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
  const ATRIB_OSM = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
  const ATRIB_ESRI = '© <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a>';
  const ICONOS_MAPA = {
    mas: '<path d="M12 5v14M5 12h14"/>',
    menos: '<path d="M5 12h14"/>',
    capas: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    centrar: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>'
  };
  const PIN_SVG = '<svg viewBox="0 0 34 42" aria-hidden="true"><path class="pin-sombra" d="M17 42S2.5 27.5 2.5 17a14.5 14.5 0 0 1 29 0C31.5 27.5 17 42 17 42z"/><path d="M17 41S2.5 26.5 2.5 16a14.5 14.5 0 0 1 29 0C31.5 26.5 17 41 17 41z"/><circle cx="17" cy="16" r="5.5"/></svg>';

  /** @type {?{mapa: Object, pin: ?Object, centro: ?Array<number>}} */
  let mapaDestino = null;

  /** Crea el mapa la primera vez que hace falta. Devuelve null si Leaflet no cargó. */
  function prepararMapaDestino() {
    if (mapaDestino) return mapaDestino;
    if (typeof window.L === 'undefined') return null;
    const L = window.L;
    const el = $('mapa');
    const tactil = window.matchMedia('(pointer: coarse)').matches;
    // En móvil, un dedo mueve la página y dos dedos mueven y acercan el mapa.
    const mapa = L.map(el, { zoomControl: false, scrollWheelZoom: false, dragging: !tactil, tapTolerance: 15, zoomSnap: 0.5, minZoom: 2, maxZoom: 19 });
    mapa.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');

    const gris = L.layerGroup([
      L.tileLayer(`${ESRI}Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`, { maxNativeZoom: 16, maxZoom: 19, className: 'capa-azul', attribution: `${ATRIB_ESRI}, HERE, Garmin · ${ATRIB_OSM}` }),
      L.tileLayer(`${ESRI}Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`, { maxNativeZoom: 16, maxZoom: 19, className: 'capa-azul' })
    ]);
    const satelite = L.layerGroup([
      L.tileLayer(`${ESRI}World_Imagery/MapServer/tile/{z}/{y}/{x}`, { maxNativeZoom: 19, maxZoom: 19, attribution: `Imágenes ${ATRIB_ESRI}, Maxar, Earthstar Geographics` }),
      L.tileLayer(`${ESRI}Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`, { maxNativeZoom: 19, maxZoom: 19 })
    ]);
    let base = gris.addTo(mapa);

    const controles = L.DomUtil.create('div', 'm-ctrl', el);
    const boton = (accion, etiqueta) => `<button type="button" data-m="${accion}" aria-label="${etiqueta}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONOS_MAPA[accion]}</svg></button>`;
    controles.innerHTML = boton('mas', 'Acercar') + boton('menos', 'Alejar') + boton('centrar', 'Volver al destino') + boton('capas', 'Cambiar a satélite');
    L.DomEvent.disableClickPropagation(controles);
    controles.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const accion = btn.dataset.m;
      if (accion === 'mas') mapa.zoomIn();
      else if (accion === 'menos') mapa.zoomOut();
      else if (accion === 'centrar' && mapaDestino.centro) mapa.setView(mapaDestino.centro, 12);
      else if (accion === 'capas') {
        const aSatelite = base === gris;
        mapa.removeLayer(base);
        base = (aSatelite ? satelite : gris).addTo(mapa);
        btn.setAttribute('aria-pressed', String(aSatelite));
        btn.setAttribute('aria-label', aSatelite ? 'Cambiar a mapa azul' : 'Cambiar a satélite');
      }
    });

    mapaDestino = { mapa, pin: null, centro: null };
    return mapaDestino;
  }

  /** Centra el mapa en el destino y pone su chincheta. */
  function pintarMapaDestino(destino) {
    const m = prepararMapaDestino();
    if (!m) return;
    const L = window.L;
    const centro = [destino.latitude, destino.longitude];
    m.centro = centro;
    if (m.pin) m.pin.remove();
    m.pin = L.marker(centro, {
      icon: L.divIcon({ className: 'm-pin', iconSize: [34, 42], iconAnchor: [17, 41], html: PIN_SVG }),
      keyboard: false,
      alt: destino.name
    }).addTo(m.mapa);
    // El mapa puede estar en una pantalla oculta: se recalcula su tamaño antes de centrar.
    m.mapa.invalidateSize();
    m.mapa.setView(centro, 12, { animate: false });
  }

  /** Al volver a una pantalla con el mapa, Leaflet necesita recalcular su tamaño. */
  function ajustarMapaDestino() {
    if (!mapaDestino) return;
    mapaDestino.mapa.invalidateSize();
    if (mapaDestino.centro) mapaDestino.mapa.setView(mapaDestino.centro, mapaDestino.mapa.getZoom(), { animate: false });
  }

  /** Enlaces útiles del destino: Exteriores, Wikiviajes y Google Maps. */
  function pintarEnlacesDestino(b, destino) {
    const enlaces = [
      ['Recomendaciones de viaje (Exteriores)', enlaceGoogle(`recomendaciones de viaje ${destino.country || b.destino} site:exteriores.gob.es`)],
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
   * 7 bis. Del vuelo a Hoteles y Extras
   * ----------------------------------------------------------------------------
   * Al buscar un vuelo, el widget de Travelpayouts pone la búsqueda en la URL
   * (?flightSearch=ZAZ1912MIA2612…: origen, día y mes de ida, destino, día y
   * mes de vuelta, clase y pasajeros). Con eso se rellenan destino, fechas y
   * adultos de Hoteles y Extras, que luego se pueden cambiar a mano.
   * Documentación: https://support.travelpayouts.com/hc/en-us/articles/115003710648
   * ======================================================================== */

  let ultimoVuelo = '';

  /** Siguiente fecha con ese día y mes a partir de «desde». */
  function proximaFecha(dia, mes, desde) {
    let fecha = new Date(desde.getFullYear(), mes - 1, dia);
    if (fecha < desde) fecha = new Date(desde.getFullYear() + 1, mes - 1, dia);
    return fecha;
  }

  /**
   * Interpreta el código de búsqueda de vuelos de Travelpayouts.
   * @param {string} codigo
   * @returns {?{destino: string, ida: Date, vuelta: ?Date, adultos: ?number}}
   */
  function leerCodigoVuelo(codigo) {
    const m = /^([A-Z]{3})(\d{2})(\d{2})([A-Z]{3})(?:(\d{2})(\d{2}))?[a-z]?(\d)?/.exec(codigo || '');
    if (!m) return null;
    const ida = proximaFecha(Number(m[2]), Number(m[3]), hoy());
    const vuelta = m[5] ? proximaFecha(Number(m[5]), Number(m[6]), ida) : null;
    return { destino: ciudadPorCodigo.get(m[4]) || m[4], ida, vuelta, adultos: m[7] ? Number(m[7]) : null };
  }

  /** Código IATA de lo escrito: «MIA» o «Miami» → MIA; null si no se conoce. */
  const codigoPorCiudad = new Map();
  AEROPUERTOS.forEach(([codigo, ciudad]) => { if (!codigoPorCiudad.has(normalizar(ciudad))) codigoPorCiudad.set(normalizar(ciudad), codigo); });
  /** Códigos aprendidos de otras ciudades (se guardan en el navegador): ciudad normalizada → código. */
  const iataAprendidos = leerLocal(ALMACEN.iata) || {};
  Object.keys(iataAprendidos).forEach((clave) => { if (!codigoPorCiudad.has(clave)) codigoPorCiudad.set(clave, iataAprendidos[clave]); });
  function codigoIATA(texto) {
    const limpio = (texto || '').trim();
    if (/^[A-Za-z]{3}$/.test(limpio) && ciudadPorCodigo.has(limpio.toUpperCase())) return limpio.toUpperCase();
    return codigoPorCiudad.get(normalizar(limpio)) || null;
  }

  /**
   * Para ciudades que no están en la lista: pregunta su código al buscador de
   * lugares de Travelpayouts (el mismo que usa el widget) y lo recuerda.
   * Documentación: https://support.travelpayouts.com/hc/en-us/articles/203956153
   */
  async function aprenderIATA(texto) {
    const clave = normalizar(texto || '');
    if (!clave || codigoPorCiudad.has(clave)) return;
    try {
      const lugares = await pedirJSON(`https://autocomplete.travelpayouts.com/places2?term=${enc(texto.trim())}&locale=es&types[]=city&types[]=airport`);
      const lugar = Array.isArray(lugares) ? lugares.find((l) => /^[A-Z]{3}$/.test(l.city_code || l.code || '')) : null;
      if (lugar) {
        codigoPorCiudad.set(clave, lugar.city_code || lugar.code);
        iataAprendidos[clave] = lugar.city_code || lugar.code;
        guardarLocal(ALMACEN.iata, iataAprendidos);
      }
    } catch (e) { /* sin conexión: Vuelos se abre sin búsqueda hecha */ }
  }

  /** Igual que abrirVuelosBuscados, pero antes busca el código de ciudades que no están en la lista. */
  async function abrirVuelosConCodigos() {
    const b = leerBusqueda();
    const faltan = [b.origen, b.destino].filter((texto) => texto && !codigoIATA(texto));
    if (!faltan.length) return;
    await Promise.all(faltan.map(aprenderIATA));
    if (vistaActual === 'vuelos') abrirVuelosBuscados();
  }

  /**
   * Al revés: arma el código de búsqueda de vuelos con los datos de Tu viaje
   * (origen, ida, destino, vuelta y pasajeros: adultos, niños de 2 a 11 y bebés).
   * @returns {?string} null si falta algo o la ciudad no tiene código conocido.
   */
  function codigoDeVuelo(b) {
    const origen = codigoIATA(b.origen);
    const destino = codigoIATA(b.destino);
    if (!origen || !destino || origen === destino || !b.entrada) return null;
    const ddmm = (iso) => iso.slice(8, 10) + iso.slice(5, 7);
    // En avión, de 12 años en adelante se viaja como adulto.
    const adultos = b.adultos + b.edadesNinos.filter((edad) => edad >= 12).length;
    // Un bebé sin asiento por adulto; los que sobren viajan como niños con asiento.
    const todosBebes = b.edadesNinos.filter((edad) => edad < 2).length;
    const bebes = Math.min(todosBebes, adultos);
    const ninos = b.edadesNinos.filter((edad) => edad >= 2 && edad < 12).length + (todosBebes - bebes);
    let codigo = origen + ddmm(b.entrada) + destino + (b.salida && b.salida > b.entrada ? ddmm(b.salida) : '');
    codigo += String(Math.min(adultos, 9));
    if (ninos || bebes) codigo += String(Math.min(ninos, 9)) + String(Math.min(bebes, 9));
    return codigo;
  }

  /**
   * Abre Vuelos ya buscado: recarga la página con ?flightSearch= para que el
   * widget arranque con los resultados. Devuelve true si va a recargar.
   */
  function abrirVuelosBuscados() {
    const codigo = codigoDeVuelo(leerBusqueda());
    const actual = new URLSearchParams(window.location.search).get('flightSearch') || '';
    if (!codigo || codigo === actual) return false;
    ultimoVuelo = codigo;
    window.location.replace(`${window.location.pathname}?flightSearch=${codigo}#vuelos`);
    return true;
  }

  /** Código IATA del destino dentro del código de búsqueda de vuelos. */
  const codigoDeCiudadVuelo = (codigo) => (/^[A-Z]{3}\d{4}([A-Z]{3})/.exec(codigo || '') || [])[1] || null;

  /** Si hay una búsqueda de vuelo nueva en la URL, la pasa a Hoteles y Extras. */
  function tomarFechasDelVuelo() {
    const codigo = new URLSearchParams(window.location.search).get('flightSearch') || '';
    if (!codigo || codigo === ultimoVuelo) return;
    ultimoVuelo = codigo;
    // Si la búsqueda salió de Tu viaje, los datos ya están: no hay nada que copiar.
    if (codigo === codigoDeVuelo(leerBusqueda())) return;
    const vuelo = leerCodigoVuelo(codigo);
    if (!vuelo) return;
    // Si el código no es de la lista y ya hay un destino escrito con ese código, se deja como está.
    const destinoActual = valorDe('destino');
    const mismoDestino = destinoActual && codigoIATA(destinoActual) === codigoDeCiudadVuelo(codigo);
    if (!mismoDestino) ponerValor('destino', vuelo.destino);
    ponerValor('entrada', aISO(vuelo.ida));
    // Solo ida: se propone una semana; se puede cambiar.
    ponerValor('salida', aISO(vuelo.vuelta || sumarDias(vuelo.ida, 7)));
    if (vuelo.adultos) ponerValor('adultos', String(Math.min(vuelo.adultos, 9)));
    $$('[data-nota-vuelo]').forEach((nota) => { nota.hidden = false; });
    alCambiarBusqueda();
  }

  /** Al cambiar a mano destino o fechas, la nota del vuelo deja de aplicarse. */
  function ocultarNotaVuelo(evento) {
    const campo = evento.target && evento.target.dataset && evento.target.dataset.campo;
    if (campo === 'destino' || campo === 'entrada' || campo === 'salida') $$('[data-nota-vuelo]').forEach((nota) => { nota.hidden = true; });
  }

  /** Vigila la URL: el widget la cambia sin recargar la página. */
  function vigilarVuelos() {
    ['pushState', 'replaceState'].forEach((metodo) => {
      const original = window.history[metodo];
      window.history[metodo] = function (...args) {
        const resultado = original.apply(this, args);
        window.setTimeout(tomarFechasDelVuelo, 0);
        return resultado;
      };
    });
    window.addEventListener('popstate', tomarFechasDelVuelo);
    tomarFechasDelVuelo();
  }

  /* ===========================================================================
   * 8. Arranque y eventos
   * ======================================================================== */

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
    cargarBusquedaGuardada();
    iniciarNinos();
    iniciarPasos();
    pintarFechaHoy();
    mostrarVista();
    alCambiarBusqueda();
    iniciarAvisoCookies();

    ['form-viaje', 'form-hoteles', 'form-extras'].forEach((id) => {
      $(id).addEventListener('input', alCambiarBusqueda);
      $(id).addEventListener('input', ocultarNotaVuelo);
      $(id).addEventListener('submit', (e) => e.preventDefault());
    });
    camposDe('entrada').forEach((campo) => campo.addEventListener('change', ajustarSalida));
    window.addEventListener('hashchange', mostrarVista);
    vigilarVuelos();
  }

  iniciar();
})();
