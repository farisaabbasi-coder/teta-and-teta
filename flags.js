/* Every "Jordan" and "Egypt" on the page (English and Arabic) is painted in its flag's colours,
   with a red kofeya on Jordan and a tarboosh on Egypt. Runs again after the language switch and when the menu re-renders. */
(function () {
  var EN = /\b(Jordanian|Jordan|Egyptian|Egypt)\b/g;
  var AR = /(^|[\s،,.:·()«»"\-–—&]|و)(الأردنية|الأردني|الأردن|أردنية|أردني|المصرية|المصري|مصرية|مصري|مصر)(?![ء-ي])/g;
  var SKIP = 'script, style, svg, option, textarea, input, select, title, .logo, .tt-bubble, .a11y, .a11y-pill, .flagword, [data-noflag], .intro, .toast, .ttc, .ttc-fab, .pg, .mag-pop, .wx';
  var isJo = function (w) { return /jordan|أردن|الأردن/i.test(w); };

  function wrap(word) {
    var c = isJo(word) ? 'jo' : 'eg';
    var s = document.createElement('span'); s.className = 'flagword flagword--' + c;
    var t = document.createElement('span'); t.className = 'flagword__t';
    var base = document.createElement('span'); base.className = 'flagword__base'; base.setAttribute('aria-hidden', 'true');
    if (c === 'jo') {
      var i = word.search(/o/i);
      if (i >= 0) {
        // English: the "o" becomes the seven-point star (the letter stays in the text for screen readers and copying)
        // the letters around the "o" are painted separately, so no hidden "o" can show through the flag colours (Safari)
        t.classList.add('flagword__t--split'); t.setAttribute('aria-hidden', 'true');
        var pa = document.createElement('span'); pa.className = 'fw-part'; pa.textContent = word.slice(0, i);
        var o = document.createElement('span'); o.className = 'fw-o'; o.style.setProperty('--ow', 'calc(' + (word.charAt(i) === 'O' ? '.78' : '.52') + 'em)');
        var st = document.createElement('span'); st.className = 'fw-star'; o.append(st);
        var pb = document.createElement('span'); pb.className = 'fw-part'; pb.textContent = word.slice(i + 1);
        t.append(pa, o, pb);
        var sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = word;
        s.append(t, sr, base); return s;
      }
      // Arabic: the star sits where the dot of the ن is
      t.textContent = word;
      var st2 = document.createElement('span'); st2.className = 'fw-star fw-star--dot'; st2.setAttribute('aria-hidden', 'true');
      s.append(t, st2, base); return s;
    }
    t.textContent = word;
    var h = document.createElement('span'); h.className = 'flagword__hat'; h.setAttribute('aria-hidden', 'true');
    s.append(t, h, base); return s;
  }
  function processText(node) {
    var txt = node.nodeValue, out = [], last = 0, m, hits = [];
    EN.lastIndex = 0; while ((m = EN.exec(txt))) hits.push([m.index, m[0]]);
    AR.lastIndex = 0; while ((m = AR.exec(txt))) hits.push([m.index + m[1].length, m[2]]);
    if (!hits.length) return;
    hits.sort(function (a, b) { return a[0] - b[0]; });
    var frag = document.createDocumentFragment();
    hits.forEach(function (h) {
      if (h[0] < last) return;
      if (h[0] > last) frag.append(txt.slice(last, h[0]));
      frag.append(wrap(h[1])); last = h[0] + h[1].length;
    });
    if (last < txt.length) frag.append(txt.slice(last));
    node.parentNode.replaceChild(frag, node);
  }
  var busy = false;
  function run() {
    busy = true;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue || !/[A-Za-zء-ي]/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        var p = n.parentElement; if (!p || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
        // flag colours only on big text: on small text the stripes make the word hard to read
        if (parseFloat(getComputedStyle(p).fontSize) < 21) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    var list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(processText);
    fit();
    setTimeout(function () { busy = false; }, 0);
  }
  /* stick each hat or scarf to the real ink of the word's first letter */
  var cv = document.createElement('canvas').getContext('2d');
  function fit() {
    document.querySelectorAll('.flagword').forEach(function (w) {
      var t = w.querySelector('.flagword__t'), base = w.querySelector('.flagword__base'); if (!t || !base) return;
      var cs = getComputedStyle(t), fs = parseFloat(cs.fontSize);
      cv.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var word = t.textContent, first = word.charAt(0), m = cv.measureText(first);
      // Arabic letters change shape when joined; measure the first letter inside the whole word's start
      if (/[\u0621-\u064A]/.test(first)) m = cv.measureText(word.slice(0, 2));
      var asc = m.actualBoundingBoxAscent || fs * .7;
      var baseY = base.offsetTop + base.offsetHeight;
      w.style.setProperty('--ink-top', (baseY - asc) + 'px');
      w.style.setProperty('--base', baseY + 'px');
      w.style.setProperty('--asc', asc + 'px');
      if (t.classList.contains('flagword__t--split')) {
        var tw = t.getBoundingClientRect(), z = tw.width / (t.offsetWidth || tw.width) || 1;
        t.querySelectorAll('.fw-part').forEach(function (p) {
          var pr = p.getBoundingClientRect();
          p.style.backgroundSize = (tw.width / z) + 'px 100%';
          p.style.backgroundPosition = (-(pr.left - tw.left) / z) + 'px 0';
        });
      }
      var dot = w.querySelector('.fw-star--dot');
      if (dot && t.firstChild && t.firstChild.nodeType === 3) {
        var k = word.indexOf('ن');
        if (k >= 0) {
          var rg = document.createRange(); rg.setStart(t.firstChild, k); rg.setEnd(t.firstChild, k + 1);
          var rr = rg.getBoundingClientRect(), wr = w.getBoundingClientRect(), z = wr.width / (w.offsetWidth || wr.width) || 1;
          var last = k === word.length - 1;
          dot.style.left = ((rr.left + rr.width * (last ? .5 : .5) - wr.left) / z) + 'px';
          dot.style.top = (baseY - fs * (last ? .48 : .5)) + 'px';
        }
      }
      w.style.setProperty('--fw', cv.measureText(/[\u0621-\u064A]/.test(first) ? first : first).width + 'px');
    });
  }
  addEventListener('resize', function () { clearTimeout(fit._t); fit._t = setTimeout(fit, 60); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  if (document.fonts) document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', fit);
  var tmr;
  var later = function () { clearTimeout(tmr); tmr = setTimeout(run, 40); };
  new MutationObserver(function () { if (!busy) later(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  new MutationObserver(later).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  run();
})();
