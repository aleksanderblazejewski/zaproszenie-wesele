/* ==========================================================================
   Muzyka w tle (assets/audio/music.mp3)
   Startuje z miękkim fade-in od początku animacji koperty (intro:start).
   Jeśli przeglądarka zablokuje autoplay bez gestu (standard w Chrome/Safari),
   muzyka włącza się łagodnie przy pierwszym kliknięciu/dotknięciu strony
   albo po kliknięciu przycisku "Włącz muzykę" w lewym dolnym rogu.
   ========================================================================== */

(function () {
  'use strict';

  var audio = document.getElementById('bg-music');
  var btn = document.getElementById('music-toggle');
  if (!audio || !btn) return;

  var labelEl = btn.querySelector('.music-label');
  var TARGET_VOL = 0.22;
  var FADE_IN_MS = 1200;
  var FADE_OUT_MS = 500;

  var isPlaying = false;
  var userMuted = false;
  var armed = false;
  var fadeRaf = 0;

  function cancelFade() {
    if (fadeRaf) {
      cancelAnimationFrame(fadeRaf);
      fadeRaf = 0;
    }
  }

  function fadeVolume(from, to, ms, onDone) {
    cancelFade();
    var start = performance.now();
    audio.volume = from;
    function step(now) {
      var t = Math.min(1, (now - start) / ms);
      // łagodna krzywa ease-out
      var e = 1 - Math.pow(1 - t, 3);
      audio.volume = Math.max(0, Math.min(1, from + (to - from) * e));
      if (t < 1) {
        fadeRaf = requestAnimationFrame(step);
      } else {
        fadeRaf = 0;
        if (onDone) onDone();
      }
    }
    fadeRaf = requestAnimationFrame(step);
  }

  function syncUi() {
    btn.classList.toggle('is-playing', isPlaying);
    btn.classList.toggle('is-waiting', armed && !isPlaying && !userMuted);
    btn.setAttribute('aria-pressed', String(isPlaying));
    btn.setAttribute('aria-label', isPlaying ? 'Wycisz muzykę w tle' : 'Włącz muzykę w tle');
    if (labelEl) labelEl.textContent = isPlaying ? 'Muzyka' : 'Włącz muzykę';
  }

  function disarmUnlock() {
    armed = false;
    document.removeEventListener('pointerdown', onFirstGesture, true);
    document.removeEventListener('keydown', onFirstKey, true);
  }

  function start(fromUser) {
    if (userMuted && !fromUser) return Promise.resolve(false);
    if (isPlaying && !audio.paused) return Promise.resolve(true);

    audio.volume = 0;
    var p;
    try {
      p = audio.play();
    } catch (err) {
      p = Promise.reject(err);
    }

    return Promise.resolve(p).then(function () {
      isPlaying = true;
      userMuted = false;
      disarmUnlock();
      syncUi();
      fadeVolume(0, TARGET_VOL, FADE_IN_MS);
      return true;
    }).catch(function () {
      // przeglądarka wymaga gestu użytkownika: uzbrajamy łagodne uruchomienie
      isPlaying = false;
      armUnlock();
      syncUi();
      return false;
    });
  }

  function pause(byUser) {
    if (byUser) {
      userMuted = true;
      disarmUnlock();
    }
    if (!isPlaying && audio.paused) {
      syncUi();
      return;
    }
    isPlaying = false;
    syncUi();
    fadeVolume(audio.volume, 0, FADE_OUT_MS, function () {
      if (!isPlaying) audio.pause();
    });
  }

  function onFirstGesture(e) {
    if (!armed || userMuted) return;
    // kliknięcie w sam przycisk obsługuje jego własny listener
    if (btn.contains(e.target)) return;
    start(true);
  }

  function onFirstKey(e) {
    if (!armed || userMuted) return;
    if (e.key === 'Escape') return;
    start(true);
  }

  function armUnlock() {
    if (armed || userMuted) return;
    armed = true;
    document.addEventListener('pointerdown', onFirstGesture, true);
    document.addEventListener('keydown', onFirstKey, true);
  }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (isPlaying) {
      pause(true);
    } else {
      userMuted = false;
      start(true);
    }
  });

  // Start muzyki od samego początku animacji koperty
  document.addEventListener('intro:start', function () {
    if (!userMuted) start(false);
  });

  // Ponowna próba przy otwieraniu koperty (gdy wcześniej użytkownik kliknął stronę)
  document.addEventListener('intro:opening', function () {
    if (!userMuted && !isPlaying) start(false);
  });

  // Jeśli otwarcie nastąpiło po kliknięciu pieczęci, gest już trwa – start natychmiast
  var sealEl = document.getElementById('env-seal');
  if (sealEl) {
    sealEl.addEventListener('click', function () {
      if (!userMuted && !isPlaying) start(true);
    });
  }

  // Odtworzenie koperty ponownie w stopce to bezpośredni gest użytkownika – muzyka rusza od 0
  var replayBtn = document.getElementById('intro-replay');
  if (replayBtn) {
    replayBtn.addEventListener('click', function () {
      if (!userMuted) {
        if (!isPlaying) {
          audio.currentTime = 0;
          start(true);
        }
      }
    });
  }

  // Uprzejme wyciszenie, gdy gość przełączy kartę na telefonie/komputerze
  var wasPlayingBeforeHide = false;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      wasPlayingBeforeHide = isPlaying;
      if (isPlaying) pause(false);
    } else if (wasPlayingBeforeHide && !userMuted) {
      wasPlayingBeforeHide = false;
      start(false);
    }
  });

  // Ukryj przycisk, jeśli plik audio nie istnieje / nie daje się wczytać
  audio.addEventListener('error', function () {
    disarmUnlock();
    btn.hidden = true;
  });

  syncUi();
  window.weddingAudio = { start: start, pause: pause };
})();
