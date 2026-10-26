/* ============================================================
   assets/grow-cta.js
   Floating "Let's Grow Your Network" CTA (bottom-right) on the main
   pages. Markup is static in each page (#grow-cta) so the page's own
   contact-modal script binds the "Get Started Today" link
   (a[href="contact.html"][data-contact-modal]) like any other CTA.
   This file only opens/closes the menu: click/tap toggles it, hover
   opens it on mouse devices (CSS), Escape / outside click / leaving
   focus closes it. Styling lives in assets/style.css.
   ============================================================ */
(function () {
  'use strict';

  var root = document.getElementById('grow-cta');
  if (!root) return;
  var btn = document.getElementById('grow-cta-btn');
  var menu = document.getElementById('grow-cta-menu');
  if (!btn || !menu) return;

  function setOpen(open) {
    root.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
  }

  btn.addEventListener('click', function () {
    setOpen(!root.classList.contains('is-open'));
  });

  // Picking an option closes the menu (the option's own handler still runs).
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });

  document.addEventListener('click', function (e) {
    if (!root.contains(e.target)) setOpen(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('is-open')) {
      setOpen(false);
      btn.focus();
    }
  });

  root.addEventListener('focusout', function (e) {
    if (!root.contains(e.relatedTarget)) setOpen(false);
  });
})();
