/* Anti-Skinwalker Academy — campus scripts */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Small seeded random generator so the forest looks the same on every visit.
  function seeded(seed) {
    return function () {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  }

  /* ---------- Years of vigilance ---------- */
  var now = new Date();
  var years = now.getFullYear() + 1579 - 1; // there is no year 0
  document.querySelectorAll("[data-years]").forEach(function (el) {
    el.textContent = years.toLocaleString("en-US");
  });
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = now.getFullYear();

  /* ---------- Graduation survival rate: starts at 92% and drops at random ---------- */
  var survivalEl = document.querySelector("[data-survival]");
  if (survivalEl) {
    var survival = 92;
    var showSurvival = function () { survivalEl.textContent = survival.toFixed(1) + "%"; };
    var dropSurvival = function () {
      // usually a small drop, now and then a big one
      var step = Math.random() < 0.1 ? 0.5 + Math.random() : (Math.random() < 0.5 ? 0.1 : 0.2);
      survival = Math.max(0, survival - step);
      showSurvival();
      // usually a long wait, now and then a few drops in quick succession
      var wait = Math.random() < 0.2 ? 400 + Math.random() * 800 : 4000 + Math.random() * 10000;
      if (survival > 0) setTimeout(dropSurvival, wait);
    };
    showSurvival();
    // start dropping once someone is looking at it
    if ("IntersectionObserver" in window) {
      var survivalSeen = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          survivalSeen.disconnect();
          setTimeout(dropSurvival, 4000);
        }
      }, { threshold: 0.6 });
      survivalSeen.observe(survivalEl);
    } else {
      setTimeout(dropSurvival, 4000);
    }
  }

  /* ---------- Rotating campus notices ---------- */
  var notices = [
    "Congratulations to the Class of 2026: 100% of graduates accepted to college!",
    "Fall Open House is this Saturday. Come meet our award-winning faculty!",
    "Picture Day is Thursday. Please smile for a normal amount of time.",
    "Our Navajo program was named Language Program of the Year. Again!",
    "Reminder: no whistling on campus after 6:40 p.m.",
    "Closed-toed shoes must be worn at all times. The tile has been freshly shined.",
    "If you hear your name called from the treeline, do not answer. It is not your mother."
  ];
  var noticeEl = document.getElementById("notice-text");
  var noticeIndex = 0;
  if (noticeEl) {
    setInterval(function () {
      noticeEl.classList.add("is-fading");
      setTimeout(function () {
        noticeIndex = (noticeIndex + 1) % notices.length;
        noticeEl.textContent = notices[noticeIndex];
        noticeEl.classList.remove("is-fading");
      }, reduceMotion ? 0 : 400);
    }, 7000);
  }

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  function rnd(min, max) { return min + Math.random() * (max - min); }

  /* ---------- Butterflies (cut from the academy picture) ---------- */
  var bfLayer = document.querySelector(".butterflies");
  var narrow = window.matchMedia("(max-width: 900px)").matches;
  function makeButterfly(left, top, free) {
    var b = document.createElement("div");
    b.className = "butterfly" + (free ? " is-free" : "");
    b.style.left = left;
    b.style.top = top;
    b.style.setProperty("--s", rnd(0.75, 1.2).toFixed(2));
    b.style.setProperty("--flip", Math.random() < 0.5 ? "1" : "-1");
    b.style.setProperty("--flap", rnd(0.12, 0.19).toFixed(3) + "s");
    var reach = narrow ? 50 : 120;
    ["1", "2", "3", "4"].forEach(function (n) {
      b.style.setProperty("--dx" + n, Math.round(rnd(-reach, reach)) + "px");
      b.style.setProperty("--dy" + n, Math.round(rnd(-reach * 0.7, reach * 0.7)) + "px");
    });
    b.style.setProperty("--dur", rnd(12, 22).toFixed(1) + "s");
    b.style.setProperty("--delay", (-rnd(0, 20)).toFixed(1) + "s");
    b.innerHTML = '<div class="bf-bob"><div class="bf"></div></div>';
    b.querySelector(".bf-bob").style.animationDelay = (-rnd(0, 1.4)).toFixed(2) + "s";
    bfLayer.appendChild(b);
    if (free) b.addEventListener("animationend", function (e) { if (e.target === b) b.remove(); });
    return b;
  }
  if (bfLayer && !reduceMotion) {
    // They keep to the picture's side of the hero, away from the words.
    for (var bi = 0; bi < (narrow ? 4 : 7); bi++) {
      var bx = narrow ? rnd(12, 88) : rnd(56, 94);
      var by = narrow ? rnd(6, 30) : rnd(16, 80);
      makeButterfly(bx.toFixed(1) + "%", by.toFixed(1) + "%");
    }
    // Click anywhere on the picture to let another one go.
    var heroEl = document.querySelector(".hero");
    heroEl.addEventListener("click", function (e) {
      if (e.target.closest("a, button")) return;
      var r = heroEl.getBoundingClientRect();
      makeButterfly((e.clientX - r.left) + "px", (e.clientY - r.top) + "px", true);
    });
  }

  /* ---------- Sunset: stars that twinkle on the picture's own stars ---------- */
  // [x %, y %, brightness] of the brightest stars in the night picture
  var STARS = [[42.14,4.12,1.0],[41.19,49.44,0.99],[1.56,64.37,0.99],[39.78,24.53,0.99],[95.41,22.81,0.99],[1.07,12.51,0.98],[13.03,49.22,0.98],[95.09,0.0,0.97],[48.73,60.66,0.97],[4.0,17.31,0.97],[0.07,36.57,0.96],[77.66,0.09,0.95],[9.66,3.59,0.95],[45.77,23.6,0.95],[37.74,37.22,0.95],[33.01,25.21,0.93],[48.08,19.46,0.93],[4.7,13.68,0.93],[43.93,5.91,0.93],[43.4,18.95,0.93],[14.54,49.74,0.93],[24.73,20.03,0.93],[36.17,15.08,0.92],[22.35,25.47,0.92],[66.29,34.52,0.92],[88.59,33.51,0.92],[89.97,18.78,0.92],[58.11,1.51,0.91],[97.93,0.62,0.91],[18.53,9.1,0.91],[36.41,1.51,0.91],[35.65,28.17,0.9],[99.91,33.5,0.9],[28.63,6.68,0.9],[97.57,17.37,0.89],[80.08,2.51,0.89],[84.36,4.99,0.88],[94.74,23.2,0.88],[81.85,7.45,0.88],[96.96,0.49,0.88],[4.89,45.04,0.87],[86.5,33.08,0.87],[5.51,28.1,0.87],[31.54,8.33,0.87],[48.07,0.08,0.87],[20.6,33.92,0.86],[44.98,45.0,0.86],[83.91,40.81,0.86],[35.86,42.56,0.86],[87.25,17.09,0.85],[46.76,25.13,0.85],[48.98,1.33,0.85],[97.91,3.52,0.85],[43.64,17.44,0.85],[41.83,0.17,0.84],[52.26,17.32,0.84],[4.55,51.57,0.84],[40.53,0.62,0.84],[94.05,51.61,0.84],[38.56,43.01,0.84],[20.99,50.73,0.83],[29.17,58.87,0.83],[82.03,7.77,0.83],[51.81,36.7,0.83],[3.55,59.5,0.83],[89.84,24.24,0.83],[83.02,22.6,0.83],[7.87,12.68,0.82],[17.57,54.05,0.81],[39.52,5.15,0.81],[83.04,5.25,0.81],[43.78,11.95,0.8],[43.12,65.96,0.8],[43.95,14.26,0.8],[13.54,70.43,0.79],[47.13,4.12,0.79],[42.34,10.43,0.78],[34.62,22.19,0.78],[57.15,0.01,0.78],[84.44,62.14,0.78]];
  var twinkles = document.querySelector(".twinkles");
  if (twinkles) {
    var sr = seeded(1579);
    STARS.forEach(function (st) {
      var sp = document.createElement("span");
      sp.style.left = st[0] + "%";
      sp.style.top = st[1] + "%";
      sp.style.setProperty("--s", (1.4 + st[2] * 1.6).toFixed(1) + "px");
      sp.style.setProperty("--d", (3 + sr() * 5).toFixed(2) + "s");
      sp.style.setProperty("--dl", (-sr() * 8).toFixed(2) + "s");
      twinkles.appendChild(sp);
    });
    var meteor = document.createElement("span");
    meteor.className = "meteor";
    twinkles.appendChild(meteor);
  }

  /* ---------- Scroll: hero drift, sunset progress, day/night header ---------- */
  var sunsetEl = document.getElementById("sunset");
  var stageEl = sunsetEl && sunsetEl.querySelector(".sunset-stage");
  var heroImg = document.querySelector(".hero-media img");
  var headerEl = document.querySelector(".site-header");
  var scrollQueued = false;
  function onScroll() {
    scrollQueued = false;
    var vh = window.innerHeight;
    var y = window.scrollY;
    if (headerEl) {
      var max = document.documentElement.scrollHeight - vh;
      headerEl.style.setProperty("--progress", max > 0 ? Math.min(1, y / max).toFixed(4) : "0");
    }
    if (heroImg && !reduceMotion && y < vh * 1.5) {
      heroImg.style.setProperty("--drift", (y * 0.3).toFixed(1) + "px");
    }
    if (sunsetEl && stageEl) {
      var r = sunsetEl.getBoundingClientRect();
      var run = r.height - stageEl.offsetHeight;   // how far you scroll while the picture stays put
      var p = run > 0 ? -r.top / run : 1;
      p = Math.min(1, Math.max(0, p));
      sunsetEl.style.setProperty("--p", p.toFixed(4));
      if (headerEl) headerEl.classList.toggle("is-night", r.top <= headerEl.offsetHeight && p >= 0.4);
    }
  }
  window.addEventListener("scroll", function () {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Banner hall: drifting embers ---------- */
  var motes = document.querySelector(".motes");
  if (motes && !reduceMotion) {
    for (var mi = 0; mi < 22; mi++) {
      var mote = document.createElement("span");
      mote.style.left = rnd(4, 96).toFixed(1) + "%";
      mote.style.top = rnd(55, 105).toFixed(1) + "%";
      mote.style.setProperty("--sz", (Math.random() < 0.3 ? 3 : 2) + "px");
      mote.style.setProperty("--dur", rnd(10, 19).toFixed(1) + "s");
      mote.style.setProperty("--delay", (-rnd(0, 19)).toFixed(1) + "s");
      mote.style.setProperty("--drift", Math.round(rnd(-45, 45)) + "px");
      motes.appendChild(mote);
    }
  }

  /* ---------- Field guide: the flashlight ---------- */
  var guide = document.querySelector(".field-guide");
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (guide && canHover && !reduceMotion) {
    var grid = guide.querySelector(".specimens");
    var frames = Array.prototype.slice.call(guide.querySelectorAll(".specimen-frame"));
    var tools = guide.querySelector(".guide-tools");
    var lightsBtn = guide.querySelector(".lights");
    var pointer = null, pointerQueued = false, sweepFrame = 0, guideVisible = false;
    var sweepStart = performance.now();

    guide.classList.add("is-dark");
    tools.hidden = false;

    function aim(x, y) {
      frames.forEach(function (f) {
        var r = f.getBoundingClientRect();
        f.style.setProperty("--mx", Math.round(x - r.left) + "px");
        f.style.setProperty("--my", Math.round(y - r.top) + "px");
      });
    }
    // With no cursor in the room, the flashlight sweeps on its own.
    function sweep(t) {
      sweepFrame = 0;
      if (pointer || !guideVisible || guide.classList.contains("is-lit")) return;
      var g = grid.getBoundingClientRect();
      var s = (t - sweepStart) / 1000;
      aim(g.left + g.width * (0.5 + 0.45 * Math.sin(s * 0.42)),
          g.top + g.height * (0.48 + 0.4 * Math.sin(s * 0.67 + 1.2)));
      sweepFrame = requestAnimationFrame(sweep);
    }
    function startSweep() { if (!sweepFrame) sweepFrame = requestAnimationFrame(sweep); }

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
    // Scrolling slides the cards under a resting cursor.
    window.addEventListener("scroll", function () { if (pointer) aim(pointer.x, pointer.y); }, { passive: true });

    lightsBtn.addEventListener("click", function () {
      var lit = guide.classList.toggle("is-lit");
      lightsBtn.textContent = lit ? "Turn the lights off" : "Turn the lights on";
      if (!lit) { if (pointer) aim(pointer.x, pointer.y); else startSweep(); }
    });
  }

  /* ---------- Eyes in the margins (after dark only) ---------- */
  if (headerEl && !reduceMotion) {
    var watchers = document.createElement("div");
    watchers.className = "watchers";
    watchers.setAttribute("aria-hidden", "true");
    document.body.appendChild(watchers);

    document.addEventListener("pointermove", function (e) {
      Array.prototype.forEach.call(watchers.children, function (eyes) {
        if (eyes.classList.contains("is-startled")) return;
        var r = eyes.getBoundingClientRect();
        if (Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY) < 160) {
          eyes.classList.add("is-startled");
        }
      });
    }, { passive: true });

    var spawnEyes = function () {
      setTimeout(spawnEyes, rnd(4500, 11000));
      if (document.hidden || !headerEl.classList.contains("is-night") || watchers.children.length >= 2) return;
      var vw = document.documentElement.clientWidth, vh = window.innerHeight;
      var gutter = (vw - Math.min(1160, vw - 48)) / 2;
      if (gutter < 80) return;
      var left = Math.random() < 0.5;
      var x = left ? rnd(14, gutter - 50) : vw - gutter + rnd(14, gutter - 50);
      var y = rnd(headerEl.offsetHeight + 50, vh - 60);
      // Only where it's dark: not over the parchment pages.
      var under = document.elementFromPoint(x, y);
      if (!under || under.closest(".conduct, .screening, .hero, .bright, .sunset")) return;
      var eyes = document.createElement("span");
      eyes.className = "eyes";
      eyes.style.left = Math.round(x) + "px";
      eyes.style.top = Math.round(y) + "px";
      eyes.style.setProperty("--tint", Math.random() < 0.65 ? "#ff5a2a" : "#c6f06e");
      eyes.innerHTML = "<i></i><i></i>";
      eyes.addEventListener("animationend", function (e) { if (e.target === eyes) eyes.remove(); });
      watchers.appendChild(eyes);
    };
    setTimeout(spawnEyes, 3000);
  }

  /* ---------- Reveal on scroll ---------- */
  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealSel = [
      ".bright-stats", ".pillar", ".voice", ".awards",
      ".banner", ".banner-copy", ".creed li", ".guide-head", ".specimen", ".case-file",
      ".mission-quote", ".about-copy", ".stats", ".section-head",
      ".course", ".activity", ".rules-list li", ".status-card", ".table-wrap",
      ".rule", ".timeline li", ".outcomes", ".event-feature", ".event",
      ".checklist", ".screening"
    ].join(",");
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var t = entry.target;
        revealIO.unobserve(t);
        t.classList.add("is-in");
        // Hand the element back to its own hover transitions once it has arrived.
        setTimeout(function () {
          t.classList.remove("reveal", "is-in");
          t.style.removeProperty("--rd");
        }, 900 + parseFloat(t.style.getPropertyValue("--rd") || 0) * 1000);
      });
    }, { rootMargin: "0px 0px -8% 0px" });

    document.querySelectorAll(revealSel).forEach(function (t) {
      if (t.parentNode.closest(".reveal")) return; // its container already animates
      // Stagger siblings that arrive together.
      var i = Array.prototype.indexOf.call(t.parentNode.children, t);
      t.classList.add("reveal");
      t.style.setProperty("--rd", ((i % 6) * 0.06).toFixed(2) + "s");
      revealIO.observe(t);
    });

    /* ---------- The numbers count up when they come into view ---------- */
    var counters = [];
    document.querySelectorAll(".bright-stats dt").forEach(function (dt) {
      var node = dt.firstChild;
      if (!node || node.nodeType !== 3) return;
      var m = node.nodeValue.match(/^(\d[\d,]*)(%|\s|$)/);
      if (!m) return; // a ratio like 8:1 stays as it is
      counters.push({ node: node, end: parseInt(m[1].replace(/,/g, ""), 10), rest: node.nodeValue.slice(m[1].length) });
      node.nodeValue = "0" + node.nodeValue.slice(m[1].length);
    });
    var statsEl = document.querySelector(".bright-stats");
    if (statsEl && counters.length) {
      new IntersectionObserver(function (entries, io) {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        var t0 = performance.now();
        (function tick(t) {
          var k = Math.min(1, Math.max(0, (t - t0) / 1600));
          var e = 1 - Math.pow(1 - k, 3);
          counters.forEach(function (c) {
            c.node.nodeValue = Math.round(c.end * e).toLocaleString("en-US") + c.rest;
          });
          if (k < 1) requestAnimationFrame(tick);
        })(t0);
      }, { threshold: 0.6 }).observe(statsEl);
    }
  }

  /* ---------- Live bell schedule ---------- */
  var SCHOOL_DAY_START = 18 * 60; // the academy's "day" begins at 6:00 p.m.
  function parseHM(str) {
    var p = str.split(":");
    return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
  }
  function rel(mins) { return (mins - SCHOOL_DAY_START + 1440) % 1440; }
  function fmtTime(mins) {
    var h = Math.floor(mins / 60) % 24, m = mins % 60;
    var suffix = h >= 12 ? "p.m." : "a.m.";
    var hh = ((h + 11) % 12) + 1;
    return hh + ":" + String(m).padStart(2, "0") + " " + suffix;
  }
  function fmtWait(mins) {
    if (mins < 60) return mins + " min";
    var h = Math.floor(mins / 60), m = mins % 60;
    return h + " hr" + (m ? " " + m + " min" : "");
  }

  var rows = Array.prototype.map.call(
    document.querySelectorAll(".schedule-table tbody tr"),
    function (tr) {
      var start = parseHM(tr.dataset.start), end = parseHM(tr.dataset.end);
      var label = tr.cells[0].textContent.replace(/\(optional\)/i, "").trim();
      return { el: tr, start: start, end: end, s: rel(start), e: rel(end), label: label };
    }
  );

  var subFor = {
    "Doors Open": "Arrive now. Closed-toed shoes only.",
    "Breakfast": "Served nightly in the dining hall.",
    "Skinwalker Search Party": "Optional. Meet at the main doors with a lantern."
  };
  var periodSub = "Classes in session. Off-task students will be setting out salt.";

  var el = {
    now: document.getElementById("status-now"),
    sub: document.getElementById("status-sub"),
    clock: document.getElementById("status-clock"),
    next: document.getElementById("status-next"),
    whistle: document.getElementById("status-whistle")
  };

  function updateStatus() {
    if (!rows.length || !el.now) return;
    var d = new Date();
    var mins = d.getHours() * 60 + d.getMinutes();
    var r = rel(mins);

    var current = null;
    rows.forEach(function (row) { if (r >= row.s && r < row.e) current = row; });

    var title, sub;
    var first = rows[0], last = rows[rows.length - 1];
    var DOORS_WARNING = rel(18 * 60 + 40); // 6:40 p.m.
    var SUNRISE = rel(7 * 60);             // approximate sunrise for dismissal

    if (current) {
      title = current.label;
      sub = subFor[current.label] || periodSub;
    } else if (r < DOORS_WARNING) {
      title = "Campus Closed";
      sub = "Doors open at 6:45 p.m.";
    } else if (r < first.s) {
      title = "Doors Open Soon";
      sub = "Whistling is now prohibited on campus.";
    } else if (r < last.e) {
      title = "Passing Period";
      sub = "Walk. Running in the hallways means lunch detention.";
    } else if (r < SUNRISE) {
      title = "Awaiting Dismissal";
      sub = "Remain on academy property until sunrise.";
    } else {
      title = "Campus Closed";
      sub = "Daylight hours. Doors open at 6:45 p.m.";
    }

    var next = rows.filter(function (row) { return row.s > r; })[0] || first;
    var wait = (next.s - r + 1440) % 1440;

    el.now.textContent = title;
    el.sub.textContent = sub;
    el.clock.textContent = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    el.next.textContent = next.label + " · " + fmtTime(next.start) + " (in " + fmtWait(wait) + ")";

    var whistleBanned = r >= DOORS_WARNING && r < SUNRISE;
    el.whistle.textContent = whistleBanned ? "Prohibited" : "Permitted, for now";
    el.whistle.classList.toggle("is-forbidden", whistleBanned);

    rows.forEach(function (row) {
      var isNow = row === current;
      row.el.classList.toggle("is-now", isNow);
      var pill = row.el.querySelector(".now-pill");
      if (isNow && !pill) {
        pill = document.createElement("span");
        pill.className = "now-pill";
        pill.textContent = "Now";
        row.el.cells[0].appendChild(pill);
      } else if (!isNow && pill) {
        pill.remove();
      }
    });
  }
  updateStatus();
  setInterval(updateStatus, 15000);

  /* ---------- Course filters ---------- */
  var filterButtons = document.querySelectorAll(".filter");
  var courses = document.querySelectorAll(".course");
  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.dataset.filter;
      filterButtons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      courses.forEach(function (c) { c.hidden = !(f === "all" || c.dataset.type === f); });
    });
  });

  /* ---------- Next monthly execution (full moon) ---------- */
  var SYNODIC_MS = 29.530588853 * 864e5;
  var REF_FULL_MOON = Date.UTC(2000, 0, 21, 4, 41); // a known full moon
  function nextFullMoon(t) {
    var n = Math.ceil((t - REF_FULL_MOON) / SYNODIC_MS);
    return new Date(REF_FULL_MOON + n * SYNODIC_MS);
  }
  var moonDateEl = document.getElementById("moon-date");
  var countdown = document.getElementById("countdown");
  var units = countdown ? {
    d: countdown.querySelector('[data-unit="d"]'),
    h: countdown.querySelector('[data-unit="h"]'),
    m: countdown.querySelector('[data-unit="m"]'),
    s: countdown.querySelector('[data-unit="s"]')
  } : null;
  var target = nextFullMoon(Date.now());

  function tickCountdown() {
    var t = Date.now();
    if (t >= target.getTime()) target = nextFullMoon(t + 1000);
    var diff = Math.max(0, target.getTime() - t);
    var secs = Math.floor(diff / 1000);
    if (units) {
      units.d.textContent = String(Math.floor(secs / 86400));
      units.h.textContent = String(Math.floor((secs % 86400) / 3600)).padStart(2, "0");
      units.m.textContent = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
      units.s.textContent = String(secs % 60).padStart(2, "0");
    }
    if (moonDateEl) {
      moonDateEl.textContent = target.toLocaleDateString(undefined, {
        weekday: "long", month: "long", day: "numeric"
      });
    }
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* ---------- Enrollment screening ---------- */
  var form = document.getElementById("screening");
  if (form) {
    var result = document.getElementById("result");
    var stamp = document.getElementById("result-stamp");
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

      var name = form.applicant.value.trim() || "Applicant";
      var verdict;
      if (score === 0) {
        verdict = {
          cls: "is-ok", stamp: "Admitted",
          title: name + ", you are provisionally admitted.",
          body: "Report to the main doors at 6:45 p.m. sharp in closed-toed shoes. Your Navajo 1 placement is enclosed. Do not whistle on the way in."
        };
      } else if (score <= 6) {
        verdict = {
          cls: "is-warn", stamp: "Waitlisted",
          title: name + ", you have been placed on the waitlist.",
          body: "You have also been placed on the Skinwalker List. Please report for further observation in Natural & Unnatural Body Language Study."
        };
      } else {
        verdict = {
          cls: "is-bad", stamp: "Flagged",
          title: name + ", your application has been flagged.",
          body: "A search party has been dispatched to your location. Please remain where you are, and do not open the door for anyone who sounds like family."
        };
      }

      stamp.className = "stamp " + verdict.cls;
      stamp.textContent = verdict.stamp;
      resultTitle.textContent = verdict.title;
      resultBody.textContent = verdict.body;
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
