/* More toys: Teta reads your coffee cup, build your own table, your Teta nickname,
   Teta's fridge (magnets for things you do), and hot and cold days. English and Arabic. */
(function () {
  var H = document.documentElement;
  var ar = function () { return H.lang === 'ar'; };
  var L = function (p) { return p[ar() ? 1 : 0]; };
  var C = function () { return window.ttCart || {}; };
  var reduce = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches || H.classList.contains('arm'); };
  var store = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var tell = function (type, detail) { document.dispatchEvent(new CustomEvent('tt:' + type, { detail: detail || {} })); };
  var money = function (n) { return ar() ? n + ' ج.م' : 'EGP ' + n; };
  var dname = function (id) { var d = C().dish && C().dish(id); return d ? d[ar() ? 'ar' : 'en'][0] : id; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var closeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  function dialog(cls, id) {
    var d = document.createElement('dialog'); d.className = 'pg ' + cls; d.setAttribute('aria-labelledby', id); document.body.append(d);
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    return d;
  }
  function head(id, title) { return '<header class="pg__head"><h2 class="pg__title" id="' + id + '">' + esc(title) + '</h2><button type="button" class="pg__x" data-x aria-label="' + (ar() ? 'اقفل' : 'Close') + '">' + closeIcon + '</button></header>'; }
  function faceEl(who) {
    var c = document.createElement('canvas'); c.width = 16; c.height = 13; c.className = 'pg__face'; c.setAttribute('aria-hidden', 'true');
    var sp = window.ttSprite && window.ttSprite(who, 'stand', 1, who === 'eg', 0); if (sp) { var x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(sp, 2, 0, 16, 13, 0, 0, 16, 13); }
    return c;
  }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 7), 61 | t) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shareImage(canvas, name, text, msgEl) {
    canvas.toBlob(function (blob) {
      var file = new File([blob], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], text: text }).catch(function () {});
      else { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); if (msgEl) msgEl.textContent = ar() ? 'الصورة اتحفظت. انشرها!' : 'Image saved. Post it!'; }
    }, 'image/png');
  }
  function brand(x, A) {
    x.fillStyle = '#1f4d47'; x.fillRect(0, 1250, 1080, 100);
    x.fillStyle = '#fbf5ea'; x.textAlign = 'center'; x.font = '700 54px "Aref Ruqaa", serif'; x.fillText('تيتا وتيتا', 540, 1318);
  }

  /* ================================================================ coffee cup */
  var SYM = {
    bird: { p: 'M4 22c6-2 9-7 12-12 2 4 4 6 8 7l12-9-4 12c-5 6-14 9-28 2z', m: ['news is coming, probably from your aunt', 'خبر جاي، غالبًا من خالتك'], n: ['a bird', 'عصفورة'] },
    fish: { p: 'M4 20c8-10 20-10 28 0-8 10-20 10-28 0zm28 0 8-7v14z', m: ['money is swimming towards you', 'فلوس جاية تعوم ناحيتك'], n: ['a fish', 'سمكة'] },
    heart: { p: 'M20 34 6 20a7.5 7.5 0 0 1 14-9 7.5 7.5 0 0 1 14 9z', m: ['someone thinks about you more than you know', 'فيه حد بيفكر فيك أكتر ما تتخيل'], n: ['a heart', 'قلب'] },
    key: { p: 'M10 10a7 7 0 1 1 0 .1zm6 6 18 18-3 3-3-3-3 3-3-3 3-3-12-12z', m: ['a door that was closed will open', 'باب كان مقفول هيتفتح'], n: ['a key', 'مفتاح'] },
    ring: { p: 'M20 12a11 11 0 1 1-.1 0zm0 5a6 6 0 1 0 .1 0zM16 2h8l-4 8z', m: ['a wedding! Not yours. Maybe yours.', 'فرح! مش فرحك. يمكن فرحك.'], n: ['a ring', 'خاتم'] },
    road: { p: 'M6 38C2 26 18 24 14 14 12 8 18 2 26 2l2 4c-6 0-9 4-8 8 4 12-12 14-8 24z', m: ['a trip is coming. Pack snacks.', 'سفرية جاية. خد معاك أكل.'], n: ['a road', 'طريق'] },
    tree: { p: 'M20 2c10 4 14 14 6 20h-4v14h-4V22h-4C6 16 10 6 20 2z', m: ['the family is growing, or you need a nap in the shade', 'العيلة بتكبر، أو محتاج تنام في الضل'], n: ['a tree', 'شجرة'] },
    star: { p: 'M20 2l5 12 13 1-10 8 4 13-12-7-12 7 4-13-10-8 13-1z', m: ['your wish will come true. Be patient.', 'أمنيتك هتتحقق. بس اصبر.'], n: ['a star', 'نجمة'] },
    moon: { p: 'M24 4a16 16 0 1 0 12 26A13 13 0 1 1 24 4z', m: ['a new beginning is close', 'بداية جديدة قريبة'], n: ['a crescent', 'هلال'] },
    door: { p: 'M8 38V8a12 12 0 0 1 24 0v30zm18-16a2 2 0 1 0 .1 0z', m: ['a guest is coming. Cook extra.', 'ضيف جاي. اطبخ زيادة.'], n: ['a door', 'باب'] },
    mountain: { p: 'M2 36 15 12l6 9 6-11 11 26z', m: ['a challenge, but you will win it', 'تحدي، بس هتكسبه'], n: ['a mountain', 'جبل'] },
    cat: { p: 'M8 38c0-12 2-18 6-22l-2-12 8 7h2l8-7-2 12c4 4 6 10 6 22z', m: ['someone is jealous of your food', 'فيه حد غيران من أكلك'], n: ['a cat', 'قطة'] },
  };
  var CT = {
    title: ['Teta reads your coffee cup', 'تيتا بتقرالك الفنجان'],
    s0: ['Here’s your coffee. Drink it slowly, and leave the grounds at the bottom.', 'اتفضل قهوتك. اشربها على مهلك، وسيب التفل في القعر.'],
    sip: ['Sip', 'اشرب'], sips: [['Slowly, habibi.', 'على مهلك يا حبيبي.'], ['One more sip.', 'بُقّ كمان.'], ['Stop! Leave the grounds.', 'استنى! سيب التفل.']],
    s1: ['Now make a wish and flip the cup onto the saucer.', 'دلوقتي اتمنى أمنية واقلب الفنجان على الطبق.'], flip: ['Make a wish and flip', 'اتمنى واقلب'],
    s2: ['Let it cool. Don’t peek…', 'سيبه يبرد. ماتبصش…'], lift: ['Lift the cup', 'ارفع الفنجان'],
    s3: ['It’s ready. Lift the cup and let Teta see.', 'جاهز. ارفع الفنجان وخلّي تيتا تشوف.'],
    see: ['Ya habibi, I see ', 'يا حبيبي، أنا شايفة '], and: [' and ', ' و'], first: ['. ', '. '],
    means: ['That means ', 'ده معناه إن '], lucky: ['Your lucky dish today: ', 'أكلة حظك النهارده: '],
    again: ['Come back tomorrow for a new reading. Today the cup says what it says.', 'تعالى بكرة لقراية جديدة. النهارده الفنجان قال اللي عنده.'],
    share: ['Share my fortune', 'شارك بختك'], another: ['Read it again', 'اقراه تاني'], add: ['Add', 'ضيف'],
    disc: ['Just for fun. Teta’s only real prediction: you’ll be hungry later.', 'للهزار بس. التوقع الوحيد الأكيد لتيتا: هتجوع بعدين.'],
    shareT: ['Teta read my coffee cup at Teta & Teta', 'تيتا قرتلي الفنجان في تيتا وتيتا'],
  };
  var CUP = '<svg class="cf__cup" viewBox="0 0 200 170" aria-hidden="true"><defs><clipPath id="cfc"><path d="M40 40h120l-14 82a22 22 0 0 1-22 18H76a22 22 0 0 1-22-18z"/></clipPath></defs>' +
    '<g class="cf__steam"><path d="M80 30c0-10 10-10 10-20M100 32c0-12 10-12 10-24M120 30c0-10 10-10 10-20" fill="none" stroke="#b9a88f" stroke-width="4" stroke-linecap="round"/></g>' +
    '<path d="M156 58c22-4 26 30 0 34" fill="none" stroke="#2a1e17" stroke-width="9" stroke-linecap="round"/><path d="M156 58c22-4 26 30 0 34" fill="none" stroke="#fffdf8" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M40 40h120l-14 82a22 22 0 0 1-22 18H76a22 22 0 0 1-22-18z" fill="#fffdf8"/>' +
    '<g clip-path="url(#cfc)"><rect class="cf__coffee" x="30" y="46" width="140" height="120" fill="#3b2314"/><rect class="cf__crema" x="30" y="46" width="140" height="6" fill="#8a5a33"/></g>' +
    '<path d="M44 64h112" stroke="#a8492a" stroke-width="10"/><path d="M48 80h104" stroke="#e2a53a" stroke-width="4"/>' +
    '<path d="M40 40h120l-14 82a22 22 0 0 1-22 18H76a22 22 0 0 1-22-18z" fill="none" stroke="#2a1e17" stroke-width="5" stroke-linejoin="round"/><ellipse cx="100" cy="40" rx="60" ry="7" fill="none" stroke="#2a1e17" stroke-width="5"/></svg>';
  var SAUCER = '<svg class="cf__saucer" viewBox="0 0 260 60" aria-hidden="true"><ellipse cx="130" cy="30" rx="124" ry="24" fill="#fffdf8" stroke="#2a1e17" stroke-width="5"/><ellipse cx="130" cy="27" rx="70" ry="11" fill="none" stroke="#e2a53a" stroke-width="4"/></svg>';
  var cd = dialog('pg--coffee', 'cf-h'), cstep = 0, sipN = 0, cTimer = 0;
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function reading() {
    var seed = store.get('tt-seed'); if (!seed) { seed = Math.floor(Math.random() * 1e9); store.set('tt-seed', seed); }
    var r = rng(hash(todayKey() + ':' + seed)), keys = Object.keys(SYM), pick = [];
    while (pick.length < 3) { var k = keys[Math.floor(r() * keys.length)]; if (pick.indexOf(k) < 0) pick.push(k); }
    var dishes = ['mansaf', 'maqluba', 'musakhan', 'molokhia', 'mahshi', 'fatta', 'koshari', 'knafeh', 'omali', 'basbousa', 'roz'];
    return { syms: pick, dish: dishes[Math.floor(r() * dishes.length)], r: r, seed: hash(todayKey() + ':' + seed) };
  }
  function coffeeRender() {
    var line = cstep === 0 ? L(CT.s0) : cstep === 1 ? L(CT.s1) : cstep === 2 ? L(CT.s2) : cstep === 3 ? L(CT.s3) : '';
    if (cstep < 4) {
      cd.innerHTML = head('cf-h', L(CT.title)) + '<div class="cf"><div class="cf__stage" data-cf-stage>' + SAUCER + CUP + '</div>' +
        '<div class="cf__teta" data-teta></div><div class="cf__btns">' +
        (cstep === 0 ? '<button type="button" class="btn btn--primary" data-sip>' + L(CT.sip) + ' <span class="cf__n">' + (3 - sipN) + '</span></button>' : '') +
        (cstep === 1 ? '<button type="button" class="btn btn--primary" data-cf-flip>' + L(CT.flip) + '</button>' : '') +
        (cstep === 3 ? '<button type="button" class="btn btn--primary" data-lift>' + L(CT.lift) + '</button>' : '') +
        '</div><p class="sr-only" role="status" aria-live="polite" data-cf-live></p></div>';
      var t = cd.querySelector('[data-teta]'); t.append(faceEl('eg')); var p = document.createElement('p'); p.textContent = line; t.append(p);
      var st = cd.querySelector('[data-cf-stage]');
      st.style.setProperty('--level', sipN / 3);
      if (cstep >= 2) st.classList.add('is-flipped');
      if (cstep === 2) st.classList.add('is-wait');
      cd.querySelector('[data-cf-live]').textContent = line;
      var f = cd.querySelector('.cf__btns button'); if (f) setTimeout(function () { f.focus(); }, 30);
      return;
    }
    // the reading
    var R = reading(), A = ar();
    var names = R.syms.map(function (k) { return L(SYM[k].n); });
    var text = L(CT.see) + names[0] + ', ' + names[1] + L(CT.and) + names[2] + '.';
    var means = R.syms.map(function (k) { return '<li><svg viewBox="0 0 40 40" aria-hidden="true"><path d="' + SYM[k].p + '" fill="currentColor"/></svg><span><b>' + L(SYM[k].n) + '</b>: ' + L(SYM[k].m) + '</span></li>'; }).join('');
    var d = C().dish ? C().dish(R.dish) : null;
    cd.innerHTML = head('cf-h', L(CT.title)) + '<div class="cf cf--read"><div class="cf__inside"><canvas width="560" height="560" data-grounds></canvas></div>' +
      '<div class="cf__teta" data-teta></div><ul class="cf__means">' + means + '</ul>' +
      '<p class="cf__lucky">' + L(CT.lucky) + '<b>' + esc(dname(R.dish)) + '</b></p>' +
      '<div class="cf__btns">' + (d ? '<button type="button" class="btn btn--primary" data-add="' + R.dish + '"><svg aria-hidden="true"><use href="#i-plus"/></svg><span>' + L(CT.add) + ' · ' + money(d.p) + '</span></button>' : '') +
      '<button type="button" class="btn btn--ghost" data-cf-share>' + L(CT.share) + '</button></div>' +
      '<p class="cf__small">' + L(CT.again) + '</p><p class="cf__small">' + L(CT.disc) + '</p><p class="cf__msg" role="status" aria-live="polite"></p></div>';
    var t2 = cd.querySelector('[data-teta]'); t2.append(faceEl('eg')); var p2 = document.createElement('p'); p2.textContent = text; t2.append(p2);
    drawGrounds(cd.querySelector('[data-grounds]'), R);
    store.set('tt-coffee-day', todayKey());
    tell('coffee', {});
    cd._r = R; cd._text = text;
  }
  function drawGrounds(cv, R) {
    var x = cv.getContext('2d'), r = rng(R.seed + 7), W = 560;
    x.clearRect(0, 0, W, W);
    x.save(); x.beginPath(); x.arc(280, 280, 270, 0, 7); x.clip();
    var g = x.createRadialGradient(280, 280, 40, 280, 280, 270); g.addColorStop(0, '#f6ecdc'); g.addColorStop(1, '#e6d6bd'); x.fillStyle = g; x.fillRect(0, 0, W, W);
    for (var i = 0; i < 420; i++) {
      var a = r() * Math.PI * 2, d = Math.pow(r(), .7) * 250, px = 280 + Math.cos(a) * d, py = 280 + Math.sin(a) * d, s = 2 + r() * (d > 180 ? 16 : 9);
      x.fillStyle = 'rgba(' + (52 + r() * 30 | 0) + ',' + (30 + r() * 16 | 0) + ',18,' + (.25 + r() * .5) + ')';
      x.beginPath(); x.ellipse(px, py, s, s * (.5 + r() * .7), r() * 3, 0, 7); x.fill();
    }
    // the three shapes Teta sees
    var spots = [[170, 190], [370, 230], [260, 380]];
    R.syms.forEach(function (k, i) {
      x.save(); x.translate(spots[i][0], spots[i][1]); x.rotate((r() - .5) * .8); x.scale(2.6, 2.6); x.translate(-20, -20);
      x.fillStyle = 'rgba(44,24,12,.86)'; x.fill(new Path2D(SYM[k].p)); x.restore();
    });
    x.restore();
    x.lineWidth = 10; x.strokeStyle = '#2a1e17'; x.beginPath(); x.arc(280, 280, 270, 0, 7); x.stroke();
    x.lineWidth = 14; x.strokeStyle = '#a8492a'; x.beginPath(); x.arc(280, 280, 256, 0, 7); x.stroke();
  }
  cd.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-x')) return cd.close();
    if (b.hasAttribute('data-sip')) {
      sipN++; var st = cd.querySelector('[data-cf-stage]'); st.style.setProperty('--level', sipN / 3); st.classList.remove('is-sip'); void st.offsetWidth; st.classList.add('is-sip');
      var p = cd.querySelector('[data-teta] p'); p.textContent = L(CT.sips[Math.min(2, sipN - 1)]); cd.querySelector('[data-cf-live]').textContent = p.textContent;
      b.querySelector('.cf__n').textContent = Math.max(0, 3 - sipN);
      if (sipN >= 3) setTimeout(function () { cstep = 1; coffeeRender(); }, reduce() ? 100 : 900);
      return;
    }
    if (b.hasAttribute('data-cf-flip')) { cstep = 2; coffeeRender(); clearTimeout(cTimer); cTimer = setTimeout(function () { cstep = 3; coffeeRender(); }, reduce() ? 400 : 2600); return; }
    if (b.hasAttribute('data-lift')) {
      var st2 = cd.querySelector('[data-cf-stage]'); st2.classList.add('is-lift');
      setTimeout(function () { cstep = 4; coffeeRender(); }, reduce() ? 50 : 700); return;
    }
    if (b.dataset.add) { C().add && C().add(b.dataset.add, b); return; }
    if (b.hasAttribute('data-cf-share')) return coffeeShare();
  });
  function coffeeShare() {
    var R = cd._r, A = ar(), cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; var x = cv.getContext('2d');
    var draw = function () {
      x.fillStyle = '#fbf5ea'; x.fillRect(0, 0, 1080, 1350);
      x.textAlign = 'center'; x.direction = A ? 'rtl' : 'ltr';
      x.fillStyle = '#88391c'; x.font = (A ? '700 64px "El Messiri"' : 'italic 500 64px "Playfair Display"') + ', serif'; x.fillText(L(CT.title), 540, 120);
      x.drawImage(cd.querySelector('[data-grounds]'), 240, 170, 600, 600);
      x.fillStyle = '#2a1e17'; x.font = '600 40px ' + (A ? '"IBM Plex Sans Arabic"' : 'Karla') + ', sans-serif';
      R.syms.forEach(function (k, i) { x.fillText(L(SYM[k].n) + ': ' + L(SYM[k].m), 540, 860 + i * 70); });
      x.fillStyle = '#a8492a'; x.font = '700 44px ' + (A ? '"IBM Plex Sans Arabic"' : 'Karla') + ', sans-serif'; x.fillText(L(CT.lucky) + dname(R.dish), 540, 1110);
      brand(x, A);
      shareImage(cv, 'teta-coffee-cup.png', L(CT.shareT), cd.querySelector('.cf__msg'));
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw); else draw();
  }
  function openCoffee() { sipN = 0; cstep = store.get('tt-coffee-day') === todayKey() ? 4 : 0; coffeeRender(); cd.showModal(); }
  cd.addEventListener('close', function () { clearTimeout(cTimer); });

  /* ================================================================ build your own table */
  var ST = {
    title: ['Build your own table', 'اعمل سفرتك بنفسك'], tray: ['Tap or drag a dish onto the table', 'دوس على أكلة أو اسحبها للسفرة'],
    empty: ['An empty table? Teta is offended. Add something.', 'سفرة فاضية؟ تيتا زعلانة. حط حاجة.'],
    send: ['Send the whole table to my basket', 'ابعت السفرة كلها للسلة'], clear: ['Clear the table', 'فضّي السفرة'], sent: ['On its way to your basket!', 'في الطريق للسلة!'],
    dishes: ['dishes', 'أطباق'], total: ['Total', 'الحساب'], remove: ['Remove', 'شيل'], full: ['The table is full! Even Teta can’t fit more.', 'السفرة اتملت! حتى تيتا مش هتعرف تحط أكتر.'],
    c: {
      bread: ['No bread on the table? Shame.', 'سفرة من غير عيش؟ عيب.'], sweet: ['Where is the dessert?', 'فين الحلو؟'],
      both: ['Jordan and Egypt on one table. Finally, peace.', 'الأردن ومصر على سفرة واحدة. أخيرًا سلام.'], big: ['Now THAT is a sofra.', 'هي دي السفرة ولا بلاش.'],
      drink: ['And something to drink, habibi.', 'وحاجة تتشرب يا حبيبي.'], ok: ['Good start. Keep going.', 'بداية حلوة. كمّل.'],
    },
  };
  var MAX = 9, table = [];
  var sd = dialog('pg--sofra', 'sf-h');
  function sofraList() { return (C().list ? C().list() : []); }
  function sofraRender(focusSel) {
    var A = ar(), total = 0;
    table.forEach(function (id) { var d = C().dish(id); total += d ? d.p : 0; });
    var slots = table.map(function (id, i) {
      var ang = table.length === 1 ? 0 : (i / table.length) * Math.PI * 2 - Math.PI / 2, rad = table.length === 1 ? 0 : (table.length <= 4 ? 24 : 30);
      var cx = 50 + Math.cos(ang) * rad, cy = 50 + Math.sin(ang) * rad * .78;
      return '<button type="button" class="sf__dish" data-rm="' + i + '" style="left:' + cx + '%;top:' + cy + '%" aria-label="' + L(ST.remove) + ' ' + esc(dname(id)) + '"><img src="cut/s/' + id + '.webp?v=2" alt=""></button>';
    }).join('');
    var tray = sofraList().map(function (id) { var d = C().dish(id); return '<button type="button" class="sf__item" data-put="' + id + '"><img src="cut/s/' + id + '.webp?v=2" alt="" draggable="false"><span>' + esc(dname(id)) + '</span><small>' + money(d.p) + '</small></button>'; }).join('');
    sd.innerHTML = head('sf-h', L(ST.title)) + '<div class="sf"><div class="sf__table" data-table><div class="sf__cloth"></div>' + slots + '</div>' +
      '<div class="sf__teta" data-teta></div>' +
      '<div class="sf__sum"><span><b data-count>' + table.length + '</b> ' + L(ST.dishes) + '</span><span>' + L(ST.total) + ': <b>' + money(total) + '</b></span></div>' +
      '<p class="sf__hint">' + L(ST.tray) + '</p><div class="sf__tray" data-tray>' + tray + '</div>' +
      '<div class="sf__btns"><button type="button" class="btn btn--primary" data-send' + (table.length ? '' : ' disabled') + '>' + L(ST.send) + '</button>' +
      '<button type="button" class="btn btn--ghost" data-clear' + (table.length ? '' : ' disabled') + '>' + L(ST.clear) + '</button></div><p class="sr-only" role="status" aria-live="polite" data-sf-live></p></div>';
    var t = sd.querySelector('[data-teta]'), who = 'jo'; t.append(faceEl(who)); var p = document.createElement('p'); p.textContent = sofraComment(); t.append(p);
    if (focusSel) { var f = sd.querySelector(focusSel); f && f.focus({ preventScroll: true }); }
  }
  function sofraComment() {
    if (!table.length) return L(ST.empty);
    var has = function (x) { return table.indexOf(x) >= 0; }, o = function (id) { var d = C().dish(id); return d && d.o; };
    var jo = table.some(function (id) { return o(id) === 'jo'; }), eg = table.some(function (id) { return o(id) === 'eg'; }), sw = table.some(function (id) { return o(id) === 'sw'; });
    if (table.length >= MAX) return L(ST.full);
    if ((jo || eg) && !has('bread')) return L(ST.c.bread);
    if (jo && eg && table.length >= 3 && !sw) return L(ST.c.sweet);
    if (table.length >= 6) return L(ST.c.big);
    if (jo && eg) return L(ST.c.both);
    if (table.length >= 3 && !has('tea') && !has('lemon')) return L(ST.c.drink);
    return L(ST.c.ok);
  }
  function put(id) {
    if (table.length >= MAX) { var p = sd.querySelector('[data-teta] p'); p.textContent = L(ST.full); return; }
    table.push(id); sofraRender('[data-put="' + id + '"]');
    var last = sd.querySelectorAll('.sf__dish'); last = last[last.length - 1]; if (last && !reduce()) last.classList.add('is-new');
    sd.querySelector('[data-sf-live]').textContent = dname(id) + ' · ' + sofraComment();
    store.set('tt-sofra', table);
  }
  sd.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-x')) return sd.close();
    if (b.dataset.put && !sd._dragged) return put(b.dataset.put);
    if (b.dataset.rm != null) { table.splice(+b.dataset.rm, 1); store.set('tt-sofra', table); sofraRender('.sf__dish, [data-put]'); return; }
    if (b.hasAttribute('data-clear')) { table = []; store.set('tt-sofra', table); sofraRender('[data-put]'); return; }
    if (b.hasAttribute('data-send')) {
      var c = C(), n = table.length; table.forEach(function (id, i) { setTimeout(function () { c.add && c.add(id, null); }, i * 60); });
      tell('sofra', { count: n });
      var p = sd.querySelector('[data-teta] p'); p.textContent = L(ST.sent);
      setTimeout(function () { sd.close(); table = []; store.set('tt-sofra', table); c.open && c.open(); }, reduce() ? 200 : 900);
    }
  });
  // drag from the tray onto the table
  sd.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('[data-put]'); if (!b || e.button) return;
    var sx = e.clientX, sy = e.clientY, ghost = null; sd._dragged = false;
    function mv(ev) {
      if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 10) {
        sd._dragged = true; ghost = document.createElement('img'); ghost.src = 'cut/s/' + b.dataset.put + '.webp?v=2'; ghost.className = 'sf__ghost'; sd.append(ghost);
      }
      if (ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; var tb = sd.querySelector('[data-table]').getBoundingClientRect(); sd.querySelector('[data-table]').classList.toggle('is-over', ev.clientX > tb.left && ev.clientX < tb.right && ev.clientY > tb.top && ev.clientY < tb.bottom); }
    }
    function up(ev) {
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up);
      if (ghost) {
        ghost.remove(); var tbl = sd.querySelector('[data-table]'), tb = tbl.getBoundingClientRect(); tbl.classList.remove('is-over');
        if (ev.clientX > tb.left && ev.clientX < tb.right && ev.clientY > tb.top && ev.clientY < tb.bottom) put(b.dataset.put);
        setTimeout(function () { sd._dragged = false; }, 0);
      }
    }
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  });
  function openSofra() { table = store.get('tt-sofra') || []; sofraRender(); sd.showModal(); var f = sd.querySelector('[data-put]'); f && f.focus(); }

  /* ================================================================ nickname */
  var NT = {
    title: ['Your Teta nickname', 'اسم الدلع بتاعك عند تيتا'], label: ['Your name', 'اسمك'], ph: ['Write your first name', 'اكتب اسمك الأول'],
    go: ['Name me, Teta', 'سمّيني يا تيتا'], err: ['Write your name first, habibi.', 'اكتب اسمك الأول يا حبيبي.'],
    intro: ['Every grandchild in this family has a nickname. Tell me your name.', 'كل حفيد في العيلة دي ليه اسم دلع. قولي اسمك.'],
    from: ['From now on, Teta calls you', 'من النهارده تيتا هتناديك'], because: ['Because ', 'عشان '],
    share: ['Share my nickname', 'شارك اسمي'], again: ['Try another name', 'جرّب اسم تاني'], shareT: ['My Teta nickname, from Teta & Teta', 'اسم الدلع بتاعي من تيتا وتيتا'],
    titles: [['Captain', 'الكابتن'], ['Professor', 'البروفيسور'], ['Sultan', 'السلطان'], ['Doctor', 'الدكتور'], ['Maestro', 'المعلم'], ['Pasha', 'الباشا'], ['Boss', 'الريّس'], ['Prince', 'البرنس'], ['Little', 'الصغنن'], ['Champion', 'البطل']],
    foods: [['Mansaf', 'منسف'], ['Molokhia', 'ملوخية'], ['Koshari', 'كشري'], ['Knafeh', 'كنافة'], ['Maqluba', 'مقلوبة'], ['Mahshi', 'محشي'], ['Fatta', 'فتة'], ['Basbousa', 'بسبوسة'], ['Om Ali', 'أم علي'], ['Galaya', 'قلاية']],
    ends: [['of the Pot', 'بتاع الحلّة'], ['the Generous', 'الكريم'], ['the Hungry', 'الجعان'], ['of Second Helpings', 'أبو الطبق التاني'], ['the Spicy', 'الحامي'], ['the Sweet', 'السكّر'], ['of the Last Piece', 'صاحب آخر حتة'], ['the Unstoppable', 'اللي مابيتوقفش']],
    why: [['you always come back for more', 'دايمًا بترجع تاخد تاني'], ['you light up the kitchen', 'بتنوّر المطبخ'], ['you never say no to dessert', 'عمرك ما بتقول لأ للحلو'], ['you eat with your whole heart', 'بتاكل من قلبك'], ['you steal from the pot when Teta isn’t looking', 'بتسرق من الحلّة لما تيتا مش واخدة بالها'], ['you are the loudest at the table', 'صوتك أعلى صوت على السفرة']],
  };
  var nd = dialog('pg--nick', 'nk-h');
  function nickFor(name) {
    var h = hash(name.trim().toLowerCase().replace(/\s+/g, ' '));
    return { t: NT.titles[h % NT.titles.length], f: NT.foods[(h >>> 4) % NT.foods.length], e: NT.ends[(h >>> 9) % NT.ends.length], w: NT.why[(h >>> 14) % NT.why.length] };
  }
  function nickText(n) { return L(n.t) + ' ' + L(n.f) + ' ' + L(n.e); }
  function nickRender(name) {
    var saved = name != null ? name : (store.get('tt-nick') || '');
    var h = head('nk-h', L(NT.title)) + '<div class="nk">';
    if (!name) {
      h += '<div class="nk__teta" data-teta></div><form class="nk__form" data-nk-form novalidate><label class="label" for="nk-in">' + L(NT.label) + '</label>' +
        '<input class="input" id="nk-in" maxlength="30" autocomplete="given-name" placeholder="' + L(NT.ph) + '" value="' + esc(saved) + '" aria-describedby="nk-err">' +
        '<span class="err" id="nk-err" hidden>' + L(NT.err) + '</span><button type="submit" class="btn btn--primary">' + L(NT.go) + '</button></form>';
      nd.innerHTML = h + '</div>';
      var t = nd.querySelector('[data-teta]'); t.append(faceEl('jo'), faceEl('eg')); var p = document.createElement('p'); p.textContent = L(NT.intro); t.append(p);
      setTimeout(function () { nd.querySelector('#nk-in').focus(); }, 30);
      return;
    }
    var n = nickFor(name);
    h += '<div class="nk__card' + (reduce() ? '' : ' is-in') + '"><span class="nk__ribbon" aria-hidden="true"></span><div class="nk__faces" data-faces></div>' +
      '<p class="nk__from">' + L(NT.from) + '</p><h3 class="nk__name" tabindex="-1">' + esc(nickText(n)) + '</h3>' +
      '<p class="nk__why">' + L(NT.because) + esc(L(n.w)) + '.</p><p class="nk__real">' + esc(name) + '</p></div>' +
      '<div class="nk__btns"><button type="button" class="btn btn--primary" data-nk-share>' + L(NT.share) + '</button><button type="button" class="btn btn--ghost" data-nk-again>' + L(NT.again) + '</button></div><p class="nk__msg" role="status" aria-live="polite"></p>';
    nd.innerHTML = h + '</div>';
    nd.querySelector('[data-faces]').append(faceEl('jo'), faceEl('eg'));
    nd.querySelector('.nk__name').focus({ preventScroll: true });
    nd._name = name; store.set('tt-nick', name);
    tell('nickname', { nick: nickText(n) });
  }
  nd.addEventListener('submit', function (e) {
    e.preventDefault(); var i = nd.querySelector('#nk-in'), v = i.value.trim();
    if (!v) { i.setAttribute('aria-invalid', 'true'); nd.querySelector('#nk-err').hidden = false; i.focus(); return; }
    nickRender(v);
  });
  nd.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-x')) return nd.close();
    if (b.hasAttribute('data-nk-again')) return nickRender('');
    if (b.hasAttribute('data-nk-share')) {
      var A = ar(), n = nickFor(nd._name), cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; var x = cv.getContext('2d');
      var draw = function () {
        x.fillStyle = '#e2a53a'; x.fillRect(0, 0, 1080, 1350);
        x.fillStyle = 'rgba(42,30,23,.12)'; for (var i = 0; i < 1080; i += 40) for (var j = 0; j < 1250; j += 40) { x.beginPath(); x.arc(i + 20, j + 20, 4, 0, 7); x.fill(); }
        x.fillStyle = '#fbf5ea'; x.strokeStyle = '#2a1e17'; x.lineWidth = 8; x.beginPath(); x.roundRect(90, 250, 900, 760, 40); x.fill(); x.stroke();
        var sp1 = window.ttSprite && window.ttSprite('jo', 'cheer', 1, false, 0), sp2 = window.ttSprite && window.ttSprite('eg', 'cheer', 1, true, 0);
        x.imageSmoothingEnabled = false; if (sp1) x.drawImage(sp1, 330, 60, 200, 260); if (sp2) x.drawImage(sp2, 550, 60, 200, 260);
        x.textAlign = 'center'; x.direction = A ? 'rtl' : 'ltr';
        x.fillStyle = '#5b4a3e'; x.font = (A ? '500 48px "El Messiri"' : 'italic 400 50px "Playfair Display"') + ', serif'; x.fillText(L(NT.from), 540, 420);
        x.fillStyle = '#a8492a'; var full = nickText(n), size = 100; x.font = (A ? '700 ' : '600 ') + size + 'px ' + (A ? '"El Messiri"' : '"Playfair Display"') + ', serif';
        var words = full.split(' '), lines = [], cur = '';
        words.forEach(function (w) { var test = cur ? cur + ' ' + w : w; if (x.measureText(test).width > 780 && cur) { lines.push(cur); cur = w; } else cur = test; }); lines.push(cur);
        lines.slice(0, 3).forEach(function (ln, i) { x.fillText(ln, 540, 560 + i * 120); });
        x.fillStyle = '#2a1e17'; x.font = '600 40px ' + (A ? '"IBM Plex Sans Arabic"' : 'Karla') + ', sans-serif'; x.fillText(L(NT.because) + L(n.w) + '.', 540, 940);
        brand(x, A);
        shareImage(cv, 'my-teta-nickname.png', L(NT.shareT) + ': ' + full, nd.querySelector('.nk__msg'));
      };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw); else draw();
    }
  });
  function openNick() { var s = store.get('tt-nick'); nickRender(s || ''); nd.showModal(); }

  /* ================================================================ Teta's fridge */
  var MAG = [
    ['first', 'img:bread', ['First bite', 'أول لقمة'], ['Add your first dish', 'ضيف أول أكلة']],
    ['five', 'img:mansaf', ['Big appetite', 'نفس مفتوحة'], ['Have 5 dishes in your basket', 'خلّي في السلة ٥ أطباق']],
    ['both', 'img:molokhia', ['Two kitchens', 'مطبخين'], ['Add a dish from each Teta', 'ضيف أكلة من كل تيتا']],
    ['sweet', 'img:knafeh', ['Sweet tooth', 'بتاع حلويات'], ['Add a dessert', 'ضيف حاجة حلوة']],
    ['quiz', 'svg:q', ['Know yourself', 'اعرف نفسك'], ['Take the dish quiz', 'اعمل اختبار الأكلات']],
    ['flip', 'img:maqluba', ['Perfect dome', 'قبّة مظبوطة'], ['Get a perfect flip', 'اقلب قلبة مظبوطة']],
    ['flip500', 'svg:trophy', ['Maqluba master', 'معلم المقلوبة'], ['Score 500 in the flip game', 'اجمع ٥٠٠ نقطة في لعبة القلب']],
    ['coffee', 'svg:cup', ['Future seen', 'شفت بختك'], ['Get your coffee cup read', 'خلّي تيتا تقرالك الفنجان']],
    ['sofra', 'img:fatta', ['Table setter', 'جهّز السفرة'], ['Build a table and send it', 'اعمل سفرة وابعتها']],
    ['nick', 'svg:tag', ['Named by Teta', 'تيتا سمّتك'], ['Get your Teta nickname', 'خد اسم الدلع بتاعك']],
    ['chat', 'svg:chat', ['Chatterbox', 'رغّاي'], ['Ask the Tetas 10 questions', 'اسأل التيتات ١٠ أسئلة']],
    ['party', 'svg:party', ['Party animal', 'عاشق الحفلات'], ['Find the secret dance party', 'لاقي حفلة الرقص السرية']],
    ['night', 'svg:moon', ['Night owl', 'سهران'], ['Visit after midnight', 'ادخل الموقع بعد نص الليل']],
    ['dark', 'svg:star', ['Lights off', 'النور طفي'], ['Try dark mode', 'جرّب الوضع الليلي']],
    ['lang', 'svg:globe', ['Two languages', 'لغتين'], ['Switch the language', 'غيّر اللغة']],
    ['ramadan', 'svg:lantern', ['Ramadan spirit', 'روح رمضان'], ['See Ramadan mode', 'شوف وضع رمضان']],
    ['gift', 'svg:gift', ['Secret angel', 'الملاك السري'], ['Send a secret gift', 'ابعت هدية سرية']],
    ['poke', 'svg:heart', ['Teta’s favourite', 'حبيب تيتا'], ['Poke the corner Teta until she hugs you', 'زُقّ تيتا اللي في الركن لحد ما تحضنك']],
  ];
  var ICO = {
    q: '<text x="20" y="29" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="28" font-weight="700" fill="#2a1e17">?</text>',
    trophy: '<path d="M12 8h16v8a8 8 0 0 1-16 0zM12 10H6c0 6 3 8 6 8M28 10h6c0 6-3 8-6 8M17 24h6v5h-6zM13 30h14v4H13z" fill="#e2a53a" stroke="#2a1e17" stroke-width="2" stroke-linejoin="round"/>',
    cup: '<path d="M9 14h22l-3 14a5 5 0 0 1-5 4h-6a5 5 0 0 1-5-4z" fill="#fffdf8" stroke="#2a1e17" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 19h20" stroke="#a8492a" stroke-width="3"/><path d="M16 10c0-3 3-3 3-6M22 10c0-3 3-3 3-6" fill="none" stroke="#8a7560" stroke-width="2" stroke-linecap="round"/>',
    tag: '<path d="M6 12h20l8 8-8 8H6z" fill="#fffdf8" stroke="#2a1e17" stroke-width="2.2" stroke-linejoin="round"/><circle cx="27" cy="20" r="2.2" fill="#2a1e17"/><path d="M11 18h11M11 23h7" stroke="#a8492a" stroke-width="2.6" stroke-linecap="round"/>',
    chat: '<path d="M6 8h28v18H18l-7 6v-6H6z" fill="#fffdf8" stroke="#2a1e17" stroke-width="2.2" stroke-linejoin="round"/><circle cx="14" cy="17" r="2" fill="#a8492a"/><circle cx="20" cy="17" r="2" fill="#a8492a"/><circle cx="26" cy="17" r="2" fill="#a8492a"/>',
    party: '<path d="M6 34l8-22 14 14z" fill="#e2a53a" stroke="#2a1e17" stroke-width="2.2" stroke-linejoin="round"/><circle cx="26" cy="8" r="2.5" fill="#a8492a"/><circle cx="33" cy="16" r="2" fill="#1f4d47"/><path d="M20 6l2 4M30 26l4 1M24 12c3-2 6 0 8-2" stroke="#2a1e17" stroke-width="2" stroke-linecap="round" fill="none"/>',
    moon: '<path d="M24 6a14 14 0 1 0 10 22A11 11 0 1 1 24 6z" fill="#f6d27a" stroke="#2a1e17" stroke-width="2.2"/>',
    star: '<path d="M20 5l4.4 9.2 9.9-2.3-4.4 9.2 7.9 6.3-9.9 2.2v10.2L20 33.4l-7.9 6.4V29.6l-9.9-2.2 7.9-6.3-4.4-9.2 9.9 2.3z" transform="translate(2 -1) scale(.9)" fill="#fffdf8" stroke="#2a1e17" stroke-width="2.2" stroke-linejoin="round"/>',
    globe: '<circle cx="20" cy="20" r="13" fill="#d8e6e1" stroke="#2a1e17" stroke-width="2.2"/><path d="M7 20h26M20 7c-6 7-6 19 0 26M20 7c6 7 6 19 0 26" fill="none" stroke="#2a1e17" stroke-width="2"/>',
    lantern: '<path d="M20 3v5M15 8h10l2 4H13z" stroke="#2a1e17" stroke-width="2" fill="#c8902c"/><path d="M13 12h14l4 10-4 10H13l-4-10z" fill="#f6c24d" stroke="#2a1e17" stroke-width="2.2" stroke-linejoin="round"/><path d="M13 12l7 20M27 12l-7 20" stroke="#a8492a" stroke-width="1.6"/>',
    gift: '<path d="M7 16h26v6H7zM9 22h22v12H9z" fill="#a8492a" stroke="#2a1e17" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 16v18" stroke="#e2a53a" stroke-width="4"/><path d="M20 16c-3-6-10-7-10-3s7 3 10 3zm0 0c3-6 10-7 10-3s-7 3-10 3z" fill="#e2a53a" stroke="#2a1e17" stroke-width="2"/>',
    heart: '<path d="M20 34 6 20a7.5 7.5 0 0 1 14-9 7.5 7.5 0 0 1 14 9z" fill="#d6453b" stroke="#2a1e17" stroke-width="2.2" stroke-linejoin="round"/>',
  };
  var FT = {
    title: ['Teta’s fridge', 'تلاجة تيتا'], count: ['{n} of {t} magnets', '{n} من {t} مغناطيس'], locked: ['Locked', 'مقفول'],
    got: ['New fridge magnet!', 'مغناطيس جديد للتلاجة!'], open: ['Open the fridge', 'افتح التلاجة'],
    all: ['You found them all! Teta is putting your photo on the fridge.', 'لقيتهم كلهم! تيتا هتعلّق صورتك على التلاجة.'],
    intro: ['Every magnet is something you did. Tap a locked one for a hint.', 'كل مغناطيس حاجة إنت عملتها. دوس على المقفول عشان تاخد تلميحة.'],
  };
  var got = store.get('tt-fridge') || {};
  var fd = dialog('pg--fridge', 'fr-h');
  function magIcon(m) {
    if (m[1].indexOf('img:') === 0) return '<img src="cut/s/' + m[1].slice(4) + '.webp?v=2" alt="">';
    return '<svg viewBox="0 0 40 40" aria-hidden="true">' + ICO[m[1].slice(4)] + '</svg>';
  }
  function countText() { var n = Object.keys(got).length; return L(FT.count).replace('{n}', n).replace('{t}', MAG.length); }
  function fridgeRender() {
    var n = Object.keys(got).length;
    var h = head('fr-h', L(FT.title)) + '<div class="fr"><div class="fr__top"><div class="fr__teta" data-teta></div><p class="fr__count">' + countText() + '</p></div>' +
      '<div class="fr__door"><span class="fr__handle" aria-hidden="true"></span><ul class="fr__mags">';
    MAG.forEach(function (m, i) {
      var on = !!got[m[0]], rot = ((hash(m[0]) % 15) - 7);
      h += '<li class="fr__mag' + (on ? ' is-on' : '') + '" style="--r:' + rot + 'deg"><button type="button" data-mag="' + i + '" aria-label="' + esc(on ? L(m[2]) : L(FT.locked) + ': ' + L(m[3])) + '">' +
        '<span class="fr__ico">' + (on ? magIcon(m) : '<span class="fr__lock">?</span>') + '</span><span class="fr__name">' + esc(on ? L(m[2]) : L(FT.locked)) + '</span></button></li>';
    });
    h += '</ul></div><p class="fr__hint" role="status" aria-live="polite" data-fr-hint></p></div>';
    fd.innerHTML = h;
    var t = fd.querySelector('[data-teta]'); t.append(faceEl('eg')); var p = document.createElement('p'); p.textContent = n === MAG.length ? L(FT.all) : L(FT.intro); t.append(p);
  }
  fd.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-x')) return fd.close();
    if (b.dataset.mag != null) { var m = MAG[+b.dataset.mag]; fd.querySelector('[data-fr-hint]').textContent = (got[m[0]] ? L(m[2]) + ': ' : '') + L(m[3]) + (got[m[0]] ? ' ✓' : ''); }
  });
  function openFridge() { fridgeRender(); fd.showModal(); var f = fd.querySelector('[data-mag]'); f && f.focus(); }
  // a little popup when a magnet is earned
  var pop = document.createElement('div'); pop.className = 'mag-pop'; pop.setAttribute('role', 'status'); pop.setAttribute('aria-live', 'polite'); document.body.append(pop);
  var popT = 0, queue = [];
  function award(id) {
    if (got[id]) return; var m = MAG.find(function (x) { return x[0] === id; }); if (!m) return;
    got[id] = Date.now(); store.set('tt-fridge', got); updateCount();
    queue.push(m); if (queue.length === 1) showPop();
  }
  function showPop() {
    var m = queue[0]; if (!m) return;
    pop.innerHTML = '<span class="mag-pop__ico">' + magIcon(m) + '</span><span class="mag-pop__txt"><small>' + L(FT.got) + '</small><b>' + esc(L(m[2])) + '</b></span><button type="button" data-open-fridge>' + L(FT.open) + '</button>';
    pop.classList.add('is-on'); clearTimeout(popT);
    popT = setTimeout(function () { pop.classList.remove('is-on'); setTimeout(function () { queue.shift(); showPop(); }, 400); }, 4200);
  }
  function updateCount() { var el = document.querySelector('[data-fridge-count]'); if (el) el.textContent = countText(); }
  updateCount();
  // what earns a magnet
  var chatN = 0, kitchen = function (id) { var d = C().dish && C().dish(id); return d && d.o; };
  document.addEventListener('tt:add', function (e) {
    award('first');
    if (e.detail.count >= 5) award('five');
    var ids = C().ids ? C().ids() : [];
    if (ids.some(function (x) { return kitchen(x) === 'jo'; }) && ids.some(function (x) { return kitchen(x) === 'eg'; })) award('both');
    if (kitchen(e.detail.id) === 'sw') award('sweet');
  });
  document.addEventListener('tt:quiz', function () { award('quiz'); });
  document.addEventListener('tt:flipperfect', function () { award('flip'); });
  document.addEventListener('tt:flipgame', function (e) { if (e.detail.score >= 500) award('flip500'); });
  document.addEventListener('tt:coffee', function () { setTimeout(function () { award('coffee'); }, 1200); });
  document.addEventListener('tt:sofra', function () { award('sofra'); });
  document.addEventListener('tt:nickname', function () { setTimeout(function () { award('nick'); }, 900); });
  document.addEventListener('tt:chatask', function () { chatN++; var t = (store.get('tt-chatn') || 0) + 1; store.set('tt-chatn', t); if (t >= 10) award('chat'); });
  document.addEventListener('tt:party', function () { setTimeout(function () { award('party'); }, 1500); });
  document.addEventListener('tt:theme', function (e) { if (e.detail.dark) award('dark'); });
  document.addEventListener('tt:lang', function () { award('lang'); });
  document.addEventListener('tt:ramadan', function () { award('ramadan'); });
  document.addEventListener('tt:gift', function () { award('gift'); });
  document.addEventListener('tt:poked', function () { award('poke'); });
  try { var hr = +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Africa/Cairo' }).format(new Date()); if (hr >= 0 && hr < 5) setTimeout(function () { award('night'); }, 6000); } catch (e) {}

  /* ================================================================ hot and cold days */
  var WT = {
    hot: ['{t}° in Cairo. Teta says: something cold!', '{t}° في القاهرة. تيتا بتقول: حاجة ساقعة!'],
    warm: ['{t}° in Cairo. Perfect koshari weather.', '{t}° في القاهرة. جو كشري مظبوط.'],
    cold: ['{t}° in Cairo? Wear a jacket and have molokhia.', '{t}° في القاهرة؟ البس جاكيت وكُل ملوخية.'],
    shot: ['Cairo summer. Teta says: something cold!', 'صيف القاهرة. تيتا بتقول: حاجة ساقعة!'],
    swarm: ['Lovely Cairo weather. Perfect for koshari.', 'جو القاهرة حلو. مظبوط للكشري.'],
    scold: ['Cairo winter. Wear a jacket and have molokhia.', 'شتا القاهرة. البس جاكيت وكُل ملوخية.'],
  };
  var PICK = { hot: ['lemon', 'roz'], warm: ['koshari', 'lemon'], cold: ['molokhia', 'omali'] };
  var wx = { kind: null, temp: null };
  function season() { var m = new Date().getMonth() + 1; return m >= 5 && m <= 10 ? 'hot' : (m === 12 || m <= 2) ? 'cold' : 'warm'; }
  var chip = document.createElement('div'); chip.className = 'wx'; chip.hidden = true;
  function wxRender() {
    if (!wx.kind) return;
    var k = wx.kind, line = wx.temp != null ? L(WT[k]).replace('{t}', Math.round(wx.temp)) : L(WT['s' + k]);
    if (ar() && wx.temp != null) line = line.replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
    var ico = k === 'hot' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="#e2a53a"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" stroke="#e2a53a" stroke-width="2" stroke-linecap="round"/></svg>'
      : k === 'cold' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 3 3-3M9 20l3-3 3 3" fill="none" stroke="#5a8fb0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="9" r="4" fill="#e2a53a"/><path d="M7 19h11a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.4 1.6A3.3 3.3 0 0 0 7 19z" fill="#fffdf8" stroke="#2a1e17" stroke-width="1.6"/></svg>';
    chip.innerHTML = '<span class="wx__ico">' + ico + '</span><span class="wx__txt">' + esc(line) + '</span>' +
      PICK[k].map(function (id) { var d = C().dish && C().dish(id); return d ? '<button type="button" class="wx__add" data-wx="' + id + '"><span aria-hidden="true">+</span> ' + esc(dname(id)) + '</button>' : ''; }).join('');
    chip.hidden = false;
  }
  chip.addEventListener('click', function (e) { var b = e.target.closest('[data-wx]'); if (b) C().add && C().add(b.dataset.wx, b); });
  var host = document.querySelector('.hero__facts');
  if (host) host.after(chip); else { var hc = document.querySelector('.hero__copy'); hc && hc.append(chip); }
  wx.kind = season(); wxRender();
  try {
    var ctl = new AbortController(); setTimeout(function () { ctl.abort(); }, 4000);
    fetch('https://api.open-meteo.com/v1/forecast?latitude=30.04&longitude=31.24&current=temperature_2m&timezone=Africa%2FCairo', { signal: ctl.signal })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { var t = j && j.current && j.current.temperature_2m; if (typeof t === 'number') { wx.temp = t; wx.kind = t >= 30 ? 'hot' : t >= 20 ? 'warm' : 'cold'; wxRender(); tell('weather', { temp: t, kind: wx.kind }); } })
      .catch(function () {});
  } catch (e) {}
  window.ttWeather = wx;

  /* ================================================================ opening and language */
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-open-coffee]')) openCoffee();
    if (e.target.closest('[data-open-sofra]')) openSofra();
    if (e.target.closest('[data-open-nick]')) openNick();
    if (e.target.closest('[data-open-fridge]')) { pop.classList.remove('is-on'); openFridge(); }
  });
  new MutationObserver(function () {
    updateCount(); wxRender();
    if (cd.open) coffeeRender(); if (sd.open) sofraRender(); if (fd.open) fridgeRender();
    if (nd.open) nickRender(nd.querySelector('.nk__card') ? nd._name : '');
  }).observe(H, { attributes: true, attributeFilter: ['lang'] });
})();
