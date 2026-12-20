// ============================================================
// OWNER SIGN-IN (2026-12-20) — the footer's quiet door into the
// Book Library. The sheet posts the two fields STRAIGHT to the
// Library Worker over HTTPS; this static site has no server and
// stores nothing. The Library verifies the credential with the
// OPS app server-to-server and only a Master login opens the
// library — every failure comes back as ?owner-signin=error and
// shows the one generic message below.
// ============================================================
(function () {
  var LIB = 'https://cold-start-book-library.hooked416.workers.dev';
  var CSS = '\
.os-backdrop{position:fixed;inset:0;background:rgba(10,10,10,.62);z-index:10000;display:flex;align-items:flex-end;justify-content:center}\
.os-sheet{background:#f5f4ef;color:#171717;width:100%;max-width:430px;border-radius:14px 14px 0 0;padding:24px 22px calc(20px + env(safe-area-inset-bottom));box-shadow:0 -8px 40px rgba(0,0,0,.45);font-family:Arial,sans-serif;text-align:left}\
.os-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}\
.os-sheet h2{font-family:"Arial Narrow",Impact,sans-serif;font-size:30px;text-transform:uppercase;line-height:1;letter-spacing:-.01em;margin:0;font-weight:700}\
.os-x{background:none;border:0;font-size:28px;line-height:1;color:#62625e;padding:2px 6px;cursor:pointer}\
.os-sub{font-size:14px;color:#3c3c38;margin:10px 0 0;line-height:1.5}\
.os-err{background:#fdecec;border:1px solid #f2b8b8;color:#8c1d18;border-radius:8px;padding:10px 12px;font-size:13.5px;margin:14px 0 0}\
.os-sheet label.os-f{display:block;font-size:12px;font-weight:700;margin:16px 0 6px}\
.os-sheet input.os-in{width:100%;min-height:48px;padding:11px 12px;background:#fff;color:#171717;border:1px solid #c9c8c2;border-radius:2px;font-size:16px;box-sizing:border-box}\
.os-sheet input.os-in:focus{outline:2px solid #d6202b;outline-offset:1px}\
.os-go{display:block;width:100%;min-height:54px;margin-top:20px;padding:15px 24px;background:#d6202b;border:1px solid #d6202b;color:#fff;font-weight:700;font-size:15px;border-radius:2px;cursor:pointer}\
.os-note{font-size:12px;color:#62625e;line-height:1.55;margin:14px 0 0}\
.os-cancel{display:block;margin:14px auto 0;background:none;border:0;border-bottom:1px solid;font-size:13px;font-weight:700;color:#171717;padding:4px 2px;cursor:pointer}\
.footer-bottom .owner-signin{font:inherit;font-weight:700;color:#c9c9c3;text-decoration:underline;background:none;border:0;padding:0;cursor:pointer}\
@media(min-width:801px){.os-backdrop{align-items:center;padding:24px}.os-sheet{border-radius:6px;padding:30px 30px 24px}}\
';
  function build() {
    if (document.querySelector('.os-backdrop')) return;
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
    var wrap = document.createElement('div');
    wrap.className = 'os-backdrop';
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="os-sheet" role="dialog" aria-modal="true" aria-labelledby="os-title">' +
      '<div class="os-head"><h2 id="os-title">Owner sign-in</h2>' +
      '<button class="os-x" type="button" aria-label="Close">&times;</button></div>' +
      '<p class="os-sub">Same sign-in as the OPS app. Opens your <b>Book Library</b> &mdash; all your books, to read and print.</p>' +
      '<p class="os-err" hidden>That sign-in doesn&rsquo;t match. Please try again.</p>' +
      '<form method="POST" action="' + LIB + '/auth/ops-login">' +
      '<label class="os-f" for="os-name">Name or phone number</label>' +
      '<input class="os-in" id="os-name" name="identifier" type="text" autocomplete="username" placeholder="Your OPS login name">' +
      '<label class="os-f" for="os-secret">Password or PIN</label>' +
      '<input class="os-in" id="os-secret" name="secret" type="password" autocomplete="current-password" placeholder="Your OPS password">' +
      '<input type="hidden" name="back" id="os-back">' +
      '<button class="os-go" type="submit">Log in</button></form>' +
      '<p class="os-note">Your password is checked by the OPS app itself &mdash; this website never sees or stores it. 5 wrong tries locks sign-in for 15 minutes, same as the app.</p>' +
      '<button class="os-cancel" type="button">Cancel</button></div>';
    document.body.appendChild(wrap);
    var back = wrap.querySelector('#os-back');
    back.value = location.origin + location.pathname;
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
    document.querySelectorAll('[data-owner-signin]').forEach(function (b) {
      b.addEventListener('click', function () { open(false); });
    });
    var params = new URLSearchParams(location.search);
    if (params.get('owner-signin') === 'error') {
      open(true);
      params.delete('owner-signin');
      var qs = params.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
