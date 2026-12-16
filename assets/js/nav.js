/* BiàMia – menu a scomparsa (hamburger) per la vista telefono. */
(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var toggle = header && header.querySelector('.nav-toggle');
  var nav = header && header.querySelector('.nav');
  if (!toggle || !nav) return;

  // Senza JavaScript il menu resta la riga scorrevole: il menu a scomparsa si attiva solo qui.
  header.classList.add('has-menu');
  var phone = window.matchMedia('(max-width: 600px)');

  function setOpen(open) {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
  }

  toggle.addEventListener('click', function () {
    setOpen(!header.classList.contains('is-open'));
  });

  // Chiude dopo aver scelto una voce, con Esc, toccando fuori o tornando a uno schermo largo.
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', function (e) {
    if (header.classList.contains('is-open') && !header.contains(e.target)) setOpen(false);
  });
  phone.addEventListener('change', function () { setOpen(false); });
}());
