/* Modes: light and dark, Ramadan (automatic in the month of Ramadan, with a preview switch),
   and a hidden Teta dance party (type "yalla" or tap the logo five times). */
(function () {
  var H = document.documentElement;
  var ar = function () { return H.lang === 'ar'; };
  var L = function (p) { return p[ar() ? 1 : 0]; };
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  var tell = function (type, detail) { document.dispatchEvent(new CustomEvent('tt:' + type, { detail: detail || {} })); };
  var reduce = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches || H.classList.contains('arm'); };

  /* ================= light and dark ================= */
  var T = {
    toDark: ['Switch to dark mode', 'الوضع الليلي'], toLight: ['Switch to light mode', 'الوضع النهاري'],
  };
  var mq = matchMedia('(prefers-color-scheme: dark)');
  function wanted() { var s = get('tt-theme'); return s === 'dark' || s === 'light' ? s : (mq.matches ? 'dark' : 'light'); }
  function applyTheme(fromUser) {
    var dark = wanted() === 'dark';
    H.classList.toggle('theme-dark', dark);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', dark ? '#1a1310' : '#fbf5ea');
    btn.setAttribute('aria-label', L(dark ? T.toLight : T.toDark)); btn.title = btn.getAttribute('aria-label');
    btn.setAttribute('aria-pressed', String(dark));
    if (fromUser) tell('theme', { dark: dark });
  }
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'theme-btn';
  btn.innerHTML = '<svg class="theme-btn__sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
    '<svg class="theme-btn__moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor"/></svg>';
  var tools = document.querySelector('.nav__tools'); if (tools) tools.insertBefore(btn, tools.querySelector('.a11y-btn') ? tools.querySelector('.a11y-btn').nextSibling : tools.firstChild);
  btn.addEventListener('click', function () {
    var next = wanted() === 'dark' ? 'light' : 'dark';
    if (!reduce() && document.startViewTransition) document.startViewTransition(function () { set('tt-theme', next); applyTheme(true); });
    else { set('tt-theme', next); applyTheme(true); }
  });
  mq.addEventListener && mq.addEventListener('change', function () { if (!get('tt-theme')) applyTheme(false); });
  window.ttTheme = { set: function (v) { set('tt-theme', v === 'auto' ? null : v); applyTheme(true); }, get: function () { return get('tt-theme') || 'auto'; } };
  applyTheme(false);

  /* ================= Ramadan ================= */
  var R = {
    kareem: ['Ramadan Kareem', 'رمضان كريم'], iftarIn: ['Iftar in {t}', 'الفطار بعد {t}'], suhoorIn: ['Suhoor ends in {t}', 'السحور يخلص بعد {t}'],
    iftarNow: ['It’s iftar time. Sahtein!', 'وقت الفطار. بالهنا والشفا!'], order: ['Order iftar', 'اطلب الفطار'], cairo: ['Cairo time', 'بتوقيت القاهرة'],
    preview: ['Preview Ramadan mode', 'جرّب وضع رمضان'], stop: ['Stop Ramadan preview', 'وقّف تجربة رمضان'], close: ['Hide', 'اخفي'],
    h: ['h', 'س'], m: ['m', 'د'],
  };
  function isRamadan() {
    try { var m = +new Intl.DateTimeFormat('en-u-ca-islamic', { month: 'numeric' }).format(new Date()).replace(/\D/g, ''); return m === 9; } catch (e) { return false; }
  }
  // sunset (maghrib) and fajr for Cairo, from the standard sunrise equation; fajr at 19.5° below the horizon (Egyptian method)
  var LAT = 30.0444, LNG = 31.2357, rad = Math.PI / 180;
  function sunAt(date, alt, evening) {
    var JD = date.getTime() / 86400000 + 2440587.5, n = Math.ceil(JD - 2451545.0 + .0008);
    var Js = n - LNG / 360, M = (357.5291 + .98560028 * Js) % 360, Cc = 1.9148 * Math.sin(M * rad) + .02 * Math.sin(2 * M * rad) + .0003 * Math.sin(3 * M * rad);
    var lam = (M + Cc + 180 + 102.9372) % 360, Jt = 2451545 + Js + .0053 * Math.sin(M * rad) - .0069 * Math.sin(2 * lam * rad);
    var dec = Math.asin(Math.sin(lam * rad) * Math.sin(23.4397 * rad));
    var cw = (Math.sin(alt * rad) - Math.sin(LAT * rad) * Math.sin(dec)) / (Math.cos(LAT * rad) * Math.cos(dec));
    var w = Math.acos(Math.max(-1, Math.min(1, cw))) / rad;
    var J = evening ? Jt + w / 360 : Jt - w / 360;
    return new Date((J - 2440587.5) * 86400000);
  }
  function fmt(ms) {
    var mins = Math.max(0, Math.round(ms / 60000)), h = Math.floor(mins / 60), m = mins % 60;
    var s = (h ? h + L(R.h) + ' ' : '') + m + L(R.m);
    return ar() ? s.replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) : s;
  }
  var bar = null, lanterns = null, sky = null, tick = 0;
  function countdown() {
    if (!bar) return;
    var now = new Date(), today = new Date(now); today.setHours(12, 0, 0, 0);
    var maghrib = sunAt(today, -0.833, true), fajrT = sunAt(new Date(today.getTime() + 86400000), -19.5, false), fajrToday = sunAt(today, -19.5, false);
    var txt;
    if (now < fajrToday) txt = L(R.suhoorIn).replace('{t}', fmt(fajrToday - now));
    else if (now < maghrib) txt = L(R.iftarIn).replace('{t}', fmt(maghrib - now));
    else if (now - maghrib < 45 * 60000) txt = L(R.iftarNow);
    else txt = L(R.suhoorIn).replace('{t}', fmt(fajrT - now));
    bar.querySelector('[data-r-title]').textContent = L(R.kareem);
    bar.querySelector('[data-r-time]').textContent = txt;
    bar.querySelector('[data-r-order]').textContent = L(R.order);
    bar.querySelector('[data-r-x]').setAttribute('aria-label', L(R.close));
    bar.querySelector('[data-r-time]').title = L(R.cairo);
  }
  var LANTERN = '<svg viewBox="0 0 60 150" aria-hidden="true"><path d="M30 0v40" stroke="#e2a53a" stroke-width="1.6"/><path d="M22 40h16l4 8H18z" fill="#c8902c" stroke="#2a1e17" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<path d="M18 48h24l8 22-8 40H18l-8-40z" fill="#f6c24d" stroke="#2a1e17" stroke-width="1.8" stroke-linejoin="round"/><path d="M18 48l12 62M42 48l-12 62M10 70h40M14 92h32" stroke="#a8492a" stroke-width="1.6"/>' +
    '<path d="M18 48h24l8 22-8 40H18l-8-40z" fill="url(#lgl)" opacity=".55"/><path d="M18 110h24l-3 10H21z" fill="#c8902c" stroke="#2a1e17" stroke-width="1.5" stroke-linejoin="round"/><circle cx="30" cy="126" r="3.5" fill="#c8902c" stroke="#2a1e17" stroke-width="1.3"/>' +
    '<defs><radialGradient id="lgl"><stop offset="0" stop-color="#fff6c8"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient></defs></svg>';
  function ramadanOn() {
    H.classList.add('ramadan');
    var hero = document.querySelector('.hero');
    if (hero && !lanterns) {
      lanterns = document.createElement('div'); lanterns.className = 'ram-lanterns'; lanterns.setAttribute('aria-hidden', 'true');
      [['4%', '150px', '0s', '.8'], ['15%', '70px', '-1.4s', '1'], ['27%', '120px', '-.7s', '.75'], ['40%', '40px', '-2s', '.9']].forEach(function (p) {
        var s = document.createElement('span'); s.style.cssText = 'inset-inline-end:' + p[0] + ';--len:' + p[1] + ';--delay:' + p[2] + ';--s:' + p[3]; s.innerHTML = LANTERN; lanterns.append(s);
      });
      hero.prepend(lanterns);
      sky = document.createElement('div'); sky.className = 'ram-sky'; sky.setAttribute('aria-hidden', 'true');
      sky.innerHTML = '<svg class="ram-moon" viewBox="0 0 100 100"><path d="M64 10a42 42 0 1 0 26 66A36 36 0 1 1 64 10z" fill="#f6d27a" stroke="#2a1e17" stroke-width="2.5"/></svg>' +
        Array.from({ length: 14 }, function (_, i) { return '<i style="left:' + (5 + (i * 37) % 90) + '%;top:' + (6 + (i * 53) % 70) + '%;--tw:' + (2 + i % 4) + 's"></i>'; }).join('');
      hero.prepend(sky);
    }
    if (!bar) {
      bar = document.createElement('div'); bar.className = 'ram-bar'; bar.setAttribute('role', 'region');
      bar.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3a9 9 0 1 0 6 15A7.5 7.5 0 1 1 15 3z" fill="currentColor"/></svg><b data-r-title></b><span class="ram-bar__dot" aria-hidden="true">·</span><span data-r-time></span>' +
        '<a href="#menu" class="ram-bar__go" data-r-order></a><button type="button" class="ram-bar__x" data-r-x><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>';
      document.body.append(bar);
      bar.setAttribute('aria-label', L(R.kareem));
      bar.querySelector('[data-r-x]').addEventListener('click', function () { bar.classList.add('is-hidden'); try { sessionStorage.setItem('tt-ram-bar', '0'); } catch (e) {} });
      try { if (sessionStorage.getItem('tt-ram-bar') === '0') bar.classList.add('is-hidden'); } catch (e) {}
    }
    countdown(); clearInterval(tick); tick = setInterval(countdown, 30000);
  }
  function ramadanOff() {
    H.classList.remove('ramadan'); clearInterval(tick);
    [bar, lanterns, sky].forEach(function (x) { x && x.remove(); }); bar = lanterns = sky = null;
  }
  var pv = document.querySelector('[data-ramadan-preview]');
  function previewing() { try { return sessionStorage.getItem('tt-ram-preview') === '1'; } catch (e) { return false; } }
  function syncRamadan(fromUser) {
    var on = isRamadan() || previewing();
    on ? ramadanOn() : ramadanOff();
    if (pv) { pv.hidden = isRamadan(); pv.textContent = L(previewing() ? R.stop : R.preview); pv.removeAttribute('data-i18n'); }
    if (fromUser && on) tell('ramadan', {});
  }
  if (pv) pv.addEventListener('click', function () {
    try { sessionStorage.setItem('tt-ram-preview', previewing() ? '0' : '1'); } catch (e) {}
    syncRamadan(true);
    if (previewing()) scrollTo({ top: 0, behavior: reduce() ? 'auto' : 'smooth' });
  });
  syncRamadan(false);

  /* ================= hidden dance party ================= */
  var buf = '', taps = 0, tapT = 0, partying = false;
  addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key.length !== 1) return;
    buf = (buf + e.key.toLowerCase()).slice(-8);
    if (/yalla$|يلا$/.test(buf)) { buf = ''; party(); }
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav .logo')) return;
    taps++; clearTimeout(tapT); tapT = setTimeout(function () { taps = 0; }, 1500);
    if (taps >= 5) { taps = 0; e.preventDefault(); party(); }
  });
  var DISHES = ['mansaf', 'maqluba', 'molokhia', 'koshari', 'knafeh', 'mahshi', 'fatta', 'basbousa', 'omali', 'roz', 'tea', 'bread'];
  function party() {
    if (partying) return; partying = true;
    tell('party', {});
    var live = document.createElement('p'); live.className = 'sr-only'; live.setAttribute('role', 'status');
    live.textContent = ar() ? 'حفلة التيتات!' : 'Teta dance party!'; document.body.append(live);
    var layer = document.createElement('div'); layer.className = 'party'; layer.setAttribute('aria-hidden', 'true');
    var title = document.createElement('div'); title.className = 'party__title'; title.textContent = ar() ? 'حفلة التيتات!' : 'Teta dance party!'; layer.append(title);
    if (!reduce()) for (var i = 0; i < 46; i++) {
      var im = document.createElement('img'); im.src = 'cut/s/' + DISHES[i % DISHES.length] + '.webp?v=2'; im.alt = '';
      im.style.cssText = 'left:' + (Math.random() * 100) + '%;--d:' + (Math.random() * 1.6) + 's;--dur:' + (2.2 + Math.random() * 1.8) + 's;--rot:' + ((Math.random() - .5) * 720) + 'deg;--sz:' + (44 + Math.random() * 60) + 'px;--dx:' + ((Math.random() - .5) * 160) + 'px';
      layer.append(im);
    }
    document.body.append(layer); H.classList.add('is-party');
    setTimeout(function () { layer.classList.add('is-out'); }, 4300);
    setTimeout(function () { layer.remove(); live.remove(); H.classList.remove('is-party'); partying = false; }, 5000);
  }
  window.ttParty = party;

  new MutationObserver(function () { applyTheme(false); if (bar) countdown(); if (pv) pv.textContent = L(previewing() ? R.stop : R.preview); }).observe(H, { attributes: true, attributeFilter: ['lang'] });
})();
