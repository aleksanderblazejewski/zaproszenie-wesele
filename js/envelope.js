/* ==========================================================================
   Koperta (intro): kinowa sekwencja faz na #intro.
   show → flip → flat (klikalna pieczęć / auto) → peel → open (+flap-back)
   → rise → front → dwuetapowe wyjście bez duchów (is-out → is-curtain).
   ========================================================================== */

(function () {
  'use strict';

  var intro = document.getElementById('intro');
  if (!intro) return;

  var skipBtn = document.getElementById('intro-skip');
  var nextBtn = document.getElementById('intro-next');
  var sealEl = document.getElementById('env-seal');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var timers = [];
  var running = false;
  var leaving = false;
  var opened = false;
  var playToken = 0;

  // Fazy otwierania od chwili przełamania pieczęci (ms względem p-peel)
  // Po p-front karta zostaje otwarta, aż Gość kliknie "Dalej" (lub kartę / Enter).
  var OPEN_STEPS = [
    [0,    'p-peel'],      // refleks i fizyczne odklejenie pieczęci (0.7s)
    [660,  'p-open'],      // otwarcie klapy (1.35s → 2010ms)
    [1320, 'p-flap-back'], // klapa przechodzi za kartę w połowie obrotu
    [2120, 'p-rise'],      // wysunięcie karty z przechyłem (2.35s → 4470ms)
    [4590, 'p-front']      // karta na przód koperty i osiadanie (1.45s → 6040ms)
  ];

  var PHASES = [
    'p-show', 'p-flip', 'p-flat', 'p-peel', 'p-open',
    'p-flap-back', 'p-rise', 'p-front', 'is-out', 'is-curtain'
  ];

  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function reset() {
    clearTimers();
    opened = false;
    leaving = false;
    if (nextBtn) nextBtn.tabIndex = -1;
    PHASES.forEach(function (c) { intro.classList.remove(c); });
  }

  function finish() {
    if (!running) return;
    running = false;
    reset();
    intro.classList.add('is-done');
    if (intro.contains(document.activeElement)) {
      var names = document.querySelector('.card-invite .invite-names');
      if (names) {
        if (!names.hasAttribute('tabindex')) names.setAttribute('tabindex', '-1');
        names.focus({ preventScroll: true });
      } else {
        document.activeElement.blur();
      }
    }
    document.body.classList.remove('is-locked', 'intro-on');
    document.removeEventListener('keydown', onKey);
    document.dispatchEvent(new CustomEvent('intro:done'));
  }

  // Dwuetapowe, czyste przejście: najpierw znika koperta z czarną klapą,
  // dopiero potem unosi się kurtyna i wchodzi główna strona (zero duchów).
  function fadeOut() {
    if (!running || leaving) return;
    leaving = true;
    clearTimers();
    var hadCard = intro.classList.contains('p-front');
    intro.classList.add('is-out');

    var curtainDelay = hadCard ? 400 : 240;
    var leaveDelay = hadCard ? 380 : 200;
    var finishDelay = hadCard ? 1280 : 960;

    at(leaveDelay, function () {
      document.dispatchEvent(new CustomEvent('intro:leaving'));
    });
    at(curtainDelay, function () {
      intro.classList.add('is-curtain');
    });
    at(finishDelay, finish);
  }

  function triggerOpen() {
    if (!running || opened || leaving) return;
    opened = true;
    clearTimers();
    intro.classList.add('p-show', 'p-flip', 'p-flat');
    document.dispatchEvent(new CustomEvent('intro:opening'));
    OPEN_STEPS.forEach(function (s) {
      at(s[0], function () {
        intro.classList.add(s[1]);
        if (s[1] === 'p-front' && nextBtn) nextBtn.tabIndex = 0;
      });
    });
  }

  function onKey(e) {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fadeOut();
    }
  }

  function whenFontsReady(cb) {
    var done = false;
    function go() {
      if (done) return;
      done = true;
      clearTimeout(guard);
      cb();
    }
    var guard = setTimeout(go, 650);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(go, go);
    } else {
      go();
    }
  }

  function startSequence(token) {
    if (!running || token !== playToken) return;
    void intro.offsetWidth;
    document.dispatchEvent(new CustomEvent('intro:start'));
    at(80,   function () { intro.classList.add('p-show'); });
    at(2000, function () { intro.classList.add('p-flip'); });
    at(3420, function () { intro.classList.add('p-flat'); });
    at(4200, triggerOpen);
    // Fokus na kontenerze #intro (bez wizualnej ramki na przycisku "Pomiń");
    // pierwszy Tab trafia od razu na "Pomiń", a Esc/Spacja pomijają intro.
    intro.focus({ preventScroll: true });
  }

  function play() {
    if (reduced.matches) {
      intro.classList.add('is-done');
      document.dispatchEvent(new CustomEvent('intro:leaving'));
      document.dispatchEvent(new CustomEvent('intro:done'));
      return;
    }
    reset();
    running = true;
    var token = ++playToken;
    window.scrollTo(0, 0);
    intro.classList.remove('is-done');
    document.body.classList.add('is-locked', 'intro-on');
    document.addEventListener('keydown', onKey);

    whenFontsReady(function () {
      requestAnimationFrame(function () { startSequence(token); });
    });
  }

  if (skipBtn) skipBtn.addEventListener('click', fadeOut);
  if (nextBtn) {
    nextBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      fadeOut();
    });
  }
  if (sealEl) {
    sealEl.addEventListener('click', function (e) {
      if (intro.classList.contains('p-flat') && !opened) {
        e.stopPropagation();
        triggerOpen();
      }
    });
  }
  intro.addEventListener('click', function (e) {
    // kliknięcie w kartę po jej wyjęciu przechodzi od razu do zaproszenia
    if (intro.classList.contains('p-front') && e.target !== skipBtn) fadeOut();
  });

  window.weddingIntro = { play: play, skip: fadeOut };
})();
