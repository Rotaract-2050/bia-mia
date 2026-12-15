/* BiàMia – interazioni della pagina: countdown e regolamento. */
(function () {
  'use strict';

  /* ---------- Countdown chiusura iscrizioni ---------- */
  function initCountdown() {
    var root = document.getElementById('countdown');
    if (!root) return;

    var target = new Date(root.dataset.deadline).getTime();
    var showSeconds = root.dataset.showSeconds !== 'false';
    var el = function (name) { return root.querySelector('[data-cd="' + name + '"]'); };
    var out = { label: el('label'), days: el('days'), hours: el('hours'), minutes: el('minutes'), seconds: el('seconds') };
    var secondsUnit = root.querySelector('[data-cd-seconds]');
    if (!showSeconds && secondsUnit) secondsUnit.hidden = true;

    var pad = function (n) { return String(n).padStart(2, '0'); };
    var timer;

    function tick() {
      var diff = Math.max(0, target - Date.now());
      out.days.textContent = Math.floor(diff / 864e5);
      out.hours.textContent = pad(Math.floor(diff / 36e5) % 24);
      out.minutes.textContent = pad(Math.floor(diff / 6e4) % 60);
      out.seconds.textContent = pad(Math.floor(diff / 1e3) % 60);
      if (diff === 0) {
        out.label.textContent = 'Iscrizioni chiuse';
        clearInterval(timer);
      }
    }

    tick();
    timer = setInterval(tick, 1000);
  }

  /* ---------- Regolamento: ricerca, apri/chiudi tutti, scorciatoie ---------- */
  function initRegolamento() {
    var container = document.getElementById('articles');
    if (!container) return;

    var articles = Array.prototype.slice.call(container.querySelectorAll('.article'));
    var search = document.getElementById('reg-search');
    var toggleAll = document.getElementById('toggle-all');
    var noResults = document.getElementById('no-results');
    var noResultsQuery = document.getElementById('no-results-query');

    function updateToggleLabel() {
      var allOpen = articles.every(function (a) { return a.hidden || a.open; });
      toggleAll.textContent = allOpen ? 'Chiudi tutti' : 'Apri tutti';
    }

    function filter() {
      var q = search.value.trim().toLowerCase();
      var visible = 0;
      articles.forEach(function (a) {
        var match = !q || a.textContent.toLowerCase().indexOf(q) !== -1;
        a.hidden = !match;
        if (match) visible++;
        if (q) a.open = match;
      });
      noResults.hidden = visible > 0;
      noResultsQuery.textContent = search.value.trim();
      updateToggleLabel();
    }

    search.addEventListener('input', filter);

    toggleAll.addEventListener('click', function () {
      var open = toggleAll.textContent === 'Apri tutti';
      articles.forEach(function (a) { a.open = open; });
      updateToggleLabel();
    });

    container.addEventListener('toggle', updateToggleLabel, true);

    document.querySelectorAll('[data-goto]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (search.value) { search.value = ''; filter(); }
        var art = document.getElementById('art-' + btn.dataset.goto);
        if (!art) return;
        art.open = true;
        art.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    // Link diretti a un articolo (es. index.html#art-12): aprilo.
    function openFromHash() {
      var art = /^#art-\d+$/.test(location.hash) && document.querySelector(location.hash);
      if (art) art.open = true;
    }
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
  }

  initCountdown();
  initRegolamento();
})();
