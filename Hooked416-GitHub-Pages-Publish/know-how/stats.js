// Know-How sales page — live library coverage numbers
// (2026-11-28, plan §54): the coverage band's counts are
// filled from the Know-How app's public stats endpoint,
// which computes them from the shipped library data at
// request time, so the wording never goes stale as the
// library grows. The static HTML carries today's true
// numbers as the fallback — on ANY fetch failure they
// simply stay. Counts only; the endpoint serves nothing
// else.
(function () {
  "use strict";
  var makes = document.getElementById("kh-makes");
  var vehicles = document.getElementById("kh-vehicles");
  if (!makes && !vehicles) return;
  fetch("https://hooked416-knowhow.hooked416.workers.dev/api/public-stats")
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d) return;
      if (makes && typeof d.makes === "number") makes.textContent = String(d.makes);
      if (vehicles && typeof d.handbook_entries === "number") vehicles.textContent = String(d.handbook_entries);
    })
    .catch(function () { /* static fallback stays — never a blank number */ });
})();
