// Know-How sales page — invite ref pass-through (2026-11-28,
// plan §78): a visitor who lands here through a member's
// invite link (?ref=<username>) keeps that ref all the way
// into the app — every link on this page that points at the
// Know-How app is rewritten to carry it, and the ref is
// stashed (FIRST TOUCH, 30 days) so a later visit still
// credits the recruiter. The app captures the ref again on
// landing and sends it with the free signup; this page only
// has to not lose it. No ref, no change — the page behaves
// exactly as before.
(function () {
  "use strict";
  var KEY = "kh_ref_sales";
  function readStash() {
    try {
      var s = JSON.parse(window.localStorage.getItem(KEY) || "null");
      if (s && s.u && (Date.now() - (s.t || 0)) <= 30 * 24 * 60 * 60 * 1000) return String(s.u);
    } catch (e) { /* storage unavailable */ }
    return "";
  }
  var ref = "";
  try {
    ref = readStash();
    if (!ref) {
      var fromUrl = new URLSearchParams(window.location.search).get("ref");
      if (fromUrl) {
        ref = fromUrl;
        try {
          window.localStorage.setItem(KEY, JSON.stringify({ u: fromUrl, t: Date.now() }));
        } catch (e) { /* the links below still carry it */ }
      }
    }
  } catch (e) { ref = ""; }
  if (!ref) return;
  var links = document.querySelectorAll('a[href*="hooked416-knowhow.hooked416.workers.dev"]');
  for (var i = 0; i < links.length; i++) {
    try {
      var u = new URL(links[i].href);
      if (!u.searchParams.get("ref")) {
        u.searchParams.set("ref", ref);
        links[i].href = u.toString();
      }
    } catch (e) { /* leave the link as it was */ }
  }
})();
