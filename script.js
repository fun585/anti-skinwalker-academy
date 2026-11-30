/* Anti-Skinwalker Academy */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function rnd(min, max) { return min + Math.random() * (max - min); }
  function two(n) { return String(n).padStart(2, "0"); }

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

  /* ---------- Clouds stay put when motion is reduced ---------- */
  document.querySelectorAll(".cloud").forEach(function (c, i) {
    c.style.setProperty("--rest-x", (8 + i * 22) + "vw");
  });

  /* ---------- Butterflies ---------- */
  var bfLayer = document.querySelector(".butterflies");
  var palettes = [
    ["#ff7eb6", "#ffd36e"], ["#5fb8ff", "#b8f2e6"], ["#ffa53d", "#ff6f61"],
    ["#b38cff", "#ffe066"], ["#7ed957", "#5ec2b7"], ["#ff8fa3", "#ffd6a5"]
  ];
  function makeButterfly(left, top, free, spread) {
    var b = document.createElement("div");
    var p = palettes[Math.floor(Math.random() * palettes.length)];
    b.className = "butterfly" + (free ? " is-free" : "");
    b.style.left = left;
    b.style.top = top;
    b.style.setProperty("--c1", p[0]);
    b.style.setProperty("--c2", p[1]);
    b.style.setProperty("--s", rnd(0.8, 1.25).toFixed(2));
    ["1", "2", "3", "4"].forEach(function (n) {
      b.style.setProperty("--dx" + n, Math.round(rnd(-spread, spread)) + "px");
      b.style.setProperty("--dy" + n, Math.round(rnd(-spread * 0.7, spread * 0.7)) + "px");
    });
    b.style.setProperty("--dur", rnd(12, 22).toFixed(1) + "s");
    b.style.setProperty("--delay", (-rnd(0, 20)).toFixed(1) + "s");
    b.innerHTML = '<div class="bf-bob"><div class="bf"><span class="wing wing-l"></span><span class="wing wing-r"></span><span class="bf-body"></span></div></div>';
    var flap = rnd(0.18, 0.3).toFixed(2) + "s";
    b.querySelectorAll(".wing").forEach(function (w) { w.style.animationDuration = flap; });
    bfLayer.appendChild(b);
    if (free) b.addEventListener("animationend", function () { b.remove(); });
  }
  if (bfLayer) {
    var narrow = window.matchMedia("(max-width: 640px)").matches;
    for (var i = 0; i < (narrow ? 4 : 8); i++) {
      var top = narrow ? (i % 2 ? rnd(2, 9) : rnd(80, 90)) : rnd(10, 62);
      makeButterfly(rnd(narrow ? 62 : 54, 94).toFixed(1) + "%", top.toFixed(1) + "%", false, narrow ? 40 : 120);
    }
    var heroEl = document.querySelector(".hero");
    if (heroEl && !reduceMotion) {
      heroEl.addEventListener("click", function (e) {
        if (e.target.closest("a, button")) return;
        var r = heroEl.getBoundingClientRect();
        makeButterfly((e.clientX - r.left) + "px", (e.clientY - r.top) + "px", true, 120);
      });
    }
  }

  /* ---------- Stars come out at sunset ---------- */
  var stars = document.querySelector(".sunset .stars");
  if (stars) {
    var seed = 1579;
    var sr = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    for (var s = 0; s < 90; s++) {
      var star = document.createElement("span");
      var size = sr() < 0.12 ? 2 : 1;
      star.style.left = (sr() * 100).toFixed(2) + "%";
      star.style.top = (58 + sr() * 34).toFixed(2) + "%";
      star.style.width = star.style.height = size + "px";
      star.style.opacity = (0.3 + sr() * 0.7).toFixed(2);
      star.style.animationDelay = (sr() * 6).toFixed(2) + "s";
      star.style.animationDuration = (3 + sr() * 4).toFixed(2) + "s";
      stars.appendChild(star);
    }
  }

  /* ---------- Sunset, and the header turning dark ---------- */
  var sunsetEl = document.getElementById("sunset");
  var headerEl = document.querySelector(".site-header");
  var scrollQueued = false;
  function onScroll() {
    scrollQueued = false;
    if (!sunsetEl) return;
    var vh = window.innerHeight;
    var r = sunsetEl.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh)));
    sunsetEl.style.setProperty("--p", p.toFixed(3));
    if (headerEl) headerEl.classList.toggle("is-night", r.top + r.height * 0.6 <= headerEl.offsetHeight);
  }
  window.addEventListener("scroll", function () {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Field guide flashlight ---------- */
  var guide = document.querySelector(".field-guide");
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (guide && canHover && !reduceMotion) {
    var grid = guide.querySelector(".specimens");
    var frames = Array.prototype.slice.call(guide.querySelectorAll(".specimen-frame"));
    var lightsBtn = guide.querySelector(".lights");
    var pointer = null, pointerQueued = false, sweepFrame = 0, guideVisible = false;
    var sweepStart = performance.now();

    guide.classList.add("is-dark");
    lightsBtn.hidden = false;

    var aim = function (x, y) {
      frames.forEach(function (f) {
        var r = f.getBoundingClientRect();
        f.style.setProperty("--mx", Math.round(x - r.left) + "px");
        f.style.setProperty("--my", Math.round(y - r.top) + "px");
      });
    };
    // With no cursor over the guide, the beam sweeps on its own.
    var sweep = function (t) {
      sweepFrame = 0;
      if (pointer || !guideVisible || guide.classList.contains("is-lit")) return;
      var g = grid.getBoundingClientRect();
      var sec = (t - sweepStart) / 1000;
      aim(g.left + g.width * (0.5 + 0.47 * Math.sin(sec * 0.42)),
          g.top + g.height * (0.45 + 0.3 * Math.sin(sec * 0.67 + 1.2)));
      sweepFrame = requestAnimationFrame(sweep);
    };
    var startSweep = function () { if (!sweepFrame) sweepFrame = requestAnimationFrame(sweep); };

    new IntersectionObserver(function (entries) {
      guideVisible = entries[0].isIntersecting;
      if (guideVisible) startSweep();
    }).observe(grid);

    guide.addEventListener("pointermove", function (e) {
      pointer = { x: e.clientX, y: e.clientY };
      if (!pointerQueued) {
        pointerQueued = true;
        requestAnimationFrame(function () {
          pointerQueued = false;
          if (pointer) aim(pointer.x, pointer.y);
        });
      }
    });
    guide.addEventListener("pointerleave", function () { pointer = null; startSweep(); });
    window.addEventListener("scroll", function () { if (pointer) aim(pointer.x, pointer.y); }, { passive: true });

    lightsBtn.addEventListener("click", function () {
      var lit = guide.classList.toggle("is-lit");
      lightsBtn.textContent = lit ? "Turn the lights off" : "Turn the lights on";
      if (!lit) { if (pointer) aim(pointer.x, pointer.y); else startSweep(); }
    });
  }

  /* ---------- Camera 04 clock ---------- */
  var camTimes = document.querySelectorAll("[data-cctv-time]");
  if (camTimes.length) {
    var tickCam = function () {
      var d = new Date();
      var stamp = d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()) +
        " " + two(d.getHours()) + ":" + two(d.getMinutes()) + ":" + two(d.getSeconds());
      camTimes.forEach(function (el) { el.textContent = stamp; });
    };
    tickCam();
    setInterval(tickCam, 1000);
  }

  /* ---------- Bell schedule: highlight what's happening now ---------- */
  var DAY_START = 18 * 60; // the school "day" starts at 6:00 p.m.
  var rel = function (mins) { return (mins - DAY_START + 1440) % 1440; };
  var parseHM = function (str) { var p = str.split(":"); return parseInt(p[0], 10) * 60 + parseInt(p[1], 10); };
  var rows = Array.prototype.map.call(document.querySelectorAll(".schedule-table tr[data-start]"), function (tr) {
    return { el: tr, s: rel(parseHM(tr.dataset.start)), e: rel(parseHM(tr.dataset.end)), label: tr.cells[0].textContent };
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
    if (!nowEl) return;
    if (current) nowEl.textContent = "Right now: " + current.label;
    else if (r >= rows[0].s && r < rows[rows.length - 1].e) nowEl.textContent = "Right now: passing period";
    else nowEl.textContent = "";
  }
  updateSchedule();
  setInterval(updateSchedule, 15000);

  /* ---------- Next full moon ---------- */
  var SYNODIC_MS = 29.530588853 * 864e5;
  var REF_FULL_MOON = Date.UTC(2000, 0, 21, 4, 41);
  function nextFullMoon(t) {
    return new Date(REF_FULL_MOON + Math.ceil((t - REF_FULL_MOON) / SYNODIC_MS) * SYNODIC_MS);
  }
  var moonDateEl = document.getElementById("moon-date");
  var countdown = document.getElementById("countdown");
  var target = nextFullMoon(Date.now());
  function tickCountdown() {
    var t = Date.now();
    if (t >= target.getTime()) target = nextFullMoon(t + 1000);
    var secs = Math.floor(Math.max(0, target.getTime() - t) / 1000);
    var days = Math.floor(secs / 86400);
    if (countdown) {
      countdown.textContent = days + (days === 1 ? " day, " : " days, ") +
        two(Math.floor((secs % 86400) / 3600)) + ":" + two(Math.floor((secs % 3600) / 60)) + ":" + two(secs % 60);
    }
    if (moonDateEl) {
      moonDateEl.textContent = target.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
    }
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* ---------- Application ---------- */
  var form = document.getElementById("screening");
  if (form) {
    var result = document.getElementById("result");
    var stampEl = document.getElementById("result-stamp");
    var resultTitle = document.getElementById("result-title");
    var resultBody = document.getElementById("result-body");
    var formError = document.getElementById("form-error");
    var questions = ["q1", "q2", "q3", "q4", "q5"];

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var score = 0, missing = null;
      questions.forEach(function (q) {
        var picked = form.querySelector('input[name="' + q + '"]:checked');
        if (!picked && !missing) missing = q;
        if (picked) score += parseInt(picked.value, 10);
      });
      if (missing) {
        formError.hidden = false;
        result.hidden = true;
        form.querySelector('input[name="' + missing + '"]').focus();
        return;
      }
      formError.hidden = true;

      var name = form.applicant.value.trim();
      var who = name ? name + ", y" : "Y";
      var v;
      if (score === 0) {
        v = { cls: "is-ok", stamp: "Admitted", title: who + "ou're in.", body: "Be at the main doors by 6:45 p.m. in closed-toed shoes." };
      } else if (score <= 6) {
        v = { cls: "is-warn", stamp: "Waitlisted", title: who + "ou're on the waitlist.", body: "You're also on the Skinwalker List." };
      } else {
        v = { cls: "is-bad", stamp: "Flagged", title: who + "our application has been flagged.", body: "A search party is on its way. Don't open the door." };
      }

      stampEl.className = "";
      void stampEl.offsetWidth; // restart the stamp animation
      stampEl.className = "stamp " + v.cls;
      stampEl.textContent = v.stamp;
      resultTitle.textContent = v.title;
      resultBody.textContent = v.body;
      result.hidden = false;
      result.focus({ preventScroll: true });
      result.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    });

    form.addEventListener("reset", function () {
      result.hidden = true;
      formError.hidden = true;
    });
  }

  /* ---------- Don't wander off ---------- */
  var originalTitle = document.title;
  document.addEventListener("visibilitychange", function () {
    document.title = document.hidden ? "Come back outside, sweetie… · Mom" : originalTitle;
  });
})();
