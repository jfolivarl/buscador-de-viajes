/* Buscador de viajes · Juan Felipe Olivar Londoño
   Vuelos (Travelpayouts) y alojamiento (Stay22) dentro de la página, ficha del destino
   y accesos directos a trenes, excursiones y entradas. */
(function () {
  'use strict';

  var CLAVE = 'buscador-viajes', AID_STAY22 = 'jfolivarl';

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

  /* ---------- Accesos directos de la pantalla «Más» ----------
     modo: "dest" (lleva el destino) o "web" (abre la página). */
  var MAS = [
    { id: 'trenes', titulo: 'Trenes', lista: [
      { n: 'Renfe', d: 'Trenes en España: AVE, Avlo y regionales', modo: 'web', url: function () { return 'https://www.renfe.com/es/es'; } },
      { n: 'RailClick', d: 'Trenes por Europa y el mundo', modo: 'web', url: function () { return 'https://railclick.com/es'; } }
    ] },
    { id: 'excursiones', titulo: 'Excursiones', lista: [
      { n: 'Civitatis', d: 'Excursiones y visitas en español', modo: 'dest', inicio: 'https://www.civitatis.com/es/', url: function (v) { return 'https://www.civitatis.com/es/' + slug(v.dCiudad) + '/'; } },
      { n: 'GetYourGuide', d: 'Tours, entradas y actividades', modo: 'dest', inicio: 'https://www.getyourguide.es/', url: function (v) { return 'https://www.getyourguide.es/s/?q=' + enc(v.dCiudad); } }
    ] },
    { id: 'entradas', titulo: 'Conciertos y entradas', lista: [
      { n: 'Ticketmaster', d: 'Conciertos, teatro y deporte', modo: 'dest', inicio: 'https://www.ticketmaster.es/', url: function (v) { return 'https://www.ticketmaster.es/search?q=' + enc(v.dCiudad); } }
    ] }
  ];
  var ETIQUETA = { dest: 'Con tu destino', web: 'Web' };

  /* ---------- Utilidades ---------- */
  var $ = function (id) { return document.getElementById(id); };
  function enc(t) { return encodeURIComponent(t); }
  function google(ruta, q) { return 'https://www.google.com/' + ruta + '?q=' + enc(q) + '&hl=es'; }
  function normal(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  function slug(t) { return normal(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function leerLocal(clave) { try { return JSON.parse(localStorage.getItem(clave)); } catch (e) { return null; } }
  function guardarLocal(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) { /* sin almacenamiento */ } }
  function iso(f) { return f.getFullYear() + '-' + String(f.getMonth() + 1).padStart(2, '0') + '-' + String(f.getDate()).padStart(2, '0'); }
  function sumarDias(base, n) { return new Date(base.getFullYear(), base.getMonth(), base.getDate() + n); }
  function fecha(f) { var p = f.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fechaEs(f) { return f ? f.slice(8, 10) + '/' + f.slice(5, 7) + '/' + f.slice(0, 4) : '—'; }
  function fechaCorta(f) { return fecha(f).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }); }
  function noches(v) { return v.ida && v.vuelta ? Math.round((fecha(v.vuelta) - fecha(v.ida)) / 864e5) : 0; }

  /* ---------- Formulario ---------- */
  var CAMPOS = ['origen', 'destino', 'ida', 'vuelta', 'adultos', 'ninos', 'habitaciones'];
  var porCodigo = {}, porCiudad = {};
  AEROPUERTOS.forEach(function (a) { porCodigo[a[0]] = a[1]; porCiudad[normal(a[1])] = a[0]; });

  /* «MAD · Madrid», «mad» o «Madrid» → { codigo, ciudad } */
  function lugar(texto) {
    var t = texto.trim(), m = t.match(/^([A-Za-z]{3})(?:\s*[·\-]\s*(.+))?$/);
    if (m) {
      var c = m[1].toUpperCase();
      if (m[2] || porCodigo[c]) return { codigo: c, ciudad: m[2] ? m[2].trim() : porCodigo[c] };
    }
    var cod = porCiudad[normal(t)];
    return { codigo: cod || t, ciudad: t };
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
      oCodigo: o.codigo, oCiudad: o.ciudad, dCodigo: d.codigo, dCiudad: d.ciudad,
      ida: $('ida').value, vuelta: soloIda ? '' : $('vuelta').value, soloIda: soloIda,
      adultos: entero($('adultos').value, 1, 9, 2), habitaciones: entero($('habitaciones').value, 1, 9, 1),
      edades: edades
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
  function fechasPorDefecto() {
    var hoy = new Date();
    $('ida').value = iso(sumarDias(hoy, 14));
    $('vuelta').value = iso(sumarDias(hoy, 21));
  }
  function cargar() {
    var d = leerLocal(CLAVE);
    if (d) ponerForm(d); else fechasPorDefecto();
  }
  function viajeros(v) {
    var p = v.adultos + (v.adultos === 1 ? ' adulto' : ' adultos');
    if (v.edades.length) p += ', ' + v.edades.length + (v.edades.length === 1 ? ' niño' : ' niños') + ' (' + v.edades.join(', ') + ' años)';
    return p;
  }
  function avisos(v) {
    var a = [];
    if (!v.dCiudad) a.push('Escribe el destino.');
    if (v.ida && v.vuelta && v.vuelta < v.ida) a.push('La vuelta es antes de la ida.');
    return a.join(' ');
  }

  /* ---------- Pantallas: cada una con su enlace (Atrás y Adelante funcionan) ---------- */
  var VISTAS = ['viaje', 'vuelos', 'alojamiento', 'mas'], vistaActual = '';

  function ruta() {
    var h = location.hash.slice(1), vista = VISTAS.indexOf(h) > -1 ? h : 'viaje';
    document.querySelectorAll('section.vista').forEach(function (s) { s.hidden = s.getAttribute('data-vista') !== vista; });
    document.querySelectorAll('.pestanas a').forEach(function (a) {
      if (a.getAttribute('data-vista') === vista) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (vista !== vistaActual && vistaActual) window.scrollTo(0, 0);
    vistaActual = vista;
    if (vista === 'alojamiento') pintarMapaHoteles();
  }

  /* ---------- Tarjeta del viaje (arriba en Vuelos, Alojamiento y Más) ---------- */
  function pintarChips() {
    var v = leer();
    var rutaTxt = v.dCiudad ? (v.oCiudad || '¿Origen?') + ' → ' + v.dCiudad : 'Aún sin destino';
    var fechas = v.ida ? fechaCorta(v.ida) + (v.vuelta ? ' – ' + fechaCorta(v.vuelta) : ' · solo ida') : 'sin fechas';
    var datos = fechas + ' · ' + viajeros(v) + ' · ' + v.habitaciones + ' hab.';
    document.querySelectorAll('[data-chip="ruta"]').forEach(function (e) { e.textContent = rutaTxt; });
    document.querySelectorAll('[data-chip="datos"]').forEach(function (e) { e.textContent = datos; });
    $('hoy').textContent = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  /* ---------- Alojamiento: mapa de Stay22 y Booking con la búsqueda hecha ---------- */
  var mapaActual = '';
  function booking(v) {
    var u = 'https://www.booking.com/searchresults.es.html?ss=' + enc(v.dCiudad) + '&group_adults=' + v.adultos +
      '&group_children=' + v.edades.length + '&no_rooms=' + v.habitaciones;
    v.edades.forEach(function (e) { u += '&age=' + e; });
    if (v.ida && v.vuelta) u += '&checkin=' + v.ida + '&checkout=' + v.vuelta;
    return u;
  }
  function urlMapaHoteles(v, geo) {
    var q = new URLSearchParams({ aid: AID_STAY22, campaign: 'buscador-de-viajes', adults: String(v.adultos) });
    if (geo) { q.set('lat', String(geo.latitude)); q.set('lng', String(geo.longitude)); q.set('venue', geo.name); }
    else q.set('address', v.dCiudad);
    if (v.edades.length) q.set('children', String(v.edades.length));
    if (v.ida) q.set('checkin', v.ida);
    if (v.ida && v.vuelta) q.set('checkout', v.vuelta);
    return 'https://www.stay22.com/embed/gm?' + q.toString();
  }
  function pintarMapaHoteles() {
    var v = leer(), marco = $('mapa-hoteles');
    $('comparar-booking').href = booking(v);
    $('comparar-booking').hidden = !v.dCiudad;
    if (!v.dCiudad) { marco.hidden = true; $('hoteles-vacio').hidden = false; return; }
    $('hoteles-vacio').hidden = true;
    marco.hidden = false;
    geocodificar(v.dCiudad).catch(function () { return null; }).then(function (geo) {
      var url = urlMapaHoteles(v, geo);
      if (url !== mapaActual) { mapaActual = url; marco.src = url; }
    });
  }

  /* ---------- Más: trenes, excursiones y entradas ---------- */
  function pintarMas() {
    var v = leer(), cont = $('mas-lista');
    cont.textContent = '';
    MAS.forEach(function (g) {
      var bloque = document.createElement('div');
      bloque.className = 'bloque-mas';
      var cab = document.createElement('div');
      cab.className = 'head';
      cab.innerHTML = '<i></i><h2></h2>';
      cab.querySelector('h2').textContent = g.titulo;
      bloque.appendChild(cab);
      var lista = document.createElement('div');
      lista.className = 'lista';
      g.lista.forEach(function (p) {
        var a = document.createElement('a');
        a.className = 'prov';
        a.href = p.inicio && !v.dCiudad ? p.inicio : p.url(v);
        a.target = '_blank';
        a.rel = 'noopener';
        a.innerHTML = '<span class="circ"><svg class="ico" aria-hidden="true"><use href="#i-' + g.id + '"/></svg></span>' +
          '<span class="tx"><b></b><small></small><span class="tag ' + p.modo + '"></span></span>' +
          '<svg class="ico ir" aria-hidden="true"><use href="#i-flecha"/></svg>';
        a.querySelector('b').textContent = p.n;
        a.querySelector('small').textContent = p.d;
        a.querySelector('.tag').textContent = ETIQUETA[p.modo];
        a.setAttribute('aria-label', p.n + ' (se abre en otra pestaña)');
        lista.appendChild(a);
      });
      bloque.appendChild(lista);
      cont.appendChild(bloque);
    });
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
    var v = leer();
    guardarLocal(CLAVE, datosForm());
    $('aviso').textContent = avisos(v);
    $('campo-vuelta').classList.toggle('oculto', v.soloIda);
    $('vuelta').disabled = v.soloIda;
    pintarChips();
    pintarMas();
    programarFicha();
  }

  cargar();
  cambioForm();
  ruta();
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
    cambioForm();
    if (location.hash !== '#viaje') location.hash = '#viaje';
    $('origen').focus();
  });

  /* Aviso de cookies: sale hasta que se pulsa «Entendido» */
  if (!leerLocal('buscador-viajes-cookies')) $('cookies').hidden = false;
  $('cookies-ok').addEventListener('click', function () { guardarLocal('buscador-viajes-cookies', true); $('cookies').hidden = true; });

  window.addEventListener('hashchange', ruta);
})();
