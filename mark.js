/* The Architect of Chaos — the mark, drawn in code.
   A Lorenz attractor (the chaos) in red neon, a drafting compass standing as the
   letter A (the architect) in white, inside a watch-style dial of minute ticks, held by corner brackets.
   One source for the hero, the brand chip, the favicon and the app icons
   (tools/build_icons.mjs renders the static files from this same function). */
(function (root) {
  "use strict";

  var CACHE = {};
  // Integrate the Lorenz system (sigma 10, rho 28, beta 8/3) and project x against z.
  function points(n) {
    if (CACHE[n]) return CACHE[n];
    var x = 0.1, y = 0, z = 0, dt = 0.005, out = [], i, k;
    function step() {
      var dx = 10 * (y - x), dy = x * (28 - z) - y, dz = x * y - (8 / 3) * z;
      var mx = x + dx * dt / 2, my = y + dy * dt / 2, mz = z + dz * dt / 2;
      x += 10 * (my - mx) * dt; y += (mx * (28 - mz) - my) * dt; z += (mx * my - (8 / 3) * mz) * dt;
    }
    for (i = 0; i < 1200; i++) step();           // let it settle onto the attractor
    for (i = 0; i < n; i++) { step(); out.push([200 + x * 6.1, 326 - z * 5.1]); }
    CACHE[n] = out;
    return out;
  }

  var CSS_VARS = { ink: "var(--ink)", red: "var(--red)", dim: "var(--dim)", line: "var(--line)", bg: "var(--bg)", hot: "var(--hot)" };
  var FIXED = { ink: "#eceae6", red: "#f01818", dim: "#8f8c87", line: "#3b3936", bg: "#0a0a0b", hot: "#ffe9e4" };
  var uid = 0;

  /* opts: frame (brackets, the ticked dial, grid), brackets (false = the dial without the corner brackets),
     text (wordmark + numeral), w (stroke weight
     multiplier for small sizes), n (trajectory points), bg (paint the ground),
     glow, pad (extra margin, for maskable icons), fixed (literal colours, for files),
     animate (trace the attractor in on load), red (false = leave out the red: the attractor and
     the two side squares, keeping the dial and the compass). */
  function build(o) {
    o = o || {};
    var c = o.fixed ? FIXED : CSS_VARS, w = o.w || 1, n = o.n || 9000;
    var frame = o.frame !== false, glow = o.glow !== false, red = o.red !== false, id = "aocm" + (++uid);
    var pts = points(n), per = Math.max(40, Math.round(n / 90)), chunks = "", i, j;
    for (i = 0, j = 0; i < pts.length - 1; i += per, j++) {
      var seg = pts.slice(i, i + per + 1).map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); });
      chunks += '<path' + (o.animate ? ' class="lz" style="--i:' + j + '"' : '') + ' d="M' + seg.join("L") + '"/>';
    }
    var box = frame ? [0, 0, 400, 400] : [58, 50, 284, 300];
    var pad = o.pad || 0;
    var vb = [box[0] - pad, box[1] - pad, box[2] + 2 * pad, box[3] + 2 * pad];
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.join(" ") + '"' + (o.fixed ? ' font-family="\'JetBrains Mono\',Consolas,monospace"' : '') + ' aria-hidden="true">';
    s += '<defs>' +
      '<filter id="' + id + 'r" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="' + (2.4 * Math.sqrt(w)).toFixed(1) + '" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="' + id + 'w" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="' + (3 * Math.sqrt(w)).toFixed(1) + '" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<g id="' + id + 'p" fill="none" stroke-linejoin="round" stroke-linecap="round">' + chunks + '</g></defs>';
    if (o.bg) s += '<rect x="' + vb[0] + '" y="' + vb[1] + '" width="' + vb[2] + '" height="' + vb[3] + '" fill="' + c.bg + '"/>';

    if (frame) {
      // the dial: a ring with minute ticks (longer every five), over a faint grid
      var g = "", t = "", a, R = 162, d, h;
      for (i = -3; i <= 3; i++) {
        d = i * 39.5; h = Math.sqrt((R - 8) * (R - 8) - d * d).toFixed(1);
        g += "M" + (200 + d) + " " + (200 - h) + "v" + (2 * h) + "M" + (200 - h) + " " + (200 + d) + "h" + (2 * h);
      }
      for (i = 0; i < 60; i++) {
        a = i * Math.PI / 30; var r2 = R - (i % 5 ? 5 : 10), cs = Math.cos(a), sn = Math.sin(a);
        t += "M" + (200 + R * cs).toFixed(1) + " " + (200 + R * sn).toFixed(1) + "L" + (200 + r2 * cs).toFixed(1) + " " + (200 + r2 * sn).toFixed(1);
      }
      s += '<g fill="none" stroke="' + c.line + '" stroke-width=".6" opacity=".55"><path d="' + g + '"/><circle cx="200" cy="200" r="52"/><circle cx="200" cy="200" r="104"/></g>';
      s += '<circle cx="200" cy="200" r="' + R + '" fill="none" stroke="' + c.dim + '" stroke-width="' + (0.9 * w).toFixed(2) + '"/>';
      // the outer ring: the band between the two circles carries the lettering
      s += '<circle cx="200" cy="200" r="194" fill="none" stroke="' + c.dim + '" stroke-width="' + (1.2 * w).toFixed(2) + '"/>';
      s += '<path d="' + t + '" stroke="' + c.dim + '" stroke-width="' + (0.9 * w).toFixed(2) + '" fill="none"/>';
      // corner brackets (brackets:false leaves just the round emblem, for small marks)
      if (o.brackets !== false) s += '<path d="M6 36V6H36M364 6H394V36M394 364V394H364M36 394H6V364" stroke="' + c.dim + '" stroke-width="' + (1.5 * w).toFixed(2) + '" fill="none"/>';
      if (red) s += '<g fill="' + c.red + '"' + (glow ? ' filter="url(#' + id + 'r)"' : '') + '><rect x="16" y="196.5" width="7" height="7"/><rect x="377" y="196.5" width="7" height="7"/></g>';
    }

    // the attractor: many short strokes so the dense core builds up brightness
    if (red) s += '<g class="mk-lz"' + (glow ? ' filter="url(#' + id + 'r)"' : '') + '>' +
      '<use href="#' + id + 'p" stroke="' + c.red + '" stroke-width="' + (0.6 * w).toFixed(2) + '" stroke-opacity="' + (w > 3 ? 0.75 : 0.6) + '"/></g>';
    if (red) s += '<use class="mk-hot" href="#' + id + 'p" stroke="' + c.hot + '" stroke-width="' + (0.9 * w).toFixed(2) + '" stroke-opacity=".06"/>';

    // the compass that reads as an A
    var lw = (1.7 * w).toFixed(2), ps = 9 + 4 * w, ar = 5 + 2.2 * w;
    s += '<g class="mk-a" fill="none" stroke="' + c.ink + '" stroke-linecap="round" stroke-linejoin="round"' + (glow ? ' filter="url(#' + id + 'w)"' : '') + '>' +
      '<path stroke-width="' + lw + '" d="M200 64 126 328M200 64 274 328"/>' +
      '<path stroke-width="' + lw + '" d="M' + (126 - ar * 0.2).toFixed(1) + ' ' + (328 - ar * 1.9).toFixed(1) + ' 126 328 ' + (126 + ar * 1.25).toFixed(1) + ' ' + (328 - ar * 1.5).toFixed(1) +
        'M' + (274 + ar * 0.2).toFixed(1) + ' ' + (328 - ar * 1.9).toFixed(1) + ' 274 328 ' + (274 - ar * 1.25).toFixed(1) + ' ' + (328 - ar * 1.5).toFixed(1) + '"/>' +
      '<path stroke-width="' + (1.1 * w).toFixed(2) + '" d="M134 260Q200 296 266 260"/>';
    if (frame) {
      var tk = "";
      for (i = 1; i < 12; i++) {           // ticks along the arc
        var u = i / 12, qx = (1 - u) * (1 - u) * 134 + 2 * u * (1 - u) * 200 + u * u * 266, qy = (1 - u) * (1 - u) * 260 + 2 * u * (1 - u) * 296 + u * u * 260;
        tk += "M" + qx.toFixed(1) + " " + qy.toFixed(1) + "v-" + (i % 3 ? 3 : 6);
      }
      s += '<path stroke-width=".8" d="' + tk + '"/>';
    }
    s += '<rect x="' + (200 - ps / 2) + '" y="' + (64 - ps / 2) + '" width="' + ps + '" height="' + ps + '" fill="' + c.ink + '" stroke="none"/></g>';

    if (frame && o.text !== false) {
      // lettering set on arcs between the two circles: name over the top, numeral under
      s += '<path id="' + id + 't" d="M27.5 200A172.5 172.5 0 0 1 372.5 200" fill="none"/><path id="' + id + 'b" d="M17.5 200A182.5 182.5 0 0 0 382.5 200" fill="none"/>';
      s += '<text font-size="15.5" font-weight="500" letter-spacing="8.5" fill="' + c.ink + '" text-anchor="middle"><textPath href="#' + id + 't" startOffset="50%">THE ARCHITECT OF CHAOS</textPath></text>';
      s += '<text font-size="12.5" letter-spacing="9" fill="' + c.dim + '" text-anchor="middle"><textPath href="#' + id + 'b" startOffset="50%">CCCLXIX</textPath></text>';
    }
    return s + "</svg>";
  }

  // A white square that keeps riding the attractor: the system never repeats itself.
  function trace(host) {
    var svg = host && host.querySelector("svg");
    if (!svg || !window.requestAnimationFrame) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var pts = points(9000), i = 0, raf = null, seen = true;
    var r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    r.setAttribute("width", 5); r.setAttribute("height", 5); r.setAttribute("class", "mk-dot");
    svg.appendChild(r);
    function tick() {
      i = (i + 2) % pts.length;
      r.setAttribute("x", (pts[i][0] - 2.5).toFixed(1)); r.setAttribute("y", (pts[i][1] - 2.5).toFixed(1));
      raf = requestAnimationFrame(tick);
    }
    function sync() {
      var on = seen && !document.hidden;
      if (on && raf === null) raf = requestAnimationFrame(tick);
      else if (!on && raf !== null) { cancelAnimationFrame(raf); raf = null; }
    }
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; sync(); }).observe(host);
    document.addEventListener("visibilitychange", sync);
    setTimeout(sync, 2600);              // start once the draw-in has finished
  }

  // The stretch of the trajectory that circles one wing once and then the other once:
  // the two shortest back-to-back stays on either side of the centre line.
  function laps() {
    var pts = points(9000), stays = [], s = 0, i, best = null;
    for (i = 1; i < pts.length; i++) {
      if ((pts[i][0] - 200) * (pts[i - 1][0] - 200) < 0) { if (s) stays.push([s, i]); s = i; }
    }
    for (i = 0; i < stays.length - 1; i++) {
      var len = stays[i + 1][1] - stays[i][0];
      if (!best || len < best[1] - best[0]) best = [stays[i][0], stays[i + 1][1]];
    }
    return best || [0, Math.min(320, pts.length - 1)];
  }

  // The opening: the square runs one lap of each wing, at the same pace as trace() below
  // keeps afterwards (two points a frame), then done() is called.
  function intro(host, done, delay) {
    var svg = host && host.querySelector("svg");
    if (!svg || !window.requestAnimationFrame) { if (done) done(); return; }
    var pts = points(9000), ab = laps(), i = ab[0];
    var r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    r.setAttribute("width", 5); r.setAttribute("height", 5); r.setAttribute("class", "mk-dot");
    function put() { r.setAttribute("x", (pts[i][0] - 2.5).toFixed(1)); r.setAttribute("y", (pts[i][1] - 2.5).toFixed(1)); }
    function tick() {
      i += 4;
      if (i >= ab[1]) { i = ab[1]; put(); if (done) done(); return; }
      put(); requestAnimationFrame(tick);
    }
    setTimeout(function () { put(); svg.appendChild(r); requestAnimationFrame(tick); }, delay || 0);
  }

  var api = { build: build, trace: trace, intro: intro, laps: laps, points: points };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.AOCMark = api;
})(typeof window !== "undefined" ? window : this);
