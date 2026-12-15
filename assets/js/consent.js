/*
 * BiàMia – gestione del consenso privacy.
 *
 * Il sito non usa cookie di profilazione né strumenti di statistica.
 * I font e le immagini sono ospitati sul sito stesso. Prima del consenso
 * vengono bloccati solo i contenuti caricati da server di terze parti,
 * elencati in SERVICES: ogni servizio ha il suo interruttore.
 *
 * La scelta è salvata nel localStorage del browser (dato tecnico, non un
 * cookie e non inviato a nessun server).
 *
 * Uso nelle pagine:
 *   <iframe data-consent="tally" data-src="https://…"></iframe>
 *     → riceve src solo dopo il consenso a "tally"
 *   <div data-consent-placeholder="tally">…</div>
 *     → visibile finché manca il consenso; un pulsante
 *       [data-consent-grant="tally"] al suo interno lo concede
 *   <button data-consent-open>…</button>
 *     → riapre il pannello delle preferenze
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'biamia-consent';
  var VERSION = 1; // aumentare se cambia l'elenco dei servizi: il banner verrà riproposto

  var SERVICES = [
    {
      id: 'tally',
      name: 'Tally – modulo di iscrizione',
      host: 'tally.so',
      description: 'Mostra il modulo per iscriversi al concorso e caricare le fotografie. ' +
        'Il modulo è fornito da Tally BV (Belgio, UE), che può usare cookie tecnici propri.',
      policy: 'https://tally.so/help/privacy-policy'
    }
  ];

  /* ---------- Stato ---------- */
  function load() {
    try {
      var data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (data && data.v === VERSION && data.services) return data;
    } catch (e) { /* localStorage non disponibile o dato corrotto */ }
    return null;
  }

  function save(services) {
    state = { v: VERSION, date: new Date().toISOString(), services: services };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignora */ }
    apply();
  }

  function allWith(value) {
    var s = {};
    SERVICES.forEach(function (svc) { s[svc.id] = value; });
    return s;
  }

  var state = load();

  function has(id) { return !!(state && state.services[id]); }

  function grant(id) {
    var s = state ? Object.assign({}, state.services) : allWith(false);
    s[id] = true;
    save(s);
    closeBanner();
  }

  /* ---------- Applicazione alla pagina ---------- */
  function apply() {
    document.querySelectorAll('[data-consent]').forEach(function (el) {
      var ok = has(el.dataset.consent);
      if (ok && el.dataset.src && el.getAttribute('src') !== el.dataset.src) {
        el.setAttribute('src', el.dataset.src);
      }
      el.hidden = !ok;
    });
    document.querySelectorAll('[data-consent-placeholder]').forEach(function (el) {
      el.hidden = has(el.dataset.consentPlaceholder);
    });
  }

  /* ---------- Banner ---------- */
  var banner;

  function buildBanner() {
    banner = document.createElement('div');
    banner.className = 'consent';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-labelledby', 'consent-title');
    banner.setAttribute('aria-describedby', 'consent-text');

    var rows = SERVICES.map(function (svc) {
      return '' +
        '<label class="consent__service">' +
          '<input type="checkbox" class="consent__switch" data-service="' + svc.id + '">' +
          '<span class="consent__service-text">' +
            '<strong>' + svc.name + '</strong> <span class="consent__host">' + svc.host + '</span><br>' +
            svc.description + ' <a href="' + svc.policy + '" target="_blank" rel="noopener">Privacy policy</a>' +
          '</span>' +
        '</label>';
    }).join('');

    banner.innerHTML = '' +
      '<div class="consent__box">' +
        '<h2 class="consent__title" id="consent-title">La tua privacy</h2>' +
        '<p class="consent__text" id="consent-text">' +
          'Questo sito non usa cookie di profilazione né statistiche, e i font sono ospitati qui: ' +
          'nessun dato va a Google o ad altri. Alcune funzioni, come il modulo di iscrizione, caricano ' +
          'contenuti da server esterni: li attiviamo solo con il tuo consenso. ' +
          '<a href="privacy.html">Leggi l’informativa privacy</a>.' +
        '</p>' +
        '<div class="consent__details" hidden>' +
          '<label class="consent__service consent__service--fixed">' +
            '<input type="checkbox" class="consent__switch" checked disabled>' +
            '<span class="consent__service-text"><strong>Tecnici necessari</strong> <span class="consent__host">questo sito</span><br>' +
            'Il server che ospita il sito e la memoria locale del browser che ricorda questa scelta. Sempre attivi.</span>' +
          '</label>' +
          rows +
        '</div>' +
        '<div class="consent__actions">' +
          '<button type="button" class="consent__btn consent__btn--ghost" data-action="customize">Personalizza</button>' +
          '<button type="button" class="consent__btn consent__btn--ghost" data-action="save" hidden>Salva scelte</button>' +
          '<button type="button" class="consent__btn consent__btn--outline" data-action="necessary">Solo necessari</button>' +
          '<button type="button" class="consent__btn consent__btn--primary" data-action="all">Accetta tutti</button>' +
        '</div>' +
      '</div>';

    banner.addEventListener('click', function (e) {
      var action = e.target.dataset && e.target.dataset.action;
      if (!action) return;
      if (action === 'all') { save(allWith(true)); closeBanner(); }
      else if (action === 'necessary') { save(allWith(false)); closeBanner(); }
      else if (action === 'customize') { showDetails(true); }
      else if (action === 'save') {
        var s = {};
        banner.querySelectorAll('[data-service]').forEach(function (cb) { s[cb.dataset.service] = cb.checked; });
        save(s);
        closeBanner();
      }
    });

    document.body.appendChild(banner);
  }

  function showDetails(show) {
    banner.querySelector('.consent__details').hidden = !show;
    banner.querySelector('[data-action="customize"]').hidden = show;
    banner.querySelector('[data-action="save"]').hidden = !show;
  }

  function openBanner(withDetails, focus) {
    if (!banner) buildBanner();
    banner.querySelectorAll('[data-service]').forEach(function (cb) { cb.checked = has(cb.dataset.service); });
    showDetails(!!withDetails);
    banner.hidden = false;
    if (focus) {
      var first = banner.querySelector('button:not([hidden])');
      if (first) first.focus({ preventScroll: true });
    }
  }

  function closeBanner() { if (banner) banner.hidden = true; }

  /* ---------- Avvio ---------- */
  function init() {
    apply();
    if (!state) openBanner(false);

    document.addEventListener('click', function (e) {
      var opener = e.target.closest('[data-consent-open]');
      if (opener) { e.preventDefault(); openBanner(true, true); return; }
      var granter = e.target.closest('[data-consent-grant]');
      if (granter) { e.preventDefault(); grant(granter.dataset.consentGrant); }
    });
  }

  window.BiaMiaConsent = { has: has, grant: grant, open: openBanner, services: SERVICES };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
