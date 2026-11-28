/* Motion layer: headings that rise word by word, a scroll bar with a running pixel Teta, magnetic buttons,
   press ripples, add-to-basket bursts, a marquee that speeds up with your scroll, a spice trail in the hero,
   plates that spin in, and confetti when an order or booking is done.
   Everything stops under reduced motion (the device setting or the accessibility panel). */
(function () {
  var H = document.documentElement;
  var still = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches || H.classList.contains('arm'); };
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 1. headings rise word by word ---------- */
  var HEADS = 'main h1, main h2';
  function split(h) {
    if (h.dataset.split === H.lang) return;
    // undo an earlier split (the language switch replaces the text anyway)
    var n = 0, lastI = null;
    function walk(node) {
      Array.from(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var parts = c.nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (p, k) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.append(p); return; }
            // punctuation stuck to the word before it (", " "،" ".") stays with that word, so a line never starts with it
            if (k === 0 && lastI && /^[^\p{L}\p{N}]+$/u.test(p)) { lastI.append(p); return; }
            var w = document.createElement('span'); w.className = 'w'; var i = document.createElement('span'); i.className = 'w__i'; i.style.setProperty('--i', n++); i.textContent = p; w.append(i); frag.append(w); lastI = i;
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1) {
          if (c.classList.contains('flagword') || c.classList.contains('w')) {
            var w2 = document.createElement('span'); w2.className = 'w'; var i2 = document.createElement('span'); i2.className = 'w__i'; i2.style.setProperty('--i', n++);
            c.replaceWith(w2); i2.append(c); w2.append(i2); lastI = i2;
          } else walk(c);
        }
      });
    }
    walk(h);
    h.style.setProperty('--words', n);
    h.dataset.split = H.lang;
    h.classList.add('is-split');
  }
  function splitAll() { if (still()) return; document.querySelectorAll(HEADS).forEach(function (h) { if (!h.closest('.pg, .ttc')) split(h); }); }

  /* ---------- 2. scroll progress with a running Teta ---------- */
  var bar = document.createElement('div'); bar.className = 'scrollbar'; bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<span class="scrollbar__fill"></span><canvas class="scrollbar__teta" width="20" height="26"></canvas>';
  (document.querySelector('.nav') || document.body).append(bar);
  var fill = bar.firstChild, tcv = bar.lastChild, tctx = tcv.getContext('2d'), lastY = scrollY, tf = 0, runT = 0, dirBack = false;
  function paintRunner(moving) {
    if (!window.ttSprite) return;
    tctx.clearRect(0, 0, 20, 26); tctx.imageSmoothingEnabled = false;
    var flip = H.dir === 'rtl' ? !dirBack : dirBack;
    tctx.drawImage(window.ttSprite(H.dir === 'rtl' ? 'eg' : 'jo', moving ? 'walk' : 'stand', moving ? tf : 1, flip, 0), 0, 0);
  }
  function progress() {
    var max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    fill.style.transform = 'scaleX(' + p + ')';
    tcv.style.setProperty('--p', p);
    if (scrollY !== lastY) { dirBack = scrollY < lastY; lastY = scrollY; tf++; paintRunner(true); clearTimeout(runT); runT = setTimeout(function () { paintRunner(false); }, 160); }
  }
  addEventListener('scroll', function () { requestAnimationFrame(progress); }, { passive: true });
  setTimeout(function () { paintRunner(false); progress(); }, 300);

  /* ---------- 3. magnetic buttons and press ripples ---------- */
  if (fine) {
    document.addEventListener('pointermove', function (e) {
      if (still()) return;
      var b = e.target.closest && e.target.closest('.btn:not(.btn--sm), .ttc-fab, .add');
      document.querySelectorAll('.is-magnet').forEach(function (x) { if (x !== b) { x.classList.remove('is-magnet'); x.style.translate = ''; } });
      if (!b) return;
      var r = b.getBoundingClientRect(), dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      b.classList.add('is-magnet'); b.style.translate = (dx * 8).toFixed(1) + 'px ' + (dy * 6).toFixed(1) + 'px';
    }, { passive: true });
  }
  document.addEventListener('pointerdown', function (e) {
    if (still()) return;
    var b = e.target.closest && e.target.closest('.btn, .add, .chip, .tab, .qz__opt, .ttc__act, .ttc__chip, .wx__add, .sf__item');
    if (!b) return;
    var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, rp = document.createElement('span');
    rp.className = 'ripple'; rp.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.classList.add('has-ripple'); b.append(rp); setTimeout(function () { rp.remove(); }, 650);
  }, { passive: true });

  /* ---------- 4. bursts: adding to the basket, and confetti ---------- */
  var lastTap = null;
  document.addEventListener('pointerdown', function (e) { lastTap = { x: e.clientX, y: e.clientY, t: Date.now() }; }, { capture: true, passive: true });
  var COLORS = ['#a8492a', '#e2a53a', '#1f4d47', '#d6453b', '#f6d27a', '#4d7a2c'];
  function burst(x, y, n, opts) {
    if (still()) return;
    opts = opts || {};
    for (var i = 0; i < n; i++) {
      var p = document.createElement('span'), a = (opts.up ? -Math.PI / 2 : 0) + (opts.up ? (Math.random() - .5) * 1.6 : Math.random() * Math.PI * 2);
      var d = (opts.far || 60) * (.5 + Math.random()), sz = (opts.size || 8) * (.6 + Math.random() * .8);
      p.className = 'spark' + (Math.random() < .35 ? ' spark--sq' : '');
      p.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + sz + 'px;height:' + sz + 'px;background:' + COLORS[i % COLORS.length];
      document.body.append(p);
      var dx = Math.cos(a) * d, dy = Math.sin(a) * d;
      p.animate([{ transform: 'translate(-50%,-50%) scale(1) rotate(0)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + (dy + (opts.fall || 30)) + 'px)) scale(.3) rotate(' + (Math.random() * 540) + 'deg)', opacity: 0 }],
        { duration: (opts.dur || 650) * (.8 + Math.random() * .5), easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
  }
  function plusOne(x, y, txt) {
    if (still()) return;
    var s = document.createElement('span'); s.className = 'plus1'; s.textContent = txt || '+1'; s.style.left = x + 'px'; s.style.top = y + 'px'; document.body.append(s);
    s.animate([{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-140%) scale(1.15)', opacity: 1, offset: .35 }, { transform: 'translate(-50%,-260%) scale(1)', opacity: 0 }],
      { duration: 900, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = function () { s.remove(); };
  }
  document.addEventListener('tt:add', function () {
    if (!lastTap || Date.now() - lastTap.t > 1500) return;
    burst(lastTap.x, lastTap.y, 12, { far: 46, size: 7, fall: 10 }); plusOne(lastTap.x, lastTap.y - 10);
  });
  function confetti() {
    if (still()) return;
    var w = innerWidth;
    [w * .25, w * .5, w * .75].forEach(function (x, k) { setTimeout(function () { burst(x, innerHeight * .35, 26, { far: 220, size: 10, fall: 260, dur: 1500 }); }, k * 140); });
  }
  document.addEventListener('tt:ordered', confetti);
  document.addEventListener('tt:booked', confetti);
  document.addEventListener('tt:quiz', function () { setTimeout(confetti, 300); });
  document.addEventListener('tt:gift', function () { setTimeout(confetti, 200); });

  /* ---------- 5. the marquee speeds up and leans with your scroll ---------- */
  var mq = document.querySelector('.marquee__track'), vel = 0, prevY = scrollY, mqAnim = null, mqRaf = 0;
  function marqueeLoop() {
    var dy = scrollY - prevY; prevY = scrollY;
    vel += (dy - vel) * .12;
    if (!mqAnim && mq) mqAnim = mq.getAnimations && mq.getAnimations()[0];
    if (mqAnim) mqAnim.playbackRate = 1 + Math.min(6, Math.abs(vel) * .25);
    if (mq) mq.style.setProperty('--skew', Math.max(-8, Math.min(8, vel * -.4)).toFixed(2) + 'deg');
    if (Math.abs(vel) > .05) mqRaf = requestAnimationFrame(marqueeLoop); else { mqRaf = 0; vel = 0; if (mqAnim) mqAnim.playbackRate = 1; mq && mq.style.setProperty('--skew', '0deg'); }
  }
  addEventListener('scroll', function () { if (!still() && !mqRaf) mqRaf = requestAnimationFrame(marqueeLoop); }, { passive: true });

  /* ---------- 6. a spice trail behind the cursor in the hero ---------- */
  var hero = document.querySelector('.hero'), lastSp = 0, alive = 0, SPICE = ['#a8492a', '#e2a53a', '#4d7a2c', '#7a3b1c'];
  if (hero && fine) hero.addEventListener('pointermove', function (e) {
    if (still() || alive > 26) return; var now = performance.now(); if (now - lastSp < 28) return; lastSp = now;
    var s = document.createElement('span'); s.className = 'spice'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.style.background = SPICE[(Math.random() * 4) | 0];
    var sz = 3 + Math.random() * 5; s.style.width = sz + 'px'; s.style.height = sz * (.6 + Math.random() * .6) + 'px';
    document.body.append(s); alive++;
    s.animate([{ transform: 'translate(-50%,-50%) rotate(0)', opacity: .95 }, { transform: 'translate(calc(-50% + ' + ((Math.random() - .5) * 30) + 'px), calc(-50% + ' + (30 + Math.random() * 40) + 'px)) rotate(' + (Math.random() * 360) + 'deg)', opacity: 0 }],
      { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.3,.6,.4,1)' }).onfinish = function () { s.remove(); alive--; };
  });

  /* ---------- 7. things that pop in as they appear ---------- */
  var pop = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('m-in'); pop.unobserve(e.target); } });
  }, { threshold: .2 });
  var POP = '.card, .step, .play__mini, .play__card, .combo, .visit__card, .note li, .today, .wx';
  function watch() { document.querySelectorAll(POP).forEach(function (el, i) { if (el.dataset.m) return; el.dataset.m = '1'; el.style.setProperty('--mi', i % 6); pop.observe(el); }); }

  /* ---------- 8. menu cards shuffle in when you change tab ---------- */
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.tab') || still()) return;
    setTimeout(function () {
      document.querySelectorAll('[data-dishes] .card').forEach(function (c, i) {
        c.animate([{ opacity: 0, transform: 'translateY(26px) scale(.96) rotate(' + (i % 2 ? 1.5 : -1.5) + 'deg)' }, { opacity: 1, transform: 'none' }],
          { duration: 520, delay: i * 45, easing: 'cubic-bezier(.34,1.4,.64,1)', fill: 'backwards' });
      });
    }, 20);
  });

  /* ---------- start, and again after a language switch or new content ---------- */
  function boot() { splitAll(); watch(); }
  boot();
  var t = 0; new MutationObserver(function () { clearTimeout(t); t = setTimeout(boot, 120); }).observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
  new MutationObserver(function () { setTimeout(function () { document.querySelectorAll('[data-split]').forEach(function (h) { h.removeAttribute('data-split'); }); boot(); }, 80); }).observe(H, { attributes: true, attributeFilter: ['lang'] });
  window.ttBurst = burst; window.ttConfetti = confetti;
})();
