/* Anti-Skinwalker Academy */
(function () {
  "use strict";

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    var closeNav = function () {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };
    toggle.addEventListener("click", function () {
      toggle.setAttribute("aria-expanded", String(nav.classList.toggle("is-open")));
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeNav(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { closeNav(); toggle.focus(); }
    });
  }

  /* ---------- The header turns dark once night falls ---------- */
  var nightEl = document.getElementById("night");
  var headerEl = document.querySelector(".site-header");
  var scrollQueued = false;
  function onScroll() {
    scrollQueued = false;
    if (!nightEl || !headerEl) return;
    headerEl.classList.toggle("is-night", nightEl.getBoundingClientRect().top <= headerEl.offsetHeight);
  }
  window.addEventListener("scroll", function () {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Daily schedule: highlight what's happening now ---------- */
  var DAY_START = 18 * 60; // the school "day" starts in the evening
  var rel = function (mins) { return (mins - DAY_START + 1440) % 1440; };
  var parseHM = function (str) { var p = str.split(":"); return parseInt(p[0], 10) * 60 + parseInt(p[1], 10); };
  var rows = Array.prototype.map.call(document.querySelectorAll(".schedule-table tr[data-start]"), function (tr) {
    var name = tr.querySelector(".period") || tr.cells[0];
    return { el: tr, s: rel(parseHM(tr.dataset.start)), e: rel(parseHM(tr.dataset.end)), label: name.textContent };
  });
  var nowEl = document.getElementById("status-now");

  function updateSchedule() {
    if (!rows.length) return;
    var d = new Date();
    var r = rel(d.getHours() * 60 + d.getMinutes());
    var current = null;
    rows.forEach(function (row) {
      var on = r >= row.s && r < row.e;
      if (on) current = row;
      row.el.classList.toggle("is-now", on);
    });
    if (nowEl) nowEl.textContent = current ? "Right now: " + current.label : "";
  }
  updateSchedule();
  setInterval(updateSchedule, 15000);
})();
