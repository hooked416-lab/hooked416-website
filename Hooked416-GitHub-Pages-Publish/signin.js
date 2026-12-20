// ============================================================
// SIGN IN (login cleanup, 2026-12-20) — the ONE crew door in the
// footer of every page, replacing the old "Office Login" link and
// "Owner sign-in" button. One door, named "Sign in", on both
// websites.
//
// The sheet posts the two fields STRAIGHT to the Book Library
// Worker over HTTPS; this static site stores nothing and never
// sees the password again. The Library verifies the credential
// with the OPS app server-to-server and routes by who signed in:
//   Master          -> the "Where to?" hub (OPS Office, Book
//                      Library, Control Centre — one tap each)
//   Manager/driver  -> straight into the OPS app
//   Book buyer      -> no password exists; the sheet's "Bought a
//                      book?" line sends them to the Library's
//                      email sign-in link instead.
// Every failure comes back as ?signin=error#sign-in and shows the
// one generic message below — wrong password, unknown name and
// locked-out all read the same. A sign-in that started at the
// Control Centre returns there (dest=hq).
// ============================================================
(function () {
  var LIB = 'https://cold-start-book-library.hooked416.workers.dev';
  var css = '.os-backdrop{position:fixed;inset:0;background:rgba(10,14,12,.62);z-index:10000;display:flex;align-items:flex-end;justify-content:center}' +
    '.os-backdrop[hidden]{display:none}' +
    '.os-sheet{background:#101211;color:#f2f2ee;width:100%;max-width:430px;border-radius:14px 14px 0 0;padding:24px 22px calc(20px + env(safe-area-inset-bottom));box-shadow:0 -8px 40px rgba(0,0,0,.5);font-family:Inter,system-ui,-apple-system,"Segoe UI",Arial,sans-serif;text-align:left}' +
    '.os-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}' +
    '.os-sheet h2{font-size:24px;line-height:1.05;margin:0;font-weight:900;text-transform:uppercase;color:#fff}' +
    '.os-x{background:none;border:0;font-size:28px;line-height:1;color:#9c9d96;padding:2px 6px;cursor:pointer}' +
    '.os-sub{font-size:14px;color:#c9cac2;margin:10px 0 0;line-height:1.5}' +
    '.os-err{background:#3a1512;border:1px solid #a33b32;color:#ffb4a8;border-radius:8px;padding:10px 12px;font-size:13.5px;margin:14px 0 0}' +
    '.os-sheet label.os-f{display:block;font-size:12px;font-weight:700;margin:16px 0 6px;color:#f2f2ee}' +
    '.os-sheet input.os-in{width:100%;min-height:48px;padding:11px 12px;background:#fff;color:#17181c;border:1.5px solid transparent;border-radius:8px;font-size:16px;box-sizing:border-box}' +
    '.os-sheet input.os-in:focus{outline:2px solid #e31b23;outline-offset:1px}' +
    '.os-go{display:block;width:100%;min-height:52px;margin-top:20px;padding:14px 24px;background:#e31b23;border:1px solid #e31b23;color:#fff;font-weight:800;font-size:15px;border-radius:8px;cursor:pointer}' +
    '.os-buyer{border-top:1px solid #ffffff24;margin-top:20px;padding-top:16px;font-size:14px}' +
    '.os-buyer a{color:#fff;font-weight:800;text-decoration:underline}' +
    '.os-note{font-size:12px;color:#9c9d96;line-height:1.55;margin:14px 0 0}' +
    '.os-cancel{display:block;margin:14px auto 0;background:none;border:0;border-bottom:1px solid;font-size:13px;font-weight:700;color:#f2f2ee;padding:4px 2px;cursor:pointer}' +
    '@media(min-width:801px){.os-backdrop{align-items:center;padding:24px}.os-sheet{border-radius:12px;padding:30px 30px 24px}}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var wrap = document.createElement('div');
  wrap.className = 'os-backdrop';
  wrap.hidden = true;
  wrap.innerHTML =
    '<div class="os-sheet" role="dialog" aria-modal="true" aria-labelledby="os-title">' +
    '<div class="os-head"><h2 id="os-title">Sign in</h2>' +
    '<button class="os-x" type="button" aria-label="Close">&times;</button></div>' +
    '<p class="os-sub">One door for the whole crew side — office, library and Control Centre all start here. Use the same login as the OPS app.</p>' +
    '<p class="os-err" hidden>That sign-in doesn&rsquo;t match. Please try again.</p>' +
    '<form method="POST" action="' + LIB + '/auth/ops-login">' +
    '<label class="os-f" for="os-name">Name or phone number</label>' +
    '<input class="os-in" id="os-name" name="identifier" type="text" autocomplete="username" placeholder="Your OPS login name">' +
    '<label class="os-f" for="os-secret">Password or PIN</label>' +
    '<input class="os-in" id="os-secret" name="secret" type="password" autocomplete="current-password" placeholder="Your OPS password">' +
    '<input type="hidden" name="back" id="os-back">' +
    '<input type="hidden" name="dest" id="os-dest">' +
    '<button class="os-go" type="submit">Log in</button></form>' +
    '<p class="os-buyer"><b>Bought a book?</b> <a href="' + LIB + '/">Get your library sign-in link by email &rarr;</a></p>' +
    '<p class="os-note">Book buyers don&rsquo;t have passwords — your library link is emailed to you, good for your books only. Crew sign-in is checked by the OPS app itself; this website never sees or stores it. 5 wrong tries locks sign-in for 15 minutes, same as the app.</p>' +
    '<button class="os-cancel" type="button">Cancel</button></div>';
  document.body.appendChild(wrap);

  var params = new URLSearchParams(location.search);
  wrap.querySelector('#os-back').value = location.origin + location.pathname;
  wrap.querySelector('#os-dest').value = params.get('to') === 'hq' ? 'hq' : '';

  function open(showErr) {
    wrap.hidden = false;
    wrap.querySelector('.os-err').hidden = !showErr;
    var f = wrap.querySelector('#os-name');
    if (f) f.focus();
  }
  function close() { wrap.hidden = true; }
  wrap.querySelector('.os-x').addEventListener('click', close);
  wrap.querySelector('.os-cancel').addEventListener('click', close);
  wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  document.querySelectorAll('[data-signin]').forEach(function (b) {
    b.addEventListener('click', function () { open(false); });
  });

  // Arriving from the Library with a failed sign-in (?signin=error),
  // from the Control Centre's signed-out bounce (#sign-in, or
  // ?to=hq), or with the sheet deep-linked: open the sheet.
  if (params.get('signin') === 'error') {
    open(true);
    params.delete('signin');
    var qs = params.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
  } else if (location.hash === '#sign-in' || params.get('to') === 'hq') {
    open(false);
  }
})();
