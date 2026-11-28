/* The hole in the و: finds the thickest point of the letter's loop in the real Aref Ruqaa glyph and
   places a round hole there. Shared by the intro and the logo in the hero. */
(function () {
  var cache = null;
  // find the thickest point of the و's loop in the real glyph, in em units from its origin
  function findLoop() {
    var S = 300, W = 600, H = 600, ox = 150, oy = 430;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    ctx.font = "700 " + S + "px 'Aref Ruqaa'"; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText('و', ox, oy);
    var a = ctx.getImageData(0, 0, W, H).data, D = new Float32Array(W * H);
    var minX = W, maxX = 0, minY = H, maxY = 0, x, y, i;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      i = y * W + x; var inside = a[i * 4 + 3] > 127; D[i] = inside ? 1e9 : 0;
      if (inside) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    }
    if (maxX <= minX) return null;
    var R = Math.SQRT2;
    for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) { i = y * W + x; if (D[i]) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - W] + 1, D[i - W - 1] + R, D[i - W + 1] + R); }
    for (y = H - 2; y > 0; y--) for (x = W - 2; x > 0; x--) { i = y * W + x; if (D[i]) D[i] = Math.min(D[i], D[i + 1] + 1, D[i + W] + 1, D[i + W + 1] + R, D[i + W - 1] + R); }
    var y1 = minY + (maxY - minY) * 0.65, x0 = Math.floor(minX + (maxX - minX) * 0.35), best = 0, bx = 0, by = 0;
    for (y = minY; y < y1; y++) for (x = x0; x <= maxX; x++) { var v = D[y * W + x]; if (v > best) { best = v; bx = x; by = y; } }
    return best ? { ex: (bx - ox) / S, ey: (by - oy) / S, er: best / S } : null;
  }


  function glyph() { return cache || (cache = findLoop()); }
  // row: the line of text; waw: the span round the و; base: an empty inline-block in it (its top is the
  // baseline); hole: an absolutely placed circle inside row
  function place(row, waw, base, hole) {
    var g = glyph(); if (!g) return false;
    var fs = parseFloat(getComputedStyle(row).fontSize);
    var rr = row.getBoundingClientRect(), sr = waw.getBoundingClientRect(), br = base.getBoundingClientRect();
    var k = rr.width / (row.offsetWidth || rr.width) || 1;
    var d = g.er * fs, cx = (sr.left - rr.left) / k + g.ex * fs, cy = (br.top - rr.top) / k + g.ey * fs;
    hole.style.left = (cx - d / 2) + 'px'; hole.style.top = (cy - d / 2) + 'px';
    hole.style.width = d + 'px'; hole.style.height = d + 'px';
    return true;
  }
  function placeAll() {
    document.querySelectorAll('[data-loop-row]').forEach(function (row) {
      var waw = row.querySelector('[data-loop-waw]'), base = row.querySelector('[data-loop-base]'), hole = row.querySelector('[data-loop-hole]');
      if (waw && base && hole && place(row, waw, base, hole)) hole.hidden = false;
    });
  }
  window.ttLoop = { glyph: glyph, place: place, refresh: placeAll };
  function ready() {
    placeAll();
    var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(placeAll, 120); });
  }
  function start() {
    if (document.fonts && document.fonts.load) document.fonts.load("700 100px 'Aref Ruqaa'", 'و').then(ready, ready);
    else ready();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
