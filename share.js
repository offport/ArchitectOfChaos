/* The Architect of Chaos — a link and a QR code for any page of the site.
   The code is drawn the same way as the site's own (qr/): the mark behind, the data as small grey dots,
   the three corner squares solid. Needs mark.js loaded first.
   AOCShare.block(url, label) returns the block's HTML; AOCShare.wire(scope) makes its Copy button work.
   A page that stands on its own (exhibits, comics) loads this file with data-auto and gets the block
   for its own address at its end. */
(function (root) {
  "use strict";

  /* ---------- QR encoding: byte mode, error correction level H ---------- */
  var ECC = [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30];
  var BLK = [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81];

  function rawModules(v) {
    var r = (16 * v + 128) * v + 64;
    if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
    return r;
  }
  function dataWords(v) { return Math.floor(rawModules(v) / 8) - ECC[v] * BLK[v]; }
  function alignAt(v) {
    if (v === 1) return [];
    var n = Math.floor(v / 7) + 2, step = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, out = [6], p;
    for (p = v * 4 + 10; out.length < n; p -= step) out.splice(1, 0, p);
    return out;
  }
  function utf8(s) {
    s = unescape(encodeURIComponent(s));
    var b = [], i; for (i = 0; i < s.length; i++) b.push(s.charCodeAt(i));
    return b;
  }
  // Reed-Solomon over GF(256), polynomial 0x11D
  function mul(x, y) { var z = 0, i; for (i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
  function divisor(deg) {
    var r = [], i, j, k = 1;
    for (i = 0; i < deg - 1; i++) r.push(0);
    r.push(1);
    for (i = 0; i < deg; i++) {
      for (j = 0; j < deg; j++) { r[j] = mul(r[j], k); if (j + 1 < deg) r[j] ^= r[j + 1]; }
      k = mul(k, 2);
    }
    return r;
  }
  function remainder(data, div) {
    var r = div.map(function () { return 0; });
    data.forEach(function (b) {
      var f = b ^ r.shift(); r.push(0);
      div.forEach(function (c, i) { r[i] ^= mul(c, f); });
    });
    return r;
  }

  // text -> { size, dark[y][x], fn[y][x] (finder, timing and the other fixed parts), align: [centres] }
  function matrix(text, minVer) {
    var bytes = utf8(text), v, i, j, x, y;
    for (v = minVer || 1; v <= 40; v++) if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= dataWords(v) * 8) break;
    if (v > 40) throw new Error("Too long for a QR code");
    var cap = dataWords(v) * 8, bits = [];
    function put(val, len) { for (var k = len - 1; k >= 0; k--) bits.push((val >>> k) & 1); }
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16);
    bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, cap - bits.length));
    put(0, (8 - bits.length % 8) % 8);
    for (i = 0xEC; bits.length < cap; i ^= 0xEC ^ 0x11) put(i, 8);
    var words = [];
    for (i = 0; i < bits.length; i += 8) { var w = 0; for (j = 0; j < 8; j++) w = (w << 1) | bits[i + j]; words.push(w); }

    // split into blocks, add error correction, interleave
    var nb = BLK[v], el = ECC[v], rawW = Math.floor(rawModules(v) / 8), nShort = nb - rawW % nb, shortLen = Math.floor(rawW / nb);
    var div = divisor(el), blocks = [], k = 0;
    for (i = 0; i < nb; i++) {
      var d = words.slice(k, k + shortLen - el + (i < nShort ? 0 : 1)); k += d.length;
      var e = remainder(d, div);
      if (i < nShort) d.push(0);
      blocks.push(d.concat(e));
    }
    var all = [];
    for (i = 0; i < blocks[0].length; i++) blocks.forEach(function (b, bi) { if (i !== shortLen - el || bi >= nShort) all.push(b[i]); });

    var size = v * 4 + 17, dark = [], fn = [];
    for (y = 0; y < size; y++) { dark.push([]); fn.push([]); for (x = 0; x < size; x++) { dark[y].push(false); fn[y].push(false); } }
    function set(x, y, on) { dark[y][x] = !!on; fn[y][x] = true; }
    for (i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    function finder(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var dist = Math.max(Math.abs(dx), Math.abs(dy)), xx = cx + dx, yy = cy + dy;
        if (xx >= 0 && xx < size && yy >= 0 && yy < size) set(xx, yy, dist !== 2 && dist !== 4);
      }
    }
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    var ap = alignAt(v), n = ap.length, centres = [];
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue;
      centres.push([ap[i], ap[j]]);
      for (y = -2; y <= 2; y++) for (x = -2; x <= 2; x++) set(ap[i] + x, ap[j] + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
    }
    function format(mask) {
      var data = (2 << 3) | mask, rem = data, b, t;   // 2 = level H
      for (t = 0; t < 10; t++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      b = ((data << 10) | rem) ^ 0x5412;
      function bit(t) { return (b >>> t) & 1; }
      for (t = 0; t <= 5; t++) set(8, t, bit(t));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (t = 9; t < 15; t++) set(14 - t, 8, bit(t));
      for (t = 0; t < 8; t++) set(size - 1 - t, 8, bit(t));
      for (t = 8; t < 15; t++) set(8, size - 15 + t, bit(t));
      set(8, size - 8, 1);
    }
    format(0);
    if (v >= 7) {
      var rem = v;
      for (i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
      var vb = (v << 12) | rem;
      for (i = 0; i < 18; i++) { var a = size - 11 + i % 3, b2 = Math.floor(i / 3), on = (vb >>> i) & 1; set(a, b2, on); set(b2, a, on); }
    }
    // data, in the zigzag from the bottom right
    k = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
        x = right - j; y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
        if (!fn[y][x] && k < all.length * 8) { dark[y][x] = ((all[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++; }
      }
    }
    function flip(m) {
      for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
        if (fn[y][x]) continue;
        var inv = m === 0 ? (x + y) % 2 === 0 : m === 1 ? y % 2 === 0 : m === 2 ? x % 3 === 0 : m === 3 ? (x + y) % 3 === 0 :
          m === 4 ? (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0 : m === 5 ? x * y % 2 + x * y % 3 === 0 :
          m === 6 ? (x * y % 2 + x * y % 3) % 2 === 0 : ((x + y) % 2 + x * y % 3) % 2 === 0;
        if (inv) dark[y][x] = !dark[y][x];
      }
    }
    function penalty() {
      var p = 0, x, y, run, c, total = 0, line, pass;
      for (pass = 0; pass < 2; pass++) for (y = 0; y < size; y++) {
        line = "";
        for (x = 0, run = 0, c = null; x < size; x++) {
          var m = pass ? dark[x][y] : dark[y][x];
          line += m ? "1" : "0";
          if (m === c) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else { c = m; run = 1; }
        }
        line = "0000" + line + "0000";
        for (x = 0; x + 11 <= line.length; x++) { var s = line.substr(x, 11); if (s === "10111010000" || s === "00001011101") p += 40; }
      }
      for (y = 0; y < size - 1; y++) for (x = 0; x < size - 1; x++) {
        c = dark[y][x];
        if (c === dark[y][x + 1] && c === dark[y + 1][x] && c === dark[y + 1][x + 1]) p += 3;
      }
      for (y = 0; y < size; y++) for (x = 0; x < size; x++) if (dark[y][x]) total++;
      return p + Math.floor(Math.abs(total * 20 - size * size * 10) / (size * size)) * 10;
    }
    var best = 0, low = Infinity;
    for (i = 0; i < 8; i++) { flip(i); format(i); var pn = penalty(); if (pn < low) { low = pn; best = i; } flip(i); }
    flip(best); format(best);
    return { size: size, dark: dark, fn: fn, align: centres, version: v };
  }

  /* ---------- drawing ---------- */
  var INK = "#eceae6", DOT = "#c4c1bb", BG = "#0a0a0b";
  function f(n) { return n.toFixed(2); }
  function qr(url) {
    var q = matrix(url, 8), n = q.size, u = 380 / n, o = 10, x, y, d = "", s;
    function inFinder(x, y) { return (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8); }
    function inAlign(x, y) { return q.align.some(function (c) { return Math.abs(c[0] - x) <= 2 && Math.abs(c[1] - y) <= 2; }); }
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      if (!q.dark[y][x] || inFinder(x, y) || inAlign(x, y)) continue;
      d += "M" + f(o + (x + 0.25) * u) + " " + f(o + (y + 0.25) * u) + "h" + f(u / 2) + "v" + f(u / 2) + "h-" + f(u / 2) + "z";
    }
    var mark = root.AOCMark ? root.AOCMark.build({ fixed: true }).replace(/^<svg /, '<svg x="0" y="0" width="400" height="400" ') : "";
    s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -24 448 448" role="img" aria-label="QR code that opens this page">' +
      '<rect x="-24" y="-24" width="448" height="448" fill="' + BG + '"/>' + mark +
      '<path d="' + d + '" fill="' + DOT + '"/>';
    q.align.forEach(function (c) {
      s += '<rect x="' + f(o + (c[0] - 1.5) * u) + '" y="' + f(o + (c[1] - 1.5) * u) + '" width="' + f(4 * u) + '" height="' + f(4 * u) + '" fill="none" stroke="' + INK + '" stroke-width="' + f(0.35 * u) + '"/>' +
        '<rect x="' + f(o + (c[0] + 0.2) * u) + '" y="' + f(o + (c[1] + 0.2) * u) + '" width="' + f(0.6 * u) + '" height="' + f(0.6 * u) + '" fill="' + INK + '"/>';
    });
    [[0, 0], [n - 7, 0], [0, n - 7]].forEach(function (c) {
      var X = o + c[0] * u, Y = o + c[1] * u;
      s += '<path fill-rule="evenodd" fill="' + INK + '" d="M' + f(X) + " " + f(Y) + "h" + f(7 * u) + "v" + f(7 * u) + "h-" + f(7 * u) + "zM" + f(X + u) + " " + f(Y + u) + "v" + f(5 * u) + "h" + f(5 * u) + "v-" + f(5 * u) + 'z"/>' +
        '<rect x="' + f(X + 2 * u) + '" y="' + f(Y + 2 * u) + '" width="' + f(3 * u) + '" height="' + f(3 * u) + '" fill="' + INK + '"/>';
    });
    return s + "</svg>";
  }

  /* ---------- addresses ---------- */
  var HOME = "https://offport.github.io/ArchitectOfChaos/";
  var me = document.currentScript, here = me ? new URL(".", me.src).href : "";
  // on the live site the address is the real one; from a local copy it is the published one
  var base = /^https:/.test(here) && !/^https:\/\/(localhost|127\.|\[::1\])/.test(here) ? here : HOME;
  function url(rel) { return base + String(rel || "").replace(/^\/+/, ""); }

  /* ---------- the block ---------- */
  var CSS = ".aoc-share{display:flex;flex-wrap:wrap;align-items:center;gap:22px;margin:40px 0 0;padding:22px 0 0;border-top:1px solid var(--line,#3b3936);font-family:var(--mono,ui-monospace,Consolas,monospace);text-align:left}" +
    ".aoc-share-qr{flex:0 0 auto;width:min(260px,100%);margin:0;border:1px solid var(--line,#3b3936);line-height:0}" +
    ".aoc-share-qr svg{display:block;width:100%;height:auto}" +
    ".aoc-share-t{flex:1 1 220px;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:10px}" +
    ".aoc-share-k{font-size:10.5px;line-height:1.4;font-weight:500;letter-spacing:.16em;text-transform:uppercase;color:var(--dim,#8f8c87)}" +
    ".aoc-share-t a{font-size:13px;line-height:1.5;color:var(--ink,#eceae6);overflow-wrap:anywhere;text-decoration:underline;text-decoration-color:var(--red,#f01818);text-underline-offset:4px}" +
    ".aoc-share-t a:hover{color:var(--red,#f01818)}" +
    ".aoc-share-t button{font:inherit;font-size:10.5px;font-weight:500;letter-spacing:.14em;text-transform:uppercase;line-height:1.4;padding:6px 10px;color:var(--ink,#eceae6);background:transparent;border:1px solid var(--line,#3b3936);border-radius:0;cursor:pointer}" +
    ".aoc-share-t button:hover,.aoc-share-t button:focus-visible{color:var(--red,#f01818);border-color:var(--red,#f01818)}" +
    "@media print{.aoc-share-t button{display:none}}";
  function style() {
    if (document.getElementById("aoc-share-css")) return;
    var el = document.createElement("style"); el.id = "aoc-share-css"; el.textContent = CSS;
    document.head.appendChild(el);
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function block(u, label) {
    style();
    var code = "";
    try { code = "<div class='aoc-share-qr'>" + qr(u) + "</div>"; } catch (e) {}
    return "<aside class='aoc-share' aria-label='" + esc(label || "Share this page") + "'>" + code +
      "<div class='aoc-share-t'><span class='aoc-share-k'>" + esc(label || "Share this page") + "</span>" +
      "<a href='" + esc(u) + "'>" + esc(u.replace(/^https?:\/\//, "")) + "</a>" +
      "<button type='button' data-copy='" + esc(u) + "'>Copy link</button></div></aside>";
  }
  function wire(scope) {
    Array.prototype.forEach.call((scope || document).querySelectorAll(".aoc-share button[data-copy]"), function (b) {
      b.addEventListener("click", function () {
        var u = b.getAttribute("data-copy"), done = function (ok) {
          b.textContent = ok ? "Copied" : "Copy failed";
          setTimeout(function () { b.textContent = "Copy link"; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { done(true); }, function () { done(false); });
        else {
          var t = document.createElement("textarea"), ok = false;
          t.value = u; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
          try { ok = document.execCommand("copy"); } catch (e) {}
          document.body.removeChild(t); done(ok);
        }
      });
    });
  }

  root.AOCShare = { matrix: matrix, qr: qr, url: url, block: block, wire: wire };

  /* a page of its own: the block goes at the end, after its footer */
  if (me && me.hasAttribute("data-auto")) {
    var go = function () {
      var page = location.href.split(/[?#]/)[0], rel = here && page.indexOf(here) === 0 ? page.slice(here.length) : "";
      var box = document.createElement("div");
      box.innerHTML = block(url(rel), me.getAttribute("data-label") || "Share this page");
      var el = box.firstChild, foot = document.querySelector("footer");
      if (foot) foot.parentNode.insertBefore(el, foot.nextSibling); else (document.querySelector("main,.wrap") || document.body).appendChild(el);
      wire(el);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
  }
})(window);
