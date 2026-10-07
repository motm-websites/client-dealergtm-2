/* ============================================================
   assets/contact-offcanvas.js
   Shared, site-wide sticky "Contact Us" button + right-side
   offcanvas contact panel. Injected on every page by adding:
     <script src="assets/contact-offcanvas.js" defer></script>
   The panel reproduces the enquiry form fields/design from
   contact.html exactly (same labels, placeholders, options,
   required fields and submit behaviour) inside a slide-in drawer.
   Styling lives in assets/style.css.
   ============================================================ */
(function () {
  'use strict';

  if (document.getElementById('sticky-contact-btn')) return;

  var PROJECT_ID = 'dealergtm-2';

  /* Phone is mandatory on every enquiry form site-wide. Forms use
     novalidate, so this runs in the capture phase and blocks the
     submit before any page-level handler sends the enquiry. */
  var PHONE_REQUIRED_MSG = 'Please enter your phone number.';

  window.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || f.tagName !== 'FORM') return;
    var phone = f.querySelector('input[type="tel"][required]');
    if (!phone) return;

    var statusEl = f.querySelector('[role="alert"]') || f.querySelector('[role="status"]');

    if (phone.value.trim()) {
      // Put back any status text this check replaced.
      if (statusEl && statusEl.hasAttribute('data-orig-text')) {
        statusEl.textContent = statusEl.getAttribute('data-orig-text');
        statusEl.removeAttribute('data-orig-text');
      }
      return;
    }

    e.preventDefault();
    e.stopImmediatePropagation();

    if (statusEl) {
      if (!statusEl.hasAttribute('data-orig-text')) statusEl.setAttribute('data-orig-text', statusEl.textContent);
      statusEl.className = statusEl.classList[0] + ' error';
      statusEl.textContent = PHONE_REQUIRED_MSG;
      if (statusEl.style.display === 'none') statusEl.style.display = 'block';
    }

    phone.setCustomValidity(PHONE_REQUIRED_MSG);
    if (typeof phone.reportValidity === 'function') phone.reportValidity();
    phone.focus();
  }, true);

  document.addEventListener('input', function (e) {
    if (e.target.matches && e.target.matches('input[type="tel"]')) e.target.setCustomValidity('');
  });

  var markup =
    '<button type="button" id="sticky-contact-btn" aria-haspopup="dialog" aria-controls="contact-offcanvas-panel" aria-expanded="false">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 7l10 7 10-7"/></svg>' +
      '<span>Contact Us</span>' +
    '</button>' +
    '<div id="contact-offcanvas-overlay" hidden></div>' +
    '<aside id="contact-offcanvas-panel" role="dialog" aria-modal="true" aria-labelledby="contact-offcanvas-title" aria-hidden="true">' +
      '<div id="contact-offcanvas-header">' +
        '<h2 id="contact-offcanvas-title">Contact Us</h2>' +
        '<button type="button" id="contact-offcanvas-close" aria-label="Close contact panel">&times;</button>' +
      '</div>' +
      '<div id="contact-offcanvas-body">' +
        '<span class="oc-kicker">Enquiry Form</span>' +
        '<h3>Tell Us About Your Channel</h3>' +
        '<p>Please complete the fields below. The more specific you are about the nature of your channel challenge, the more useful our initial response will be.</p>' +
        '<form id="oc-contact-form" novalidate>' +
          '<div class="form-grid">' +

            '<div class="form-group">' +
              '<label for="oc-company">Company Name</label>' +
              '<input type="text" id="oc-company" name="company" placeholder="Your company" required autocomplete="organization">' +
            '</div>' +

            '<div class="form-group">' +
              '<label for="oc-name">Your Name</label>' +
              '<input type="text" id="oc-name" name="name" placeholder="Full name" required autocomplete="name">' +
            '</div>' +

            '<div class="form-group">' +
              '<label for="oc-role">Your Role</label>' +
              '<input type="text" id="oc-role" name="role" placeholder="e.g. VP Sales, Export Manager" autocomplete="organization-title">' +
            '</div>' +

            '<div class="form-group">' +
              '<label for="oc-country">Country</label>' +
              '<input type="text" id="oc-country" name="country" placeholder="Country of operation" autocomplete="country-name">' +
            '</div>' +

            '<div class="form-group">' +
              '<label for="oc-email">Email Address</label>' +
              '<input type="email" id="oc-email" name="email" placeholder="you@company.com" required autocomplete="email">' +
            '</div>' +

            '<div class="form-group">' +
              '<label for="oc-phone">Phone</label>' +
              '<input type="tel" required id="oc-phone" name="phone" placeholder="+1 000 000 0000" autocomplete="tel">' +
            '</div>' +

            '<div class="form-group full">' +
              '<label for="oc-channel-challenge">Nature of Channel Challenge</label>' +
              '<select id="oc-channel-challenge" name="channelChallenge">' +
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

            '<div class="form-group full">' +
              '<label for="oc-message">Describe Your Situation</label>' +
              '<textarea id="oc-message" name="message" placeholder="Outline the challenge, the territories involved, and where you are in the channel lifecycle. The more specific you can be, the more focused our initial response will be." required></textarea>' +
            '</div>' +

            '<div class="form-group full">' +
              '<label for="oc-preferred-contact">Preferred Contact Method</label>' +
              '<select id="oc-preferred-contact" name="preferredContact">' +
                '<option value="" disabled selected>How would you prefer we respond?</option>' +
                '<option value="email">Email</option>' +
                '<option value="call">Phone call</option>' +
              '</select>' +
            '</div>' +

          '</div>' +

          '<div class="form-submit-row">' +
            '<button type="submit" class="btn btn-primary">Submit Enquiry</button>' +
            '<p class="form-note">' +
              'Or email us directly at ' +
              '<a href="mailto:hello@motm.tech">hello@motm.tech</a>' +
              ' or call ' +
              '<a href="tel:+918885831688">+91 8885831688</a>' +
            '</p>' +
          '</div>' +

          '<div class="form-status" id="oc-form-status" role="alert" aria-live="polite"></div>' +
        '</form>' +
      '</div>' +
    '</aside>';

  document.body.insertAdjacentHTML('beforeend', markup);

  var btn = document.getElementById('sticky-contact-btn');
  var overlay = document.getElementById('contact-offcanvas-overlay');
  var panel = document.getElementById('contact-offcanvas-panel');
  var closeBtn = document.getElementById('contact-offcanvas-close');
  var form = document.getElementById('oc-contact-form');
  var status = document.getElementById('oc-form-status');

  var isOpen = false;
  var lastFocused = null;

  function focusableElements() {
    return Array.prototype.slice.call(
      panel.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter(function (el) { return !el.disabled && el.offsetParent !== null; });
  }

  function openPanel() {
    if (isOpen) return;
    isOpen = true;
    lastFocused = document.activeElement;
    overlay.hidden = false;
    requestAnimationFrame(function () {
      overlay.classList.add('is-open');
      panel.classList.add('is-open');
    });
    panel.setAttribute('aria-hidden', 'false');
    btn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('contact-offcanvas-open');
    closeBtn.focus();
  }

  function closePanel() {
    if (!isOpen) return;
    isOpen = false;
    overlay.classList.remove('is-open');
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    btn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('contact-offcanvas-open');
    setTimeout(function () {
      if (!isOpen) overlay.hidden = true;
    }, 320);
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    } else {
      btn.focus();
    }
  }

  btn.addEventListener('click', openPanel);
  closeBtn.addEventListener('click', closePanel);
  overlay.addEventListener('click', closePanel);

  document.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      closePanel();
      return;
    }
    if (e.key === 'Tab') {
      var focusable = focusableElements();
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  if (form && status) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var submitBtn = form.querySelector('button[type="submit"]');
      var originalLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
      status.className = 'form-status';
      status.style.display = 'none';
      status.textContent = '';

      var data = {
        projectId: PROJECT_ID,
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        phone: form.elements.phone.value.trim(),
        company: form.elements.company.value.trim(),
        message: [
          form.elements.message.value.trim(),
          form.elements.channelChallenge.value ? 'Channel challenge: ' + form.elements.channelChallenge.value : '',
          form.elements.role.value.trim() ? 'Role: ' + form.elements.role.value.trim() : '',
          form.elements.country.value.trim() ? 'Country: ' + form.elements.country.value.trim() : '',
          form.elements.preferredContact.value ? 'Preferred contact: ' + form.elements.preferredContact.value : ''
        ].filter(Boolean).join('\n')
      };

      fetch('https://studio.b2botix.ai/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (res) {
        if (res.ok) {
          status.className = 'form-status success';
          status.textContent = 'Thank you — your enquiry has been received. We will review it against the challenge you have described and come back to you with a focused response.';
          status.style.display = 'block';
          form.reset();
          return;
        }
        return res.json().catch(function () { return null; }).then(function (body) {
          status.className = 'form-status error';
          status.textContent = (body && body.error) || 'Something went wrong. Please try again or email us directly at hello@motm.tech.';
          status.style.display = 'block';
        });
      }).catch(function () {
        status.className = 'form-status error';
        status.textContent = 'Could not reach the server. Please check your connection or email us directly at hello@motm.tech.';
        status.style.display = 'block';
      }).finally(function () {
        window.b2xCrmForward && window.b2xCrmForward({name: data.name, email: data.email, phone: data.phone, company: data.company, message: data.message}, {form: 'offcanvas-contact'});
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      });
    });
  }
})();
