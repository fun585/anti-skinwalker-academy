/* Anti-Skinwalker Academy — campus scripts */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SVG_NS = "http://www.w3.org/2000/svg";

  // Small seeded random generator so the forest looks the same on every visit.
  function seeded(seed) {
    return function () {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  }
  function between(rand, min, max) { return min + rand() * (max - min); }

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
    "No whistling on campus after 6:40 p.m. Violators will be placed on the Skinwalker List.",
    "Closed-toed shoes must be worn at all times. The tile has been freshly shined.",
    "If you hear your name called from the treeline, do not answer. It is not your mother.",
    "Doors open at 6:45 p.m. Dismissal at sunrise. Leaving early is at your own risk.",
    "Racing time requirements have been posted in the gym.",
    "Lunch remains optional.",
    "Off-task students: the perimeter salt supply has been restocked."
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

  /* ---------- Night sky ---------- */
  var stars = document.querySelector(".stars");
  if (stars) {
    var sr = seeded(1579);
    for (var i = 0; i < 110; i++) {
      var s = document.createElement("span");
      var size = sr() < 0.12 ? 2 : 1;
      s.style.left = (sr() * 100).toFixed(2) + "%";
      s.style.top = (sr() * 62).toFixed(2) + "%";
      s.style.width = s.style.height = size + "px";
      s.style.opacity = (0.3 + sr() * 0.7).toFixed(2);
      s.style.animationDelay = (sr() * 6).toFixed(2) + "s";
      s.style.animationDuration = (3 + sr() * 4).toFixed(2) + "s";
      stars.appendChild(s);
    }
  }

  /* ---------- The treeline (and what lives in it) ---------- */
  var treeline = document.querySelector(".treeline");
  var eyeGroups = [];
  if (treeline) {
    var W = 1440, H = 300, BASE = 304;
    var tr = seeded(42);

    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("preserveAspectRatio", "xMidYMax slice");
    svg.setAttribute("focusable", "false");
    svg.innerHTML =
      '<defs><filter id="eye-glow" x="-100%" y="-200%" width="300%" height="500%">' +
      '<feGaussianBlur stdDeviation="1.8" result="b"/>' +
      '<feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>' +
      "</filter></defs>";

    function pinePoints(x, h, w) {
      var tiers = 5, step = h / tiers, left = [], right = [];
      for (var k = 0; k < tiers; k++) {
        var y = BASE - k * step;
        var half = w * (1 - (k / tiers) * 0.78);
        var jag = between(tr, 0.3, 0.45);
        left.push([x - half, y], [x - half * jag, y - step * 0.5]);
        right.push([x + half, y], [x + half * jag, y - step * 0.5]);
      }
      var pts = left.concat([[x, BASE - h]], right.reverse());
      return pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
    }

    function layer(fill, stepMin, stepMax, hMin, hMax, wMin, wMax) {
      var g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("fill", fill);
      var trees = [];
      for (var x = -30; x < W + 40; x += between(tr, stepMin, stepMax)) {
        var h = between(tr, hMin, hMax), w = between(tr, wMin, wMax);
        var poly = document.createElementNS(SVG_NS, "polygon");
        poly.setAttribute("points", pinePoints(x, h, w));
        g.appendChild(poly);
        trees.push({ x: x, h: h, w: w });
      }
      return { g: g, trees: trees };
    }

    var back = layer("#0e1712", 30, 54, 150, 255, 24, 40);
    var front = layer("#040605", 70, 130, 95, 205, 32, 54);

    // Ground
    var ground = document.createElementNS(SVG_NS, "rect");
    ground.setAttribute("x", "0");
    ground.setAttribute("y", String(H - 14));
    ground.setAttribute("width", String(W));
    ground.setAttribute("height", "14");
    ground.setAttribute("fill", "#040605");

    // Eyes go in the gaps of the front row, so they read against the back trees.
    function coveredByFront(x, y) {
      return front.trees.some(function (t) {
        var rise = BASE - y;
        if (rise > t.h) return false;
        var half = t.w * (1 - (rise / t.h)) + 12;
        return Math.abs(x - t.x) < half;
      });
    }
    var eyeLayer = document.createElementNS(SVG_NS, "g");
    eyeLayer.setAttribute("filter", "url(#eye-glow)");
    var placed = [], attempts = 0;
    while (placed.length < 9 && attempts < 600) {
      attempts++;
      var ex = between(tr, 40, W - 40);
      var ey = between(tr, 222, 266);
      if (coveredByFront(ex, ey)) continue;
      if (placed.some(function (p) { return Math.abs(p[0] - ex) < 70; })) continue;
      placed.push([ex, ey]);
      var pair = document.createElementNS(SVG_NS, "g");
      pair.setAttribute("class", "eyes");
      pair.setAttribute("fill", tr() < 0.3 ? "#f2de8c" : "#ff4b3a");
      var gap = between(tr, 5, 7.5), rx = between(tr, 2.4, 3.3);
      [-1, 1].forEach(function (side) {
        var e = document.createElementNS(SVG_NS, "ellipse");
        e.setAttribute("cx", (ex + side * gap).toFixed(1));
        e.setAttribute("cy", ey.toFixed(1));
        e.setAttribute("rx", rx.toFixed(1));
        e.setAttribute("ry", (rx * 0.62).toFixed(1));
        pair.appendChild(e);
      });
      pair.style.setProperty("--dur", between(tr, 11, 19).toFixed(1) + "s");
      pair.style.setProperty("--delay", (-between(tr, 0, 18)).toFixed(1) + "s");
      eyeLayer.appendChild(pair);
      eyeGroups.push(pair);
    }

    svg.appendChild(back.g);
    svg.appendChild(eyeLayer);
    svg.appendChild(front.g);
    svg.appendChild(ground);
    treeline.appendChild(svg);

    // They don't like being looked at.
    var hero = document.querySelector(".hero");
    var pointer = null, ticking = false;
    function checkShy() {
      ticking = false;
      eyeGroups.forEach(function (g) {
        var r = g.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var near = pointer && Math.hypot(pointer[0] - cx, pointer[1] - cy) < 110;
        g.classList.toggle("is-shy", !!near);
      });
    }
    if (hero) {
      hero.addEventListener("pointermove", function (e) {
        pointer = [e.clientX, e.clientY];
        if (!ticking) { ticking = true; requestAnimationFrame(checkShy); }
      });
      hero.addEventListener("pointerleave", function () {
        pointer = null;
        requestAnimationFrame(checkShy);
      });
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
