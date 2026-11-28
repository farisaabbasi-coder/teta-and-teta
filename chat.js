/* Ask the Tetas: a chat with 100 ready answers (chat-data.js), in English and Arabic.
   Typo-friendly search, suggested questions, buttons that add dishes, open the menu or book a table,
   the two pixel Tetas as avatars, and the conversation kept for this visit. */
(function () {
  var H = document.documentElement, D = window.TT_CHAT; if (!D) return;
  var ar = function () { return H.lang === 'ar'; };
  var L = function (pair) { return pair[ar() ? 1 : 0]; };
  var C = function () { return window.ttCart || {}; };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BY = {}; D.Q.forEach(function (q) { BY[q[0]] = q; });

  var T = {
    open: ['Ask the Tetas', 'اسأل التيتات'], sub: ['100 answers. Zero diets.', '١٠٠ إجابة. وصفر دايت.'], close: ['Close chat', 'اقفل الشات'],
    ph: ['Ask anything… “what is mansaf?”', 'اسأل أي حاجة… «يعني إيه منسف؟»'], send: ['Send', 'ابعت'],
    hi: ['Ahlan, habibi! Two grandmothers, one chat. Ask us about the food, ordering, tables, or life. Or tap a question.', 'أهلًا يا حبيبي! جدّتين في شات واحد. اسألنا عن الأكل أو الطلب أو الحجز أو الحياة. أو دوس على سؤال.'],
    hiBack: ['You’re back! We kept your seat warm.', 'رجعت! سيبنا لك الكرسي دافي.'],
    all: ['See all 100 questions', 'كل الـ١٠٠ سؤال'], hideAll: ['Hide the list', 'اخفي القايمة'], restart: ['Clear chat', 'امسح الشات'],
    dunno: ['Teta didn’t quite catch that. Did you mean one of these?', 'تيتا مافهمتش أوي. تقصد حاجة من دول؟'],
    dunno2: ['Even Teta doesn’t know everything. Try one of these, or ask it a different way.', 'حتى تيتا مابتعرفش كل حاجة. جرّب حاجة من دول، أو اسأل بطريقة تانية.'],
    typing: ['The Tetas are typing…', 'التيتات بيكتبوا…'],
    add: ['Add', 'ضيف'], menu: ['Open the menu', 'افتح المنيو'], book: ['Book a table', 'احجز ترابيزة'], cart: ['Open my basket', 'افتح السلة'],
    visit: ['Hours and place', 'المواعيد والمكان'], a11y: ['Accessibility', 'إمكانية الوصول'], lang: ['Switch language', 'غيّر اللغة'], surprise: ['Surprise me', 'فاجئيني'],
    today: ['Add today’s dish', 'ضيف أكلة النهارده'],
    tabs: { jo: ['Jordanian dishes', 'الأكل الأردني'], eg: ['Egyptian dishes', 'الأكل المصري'], sw: ['Desserts', 'الحلو'], dr: ['Bread and drinks', 'العيش والمشروبات'] },
    added: ['Added! ', 'اتضاف! '], jo: ['Teta from Jordan', 'تيتا من الأردن'], eg: ['Teta from Egypt', 'تيتا من مصر'], both: ['Both Tetas', 'التيتتين'], you: ['You', 'إنت'],
    surpriseA: ['Close your eyes… {a}{b}. Trust us.', 'غمّض عينك… {a}{b}. ثق فينا.'], and: [' with ', ' مع '],
  };
  var t = function (k) { return L(T[k]); };

  /* ---------- search ---------- */
  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/[ً-ٰٟـ]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[’'`]/g, '').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  }
  var STOP = { the: 1, a: 1, an: 1, is: 1, are: 1, do: 1, does: 1, you: 1, your: 1, i: 1, me: 1, my: 1, can: 1, what: 1, how: 1, of: 1, to: 1, in: 1, it: 1, for: 1, and: 1, have: 1, there: 1, any: 1, ايه: 1, في: 1, من: 1, teta: 1, تيتا: 1, whats: 1, wats: 1, wat: 1, whos: 1, tell: 1, about: 1, please: 1, pls: 1, plz: 1, give: 1, know: 1, want: 1, need: 1, want2: 1, ur: 1, u: 1, عايز: 1, عاوز: 1, قولي: 1, قوللي: 1, اعرف: 1, عن: 1, بقى: 1, لو: 1, سمحت: 1, على: 1, ممكن: 1, انا: 1, انت: 1, هو: 1, يا: 1, عندكم: 1, ازاي: 1, ده: 1, دي: 1, و: 1 };
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    var m = [], i, j; for (i = 0; i <= b.length; i++) m[i] = [i];
    for (j = 0; j <= a.length; j++) m[0][j] = j;
    for (i = 1; i <= b.length; i++) for (j = 1; j <= a.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (b[i - 1] === a[j - 1] ? 0 : 1));
    return m[b.length][a.length];
  }
  var INDEX = D.Q.map(function (q) {
    var words = norm(q[4] + ' ' + q[3][0] + ' ' + q[3][1]).split(' ').filter(function (w) { return w && !STOP[w]; });
    var set = {}; words.forEach(function (w) { set[w] = 1; });
    return { id: q[0], words: Object.keys(set), q: norm(q[3][0]) + ' | ' + norm(q[3][1]) };
  });
  function search(text) {
    var s = norm(text); if (!s) return [];
    var toks = s.split(' ').filter(function (w) { return w && !STOP[w]; });
    var res = INDEX.map(function (it) {
      if (it.q.indexOf(s) >= 0 && s.length > 3) return { id: it.id, sc: 100 };
      var sc = 0;
      toks.forEach(function (tk) {
        var best = 0;
        it.words.forEach(function (w) {
          if (w === tk) best = Math.max(best, 3);
          else if (tk.length >= 4 && (w.indexOf(tk) === 0 || tk.indexOf(w) === 0) && Math.min(w.length, tk.length) >= 4) best = Math.max(best, 2);
          else if (tk.length >= 4 && lev(tk, w) <= (tk.length >= 7 ? 2 : 1)) best = Math.max(best, 1.6);
        });
        sc += best;
      });
      return { id: it.id, sc: sc / Math.max(1, Math.sqrt(toks.length)) };
    }).filter(function (r) { return r.sc > 0; }).sort(function (a, b) { return b.sc - a.sc; });
    return res;
  }

  /* ---------- state ---------- */
  var log = []; try { log = JSON.parse(sessionStorage.getItem('tt-chat') || '[]') || []; } catch (e) {}
  var save = function () { try { sessionStorage.setItem('tt-chat', JSON.stringify(log.slice(-60))); } catch (e) {} };
  var asked = {};
  log.forEach(function (m) { if (m.k === 'q' && m.id) asked[m.id] = 1; });

  /* ---------- DOM ---------- */
  var fab = document.createElement('button'); fab.type = 'button'; fab.className = 'ttc-fab'; fab.setAttribute('aria-haspopup', 'dialog'); fab.setAttribute('aria-expanded', 'false');
  fab.innerHTML = '<span class="ttc-fab__faces" aria-hidden="true"><canvas width="16" height="13" data-face="jo"></canvas><canvas width="16" height="13" data-face="eg"></canvas></span><span class="ttc-fab__label"></span><span class="ttc-fab__dot" aria-hidden="true"></span>';
  var box = document.createElement('section'); box.className = 'ttc'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'false'); box.hidden = true; box.id = 'ttc';
  fab.setAttribute('aria-controls', 'ttc');
  box.innerHTML =
    '<header class="ttc__head"><span class="ttc__faces" aria-hidden="true"><canvas width="16" height="13" data-face="jo" data-big></canvas><canvas width="16" height="13" data-face="eg" data-big></canvas></span>' +
    '<div class="ttc__titles"><h2 class="ttc__title" id="ttc-title"></h2><p class="ttc__sub"></p></div>' +
    '<button type="button" class="ttc__icon" data-restart><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
    '<button type="button" class="ttc__icon" data-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></header>' +
    '<div class="ttc__log" data-log role="log" aria-live="polite" aria-relevant="additions"></div>' +
    '<div class="ttc__chips" data-chips></div>' +
    '<form class="ttc__form" data-form autocomplete="off"><label class="sr-only" for="ttc-in" data-in-label></label><input id="ttc-in" type="text" maxlength="160" enterkeyhint="send">' +
    '<button type="submit" class="ttc__send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z" fill="currentColor"/></svg></button></form>';
  box.setAttribute('aria-labelledby', 'ttc-title');
  document.body.append(fab, box);
  var $ = function (s) { return box.querySelector(s); };
  var logEl = $('[data-log]'), chips = $('[data-chips]'), input = $('#ttc-in'), form = $('[data-form]');

  /* pixel faces from the Teta sprites */
  function face(cv, who, f) {
    var sp = window.ttSprite && window.ttSprite(who, 'stand', f || 1, who === 'eg', 0); if (!sp) return;
    var x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 16, 13); x.drawImage(sp, 2, 0, 16, 13, 0, 0, 16, 13);
  }
  function paintFaces(root, f) { root.querySelectorAll('canvas[data-face]').forEach(function (c) { face(c, c.dataset.face, f); }); }

  function labels() {
    fab.querySelector('.ttc-fab__label').textContent = t('open'); fab.setAttribute('aria-label', t('open'));
    $('.ttc__title').textContent = t('open'); $('.ttc__sub').textContent = t('sub');
    $('[data-close]').setAttribute('aria-label', t('close')); $('[data-restart]').setAttribute('aria-label', t('restart')); $('[data-restart]').title = t('restart');
    input.placeholder = t('ph'); $('[data-in-label]').textContent = t('ph'); $('.ttc__send').setAttribute('aria-label', t('send'));
  }

  /* ---------- messages ---------- */
  function answerText(q) { var a = q[5]; a = typeof a === 'function' ? a() : a; return L(a); }
  function who(m) { return m.who || 'both'; }
  function avatar(w) {
    var s = document.createElement('span'); s.className = 'ttc__av ttc__av--' + w; s.setAttribute('aria-hidden', 'true');
    (w === 'both' ? ['jo', 'eg'] : [w]).forEach(function (x) { var c = document.createElement('canvas'); c.width = 16; c.height = 13; c.dataset.face = x; s.append(c); face(c, x); });
    return s;
  }
  function render(m, animate) {
    var row = document.createElement('div'); row.className = 'ttc__row ttc__row--' + (m.k === 'q' || m.k === 'u' ? 'me' : 'teta');
    if (animate && !reduce) row.classList.add('is-new');
    var b = document.createElement('div'); b.className = 'ttc__msg';
    var sr = document.createElement('span'); sr.className = 'sr-only';
    if (m.k === 'q') { sr.textContent = t('you') + ': '; b.append(sr, L(BY[m.id][3])); }
    else if (m.k === 'u') { sr.textContent = t('you') + ': '; b.append(sr, m.text); }
    else {
      sr.textContent = L(T[who(m)]) + ': ';
      var txt = m.text || (m.id && BY[m.id] ? (m.cache && m.cache[ar() ? 1 : 0]) || answerText(BY[m.id]) : (T[m.t] ? t(m.t) : ''));
      if (m.k === 'surprise') txt = m.cache ? m.cache[ar() ? 1 : 0] : txt;
      b.append(sr); styleNames(b, txt);
      row.append(avatar(who(m)));
      var acts = m.k === 'surprise' ? m.acts : m.id && BY[m.id] ? BY[m.id][6] : m.acts;
      if (acts && acts.length) b.append(actions(acts));
    }
    row.append(b);
    logEl.append(row);
    return row;
  }
  // "Jordan Teta:" and "Egypt Teta:" become small coloured name tags inside the bubble
  function styleNames(b, txt) {
    var re = /(Jordan Teta:|Egypt Teta:|Both:|تيتا الأردن:|تيتا مصر:|الاتنين:)/g, last = 0, mm;
    while ((mm = re.exec(txt))) {
      if (mm.index > last) b.append(txt.slice(last, mm.index));
      var tag = document.createElement('b'); tag.className = 'ttc__who ttc__who--' + (/Jordan|الأردن/.test(mm[0]) ? 'jo' : /Egypt|مصر/.test(mm[0]) ? 'eg' : 'both');
      tag.textContent = mm[0].replace(':', ''); b.append(tag, ' ');
      last = re.lastIndex;
    }
    b.append(txt.slice(last));
  }
  function money(n) { return ar() ? n + ' ج.م' : 'EGP ' + n; }
  function actions(acts) {
    var w = document.createElement('div'); w.className = 'ttc__acts';
    acts.forEach(function (a) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ttc__act';
      var c = C();
      if (a[0] === 'add') { var d = c.dish && c.dish(a[1]); if (!d) return; b.classList.add('ttc__act--add'); b.innerHTML = '<span aria-hidden="true">+</span> '; b.append(d[ar() ? 'ar' : 'en'][0] + ' · ' + money(d.p)); }
      else if (a[0] === 'ask') { var q = BY[a[1]]; if (!q) return; b.classList.add('ttc__act--ask'); b.textContent = L(q[3]); }
      else if (a[0] === 'tab') b.textContent = L(T.tabs[a[1]]);
      else if (a[0] === 'today') { var id = c.today && c.today(), dd = id && c.dish(id); if (!dd) return; b.classList.add('ttc__act--add'); b.innerHTML = '<span aria-hidden="true">+</span> '; b.append(dd[ar() ? 'ar' : 'en'][0] + ' · ' + money(dd.p)); a = ['add', id]; }
      else b.textContent = t(a[0]);
      b.dataset.act = a[0]; if (a[1]) b.dataset.arg = a[1];
      w.append(b);
    });
    return w;
  }
  function scrollEnd() { logEl.scrollTop = logEl.scrollHeight; }

  /* ---------- suggestions ---------- */
  var POPULAR = ['first', 'today', 'better', 'how', 'hours', 'veg', 'joke', 'surprise'];
  var showingAll = false;
  function suggest(after) {
    chips.replaceChildren();
    var ids;
    if (after && BY[after]) {
      var cat = BY[after][1];
      ids = D.Q.filter(function (q) { return q[1] === cat && q[0] !== after && !asked[q[0]]; }).map(function (q) { return q[0]; });
      ids = shuffle(ids).slice(0, 3);
      var other = shuffle(POPULAR.filter(function (x) { return !asked[x] && ids.indexOf(x) < 0 && x !== after; })).slice(0, 1);
      ids = ids.concat(other);
    } else ids = POPULAR.filter(function (x) { return !asked[x]; }).slice(0, 5);
    if (!ids.length) ids = shuffle(D.Q.map(function (q) { return q[0]; })).slice(0, 4);
    var row = document.createElement('div'); row.className = 'ttc__chiprow';
    ids.forEach(function (id) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ttc__chip'; b.dataset.q = id; b.textContent = L(BY[id][3]); row.append(b); });
    var all = document.createElement('button'); all.type = 'button'; all.className = 'ttc__chip ttc__chip--all'; all.dataset.all = '1'; all.setAttribute('aria-expanded', String(showingAll)); all.textContent = showingAll ? t('hideAll') : t('all');
    row.append(all);
    chips.append(row);
    if (showingAll) chips.append(allList());
    requestAnimationFrame(scrollEnd);
  }
  function allList() {
    var wrap = document.createElement('div'); wrap.className = 'ttc__all';
    Object.keys(D.CATS).forEach(function (cat) {
      var d = document.createElement('details'); var s = document.createElement('summary');
      var qs = D.Q.filter(function (q) { return q[1] === cat; });
      s.textContent = L(D.CATS[cat]) + ' (' + qs.length + ')'; d.append(s);
      var ul = document.createElement('div'); ul.className = 'ttc__allq';
      qs.forEach(function (q) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ttc__chip'; b.dataset.q = q[0]; b.textContent = L(q[3]); ul.append(b); });
      d.append(ul); wrap.append(d);
    });
    return wrap;
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  /* ---------- conversation ---------- */
  var busy = false;
  function typing(ms, w, cb) {
    var row = document.createElement('div'); row.className = 'ttc__row ttc__row--teta ttc__typing';
    row.append(avatar(w));
    var b = document.createElement('div'); b.className = 'ttc__msg'; b.innerHTML = '<span class="ttc__dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="sr-only">' + t('typing') + '</span>';
    row.append(b); logEl.append(row); scrollEnd();
    setTimeout(function () { row.remove(); cb(); }, reduce ? 150 : ms);
  }
  function surprise() {
    var c = C(), mains = ['mansaf', 'maqluba', 'musakhan', 'molokhia', 'mahshi', 'fatta', 'koshari'], sides = ['knafeh', 'omali', 'basbousa', 'roz', 'tea', 'lemon'];
    var a = mains[Math.floor(Math.random() * mains.length)], b = sides[Math.floor(Math.random() * sides.length)];
    var da = c.dish(a), db = c.dish(b);
    var en = T.surpriseA[0].replace('{a}', da.en[0]).replace('{b}', T.and[0] + db.en[0]);
    var arT = T.surpriseA[1].replace('{a}', da.ar[0]).replace('{b}', T.and[1] + db.ar[0]);
    return { k: 'surprise', who: c.dish(a).o === 'jo' ? 'jo' : 'eg', cache: [en, arT], acts: [['add', a], ['add', b], ['surprise']] };
  }
  function ask(id, typed) {
    if (busy) return; var q = BY[id]; if (!q) return;
    busy = true; asked[id] = 1; document.dispatchEvent(new CustomEvent('tt:chatask', { detail: { id: id } }));
    var me = typed ? { k: 'u', text: typed } : { k: 'q', id: id };
    log.push(me); render(me, true); scrollEnd();
    chips.replaceChildren();
    var w = q[2];
    var ans = answerText(q);
    var len = ans.length;
    typing(Math.min(1500, 450 + len * 9), w, function () {
      var m;
      if (ans === '__surprise__') m = surprise();
      else {
        m = { k: 'a', id: id, who: w };
        if (typeof q[5] === 'function') { var both = q[5](); m.cache = both; }
      }
      log.push(m); save(); render(m, true); scrollEnd();
      busy = false; suggest(id);
      tetaReact(w);
    });
  }
  function freeText(text) {
    var r = search(text);
    if (r.length && (r[0].sc >= 2.2 || (r[0].sc >= 1.1 && (!r[1] || r[0].sc - r[1].sc >= .5)))) return ask(r[0].id, text);
    if (busy) return; busy = true;
    var me = { k: 'u', text: text }; log.push(me); render(me, true); scrollEnd(); chips.replaceChildren();
    var guesses = r.slice(0, 3).map(function (x) { return ['ask', x.id]; });
    if (guesses.length < 3) shuffle(POPULAR).slice(0, 3 - guesses.length).forEach(function (id) { guesses.push(['ask', id]); });
    typing(700, 'both', function () {
      var m = { k: 'n', t: r.length ? 'dunno' : 'dunno2', who: 'both', acts: guesses };
      log.push(m); save(); render(m, true); scrollEnd(); busy = false; suggest();
    });
  }
  function tetaReact(w) { fab.classList.remove('is-ping'); }

  function renderAll() {
    logEl.replaceChildren();
    if (!log.length) { var hi = { k: 'n', t: 'hi', who: 'both', acts: [['surprise']] }; log.push(hi); }
    log.forEach(function (m) { render(m, false); });
    var last = null; for (var i = log.length - 1; i >= 0; i--) if (log[i].id && log[i].k !== 'u') { last = log[i].id; break; }
    suggest(last);
    scrollEnd();
  }

  /* ---------- actions ---------- */
  function go(sel) { var el = document.querySelector(sel); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  var small = function () { return innerWidth <= 760; };
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-close')) return close();
    if (b.hasAttribute('data-restart')) { log = []; asked = {}; save(); renderAll(); input.focus(); return; }
    if (b.dataset.all) { showingAll = !showingAll; var last = null; for (var i = log.length - 1; i >= 0; i--) if (log[i].id) { last = log[i].id; break; } suggest(last); var f = chips.querySelector('[data-all]'); f && f.focus(); return; }
    if (b.dataset.q) { showingAll = false; return ask(b.dataset.q); }
    var a = b.dataset.act, arg = b.dataset.arg, c = C(); if (!a) return;
    if (a === 'ask') return ask(arg);
    if (a === 'surprise') return ask('surprise');
    if (a === 'add') {
      c.add && c.add(arg, b);
      b.classList.add('is-done'); b.firstChild && (b.firstChild.textContent = '✓');
      setTimeout(function () { b.classList.remove('is-done'); if (b.firstChild) b.firstChild.textContent = '+'; }, 1400);
      return;
    }
    if (a === 'cart') { close(false); c.open && c.open(); return; }
    if (a === 'menu') { if (small()) close(false); go('#menu'); return; }
    if (a === 'book') { if (small()) close(false); go('#book'); return; }
    if (a === 'visit') { if (small()) close(false); go('#visit'); return; }
    if (a === 'tab') { if (small()) close(false); c.tab && c.tab(arg); return; }
    if (a === 'a11y') { close(false); var x = document.querySelector('.a11y-btn'); x && x.click(); return; }
    if (a === 'lang') { var l = document.querySelector('[data-lang-toggle]'); l && l.click(); return; }
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); var v = input.value.trim(); if (!v) return; input.value = ''; showingAll = false; freeText(v);
  });

  /* ---------- open and close ---------- */
  var lastFocus = null, faceT = 0, faceF = 1;
  function open() {
    if (!box.hidden) return;
    lastFocus = document.activeElement; box.hidden = false; fab.setAttribute('aria-expanded', 'true'); fab.classList.add('is-open');
    renderAll();
    if (log.length > 1 && !open._greeted) { open._greeted = true; }
    requestAnimationFrame(function () { box.classList.add('is-on'); if (!small()) input.focus(); else { var f = box.querySelector('.ttc__chip'); f && f.focus({ preventScroll: true }); } });
    faceT = setInterval(function () { faceF++; paintFaces(box.querySelector('.ttc__head'), faceF % 23 === 0 ? 0 : 1); }, 250);
  }
  function close(back) {
    if (box.hidden) return;
    box.classList.remove('is-on'); fab.setAttribute('aria-expanded', 'false'); fab.classList.remove('is-open'); clearInterval(faceT);
    setTimeout(function () { if (!box.classList.contains('is-on')) box.hidden = true; }, 220);
    if (back !== false) (lastFocus && lastFocus.focus ? lastFocus : fab).focus();
  }
  fab.addEventListener('click', function () { box.hidden ? open() : close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden && !document.querySelector('dialog[open]')) close(); });
  document.addEventListener('tt:chat-open', open);
  new MutationObserver(function () { labels(); if (!box.hidden) renderAll(); }).observe(H, { attributes: true, attributeFilter: ['lang'] });

  labels(); paintFaces(fab); paintFaces(box);
  // a little nudge after a while, once per visit
  setTimeout(function () { try { if (sessionStorage.getItem('tt-chat-nudge')) return; sessionStorage.setItem('tt-chat-nudge', '1'); } catch (e) {} if (box.hidden) fab.classList.add('is-ping'); }, 15000);
})();
