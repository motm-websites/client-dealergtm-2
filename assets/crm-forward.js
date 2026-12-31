/* ============================================================
   assets/crm-forward.js
   Independent, fire-and-forget copy of each enquiry to the CRM.
   Called from every form handler after the existing email
   request has finished. It never throws, never touches the DOM
   and never affects the email flow or the UI.
   ============================================================ */
(function () {
  'use strict';

  var ENDPOINT = 'https://crm-api.b2botix.ai/api/leads';
  var SITE_ID = 'dealergtm';
  var WEBSITE = 'dealergtm.com';
  var MAX_MESSAGE = 5000;

  function str(v) {
    if (v === null || v === undefined) return '';
    try { return String(v).trim(); } catch (_) { return ''; }
  }

  function labelFor(key) {
    var s = str(key).replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').trim().toLowerCase();
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
  }

  function uuid() {
    try {
      var c = window.crypto;
      if (c && typeof c.randomUUID === 'function') return c.randomUUID();
      if (c && typeof c.getRandomValues === 'function') {
        var b = new Uint8Array(16);
        c.getRandomValues(b);
        b[6] = (b[6] & 0x0f) | 0x40;
        b[8] = (b[8] & 0x3f) | 0x80;
        var h = [];
        for (var i = 0; i < 16; i++) h.push((b[i] + 0x100).toString(16).slice(1));
        return h.slice(0, 4).join('') + '-' + h.slice(4, 6).join('') + '-' + h.slice(6, 8).join('') + '-' +
          h.slice(8, 10).join('') + '-' + h.slice(10, 16).join('');
      }
    } catch (_) {}
    return '';
  }

  window.b2xCrmForward = function (fields, extras) {
    try {
      var f = (fields && typeof fields === 'object') ? fields : {};
      var x = (extras && typeof extras === 'object') ? extras : {};

      var page = '';
      try { page = str(window.location && window.location.pathname); } catch (_) {}

      var lines = [];
      function add(label, value) {
        var v = str(value);
        if (label && v) lines.push(label + ': ' + v);
      }
      add('Website', WEBSITE);
      add('Form', x.form);
      add('Page', page);
      for (var k in x) {
        if (k !== 'form' && Object.prototype.hasOwnProperty.call(x, k)) add(labelFor(k), x[k]);
      }

      var message = lines.join('\n');
      var userMessage = str(f.message);
      if (userMessage) message += '\n\n' + userMessage;
      if (message.length > MAX_MESSAGE) message = message.slice(0, MAX_MESSAGE);

      var body = { siteId: SITE_ID };
      var id = uuid();
      if (id) body.submissionId = id;
      body.name = str(f.name);
      body.email = str(f.email);
      body.phone = str(f.phone);
      body.company = str(f.company);
      body.message = message;
      body.b2x_hp = '';

      var p = fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        keepalive: true,
        credentials: 'omit'
      });
      if (p && typeof p.catch === 'function') p.catch(function () {});
    } catch (_) {}
  };

  /* GA4 generate_lead: every enquiry form posts to LEADS_API, so watching that one
     request covers them all. Fires only on a 2xx reply to a complete enquiry, once per
     distinct enquiry. The original fetch promise is returned untouched. */
  var LEADS_API = 'https://studio.forgegrowth.agency/api/leads';
  var trackedLeads = [];
  var nativeFetch = window.fetch;

  function trackLead(rawBody) {
    var d = JSON.parse(rawBody);
    if (!str(d.name) || !str(d.phone) || !str(d.message) || !/^\S+@\S+\.\S+$/.test(str(d.email))) return;
    if (trackedLeads.indexOf(rawBody) !== -1) return;
    trackedLeads.push(rawBody);
    window.gtag('event', 'generate_lead', { page_location: window.location.href });
  }

  window.fetch = function (url, opts) {
    var p = nativeFetch.apply(window, arguments);
    if (url === LEADS_API) {
      p.then(function (res) { if (res.ok) trackLead(opts.body); }).catch(function () {});
    }
    return p;
  };
})();
