// "Something wrong on this page?" — the footer report form
// (Mike, 2026-12-20, approved bug-report draft). The footer link
// lives in every page's .footer-bottom, beside Privacy; this one
// shared script builds the form card over the page and posts to
// the OPS Worker's public website-report endpoint, which stores
// the report and emails info@hooked416.com. No account, no name —
// the only things that ride along are this page's address, the
// visitor's browser summary and the Toronto time, and the form
// says so up front, with the real values filled in.
(function () {
  var ENDPOINT = 'https://hooked416-private-property.hooked416.workers.dev/api/website-report';

  function browserSummary() {
    var s = navigator.userAgent || '';
    var device = 'Computer';
    if (/iPhone/.test(s)) device = 'iPhone';
    else if (/iPad/.test(s)) device = 'iPad';
    else if (/Android/.test(s) && /Mobile/.test(s)) device = 'Android phone';
    else if (/Android/.test(s)) device = 'Android tablet';
    else if (/Macintosh|Mac OS X/.test(s)) device = 'Mac';
    else if (/Windows/.test(s)) device = 'Windows';
    else if (/Linux/.test(s)) device = 'Linux';
    var browser = '';
    if (/Edg\//.test(s)) browser = 'Edge';
    else if (/OPR\/|Opera/.test(s)) browser = 'Opera';
    else if (/Firefox\//.test(s) || /FxiOS\//.test(s)) browser = 'Firefox';
    else if (/CriOS\//.test(s) || /Chrome\//.test(s)) browser = 'Chrome';
    else if (/Safari\//.test(s)) browser = 'Safari';
    return browser ? device + ' · ' + browser : device;
  }

  // "Sun, Dec 20, 2026 · 8:52 a.m. EST" — the mock's form format.
  function torontoNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Toronto', weekday: 'short', month: 'short', day: 'numeric',
      year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZoneName: 'short'
    }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var ampm = (parts.dayPeriod || '').toLowerCase().indexOf('p') === 0 ? 'p.m.' : 'a.m.';
    return parts.weekday + ', ' + parts.month + ' ' + parts.day + ', ' + parts.year +
      ' · ' + parts.hour + ':' + parts.minute + ' ' + ampm + ' ' + (parts.timeZoneName || '');
  }

  function pageLabel() { return 'hooked416.com' + window.location.pathname; }
  function pageUrl() { return window.location.origin + window.location.pathname; }

  var overlay = null, attachEl = null, formEl = null, errorEl = null,
      sendBtn = null, doneEl = null, textEl = null, emailEl = null, hpEl = null;

  function build() {
    overlay = document.createElement('div');
    overlay.className = 'bug-overlay';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="bug-card" role="dialog" aria-modal="true" aria-label="Something wrong on this page?">' +
        '<form class="bug-form" novalidate>' +
          '<h3>Something wrong on this page?</h3>' +
          '<p class="bug-intro">A broken link, a wrong price, a photo that won\'t load — tell us and we\'ll fix it. You don\'t need an account, and you don\'t need to leave your name.</p>' +
          '<div class="bug-field">' +
            '<label for="bug-text">What\'s wrong?</label>' +
            '<textarea id="bug-text" maxlength="1000" required></textarea>' +
          '</div>' +
          '<div class="bug-field">' +
            '<label for="bug-email">Your email <span style="font-weight:400;color:var(--muted)">(optional — only if you want a reply)</span></label>' +
            '<input id="bug-email" type="email" placeholder="you@example.com" autocomplete="email">' +
          '</div>' +
          '<div class="bug-hp" aria-hidden="true"><label>Leave this field empty<input type="text" name="fax_number" tabindex="-1" autocomplete="off"></label></div>' +
          '<p class="bug-attach"></p>' +
          '<p class="bug-error" role="alert" hidden></p>' +
          '<button type="submit" class="button">Send it in</button>' +
          '<button type="button" class="bug-close">Never mind</button>' +
        '</form>' +
        '<div class="bug-done" hidden>' +
          '<h3>Something wrong on this page?</h3>' +
          '<p class="bug-intro">Thanks — we\'ve got it. We\'ll take a look.</p>' +
          '<button type="button" class="bug-close">Close</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);
    formEl = overlay.querySelector('.bug-form');
    doneEl = overlay.querySelector('.bug-done');
    attachEl = overlay.querySelector('.bug-attach');
    errorEl = overlay.querySelector('.bug-error');
    sendBtn = overlay.querySelector('.bug-form .button');
    textEl = overlay.querySelector('#bug-text');
    emailEl = overlay.querySelector('#bug-email');
    hpEl = overlay.querySelector('input[name="fax_number"]');
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    overlay.querySelectorAll('.bug-close').forEach(function (b) {
      b.addEventListener('click', close);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay && !overlay.hidden) close();
    });
    formEl.addEventListener('submit', onSubmit);
  }

  function open() {
    if (!overlay) build();
    formEl.hidden = false;
    doneEl.hidden = true;
    errorEl.hidden = true;
    sendBtn.disabled = false;
    attachEl.textContent = 'Sent with your note, automatically: this page\'s address (' + pageLabel() +
      '), your browser (' + browserSummary() + '), and the time (' + torontoNow() + '). Nothing else.';
    overlay.hidden = false;
    textEl.focus();
  }

  function close() { if (overlay) overlay.hidden = true; }

  function showError() {
    errorEl.textContent = 'That didn\'t go through — please try again.';
    errorEl.hidden = false;
    sendBtn.disabled = false;
  }

  function onSubmit(e) {
    e.preventDefault();
    var text = textEl.value.trim();
    if (!text) { textEl.focus(); return; }
    var email = emailEl.value.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { emailEl.focus(); showError(); return; }
    sendBtn.disabled = true;
    errorEl.hidden = true;
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: text,
        email: email,
        page_url: pageUrl(),
        browser: browserSummary(),
        fax_number: hpEl.value
      })
    }).then(function (res) {
      if (!res.ok) throw new Error('send failed');
      formEl.hidden = true;
      doneEl.hidden = false;
      doneEl.querySelector('.bug-close').focus();
    }).catch(showError);
  }

  document.querySelectorAll('.bug-link').forEach(function (btn) {
    btn.addEventListener('click', open);
  });
})();
