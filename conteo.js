/* Conteo de visitas de los libros (GoatCounter). Sin cookies y sin guardar nada en el aparato de quien entra.
   Se manda solo: qué recurso se abrió y si se llegó por el QR o desde otra página.
   Con CODIGO vacío no cuenta nada. Para cambiar de servicio alcanza con tocar este archivo. */
(function () {
  var CODIGO = '';                       // el nombre elegido en https://CODIGO.goatcounter.com
  if (!CODIGO || location.hostname !== 'aperisse.com.ar' || navigator.webdriver || window !== window.top) return;

  // Recargar o volver atrás no es una visita nueva.
  var nav = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (nav && (nav.type === 'reload' || nav.type === 'back_forward')) return;

  var partes = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean);
  var libro, tipo, cual;
  if (partes[0] === 'evaluaciones') {
    libro = (/[?&]libro=([1-5])/.exec(location.search) || [])[1];
    tipo = 'armador';
  } else {
    libro = (/^matematica-([1-5])$/.exec(partes[0]) || [])[1];
    if (!libro) return;
    tipo = { r: 'video', g: 'figura', ejercicios: 'ejercicios', intensifica: 'intensifica', evaluaciones: 'armador' }[partes[1]] || 'inicio';
    cual = partes[2];
  }

  // Un QR abre la página sin procedencia (o con la de la aplicación que lo leyó).
  var origen = /^https?:\/\/([^\/:]+)/.exec(document.referrer);
  var via = !origen ? 'qr' : origen[1] === location.hostname ? 'sitio' : 'web';

  var ruta = '/' + [libro ? 'm' + libro : 'general', via, tipo, cual].filter(Boolean).join('/');
  // ns: cada apertura cuenta; si no, varios celulares iguales en el wifi de una escuela sumarían una sola.
  var url = 'https://' + CODIGO + '.goatcounter.com/count?p=' + encodeURIComponent(ruta) +
    '&t=' + encodeURIComponent(document.title) + (via === 'web' ? '&r=' + encodeURIComponent(origen[1]) : '') +
    '&ns=true&rnd=' + Math.random().toString(36).slice(2, 8);
  if (!(navigator.sendBeacon && navigator.sendBeacon(url))) new Image().src = url;
})();
