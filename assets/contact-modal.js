/* ============================================================
   assets/contact-modal.js
   Site-wide CTA popup: every a[href="contact.html"][data-contact-modal]
   opens #contact-modal-overlay showing the contact.html heading + form.
   Fields, submit payload and messages mirror contact.html: change both together.
   Not loaded on contact.html (its popup re-parents the page's own form).
   Styling: "CTA popup" block in assets/style.css, copied into index.html
   (which does not load style.css).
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
    '<h2 class="cm-title" id="cm-title">Tell Us About <span>Your Channel</span></h2>' +
    '<form id="cm-contact-form" novalidate aria-labelledby="cm-title">' +
      '<div class="cm-grid">' +
        '<div class="cm-field">' +
          '<label for="cm-name">Your name</label>' +
          '<input type="text" id="cm-name" name="name" placeholder="Full name" required autocomplete="name">' +
        '</div>' +
        '<div class="cm-field">' +
          '<label for="cm-company">Company name</label>' +
          '<input type="text" id="cm-company" name="company" placeholder="Your company" required autocomplete="organization">' +
        '</div>' +
        '<div class="cm-field">' +
          '<label for="cm-email">Email address</label>' +
          '<input type="email" id="cm-email" name="email" placeholder="you@company.com" required autocomplete="email">' +
        '</div>' +
        '<div class="cm-field">' +
          '<label for="cm-phone">Phone</label>' +
          '<input type="tel" required id="cm-phone" name="phone" placeholder="+1 000 000 0000" autocomplete="tel">' +
        '</div>' +
        '<div class="cm-field">' +
          '<label for="cm-role">Your role</label>' +
          '<input type="text" id="cm-role" name="role" placeholder="e.g. Export Manager" autocomplete="organization-title">' +
        '</div>' +
        '<div class="cm-field">' +
          '<label for="cm-country">Country</label>' +
          '<input type="text" id="cm-country" name="country" placeholder="Country of operation" autocomplete="country-name">' +
        '</div>' +
        '<div class="cm-field cm-full">' +
          '<label for="cm-channel-challenge">What do you need help with?</label>' +
          '<select id="cm-channel-challenge" name="channelChallenge">' +
            '<option value="" disabled selected>Select the closest description</option>' +
            '<option value="new-market-entry">New market entry — finding distributors or dealers</option>' +
            '<option value="distributor-search">Distributor or dealer search in existing market</option>' +
            '<option value="due-diligence">Partner due diligence before appointment</option>' +
            '<option value="onboarding">Channel onboarding and activation</option>' +
            '<option value="performance-management">Distributor performance management</option>' +
            '<option value="territory-mapping">Territory mapping and coverage review</option>' +
            '<option value="network-review">Full network review across multiple territories</option>' +
            '<option value="other">Other channel challenge</option>' +
          '</select>' +
        '</div>' +
        '<div class="cm-field cm-full">' +
          '<label for="cm-message">Tell us about your situation</label>' +
          '<textarea id="cm-message" name="message" placeholder="The challenge, the territories involved and where you are today" required></textarea>' +
        '</div>' +
      '</div>' +
      '<div class="cm-submit-wrap">' +
        '<button type="submit" class="cm-submit">Submit Enquiry</button>' +
        '<p class="cm-note">Or email us directly at <a href="mailto:hello@motm.tech">hello@motm.tech</a> or call <a href="tel:+918885831688">+91 8885831688</a></p>' +
      '</div>' +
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

  // Same submit flow as the contact.html form. Phone-required check runs first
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
      message: [
        form.elements['message'].value.trim(),
        form.elements['channelChallenge'].value ? 'Channel challenge: ' + form.elements['channelChallenge'].value : '',
        form.elements['role'].value.trim() ? 'Role: ' + form.elements['role'].value.trim() : '',
        form.elements['country'].value.trim() ? 'Country: ' + form.elements['country'].value.trim() : ''
      ].filter(Boolean).join('\n')
    };

    try {
      var res = await fetch('https://studio.forgegrowth.agency/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        statusEl.className = 'cm-status success';
        statusEl.textContent = 'Thank you — your enquiry has been received. We will review it against the challenge you have described and come back to you with a focused response.';
        form.reset();
      } else {
        var errMsg = 'Something went wrong. Please try again or email us directly at hello@motm.tech.';
        try {
          var resBody = await res.json();
          if (resBody && resBody.error) errMsg = resBody.error;
        } catch (_) {}
        statusEl.className = 'cm-status error';
        statusEl.textContent = errMsg;
      }
    } catch (err) {
      statusEl.className = 'cm-status error';
      statusEl.textContent = 'Could not reach the server. Please check your connection or email us directly at hello@motm.tech.';
    } finally {
      window.b2xCrmForward && window.b2xCrmForward({ name: data.name, email: data.email, phone: data.phone, company: data.company, message: data.message }, { form: 'contact-form' });
      btn.disabled = false;
      btn.textContent = origText;
    }
  });
})();
