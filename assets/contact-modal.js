/* ============================================================
   assets/contact-modal.js
   Site-wide CTA popup: every a[href="contact.html"][data-contact-modal]
   opens #contact-modal-overlay showing the homepage hero "Talk to Us"
   heading + form. Submit matches the homepage form (index.html).
   Not loaded on index.html (it re-parents its own section, the reference
   design) or contact.html (its popup is kept as-is).
   Styling: "CTA popup" block in assets/style.css.
   ============================================================ */
(function () {
  'use strict';

  var PROJECT_ID = 'dealergtm-2';
  var overlay = document.getElementById('contact-modal-overlay');
  var body = document.getElementById('contact-modal-body');
  if (!overlay || !body) return;
  var closeBtn = overlay.querySelector('.contact-modal-close');

  overlay.classList.add('cm-popup');
  body.innerHTML =
    '<h2 class="cm-title" id="cm-title">Let\'s Talk About Your Channel</h2>' +
    '<form id="cm-contact-form" novalidate aria-labelledby="cm-title">' +
      '<div class="cm-row">' +
        '<div class="cm-field"><label for="cm-name">Name</label>' +
          '<input type="text" id="cm-name" name="name" placeholder="Your name" required autocomplete="name"></div>' +
        '<div class="cm-field"><label for="cm-email">Email</label>' +
          '<input type="email" id="cm-email" name="email" placeholder="your@email.com" required autocomplete="email"></div>' +
      '</div>' +
      '<div class="cm-row">' +
        '<div class="cm-field"><label for="cm-phone">Phone</label>' +
          '<input type="tel" required id="cm-phone" name="phone" placeholder="+1 000 000 0000" autocomplete="tel"></div>' +
        '<div class="cm-field"><label for="cm-company">Company</label>' +
          '<input type="text" id="cm-company" name="company" placeholder="Your company" autocomplete="organization"></div>' +
      '</div>' +
      '<div class="cm-field"><label for="cm-message">Message</label>' +
        '<textarea id="cm-message" name="message" placeholder="Tell us about your channel development needs..." required></textarea></div>' +
      '<div class="cm-submit-wrap"><button type="submit" class="cm-submit">Send Message</button></div>' +
      // class "cm-status" (not "form-status") so page-scoped .form-status rules can't restyle it
      '<div class="cm-status" id="cm-form-status" role="alert" aria-live="polite"></div>' +
    '</form>';

  var isOpen = false;
  var lastFocused = null;

  function openModal() {
    if (isOpen) return;
    isOpen = true;
    var mobileMenu = document.getElementById('nav-mobile-menu');
    var mobileToggle = document.getElementById('nav-mobile-toggle');
    if (mobileMenu && mobileToggle && mobileMenu.classList.contains('open')) mobileToggle.click();
    overlay.hidden = false;
    document.body.classList.add('contact-modal-open');
    document.documentElement.classList.add('contact-modal-open');
    lastFocused = document.activeElement;
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeModal() {
    if (!isOpen) return;
    isOpen = false;
    overlay.hidden = true;
    document.body.classList.remove('contact-modal-open');
    document.documentElement.classList.remove('contact-modal-open');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus({ preventScroll: true });
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen) closeModal(); });
  // Delegated so CTAs injected later (e.g. grow-cta.js) also open the popup.
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[href="contact.html"][data-contact-modal]');
    if (!link) return;
    e.preventDefault();
    openModal();
  });

  // Same submit flow as the homepage form. Phone-required check runs first
  // (capture phase, assets/contact-offcanvas.js).
  var form = document.getElementById('cm-contact-form');
  var statusEl = document.getElementById('cm-form-status');
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var btn = form.querySelector('button[type="submit"]');
    var origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Sending…';
    statusEl.className = 'cm-status';
    statusEl.textContent = '';

    var data = {
      projectId: PROJECT_ID,
      name: form.elements['name'].value.trim(),
      email: form.elements['email'].value.trim(),
      phone: form.elements['phone'].value.trim(),
      company: form.elements['company'].value.trim(),
      message: form.elements['message'].value.trim()
    };

    try {
      var res = await fetch('https://studio.forgegrowth.agency/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        statusEl.className = 'cm-status success';
        statusEl.textContent = 'Thanks, your message is on its way. We will be in touch soon.';
        form.reset();
      } else {
        var errMsg = 'Something went wrong. Please try again or email us directly.';
        try {
          var resBody = await res.json();
          if (resBody && resBody.error) errMsg = resBody.error;
        } catch (_) {}
        statusEl.className = 'cm-status error';
        statusEl.textContent = errMsg;
      }
    } catch (err) {
      statusEl.className = 'cm-status error';
      statusEl.textContent = 'Could not send your message. Please email us directly at hello@motm.tech.';
    } finally {
      window.b2xCrmForward && window.b2xCrmForward({ name: data.name, email: data.email, phone: data.phone, company: data.company, message: data.message }, { form: 'contact-form' });
      btn.disabled = false;
      btn.textContent = origText;
    }
  });
})();
