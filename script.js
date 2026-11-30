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

  /* ---------- Clouds (resting spots for reduced motion) ---------- */
  document.querySelectorAll(".cloud").forEach(function (c, i) {
    c.style.setProperty("--rest-x", (8 + i * 22) + "vw");
  });

  /* ---------- Butterflies ---------- */
  var bfLayer = document.querySelector(".butterflies");
  var palettes = [
    ["#ff7eb6", "#ffd36e"], ["#5fb8ff", "#b8f2e6"], ["#ffa53d", "#ff6f61"],
    ["#b38cff", "#ffe066"], ["#7ed957", "#5ec2b7"], ["#ff8fa3", "#ffd6a5"],
    ["#4dd4c6", "#fff3a3"]
  ];
  function rnd(min, max) { return min + Math.random() * (max - min); }
  function makeButterfly(left, top, free) {
    var b = document.createElement("div");
    var p = palettes[Math.floor(Math.random() * palettes.length)];
    b.className = "butterfly" + (free ? " is-free" : "");
    b.style.left = left;
    b.style.top = top;
    b.style.setProperty("--c1", p[0]);
    b.style.setProperty("--c2", p[1]);
    b.style.setProperty("--s", rnd(0.8, 1.25).toFixed(2));
    ["1", "2", "3", "4"].forEach(function (n) {
      b.style.setProperty("--dx" + n, Math.round(rnd(-120, 120)) + "px");
      b.style.setProperty("--dy" + n, Math.round(rnd(-90, 90)) + "px");
    });
    b.style.setProperty("--dur", rnd(12, 22).toFixed(1) + "s");
    b.style.setProperty("--delay", (-rnd(0, 20)).toFixed(1) + "s");
    b.innerHTML = '<div class="bf-bob"><div class="bf"><span class="wing wing-l"></span><span class="wing wing-r"></span><span class="bf-body"></span></div></div>';
    // Each wing flaps at a slightly different speed.
    var flap = rnd(0.18, 0.3).toFixed(2) + "s";
    b.querySelectorAll(".wing").forEach(function (w) { w.style.animationDuration = flap; });
    bfLayer.appendChild(b);
    if (free) b.addEventListener("animationend", function () { b.remove(); });
    return b;
  }
  if (bfLayer) {
    // On phones the text fills the sky, so butterflies keep to the sun and the rainbow.
    var narrow = window.matchMedia("(max-width: 600px)").matches;
    for (var bi = 0; bi < (narrow ? 5 : 9); bi++) {
      var bfTop = narrow ? (bi % 2 ? rnd(2, 9) : rnd(80, 90)) : rnd(10, 62);
      var bfEl = makeButterfly(rnd(narrow ? 62 : 54, 94).toFixed(1) + "%", bfTop.toFixed(1) + "%");
      if (narrow) {
        ["1", "2", "3", "4"].forEach(function (n) {
          bfEl.style.setProperty("--dx" + n, Math.round(rnd(-50, 30)) + "px");
          bfEl.style.setProperty("--dy" + n, Math.round(rnd(-20, 20)) + "px");
        });
      }
    }
    // Click anywhere in the sky to release another butterfly.
    var heroEl = document.querySelector(".hero");
    if (heroEl && !reduceMotion) {
      heroEl.addEventListener("click", function (e) {
        if (e.target.closest("a, button")) return;
        var r = heroEl.getBoundingClientRect();
        makeButterfly((e.clientX - r.left) + "px", (e.clientY - r.top) + "px", true);
      });
    }
  }

  /* ---------- Sunset stars ---------- */
  var stars = document.querySelector(".sunset-stars");
  if (stars) {
    var sr = seeded(1579);
    for (var i = 0; i < 90; i++) {
      var s = document.createElement("span");
      var size = sr() < 0.12 ? 2 : 1;
      s.style.left = (sr() * 100).toFixed(2) + "%";
      s.style.top = (58 + sr() * 34).toFixed(2) + "%";
      s.style.width = s.style.height = size + "px";
      s.style.opacity = (0.3 + sr() * 0.7).toFixed(2);
      s.style.animationDelay = (sr() * 6).toFixed(2) + "s";
      s.style.animationDuration = (3 + sr() * 4).toFixed(2) + "s";
      stars.appendChild(s);
    }
  }

  /* ---------- Sunset progress + day/night header ---------- */
  var sunsetEl = document.getElementById("sunset");
  var headerEl = document.querySelector(".site-header");
  var scrollQueued = false;
  function onScroll() {
    scrollQueued = false;
    var vh = window.innerHeight;
    if (headerEl) {
      var max = document.documentElement.scrollHeight - vh;
      headerEl.style.setProperty("--progress", max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : "0");
    }
    if (sunsetEl) {
      var r = sunsetEl.getBoundingClientRect();
      var p = (vh - r.top) / (r.height + vh);
      p = Math.min(1, Math.max(0, p));
      sunsetEl.style.setProperty("--p", p.toFixed(3));
      if (headerEl) {
        // Night once the dark lower part of the sunset reaches the header.
        var nightLine = r.top + r.height * 0.6;
        headerEl.classList.toggle("is-night", nightLine <= headerEl.offsetHeight);
      }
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

  /* ---------- Camera 04 keeps recording ---------- */
  var camTimes = document.querySelectorAll("[data-cctv-time]");
  if (camTimes.length) {
    var two = function (n) { return String(n).padStart(2, "0"); };
    var tickCam = function () {
      var d = new Date();
      var stamp = d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()) +
        " " + two(d.getHours()) + ":" + two(d.getMinutes()) + ":" + two(d.getSeconds());
      camTimes.forEach(function (el) { el.textContent = stamp; });
    };
    tickCam();
    setInterval(tickCam, 1000);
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
      ".bright-stats > div", ".pillar", ".voice", ".award",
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
      t.style.setProperty("--rd", ((i % 6) * 0.07).toFixed(2) + "s");
      revealIO.observe(t);
    });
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

      // Restart the stamp animation on every submission.
      stamp.className = "";
      void stamp.offsetWidth;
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
