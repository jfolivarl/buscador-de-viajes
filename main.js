/* Buscador de viajes · Juan Felipe Olivar Londoño
   Abre cada buscador con los datos del viaje, enseña la ficha del destino,
   hace el presupuesto y guarda los viajes en este navegador. */
(function () {
  'use strict';

  var CLAVE = 'buscador-viajes', CLAVE_GUARDADOS = 'buscador-viajes-guardados', CLAVE_PRES = 'buscador-viajes-presupuesto';

  /* ---------- Aeropuertos frecuentes (código IATA y ciudad) ---------- */
  var AEROPUERTOS = [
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

  /* ---------- Moneda de cada país (código ISO del país → moneda) ---------- */
  var MONEDAS = {
    GB: 'GBP', CH: 'CHF', LI: 'CHF', NO: 'NOK', SE: 'SEK', DK: 'DKK', IS: 'ISK', PL: 'PLN', CZ: 'CZK', HU: 'HUF',
    RO: 'RON', RS: 'RSD', AL: 'ALL', BA: 'BAM', MK: 'MKD', TR: 'TRY', MA: 'MAD', TN: 'TND', EG: 'EGP', US: 'USD',
    PR: 'USD', EC: 'USD', PA: 'USD', SV: 'USD', CA: 'CAD', MX: 'MXN', CU: 'CUP', DO: 'DOP', CR: 'CRC', GT: 'GTQ',
    CO: 'COP', VE: 'VES', PE: 'PEN', BO: 'BOB', CL: 'CLP', AR: 'ARS', UY: 'UYU', PY: 'PYG', BR: 'BRL', JP: 'JPY',
    CN: 'CNY', KR: 'KRW', TH: 'THB', VN: 'VND', ID: 'IDR', MY: 'MYR', SG: 'SGD', PH: 'PHP', IN: 'INR', LK: 'LKR',
    MV: 'MVR', AE: 'AED', QA: 'QAR', SA: 'SAR', JO: 'JOD', IL: 'ILS', ZA: 'ZAR', KE: 'KES', TZ: 'TZS', SN: 'XOF',
    CV: 'CVE', AU: 'AUD', NZ: 'NZD', UA: 'UAH', GE: 'GEL', AM: 'AMD', AZ: 'AZN', MU: 'MUR', SC: 'SCR', HK: 'HKD'
  };
  var EURO = 'ES PT FR IT DE NL BE AT IE GR FI LU MT CY SK SI EE LV LT HR AD MC SM VA ME XK BG'.split(' ');

  /* ---------- Buscadores ----------
     modo: "todo" (búsqueda hecha), "dest" (lleva el destino) o "web" (abre la página). */
  function web(u) { return function () { return u; }; }
  var BUSCADORES = [
    { id: 'vuelos', nombre: 'Vuelos', icono: 'avion', lista: [
      { n: 'Google Flights', d: 'Calendario de precios y alertas', modo: 'todo', url: googleFlights },
      { n: 'Skyscanner', d: 'Compara aerolíneas y agencias', modo: 'todo', url: skyscanner },
      { n: 'Kayak', d: 'Previsión de precios', modo: 'todo', url: function (v) { return kayakVuelos('https://www.kayak.es/flights/', v); } },
      { n: 'Momondo', d: 'Combinaciones baratas', modo: 'todo', url: function (v) { return kayakVuelos('https://www.momondo.es/flight-search/', v); } },
      { n: 'eDreams', d: 'Agencia online', modo: 'web', url: web('https://www.edreams.es/') },
      { n: 'Ryanair', d: 'Bajo coste', modo: 'web', url: web('https://www.ryanair.com/es/es') },
      { n: 'Vueling', d: 'Bajo coste', modo: 'web', url: web('https://www.vueling.com/es') },
      { n: 'Iberia', d: 'Aerolínea', modo: 'web', url: web('https://www.iberia.com/es/') },
      { n: 'Air Europa', d: 'Aerolínea', modo: 'web', url: web('https://www.aireuropa.com/es/es/home') }
    ] },
    { id: 'alojamiento', nombre: 'Alojamiento', icono: 'cama', lista: [
      { n: 'Booking', d: 'Hoteles y apartamentos', modo: 'todo', url: booking },
      { n: 'Airbnb', d: 'Casas y apartamentos', modo: 'todo', url: airbnb },
      { n: 'Expedia', d: 'Hoteles, también vuelo + hotel', modo: 'todo', url: function (v) { return grupoExpedia('https://www.expedia.es/Hotel-Search', v); } },
      { n: 'Hotels.com', d: 'Hoteles con recompensas', modo: 'todo', url: function (v) { return grupoExpedia('https://es.hotels.com/Hotel-Search', v); } },
      { n: 'Vrbo', d: 'Casas enteras', modo: 'todo', url: function (v) { return grupoExpedia('https://www.vrbo.com/es-es/search', v); } },
      { n: 'Kayak hoteles', d: 'Compara webs de hoteles', modo: 'todo', url: kayakHoteles },
      { n: 'Google Hotels', d: 'Mapa y precios de varias webs', modo: 'dest', url: function (v) { return google('travel/search', 'hoteles en ' + v.dCiudad); } },
      { n: 'Trivago', d: 'Comparador de hoteles', modo: 'web', url: web('https://www.trivago.es/') },
      { n: 'Hostelworld', d: 'Albergues', modo: 'web', url: web('https://www.hostelworld.com/es/') }
    ] },
    { id: 'trenes', nombre: 'Trenes y buses', icono: 'tren', lista: [
      { n: 'Google Maps', d: 'Todas las opciones en transporte público', modo: 'dest', url: function (v) { return mapsRuta(v.oCiudad, v.dCiudad, 'transit'); } },
      { n: 'BlaBlaCar', d: 'Coche compartido y buses', modo: 'todo', url: blablacar },
      { n: 'Trainline', d: 'Trenes de España y Europa', modo: 'web', url: web('https://www.thetrainline.com/es') },
      { n: 'Renfe', d: 'AVE, Avlo y regionales', modo: 'web', url: web('https://www.renfe.com/es/es') },
      { n: 'Iryo', d: 'Alta velocidad', modo: 'web', url: web('https://iryo.eu/es/home') },
      { n: 'Ouigo', d: 'Alta velocidad', modo: 'web', url: web('https://www.ouigo.com/es/') },
      { n: 'Alsa', d: 'Autobuses', modo: 'web', url: web('https://www.alsa.es/') },
      { n: 'Omio', d: 'Tren, bus y avión', modo: 'web', url: web('https://www.omio.es/') }
    ] },
    { id: 'coches', nombre: 'Coches', icono: 'llave', lista: [
      { n: 'Kayak coches', d: 'Compara alquiladoras', modo: 'todo', url: kayakCoches },
      { n: 'Google', d: 'Alquiler en el aeropuerto', modo: 'dest', url: function (v) { return google('search', 'alquiler coche aeropuerto ' + v.dCiudad); } },
      { n: 'DiscoverCars', d: 'Comparador de alquiler', modo: 'web', url: web('https://www.discovercars.com/es') },
      { n: 'Rentalcars', d: 'Comparador de alquiler', modo: 'web', url: web('https://www.rentalcars.com/es/') }
    ] },
    { id: 'traslados', nombre: 'Traslados', icono: 'coche', lista: [
      { n: 'Google Maps', d: 'Del aeropuerto al centro', modo: 'dest', url: function (v) { return mapsRuta('Aeropuerto ' + v.dCiudad, v.dCiudad, 'transit'); } },
      { n: 'Rome2Rio', d: 'Tren, bus, ferri y coche', modo: 'dest', url: function (v) { return 'https://www.rome2rio.com/es/map/' + enc(v.oCiudad) + '/' + enc(v.dCiudad); } },
      { n: 'Civitatis traslados', d: 'Traslados privados', modo: 'dest', url: function (v) { return google('search', 'traslado aeropuerto ' + v.dCiudad + ' site:civitatis.com'); } },
      { n: 'Booking Taxi', d: 'Taxi reservado', modo: 'web', url: web('https://www.booking.com/taxi/index.es.html') },
      { n: 'Welcome Pickups', d: 'Traslado con conductor', modo: 'web', url: web('https://www.welcomepickups.com/') }
    ] },
    { id: 'excursiones', nombre: 'Excursiones', icono: 'brujula', lista: [
      { n: 'Civitatis', d: 'Excursiones en español', modo: 'dest', url: function (v) { return google('search', v.dCiudad + ' excursiones site:civitatis.com'); } },
      { n: 'GetYourGuide', d: 'Tours y entradas', modo: 'dest', url: function (v) { return 'https://www.getyourguide.es/s/?q=' + enc(v.dCiudad); } },
      { n: 'Viator', d: 'Tours y actividades', modo: 'dest', url: function (v) { return 'https://www.viator.com/es-ES/searchResults/all?text=' + enc(v.dCiudad); } },
      { n: 'Tripadvisor', d: 'Opiniones y qué ver', modo: 'dest', url: function (v) { return 'https://www.tripadvisor.es/Search?q=' + enc(v.dCiudad); } },
      { n: 'Freetour', d: 'Free tours a pie', modo: 'dest', url: function (v) { return google('search', 'free tour ' + v.dCiudad + ' site:freetour.com'); } }
    ] },
    { id: 'cruceros', nombre: 'Cruceros', icono: 'barco', lista: [
      { n: 'Google', d: 'Cruceros desde el puerto y fechas', modo: 'dest', url: function (v) { return google('search', 'cruceros desde ' + v.dCiudad + (v.ida ? ' ' + mesAnio(v.ida) : '')); } },
      { n: 'Logitravel', d: 'Agencia de cruceros', modo: 'web', url: web('https://www.logitravel.com/cruceros/') },
      { n: 'MSC Cruceros', d: 'Naviera', modo: 'web', url: web('https://www.msccruceros.es/') },
      { n: 'Costa Cruceros', d: 'Naviera', modo: 'web', url: web('https://www.costacruceros.es/') },
      { n: 'Royal Caribbean', d: 'Naviera', modo: 'web', url: web('https://www.royalcaribbean.com/esp/es') }
    ] }
  ];
  var IMAGENES = {
    vuelos: [560, 355], alojamiento: [560, 392], trenes: [560, 229], coches: [560, 295],
    traslados: [560, 283], excursiones: [560, 287], cruceros: [560, 262]
  };
  var ETIQUETA = { todo: 'Con tus datos', dest: 'Con destino', web: 'Web' };
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  /* ---------- Constructores de enlaces ---------- */
  function enc(t) { return encodeURIComponent(t); }
  function google(ruta, q) { return 'https://www.google.com/' + ruta + '?q=' + enc(q) + '&hl=es'; }
  function yymmdd(f) { return f.slice(2).replace(/-/g, ''); }
  function mesAnio(f) { return MESES[Number(f.slice(5, 7)) - 1] + ' ' + f.slice(0, 4); }
  function googleFlights(v) {
    var q = 'Flights from ' + v.oCodigo + ' to ' + v.dCodigo;
    if (v.ida) q += ' on ' + v.ida;
    q += v.vuelta ? ' through ' + v.vuelta : ' one way';
    q += ' for ' + v.adultos + ' adults' + (v.edades.length ? ' and ' + v.edades.length + ' children' : '');
    return 'https://www.google.com/travel/flights?q=' + enc(q) + '&hl=es&curr=EUR';
  }
  function skyscanner(v) {
    var u = 'https://www.skyscanner.es/transporte/vuelos/' + v.oCodigo.toLowerCase() + '/' + v.dCodigo.toLowerCase() + '/';
    if (v.ida) u += yymmdd(v.ida) + '/';
    if (v.ida && v.vuelta) u += yymmdd(v.vuelta) + '/';
    return u + '?adultsv2=' + v.adultos + '&childrenv2=' + v.edades.join('%7C') + '&cabinclass=economy&rtn=' + (v.vuelta ? 1 : 0);
  }
  function kayakVuelos(base, v) {
    var u = base + v.oCodigo + '-' + v.dCodigo;
    if (v.ida) u += '/' + v.ida;
    if (v.ida && v.vuelta) u += '/' + v.vuelta;
    u += '/' + v.adultos + 'adults';
    if (v.edades.length) u += '/children-' + v.edades.join('-');
    return u + '?sort=bestflight_a';
  }
  function booking(v) {
    var u = 'https://www.booking.com/searchresults.es.html?ss=' + enc(v.dCiudad) + '&group_adults=' + v.adultos +
      '&group_children=' + v.edades.length + '&no_rooms=' + v.habitaciones;
    v.edades.forEach(function (e) { u += '&age=' + e; });
    if (v.ida && v.vuelta) u += '&checkin=' + v.ida + '&checkout=' + v.vuelta;
    return u;
  }
  function airbnb(v) {
    var u = 'https://www.airbnb.es/s/' + enc(v.dCiudad) + '/homes?adults=' + v.adultos + '&children=' + v.edades.length;
    if (v.ida && v.vuelta) u += '&checkin=' + v.ida + '&checkout=' + v.vuelta;
    return u;
  }
  function grupoExpedia(base, v) {
    var u = base + '?destination=' + enc(v.dCiudad) + '&adults=' + v.adultos + '&rooms=' + v.habitaciones;
    if (v.ida && v.vuelta) u += '&startDate=' + v.ida + '&endDate=' + v.vuelta;
    return u;
  }
  function kayakHoteles(v) {
    var u = 'https://www.kayak.es/hotels/' + enc(v.dCiudad);
    if (v.ida && v.vuelta) u += '/' + v.ida + '/' + v.vuelta;
    u += '/' + v.adultos + 'adults';
    if (v.edades.length) u += '/children-' + v.edades.join('-');
    return u + '/' + v.habitaciones + 'rooms';
  }
  function kayakCoches(v) {
    var u = 'https://www.kayak.es/cars/' + enc(v.dCiudad);
    if (v.ida) u += '/' + v.ida;
    if (v.ida && v.vuelta) u += '/' + v.vuelta;
    return u;
  }
  function blablacar(v) {
    var u = 'https://www.blablacar.es/search?fn=' + enc(v.oCiudad) + '&tn=' + enc(v.dCiudad) + '&seats=' + Math.min(4, v.adultos + v.edades.length);
    if (v.ida) u += '&db=' + v.ida;
    return u;
  }
  function mapsRuta(o, d, modo) {
    return 'https://www.google.com/maps/dir/?api=1&origin=' + enc(o) + '&destination=' + enc(d) + '&travelmode=' + modo;
  }

  /* ---------- Formulario ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var CAMPOS = ['origen', 'destino', 'ida', 'vuelta', 'adultos', 'ninos', 'habitaciones', 'cliente'];
  var porCodigo = {}, porCiudad = {};
  AEROPUERTOS.forEach(function (a) { porCodigo[a[0]] = a[1]; porCiudad[normal(a[1])] = a[0]; });

  function normal(t) { return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); }

  /* «MAD · Madrid», «mad» o «Madrid» → { codigo, ciudad } */
  function lugar(texto) {
    var t = texto.trim(), m = t.match(/^([A-Za-z]{3})(?:\s*[·\-]\s*(.+))?$/);
    if (m) {
      var c = m[1].toUpperCase();
      if (m[2] || porCodigo[c]) return { codigo: c, ciudad: m[2] ? m[2].trim() : porCodigo[c] };
    }
    var cod = porCiudad[normal(t)];
    return { codigo: cod || t, ciudad: t, sinCodigo: !cod && t !== '' };
  }
  function entero(valor, min, max, def) {
    var n = parseInt(valor, 10);
    return isNaN(n) ? def : Math.min(max, Math.max(min, n));
  }
  function leer() {
    var o = lugar($('origen').value), d = lugar($('destino').value);
    var edades = ($('ninos').value.match(/\d+/g) || []).map(Number).filter(function (e) { return e <= 17; }).slice(0, 8);
    var soloIda = $('soloida').checked;
    return {
      oCodigo: o.codigo, oCiudad: o.ciudad, oSin: o.sinCodigo,
      dCodigo: d.codigo, dCiudad: d.ciudad, dSin: d.sinCodigo,
      ida: $('ida').value, vuelta: soloIda ? '' : $('vuelta').value, soloIda: soloIda,
      adultos: entero($('adultos').value, 1, 9, 2), habitaciones: entero($('habitaciones').value, 1, 9, 1),
      edades: edades, cliente: $('cliente').value.trim()
    };
  }
  function datosForm() {
    var d = { soloida: $('soloida').checked };
    CAMPOS.forEach(function (c) { d[c] = $(c).value; });
    return d;
  }
  function ponerForm(d) {
    CAMPOS.forEach(function (c) { $(c).value = typeof d[c] === 'string' ? d[c] : ''; });
    if (!$('adultos').value) $('adultos').value = '2';
    if (!$('habitaciones').value) $('habitaciones').value = '1';
    $('soloida').checked = !!d.soloida;
  }

  /* Almacenamiento local con protección por si el navegador no lo permite */
  function leerLocal(clave) { try { return JSON.parse(localStorage.getItem(clave)); } catch (e) { return null; } }
  function guardarLocal(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) { /* sin almacenamiento */ } }

  function iso(f) { return f.getFullYear() + '-' + String(f.getMonth() + 1).padStart(2, '0') + '-' + String(f.getDate()).padStart(2, '0'); }
  function sumarDias(base, n) { return new Date(base.getFullYear(), base.getMonth(), base.getDate() + n); }
  function fecha(f) { var p = f.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fechasPorDefecto() {
    var hoy = new Date();
    $('ida').value = iso(sumarDias(hoy, 14));
    $('vuelta').value = iso(sumarDias(hoy, 21));
  }
  function noches(v) { return v.ida && v.vuelta ? Math.round((fecha(v.vuelta) - fecha(v.ida)) / 864e5) : 0; }

  /* Un enlace compartido (?o=…&d=…) manda sobre lo guardado */
  function cargar() {
    var q = new URLSearchParams(location.search);
    if (q.has('d')) {
      ponerForm({ origen: q.get('o') || '', destino: q.get('d') || '', ida: q.get('i') || '', vuelta: q.get('v') || '',
        adultos: q.get('a') || '2', ninos: q.get('n') || '', habitaciones: q.get('h') || '1', cliente: q.get('c') || '', soloida: q.get('s') === '1' });
      guardarLocal(CLAVE, datosForm());
      return;
    }
    var d = leerLocal(CLAVE);
    if (d) ponerForm(d); else fechasPorDefecto();
  }

  function avisos(v) {
    var a = [];
    if (!v.dCiudad) a.push('Escribe el destino.');
    else if (v.dSin || v.oSin) a.push('Para vuelos usa el código del aeropuerto (ej. MAD).');
    if (!v.oCiudad && v.dCiudad) a.push('Falta el origen para vuelos y trenes.');
    if (v.ida && v.vuelta && v.vuelta < v.ida) a.push('La vuelta es antes de la ida.');
    return a.join(' ');
  }

  /* ---------- Pestañas y tarjetas ---------- */
  var tabActual = 'vuelos';

  function pintarTabs() {
    var nav = $('tabs');
    BUSCADORES.forEach(function (g) {
      var a = document.createElement('a');
      a.className = 'pill';
      a.href = '#' + g.id;
      a.setAttribute('data-tab', g.id);
      a.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-' + g.icono + '"/></svg><span></span>';
      a.lastChild.textContent = g.nombre;
      nav.appendChild(a);
    });
  }
  function grupo(id) { return BUSCADORES.filter(function (g) { return g.id === id; })[0]; }

  function pintarBanner(g) {
    var img = $('tab-img'), tam = IMAGENES[g.id], conDatos = g.lista.filter(function (p) { return p.modo === 'todo'; }).length;
    if (img.getAttribute('src') !== g.id + '.webp') { img.src = g.id + '.webp'; img.width = tam[0]; img.height = tam[1]; }
    $('tab-titulo').textContent = g.nombre;
    $('tab-texto').textContent = g.lista.length + ' webs' + (conDatos ? ', ' + conDatos + ' con tu búsqueda ya hecha.' : '. Llevan tu destino o abren la página.');
  }

  function pintarLista() {
    var v = leer(), g = grupo(tabActual), lista = $('lista');
    pintarBanner(g);
    $('aviso').textContent = avisos(v);
    $('campo-vuelta').classList.toggle('oculto', v.soloIda);
    $('vuelta').disabled = v.soloIda;
    lista.textContent = '';
    g.lista.forEach(function (p) {
      var a = document.createElement('a');
      a.className = 'prov';
      a.href = p.url(v);
      a.target = '_blank';
      a.rel = 'noopener';
      a.innerHTML = '<span class="circ"><svg class="ico" aria-hidden="true"><use href="#i-' + g.icono + '"/></svg></span>' +
        '<span class="tx"><b></b><small></small><span class="tag ' + p.modo + '"></span></span>' +
        '<svg class="ico ir" aria-hidden="true"><use href="#i-flecha"/></svg>';
      a.querySelector('b').textContent = p.n;
      a.querySelector('small').textContent = p.d;
      a.querySelector('.tag').textContent = ETIQUETA[p.modo];
      a.setAttribute('aria-label', p.n + ', ' + ETIQUETA[p.modo].toLowerCase() + ' (se abre en otra pestaña)');
      lista.appendChild(a);
    });
  }

  /* ---------- Pantallas: cada una con su enlace (Atrás y Adelante funcionan) ---------- */
  var VISTAS = ['viaje', 'buscar', 'presupuesto', 'guardados'], vistaActual = '';

  function ruta() {
    var h = location.hash.slice(1), vista = 'viaje';
    if (grupo(h)) { tabActual = h; vista = 'buscar'; }
    else if (VISTAS.indexOf(h) > -1) vista = h;
    document.querySelectorAll('section.vista').forEach(function (s) { s.hidden = s.getAttribute('data-vista') !== vista; });
    document.querySelectorAll('.pestanas a').forEach(function (a) {
      if (a.getAttribute('data-vista') === vista) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.querySelectorAll('#tabs a').forEach(function (a) {
      if (a.getAttribute('data-tab') === tabActual) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (vista !== vistaActual && vistaActual) window.scrollTo(0, 0);
    vistaActual = vista;
    pintarLista();
  }

  /* ---------- Cabecera (fecha) y tarjeta del viaje en Buscar ---------- */
  function pintarHero() {
    var v = leer(), f = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    $('hoy').textContent = f;
    $('chip-ruta').textContent = v.dCiudad ? (v.oCiudad || '¿Origen?') + ' → ' + v.dCiudad : 'Aún sin destino';
    var fechas = v.ida ? fechaCorta(v.ida) + (v.vuelta ? ' – ' + fechaCorta(v.vuelta) : ' · solo ida') : 'sin fechas';
    $('chip-datos').textContent = fechas + ' · ' + viajeros(v) + ' · ' + v.habitaciones + ' hab.';
  }
  function fechaCorta(f) { return fecha(f).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }); }

  /* ---------- Textos: resumen y presupuesto ---------- */
  function fechaEs(f) { return f ? f.slice(8, 10) + '/' + f.slice(5, 7) + '/' + f.slice(0, 4) : '—'; }
  function euros(n) { return n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' }); }
  function viajeros(v) {
    var p = v.adultos + (v.adultos === 1 ? ' adulto' : ' adultos');
    if (v.edades.length) p += ', ' + v.edades.length + (v.edades.length === 1 ? ' niño' : ' niños') + ' (' + v.edades.join(', ') + ' años)';
    return p;
  }
  function resumen() {
    var v = leer(), t = [];
    var nombre = function (c, ci) { return ci && c && c !== ci ? ci + ' (' + c + ')' : (ci || '—'); };
    if (v.cliente) t.push(v.cliente);
    t.push('Viaje: ' + nombre(v.oCodigo, v.oCiudad) + ' → ' + nombre(v.dCodigo, v.dCiudad));
    var n = noches(v);
    t.push('Ida: ' + fechaEs(v.ida) + (v.soloIda ? ' · Solo ida' : ' · Vuelta: ' + fechaEs(v.vuelta) + (n > 0 ? ' (' + n + (n === 1 ? ' noche)' : ' noches)') : '')));
    t.push('Viajeros: ' + viajeros(v) + ' · Habitaciones: ' + v.habitaciones);
    return t.join('\n');
  }

  /* Copia; si el navegador no deja, enseña el texto seleccionado para copiarlo a mano */
  function copiarTexto(texto, boton, caja) {
    var etiqueta = boton.querySelector('span'), original = etiqueta.textContent;
    caja.hidden = true;
    var aviso = function (t) { etiqueta.textContent = t; setTimeout(function () { etiqueta.textContent = original; }, 1600); };
    var mostrar = function () {
      caja.textContent = texto;
      caja.hidden = false;
      var r = document.createRange(), sel = window.getSelection();
      r.selectNodeContents(caja); sel.removeAllRanges(); sel.addRange(r);
      aviso('Cópialo a mano');
    };
    var viejo = function () { if (copiarViejo(texto)) aviso('Copiado'); else mostrar(); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(function () { aviso('Copiado'); }, viejo);
    else viejo();
  }
  function copiarViejo(texto) {
    var ta = document.createElement('textarea'), ok = false;
    ta.value = texto; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function enlaceCompartir() {
    var v = leer(), q = new URLSearchParams();
    q.set('o', $('origen').value); q.set('d', $('destino').value);
    if (v.ida) q.set('i', v.ida);
    if (v.vuelta) q.set('v', v.vuelta);
    if (v.soloIda) q.set('s', '1');
    q.set('a', String(v.adultos));
    if (v.edades.length) q.set('n', v.edades.join(','));
    q.set('h', String(v.habitaciones));
    if (v.cliente) q.set('c', v.cliente);
    return location.origin + location.pathname + '?' + q.toString() + '#' + tabActual;
  }
  function compartir() {
    var url = enlaceCompartir();
    if (navigator.share) {
      navigator.share({ title: 'Buscador de viajes', text: resumen(), url: url }).catch(function () { /* cancelado */ });
    } else {
      copiarTexto(url, $('compartir'), $('resumen'));
    }
  }

  /* ---------- Presupuesto ---------- */
  var PRES_INICIAL = { margen: 10, lineas: [{ c: 'Vuelos', p: '' }, { c: 'Alojamiento', p: '' }, { c: 'Traslados', p: '' }] };
  var pres = leerLocal(CLAVE_PRES) || JSON.parse(JSON.stringify(PRES_INICIAL));

  function numero(t) { var n = parseFloat(String(t).replace(/\./g, '').replace(',', '.')); return isNaN(n) ? 0 : n; }
  function calculo() {
    var v = leer(), coste = 0;
    pres.lineas.forEach(function (l) { coste += numero(l.p); });
    var margen = Math.max(0, numero(pres.margen)), total = coste * (1 + margen / 100), personas = v.adultos + v.edades.length;
    return { coste: coste, beneficio: total - coste, total: total, personas: personas, porPersona: total / personas };
  }
  function pintarLineas() {
    var cont = $('lineas');
    cont.textContent = '';
    pres.lineas.forEach(function (l, i) {
      var fila = document.createElement('div');
      fila.className = 'linea';
      fila.innerHTML = '<label class="campo"><span>Concepto</span><input data-i="' + i + '" data-k="c" enterkeyhint="next"></label>' +
        '<label class="campo precio"><span>Coste €</span><input data-i="' + i + '" data-k="p" inputmode="decimal" placeholder="0"></label>' +
        '<button type="button" class="btn-ico quitar" data-quitar="' + i + '"><svg class="ico" aria-hidden="true"><use href="#i-cerrar"/></svg></button>';
      fila.querySelector('[data-k="c"]').value = l.c;
      fila.querySelector('[data-k="p"]').value = l.p;
      fila.querySelector('.quitar').setAttribute('aria-label', 'Quitar ' + (l.c || 'línea'));
      cont.appendChild(fila);
    });
    $('margen').value = pres.margen;
    pintarTotales();
  }
  function pintarTotales() {
    var r = calculo(), dl = $('totales');
    var filas = [['Coste', euros(r.coste)], ['Tu margen', euros(r.beneficio)], ['Precio al cliente', euros(r.total)],
      ['Por persona (' + r.personas + ')', euros(r.porPersona)]];
    dl.textContent = '';
    filas.forEach(function (f, i) {
      var dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = f[0]; dd.textContent = f[1];
      if (i === 2) { dt.className = 'fuerte'; dd.className = 'fuerte'; }
      dl.appendChild(dt); dl.appendChild(dd);
    });
    $('presupuesto-texto').hidden = true;
    pintarHero();
  }
  function textoPresupuesto() {
    var r = calculo(), incluye = pres.lineas.filter(function (l) { return l.c.trim(); }).map(function (l) { return '· ' + l.c.trim(); });
    var t = [resumen(), ''];
    if (incluye.length) t.push('Incluye:', incluye.join('\n'), '');
    t.push('Precio total: ' + euros(r.total), 'Por persona: ' + euros(r.porPersona));
    return t.join('\n');
  }

  /* ---------- Viajes guardados ---------- */
  var guardados = leerLocal(CLAVE_GUARDADOS) || [];

  function nombreViaje(v) {
    if (v.cliente) return v.cliente;
    return (v.oCiudad || '¿?') + ' → ' + (v.dCiudad || '¿?');
  }
  function guardarViaje() {
    var v = leer();
    if (!v.dCiudad) { $('aviso').textContent = 'Escribe al menos el destino para guardar el viaje.'; return; }
    var nombre = nombreViaje(v), existente = guardados.filter(function (g) { return g.nombre === nombre; })[0];
    var item = { id: existente ? existente.id : String(Date.now()), nombre: nombre, datos: datosForm(), pres: JSON.parse(JSON.stringify(pres)), fecha: iso(new Date()) };
    guardados = guardados.filter(function (g) { return g.id !== item.id; });
    guardados.unshift(item);
    guardarLocal(CLAVE_GUARDADOS, guardados);
    pintarGuardados();
    var et = $('guardar').querySelector('span');
    et.textContent = existente ? 'Actualizado' : 'Guardado';
    setTimeout(function () { et.textContent = 'Guardar'; }, 1600);
  }
  function pintarGuardados() {
    var ul = $('lista-guardados');
    ul.textContent = '';
    $('guardados-vacio').hidden = guardados.length > 0;
    pintarHero();
    guardados.forEach(function (g) {
      var li = document.createElement('li'), d = g.datos;
      li.className = 'guardado';
      li.innerHTML = '<button type="button" class="abrir" data-abrir="' + g.id + '"><b></b><small></small></button>' +
        '<button type="button" class="btn-ico quitar" data-borrar="' + g.id + '"><svg class="ico" aria-hidden="true"><use href="#i-borrar"/></svg></button>';
      li.querySelector('b').textContent = g.nombre;
      li.querySelector('small').textContent = (lugar(d.origen || '').ciudad || '—') + ' → ' + (lugar(d.destino || '').ciudad || '—') +
        ' · ' + fechaEs(d.ida || '') + (d.soloida ? '' : ' – ' + fechaEs(d.vuelta || ''));
      li.querySelector('.quitar').setAttribute('aria-label', 'Borrar ' + g.nombre);
      ul.appendChild(li);
    });
  }
  function abrirGuardado(id) {
    var g = guardados.filter(function (x) { return x.id === id; })[0];
    if (!g) return;
    ponerForm(g.datos);
    if (g.pres) { pres = JSON.parse(JSON.stringify(g.pres)); guardarLocal(CLAVE_PRES, pres); pintarLineas(); }
    cambioForm();
    location.hash = '#viaje';
  }
  /* Borrar pide un segundo toque para evitar sustos */
  function borrarGuardado(boton) {
    var id = boton.getAttribute('data-borrar');
    if (!boton.classList.contains('confirmar')) {
      boton.classList.add('confirmar');
      boton.setAttribute('aria-label', 'Toca otra vez para borrar');
      setTimeout(function () { boton.classList.remove('confirmar'); }, 3000);
      return;
    }
    guardados = guardados.filter(function (g) { return g.id !== id; });
    guardarLocal(CLAVE_GUARDADOS, guardados);
    pintarGuardados();
  }

  /* ---------- Ficha del destino (servicios gratuitos sin clave) ---------- */
  var cacheGeo = {}, fichaPedida = 0, temporizador = null;
  var TIEMPO = [[0, 'Despejado'], [2, 'Poco nuboso'], [3, 'Nublado'], [48, 'Niebla'], [57, 'Llovizna'], [67, 'Lluvia'],
    [77, 'Nieve'], [82, 'Chubascos'], [86, 'Chubascos de nieve'], [99, 'Tormenta']];

  function pedir(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function geocodificar(nombre) {
    var k = normal(nombre);
    if (!k) return Promise.resolve(null);
    if (cacheGeo[k]) return Promise.resolve(cacheGeo[k]);
    return pedir('https://geocoding-api.open-meteo.com/v1/search?count=1&language=es&format=json&name=' + enc(nombre))
      .then(function (j) { var r = j && j.results && j.results[0] ? j.results[0] : null; cacheGeo[k] = r; return r; });
  }
  function textoTiempo(c) { for (var i = 0; i < TIEMPO.length; i++) if (c <= TIEMPO[i][0]) return TIEMPO[i][1]; return ''; }
  function distanciaKm(a, b) {
    var r = Math.PI / 180, dLat = (b.latitude - a.latitude) * r, dLon = (b.longitude - a.longitude) * r;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.latitude * r) * Math.cos(b.latitude * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  }
  function horasDiferencia(tz) {
    var ahora = new Date();
    var alli = new Date(ahora.toLocaleString('en-US', { timeZone: tz })), aqui = new Date(ahora.toLocaleString('en-US'));
    return Math.round((alli - aqui) / 36e5 * 2) / 2;
  }
  function nombreMoneda(cod) {
    try { return new Intl.DisplayNames(['es'], { type: 'currency' }).of(cod); } catch (e) { return cod; }
  }

  function dato(titulo, valor, extra) {
    var div = document.createElement('div');
    div.className = 'dato';
    div.innerHTML = '<span></span><b></b><small></small>';
    div.querySelector('span').textContent = titulo;
    div.querySelector('b').textContent = valor;
    div.querySelector('small').textContent = extra || '';
    return div;
  }

  function programarFicha() {
    clearTimeout(temporizador);
    temporizador = setTimeout(cargarFicha, 700);
  }

  function cargarFicha() {
    var v = leer(), turno = ++fichaPedida;
    if (!v.dCiudad) { $('ficha').hidden = true; $('ficha-estado').hidden = false; $('ficha-estado').textContent = 'Escribe un destino para ver su ficha.'; return; }
    $('ficha-estado').hidden = false;
    $('ficha-estado').textContent = 'Cargando la ficha de ' + v.dCiudad + '…';
    Promise.all([geocodificar(v.dCiudad).catch(function () { return 'error'; }), geocodificar(v.oCiudad).catch(function () { return null; })])
      .then(function (r) {
        if (turno !== fichaPedida) return;
        var d = r[0], o = r[1];
        if (d === 'error') { $('ficha').hidden = true; $('ficha-estado').textContent = 'No se ha podido cargar la ficha ahora. Revisa la conexión.'; return; }
        if (!d) { $('ficha').hidden = true; $('ficha-estado').textContent = 'No encuentro «' + v.dCiudad + '». Prueba con el nombre de la ciudad.'; return; }
        pintarFicha(v, d, o, turno);
      });
  }

  function pintarFicha(v, d, o, turno) {
    $('ficha-estado').hidden = true;
    $('ficha').hidden = false;
    $('ficha-titulo').textContent = d.name + (d.admin1 && d.admin1 !== d.name ? ', ' + d.admin1 : '') + (d.country ? ' · ' + d.country : '');
    var datos = $('datos');
    datos.textContent = '';

    if (d.timezone) {
      var hora = new Date().toLocaleTimeString('es-ES', { timeZone: d.timezone, hour: '2-digit', minute: '2-digit' });
      var dif = horasDiferencia(d.timezone);
      datos.appendChild(dato('Hora local', hora, dif === 0 ? 'Misma hora que aquí' : (dif > 0 ? '+' : '') + String(dif).replace('.', ',') + ' h respecto a aquí'));
    }
    var n = noches(v);
    if (n > 0) datos.appendChild(dato('Duración', n + (n === 1 ? ' noche' : ' noches'), fechaEs(v.ida) + ' – ' + fechaEs(v.vuelta)));
    if (o && o.latitude !== undefined) {
      var km = distanciaKm(o, d);
      var vuelo = km > 150 ? Math.max(1, km / 800 + 0.5) : 0;
      var h = Math.floor(vuelo), m = Math.round((vuelo - h) * 6) * 10;
      if (m === 60) { h += 1; m = 0; }
      datos.appendChild(dato('Distancia', Math.round(km).toLocaleString('es-ES') + ' km', vuelo ? 'Vuelo directo aprox. ' + h + ' h' + (m ? ' ' + m + ' min' : '') : 'Mejor por tierra'));
    }
    var cc = (d.country_code || '').toUpperCase(), moneda = EURO.indexOf(cc) > -1 ? 'EUR' : MONEDAS[cc];
    if (moneda) {
      var caja = dato('Moneda', nombreMoneda(moneda), moneda === 'EUR' ? 'Sin cambio de moneda' : 'Buscando el cambio…');
      datos.appendChild(caja);
      if (moneda !== 'EUR') {
        pedir('https://api.frankfurter.dev/v2/rate/eur/' + moneda.toLowerCase())
          .then(function (j) { return j.rate; })
          .catch(function () { return pedir('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=' + moneda).then(function (j) { return j.rates[moneda]; }); })
          .then(function (t) {
            if (turno !== fichaPedida) return;
            caja.querySelector('small').textContent = typeof t === 'number' ? '1 € = ' + t.toLocaleString('es-ES', { maximumFractionDigits: t < 10 ? 3 : 0 }) + ' ' + moneda : moneda;
          })
          .catch(function () { if (turno === fichaPedida) caja.querySelector('small').textContent = moneda; });
      }
    }

    cargarTiempo(v, d, turno);
    cargarFestivos(v, cc, turno);

    var pad = 0.08;
    $('mapa').src = 'https://www.openstreetmap.org/export/embed.html?bbox=' + (d.longitude - pad * 1.6) + '%2C' + (d.latitude - pad) + '%2C' +
      (d.longitude + pad * 1.6) + '%2C' + (d.latitude + pad) + '&layer=mapnik&marker=' + d.latitude + '%2C' + d.longitude;

    var enlaces = $('enlaces-destino');
    enlaces.textContent = '';
    [['Recomendaciones de viaje (Exteriores)', google('search', 'recomendaciones de viaje ' + (d.country || v.dCiudad) + ' site:exteriores.gob.es')],
     ['Guía Wikiviajes', 'https://es.wikivoyage.org/w/index.php?search=' + enc(d.name)],
     ['Ver en Google Maps', 'https://www.google.com/maps/search/?api=1&query=' + d.latitude + '%2C' + d.longitude]].forEach(function (e) {
      var a = document.createElement('a');
      a.className = 'pill';
      a.href = e[1]; a.target = '_blank'; a.rel = 'noopener';
      a.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-flecha"/></svg><span></span>';
      a.lastChild.textContent = e[0];
      enlaces.appendChild(a);
    });
  }

  /* Previsión si el viaje empieza en menos de 15 días; si no, el tiempo de esas fechas el año pasado */
  function cargarTiempo(v, d, turno) {
    var cont = $('tiempo'), titulo = $('tiempo-titulo');
    cont.textContent = '';
    if (!v.ida) { titulo.textContent = 'Tiempo'; cont.innerHTML = '<p class="estado">Pon la fecha de ida para ver el tiempo.</p>'; return; }
    var hoy = new Date(), ida = fecha(v.ida), fin = v.vuelta ? fecha(v.vuelta) : sumarDias(ida, 6);
    if (fin - ida > 13 * 864e5) fin = sumarDias(ida, 13);
    var diasHasta = Math.round((ida - new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) / 864e5);
    var prevision = diasHasta >= 0 && Math.round((fin - new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) / 864e5) <= 15;
    var params = '?latitude=' + d.latitude + '&longitude=' + d.longitude + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto';
    var url, ini = ida, acaba = fin;
    if (prevision) {
      titulo.textContent = 'Previsión del tiempo';
      url = 'https://api.open-meteo.com/v1/forecast' + params + '&start_date=' + iso(ida) + '&end_date=' + iso(fin);
    } else {
      ini = new Date(ida.getFullYear() - 1, ida.getMonth(), ida.getDate());
      acaba = new Date(fin.getFullYear() - 1, fin.getMonth(), fin.getDate());
      var limite = sumarDias(hoy, -6);
      if (acaba > limite) { ini = new Date(ini.getFullYear() - 1, ini.getMonth(), ini.getDate()); acaba = new Date(acaba.getFullYear() - 1, acaba.getMonth(), acaba.getDate()); }
      titulo.textContent = 'Tiempo en esas fechas (año ' + ini.getFullYear() + ')';
      url = 'https://archive-api.open-meteo.com/v1/archive' + params + '&start_date=' + iso(ini) + '&end_date=' + iso(acaba);
    }
    cont.innerHTML = '<p class="estado">Cargando…</p>';
    pedir(url).then(function (j) {
      if (turno !== fichaPedida) return;
      var dd = j.daily;
      cont.textContent = '';
      if (!dd || !dd.time || !dd.time.length) { cont.innerHTML = '<p class="estado">Sin datos del tiempo.</p>'; return; }
      var maxs = dd.temperature_2m_max, mins = dd.temperature_2m_min, lluvia = dd.precipitation_sum || [];
      if (!prevision) {
        var media = function (a) { var s = 0, c = 0; a.forEach(function (x) { if (typeof x === 'number') { s += x; c++; } }); return c ? Math.round(s / c) : null; };
        var lluviosos = lluvia.filter(function (x) { return x >= 1; }).length;
        var p = document.createElement('p');
        p.className = 'resumen-tiempo';
        p.textContent = 'Máximas de unos ' + media(maxs) + ' °C y mínimas de ' + media(mins) + ' °C. Llovió ' + lluviosos + ' de ' + dd.time.length + ' días.';
        cont.appendChild(p);
      }
      var fila = document.createElement('div');
      fila.className = 'dias';
      dd.time.forEach(function (t, i) {
        var f = fecha(t), div = document.createElement('div');
        div.className = 'dia';
        div.innerHTML = '<span></span><b></b><small></small>';
        div.querySelector('span').textContent = f.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' });
        div.querySelector('b').textContent = Math.round(maxs[i]) + '° / ' + Math.round(mins[i]) + '°';
        div.querySelector('small').textContent = textoTiempo((dd.weather_code || [])[i]) + (lluvia[i] >= 1 ? ' · ' + Math.round(lluvia[i]) + ' mm' : '');
        fila.appendChild(div);
      });
      cont.appendChild(fila);
    }).catch(function () {
      if (turno === fichaPedida) cont.innerHTML = '<p class="estado">No se ha podido cargar el tiempo ahora.</p>';
    });
  }

  function cargarFestivos(v, cc, turno) {
    var ul = $('festivos');
    ul.textContent = '';
    if (!cc || !v.ida) { ul.innerHTML = '<li class="estado">Pon las fechas para ver los festivos.</li>'; return; }
    var desde = v.ida, hasta = v.vuelta || v.ida;
    var anios = [desde.slice(0, 4)];
    if (hasta.slice(0, 4) !== anios[0]) anios.push(hasta.slice(0, 4));
    var pedirAnio = function (a) {
      return pedir('https://date.nager.at/api/v3/PublicHolidays/' + a + '/' + cc)
        .catch(function () { return pedir('https://nagerholidays.com/api/v4/Holidays/' + cc + '/' + a); });
    };
    Promise.all(anios.map(pedirAnio)).then(function (rs) {
      if (turno !== fichaPedida) return;
      var vistos = {}, lista = [];
      rs.forEach(function (r) {
        (Array.isArray(r) ? r : []).forEach(function (h) {
          var f = String(h.date).slice(0, 10), nombre = h.localName || h.name;
          if (f >= desde && f <= hasta && !vistos[f + nombre]) { vistos[f + nombre] = 1; lista.push({ f: f, n: nombre, local: h.global === false || (h.subdivisionCodes && h.subdivisionCodes.length > 0) }); }
        });
      });
      lista.sort(function (a, b) { return a.f < b.f ? -1 : 1; });
      if (!lista.length) { ul.innerHTML = '<li class="estado">No hay festivos nacionales en esas fechas.</li>'; return; }
      lista.forEach(function (h) {
        var li = document.createElement('li');
        li.innerHTML = '<b></b> <span></span>';
        li.querySelector('b').textContent = fechaEs(h.f);
        li.querySelector('span').textContent = h.n + (h.local ? ' (solo en algunas zonas)' : '');
        ul.appendChild(li);
      });
    }).catch(function () {
      if (turno === fichaPedida) ul.innerHTML = '<li class="estado">No se han podido cargar los festivos ahora.</li>';
    });
  }

  /* ---------- Inicio ---------- */
  var dl = $('aeropuertos');
  AEROPUERTOS.forEach(function (a) {
    var op = document.createElement('option');
    op.value = a[0] + ' · ' + a[1];
    dl.appendChild(op);
  });

  function cambioForm() {
    $('resumen').hidden = true;
    guardarLocal(CLAVE, datosForm());
    pintarLista();
    pintarTotales();
    programarFicha();
  }

  pintarTabs();
  cargar();
  ruta();
  pintarLineas();
  pintarGuardados();
  cargarFicha();

  $('form').addEventListener('input', cambioForm);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  $('ida').addEventListener('change', function () {
    if ($('ida').value && $('vuelta').value && $('vuelta').value < $('ida').value) { $('vuelta').value = $('ida').value; cambioForm(); }
  });
  $('cambiar').addEventListener('click', function () {
    var o = $('origen').value;
    $('origen').value = $('destino').value;
    $('destino').value = o;
    cambioForm();
  });
  $('limpiar').addEventListener('click', function () {
    ponerForm({ adultos: '2', habitaciones: '1' });
    fechasPorDefecto();
    pres = JSON.parse(JSON.stringify(PRES_INICIAL));
    guardarLocal(CLAVE_PRES, pres);
    pintarLineas();
    if (location.search) history.replaceState(null, '', location.pathname + location.hash);
    cambioForm();
    if (location.hash !== '#viaje') location.hash = '#viaje';
    $('origen').focus();
  });
  $('copiar').addEventListener('click', function () { copiarTexto(resumen(), $('copiar'), $('resumen')); });
  $('compartir').addEventListener('click', compartir);
  $('guardar').addEventListener('click', guardarViaje);

  $('lineas').addEventListener('input', function (e) {
    var i = e.target.getAttribute('data-i'), k = e.target.getAttribute('data-k');
    if (i === null || !pres.lineas[i]) return;
    pres.lineas[i][k] = e.target.value;
    guardarLocal(CLAVE_PRES, pres);
    pintarTotales();
  });
  $('lineas').addEventListener('click', function (e) {
    var b = e.target.closest('[data-quitar]');
    if (!b) return;
    pres.lineas.splice(Number(b.getAttribute('data-quitar')), 1);
    guardarLocal(CLAVE_PRES, pres);
    pintarLineas();
  });
  $('anadir').addEventListener('click', function () {
    pres.lineas.push({ c: '', p: '' });
    guardarLocal(CLAVE_PRES, pres);
    pintarLineas();
    var ins = $('lineas').querySelectorAll('[data-k="c"]');
    ins[ins.length - 1].focus();
  });
  $('margen').addEventListener('input', function () { pres.margen = $('margen').value; guardarLocal(CLAVE_PRES, pres); pintarTotales(); });
  $('copiar-presupuesto').addEventListener('click', function () {
    copiarTexto(textoPresupuesto(), $('copiar-presupuesto'), $('presupuesto-texto'));
  });

  $('lista-guardados').addEventListener('click', function (e) {
    var abrir = e.target.closest('[data-abrir]'), borrar = e.target.closest('[data-borrar]');
    if (abrir) abrirGuardado(abrir.getAttribute('data-abrir'));
    if (borrar) borrarGuardado(borrar);
  });

  /* Aviso de cookies: sale hasta que se pulsa «Entendido» */
  if (!leerLocal('buscador-viajes-cookies')) $('cookies').hidden = false;
  $('cookies-ok').addEventListener('click', function () { guardarLocal('buscador-viajes-cookies', true); $('cookies').hidden = true; });

  window.addEventListener('hashchange', ruta);
})();
