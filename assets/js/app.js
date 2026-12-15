/* GEGH — interfaz
   Compuerta de entrada, estado del scroll por capítulos, etiquetas, panel de planes,
   sonido y reloj. Funciona aunque la escena 3D no cargue: el contenido es HTML real.
   La escena (scene.js) lee este estado desde window.__gegh.
   Diseño y desarrollo: Grupo Empresarial Guerrero Herrera (GEGH), Bucaramanga.
   Propiedad de Grupo Empresarial Guerrero Herrera S.A.S. */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };

  var secs = $$('.ch');
  var huds = secs.map(function (s) { return $('.hud', s); });
  var railLinks = $$('.rail a');
  var tones = secs.map(function (s) {
    return s.classList.contains('t-red') ? 'red' : s.classList.contains('t-bone') ? 'bone' : 'ink';
  });
  var mq = window.matchMedia('(max-width:899px)');
  var reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* la pista empieza a descargarse ya; solo suena si la persona lo pide */
  var audio = window.GEGHAudio ? new window.GEGHAudio() : null;

  /* estado compartido con la escena */
  var st = window.__gegh = {
    target: 0, n: secs.length, sticky: !mq.matches, reduce: reduce, tones: tones,
    o: secs.map(function () { return 0; }),
    entered: false, audio: audio
  };

  var tops = [], hs = [], vh = 1, lastK = -1;
  if (!reduce) root.classList.add('stg');
  if (window.matchMedia('(pointer:fine)').matches) root.classList.add('fine');

  function ss(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }

  /* el texto de una etiqueta se descifra al llegar a su capítulo */
  var GL = 'ABCDEFGHKLMNPRSTUVXZ0123456789/#';
  function scramble(el) {
    var fin = el.getAttribute('data-t') || el.textContent;
    el.setAttribute('data-t', fin); el.setAttribute('aria-label', fin);
    var t0 = performance.now(), D = 520 + fin.length * 14;
    (function step(now) {
      var p = Math.min(1, (now - t0) / D), n = Math.floor(p * fin.length), out = fin.slice(0, n);
      for (var i = n; i < fin.length; i++) out += fin[i] === ' ' ? ' ' : GL[(Math.random() * GL.length) | 0];
      el.textContent = p < 1 ? out : fin;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- scroll → capítulo ---------- */
  function measure() {
    vh = window.innerHeight || 1;
    var y = window.scrollY || window.pageYOffset || 0;
    st.sticky = !mq.matches;
    tops = secs.map(function (s) { return s.getBoundingClientRect().top + y; });
    hs = secs.map(function (s) { return s.offsetHeight; });
    update();
  }

  function update() {
    var y = window.scrollY || window.pageYOffset || 0, n = secs.length, s = n - 1;
    for (var i = 0; i < n - 1; i++) {
      var end = tops[i + 1], start = end - vh;
      if (y < start) { s = i; break; }
      if (y < end) { s = i + (y - start) / vh; break; }
    }
    st.target = s;
    var k = Math.round(s);
    if (k !== lastK) {
      var first = lastK === -1;
      lastK = k;
      root.setAttribute('data-tone', tones[k]);
      railLinks.forEach(function (a, j) { a.classList.toggle('on', j === k); a.classList.toggle('done', j < k); });
      if (audio && !first) { audio.setStation(k); audio.whoosh(); }
    }
    for (var j = 0; j < n; j++) {
      var c = huds[j], fin = (y - (tops[j] - vh)) / vh, fout = (y - (tops[j] + hs[j] - vh)) / vh;
      var oin = j === 0 ? 1 : ss(0.72, 1, fin), oout = j === n - 1 ? 1 : 1 - ss(0, 0.28, fout), o = Math.min(oin, oout);
      st.o[j] = o;
      c.style.opacity = o.toFixed(3);
      c.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      var was = secs[j].classList.contains('on'), now = o > 0.55;
      if (was !== now) {
        secs[j].classList.toggle('on', now);
        if (now && !reduce && st.entered) $$('[data-sc]', secs[j]).forEach(scramble);
      }
    }
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  measure();

  /* ---------- botones: el relleno entra por donde llega el puntero ---------- */
  function wire(b) {
    function at(e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      b.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }
    b.addEventListener('pointerenter', at);
    b.addEventListener('pointerleave', at);
    b.addEventListener('pointerdown', at);
  }
  $$('.btn').forEach(wire);

  /* ---------- sonido ---------- */
  var sndB = $('#snd');
  function setSoundUI(on) {
    if (!sndB) return;
    sndB.setAttribute('aria-pressed', String(!!on));
    sndB.textContent = 'Sonido: ' + (on ? 'sí' : 'no');
  }
  if (sndB) sndB.addEventListener('click', function () { if (audio) setSoundUI(audio.toggle()); });
  document.addEventListener('visibilitychange', function () { if (audio) audio.visibility(document.hidden); });
  document.addEventListener('pointerdown', function (e) {
    if (audio && e.target.closest && e.target.closest('a, button')) audio.click();
  });

  /* ---------- compuerta: se entra con sonido o en silencio ---------- */
  var gate = $('#gate');
  function enter(withSound) {
    if (st.entered) return;
    st.entered = true;
    if (withSound && audio) { audio.start(); setSoundUI(true); }
    root.classList.remove('gated');
    if (gate) {
      gate.classList.add('is-out');
      setTimeout(function () { gate.setAttribute('hidden', ''); }, 900);
    }
    measure();
    if (!reduce) $$('[data-sc]', secs[Math.round(st.target)]).forEach(scramble);
  }
  if (gate) {
    var bS = $('#enterSound'), bQ = $('#enterQuiet');
    if (bS) bS.addEventListener('click', function () { enter(true); });
    if (bQ) bQ.addEventListener('click', function () { enter(false); });
    if (bS) bS.focus({ preventScroll: true });
  } else {
    st.entered = true; root.classList.remove('gated');
  }

  /* ---------- panel de detalle de cada plan ---------- */
  var panel = $('#panel'), box = panel ? $('.box', panel) : null, closeB = $('#close'), opener = null;
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function shut() {
    if (!panel) return;
    panel.classList.remove('show'); clear(box);
    if (opener) opener.focus();
    opener = null;
  }
  $$('.open').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!panel) return;
      opener = b; clear(box);
      /* se clonan los nodos (sin innerHTML: la política Trusted Types lo impide y así debe ser) */
      var more = $('.more', b.parentNode);
      [].forEach.call(more.childNodes, function (n) { box.appendChild(n.cloneNode(true)); });
      panel.classList.add('show');
      $$('.btn', box).forEach(wire);
      if (closeB) closeB.focus();
      if (!reduce) { var h = $('h3', box); if (h) scramble(h); }
    });
  });
  if (closeB) closeB.addEventListener('click', shut);
  if (panel) panel.addEventListener('click', function (e) { if (e.target === panel) shut(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel && panel.classList.contains('show')) shut();
  });

  /* ---------- hora de Bucaramanga ---------- */
  var clock = $('#clock');
  function tick() {
    if (!clock) return;
    try {
      clock.textContent = new Intl.DateTimeFormat('es-CO', {
        timeZone: 'America/Bogota', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      }).format(new Date()) + ' GMT-5';
    } catch (e) { /* sin Intl: se queda el texto fijo */ }
  }
  tick(); setInterval(tick, 1000);
})();
