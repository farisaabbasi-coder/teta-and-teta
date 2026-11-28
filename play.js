/* Play with the Tetas: the "Which dish are you?" quiz (with a share card) and the maqluba flip game.
   Both open in a <dialog>, work in English and Arabic, with keyboard, touch and reduced motion. */
(function () {
  var H = document.documentElement;
  var ar = function () { return H.lang === 'ar'; };
  var L = function (p) { return p[ar() ? 1 : 0]; };
  var C = function () { return window.ttCart || {}; };
  var reduce = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches || H.classList.contains('arm'); };
  var store = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var tell = function (type, detail) { document.dispatchEvent(new CustomEvent('tt:' + type, { detail: detail || {} })); };
  var money = function (n) { return ar() ? n + ' ج.م' : 'EGP ' + n; };
  var closeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

  function dialog(cls, labelId) {
    var d = document.createElement('dialog'); d.className = 'pg ' + cls; d.setAttribute('aria-labelledby', labelId);
    document.body.append(d);
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    return d;
  }
  function face(cv, who) {
    var sp = window.ttSprite && window.ttSprite(who, 'stand', 1, who === 'eg', 0); if (!sp) return;
    var x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 16, 13); x.drawImage(sp, 2, 0, 16, 13, 0, 0, 16, 13);
  }
  function faceEl(who) { var c = document.createElement('canvas'); c.width = 16; c.height = 13; c.className = 'pg__face'; c.setAttribute('aria-hidden', 'true'); face(c, who); return c; }

  /* =================================================================== quiz */
  var QUIZ = [
    { q: ['It’s Friday. You…', 'النهارده الجمعة. إنت…'], a: [
      [['Invite the whole family over', 'تعزم العيلة كلها'], { mansaf: 2, fatta: 1 }],
      [['Sleep till noon, then eat in pyjamas', 'تنام للضهر وتاكل بالبيجامة'], { omali: 2, molokhia: 1 }],
      [['Go out somewhere loud with friends', 'تخرج مع صحابك في مكان دوشة'], { koshari: 2, maqluba: 1 }],
      [['Make a plan, then change it three times', 'تعمل خطة وتغيرها تلات مرات'], { mahshi: 2, knafeh: 1 }]] },
    { q: ['Your friends call you…', 'صحابك بيقولوا عليك…'], a: [
      [['The drama', 'الدراما'], { maqluba: 2, koshari: 1 }],
      [['The mum of the group', 'أم الشلة'], { fatta: 2, mahshi: 1 }],
      [['The sweet one', 'اللي قلبه أبيض'], { knafeh: 2, omali: 1 }],
      [['Always late, but worth it', 'دايمًا متأخر بس يستاهل'], { molokhia: 2, mansaf: 1 }]] },
    { q: ['Pick a superpower', 'اختار قوة خارقة'], a: [
      [['Make anyone feel at home', 'تخلي أي حد يحس إنه في بيته'], { mansaf: 2, omali: 1 }],
      [['Never get tired', 'ماتتعبش أبدًا'], { koshari: 2, fatta: 1 }],
      [['Melt hearts', 'تدوّب القلوب'], { knafeh: 2, molokhia: 1 }],
      [['Endless patience', 'صبر مالوش آخر'], { mahshi: 2, maqluba: 1 }]] },
    { q: ['When you’re stressed, you…', 'لما تتوتر بتعمل إيه؟'], a: [
      [['Cook for everyone', 'تطبخ للكل'], { fatta: 2, mansaf: 1 }],
      [['Cry a little, then eat dessert', 'تعيط شوية وبعدين تاكل حلو'], { omali: 2, knafeh: 1 }],
      [['Get louder', 'صوتك يعلى'], { koshari: 2, maqluba: 1 }],
      [['Stay calm and fold the laundry', 'تهدى وتطبّق الغسيل'], { mahshi: 2, molokhia: 1 }]] },
    { q: ['Your phone wallpaper is…', 'خلفية موبايلك…'], a: [
      [['A family photo', 'صورة العيلة'], { mansaf: 2, mahshi: 1 }],
      [['A sunset', 'غروب الشمس'], { knafeh: 2, molokhia: 1 }],
      [['A meme', 'ميم'], { koshari: 2, omali: 1 }],
      [['Your food', 'أكلك'], { maqluba: 2, fatta: 1 }]] },
    { q: ['At a wedding, you’re…', 'في الفرح، إنت…'], a: [
      [['On the dance floor all night', 'على الديسك طول الليل'], { maqluba: 2, koshari: 1 }],
      [['Next to the buffet', 'جنب البوفيه'], { fatta: 2, mansaf: 1 }],
      [['Giving a speech that makes people cry', 'بتقول كلمة تبكّي الناس'], { molokhia: 2, knafeh: 1 }],
      [['Looking after all the kids', 'بتاخد بالك من كل العيال'], { mahshi: 2, omali: 1 }]] },
  ];
  var RES = {
    mansaf: { n: ['Mansaf', 'منسف'], who: 'jo', t: ['Generous, a little loud, and you show love with food. People gather round you without being asked.', 'كريم، وصوتك عالي شوية، وبتحب الناس بالأكل. الناس بتتلم حواليك من غير ما تطلب.'], tr: [['Generous', 'كريم'], ['Loyal', 'جدع'], ['The centre of every gathering', 'نص أي لمّة']], c: ['Of course you are. I knew it the moment I saw you.', 'طبعًا. كنت عارفة من أول ما شفتك.'] },
    molokhia: { n: ['Molokhia', 'ملوخية'], who: 'eg', t: ['Smooth, deep and a little mysterious. People either get you or they don’t, and the ones who do are obsessed.', 'ناعم وعميق وغامض شوية. الناس يا تفهمك يا لأ، واللي بيفهموك بيتعلقوا بيك.'], tr: [['Deep', 'عميق'], ['Comforting', 'مريح'], ['Unforgettable', 'ماتتنسيش']], c: ['Gasp! I’m so proud of you.', 'شهقة! أنا فخورة بيك أوي.'] },
    koshari: { n: ['Koshari', 'كشري'], who: 'eg', t: ['Busy, loud, a mix of everything, and somehow it all works. Never boring for one second.', 'مشغول، دوشة، خليط من كل حاجة، وبرضه كله ماشي. عمرك ما بتبقى ممل.'], tr: [['Full of energy', 'طاقة'], ['Funny', 'دمك خفيف'], ['A little spicy', 'حامي شوية']], c: ['Careful, habibi, you’re spicy.', 'براحة يا حبيبي، إنت حامي.'] },
    knafeh: { n: ['Knafeh', 'كنافة'], who: 'jo', t: ['Sweet, warm and you melt hearts. Everyone wants a piece of you, and you let them.', 'حلو ودافي وبتدوّب القلوب. الكل عايز حتة منك، وإنت بتديهم.'], tr: [['Sweet', 'حنين'], ['Warm', 'دافي'], ['Everyone’s favourite', 'حبيب الكل']], c: ['Warm and sweet, just like you should be.', 'سخن وحلو، زي ما لازم تكون.'] },
    maqluba: { n: ['Maqluba', 'مقلوبة'], who: 'jo', t: ['Dramatic and a total showstopper. When you walk in, people clap. You were born for the big reveal.', 'دراما ومبهر. لما تدخل الناس بتسقف. إنت اتولدت عشان اللحظة الكبيرة.'], tr: [['Dramatic', 'دراما'], ['Brave', 'جريء'], ['Unforgettable entrance', 'دخلة ماتتنسيش']], c: ['Flip it with confidence, habibi. Like you do everything.', 'اقلبها وإنت واثق يا حبيبي. زي ما بتعمل كل حاجة.'] },
    mahshi: { n: ['Mahshi', 'محشي'], who: 'eg', t: ['Patient and detailed, every little thing done by hand. You’re the reason things actually work.', 'صبور وبتاع تفاصيل، كل حاجة صغيرة بإيدك. إنت السبب إن الحاجات بتمشي.'], tr: [['Patient', 'صبور'], ['Careful', 'دقيق'], ['Secretly the best', 'أحسن واحد من غير ما يبان']], c: ['The best ones are at the bottom of the pot. Like you.', 'أحلى صوابع في قعر الحلّة. زيك.'] },
    fatta: { n: ['Fatta', 'فتة'], who: 'eg', t: ['Every party needs you. You feed people, you hold everyone together. You are the celebration.', 'أي عزومة محتاجاك. بتأكّل الناس وبتلم الكل. إنت نفسك العيد.'], tr: [['Big heart', 'قلب كبير'], ['Host', 'صاحب واجب'], ['Celebration', 'فرحة']], c: ['With you, every day is Eid.', 'معاك كل يوم عيد.'] },
    omali: { n: ['Om Ali', 'أم علي'], who: 'eg', t: ['Cosy and comforting, the warm hug of the group. People come to you when they need a soft place to land.', 'دافي ومريح، حضن الشلة. الناس بتجيلك لما تحتاج مكان حنين.'], tr: [['Cosy', 'دافي'], ['Kind', 'طيب'], ['The best hugs', 'أحلى حضن']], c: ['Come here, let me hug you.', 'تعالى في حضني.'] },
  };
  var QT = {
    title: ['Which dish are you?', 'إنت أنهي أكلة؟'], of: ['Question {n} of 6', 'سؤال {n} من ٦'], close: ['Close', 'اقفل'],
    you: ['You’re', 'إنت'], add: ['Add it', 'ضيفها'], share: ['Share my result', 'شارك النتيجة'], again: ['Take it again', 'اعمله تاني'],
    saved: ['Image saved. Post it and tag us!', 'الصورة اتحفظت. انشرها ومنشنّا!'], cta: ['Which dish are you? Find out at Teta & Teta', 'إنت أنهي أكلة؟ اعرف عند تيتا وتيتا'],
    imA: ['I’m', 'أنا'], back: ['Back', 'رجوع'],
  };
  var qd = dialog('pg--quiz', 'quiz-h'), qi = 0, score = {}, picks = [];
  function quizStart() { qi = 0; score = {}; picks = []; quizRender(); }
  function quizHead() {
    return '<header class="pg__head"><h2 class="pg__title" id="quiz-h">' + L(QT.title) + '</h2><button type="button" class="pg__x" data-x aria-label="' + L(QT.close) + '">' + closeIcon + '</button></header>';
  }
  function quizRender(dir) {
    if (qi >= QUIZ.length) return quizResult();
    var Q = QUIZ[qi];
    var h = quizHead() + '<div class="qz">' +
      '<div class="qz__bar" role="progressbar" aria-valuemin="0" aria-valuemax="6" aria-valuenow="' + qi + '"><i style="width:' + (qi / 6 * 100) + '%"></i></div>' +
      '<p class="qz__n">' + L(QT.of).replace('{n}', ar() ? String(qi + 1).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) : qi + 1) + '</p>' +
      '<h3 class="qz__q" tabindex="-1">' + L(Q.q) + '</h3><div class="qz__a">';
    Q.a.forEach(function (a, i) { h += '<button type="button" class="qz__opt" data-i="' + i + '"><span class="qz__k" aria-hidden="true">' + 'ABCD'[i] + '</span><span>' + L(a[0]) + '</span></button>'; });
    h += '</div>' + (qi ? '<button type="button" class="qz__back" data-back>' + L(QT.back) + '</button>' : '') + '</div>';
    qd.innerHTML = h;
    var card = qd.querySelector('.qz'); if (!reduce()) card.classList.add(dir === -1 ? 'is-in-back' : 'is-in');
    qd.querySelector('.qz__q').focus({ preventScroll: true });
  }
  function quizResult() {
    var best = 'mansaf', top = -1;
    Object.keys(RES).forEach(function (k) { var v = score[k] || 0; if (v > top || (v === top && Math.random() < .5)) { top = v; best = k; } });
    var r = RES[best], d = C().dish ? C().dish(best) : null, nm = L(r.n);
    store.set('tt-quiz', best);
    var h = quizHead() + '<div class="qr">' +
      '<div class="qr__art"><span class="qr__burst" aria-hidden="true"></span><img src="cut/' + best + '.webp?v=2" alt=""></div>' +
      '<p class="qr__you">' + L(QT.you) + '</p><h3 class="qr__name" tabindex="-1">' + nm + '</h3>' +
      '<p class="qr__t">' + L(r.t) + '</p><ul class="qr__tr">' + r.tr.map(function (x) { return '<li>' + L(x) + '</li>'; }).join('') + '</ul>' +
      '<div class="qr__teta"></div>' +
      '<div class="qr__btns">' + (d ? '<button type="button" class="btn btn--primary" data-add="' + best + '"><svg aria-hidden="true"><use href="#i-plus"/></svg><span>' + L(QT.add) + ' · ' + money(d.p) + '</span></button>' : '') +
      '<button type="button" class="btn btn--ghost" data-share><span>' + L(QT.share) + '</span></button>' +
      '<button type="button" class="btn btn--ghost" data-again><span>' + L(QT.again) + '</span></button></div><p class="qr__msg" role="status" aria-live="polite"></p></div>';
    qd.innerHTML = h;
    var tt = qd.querySelector('.qr__teta'); tt.append(faceEl(r.who)); var sp = document.createElement('p'); sp.textContent = L(r.c); tt.append(sp);
    if (!reduce()) qd.querySelector('.qr').classList.add('is-in');
    qd.querySelector('.qr__name').focus({ preventScroll: true });
    qd._res = best;
    tell('quiz', { id: best, name: nm });
  }
  qd.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-x')) return qd.close();
    if (b.dataset.i != null) {
      var a = QUIZ[qi].a[+b.dataset.i]; picks[qi] = a[1];
      b.classList.add('is-picked'); qd.querySelectorAll('.qz__opt').forEach(function (o) { o.disabled = true; });
      Object.keys(a[1]).forEach(function (k) { score[k] = (score[k] || 0) + a[1][k]; });
      setTimeout(function () { qi++; quizRender(1); }, reduce() ? 60 : 320);
      return;
    }
    if (b.hasAttribute('data-back')) { qi--; var p = picks[qi]; if (p) Object.keys(p).forEach(function (k) { score[k] -= p[k]; }); quizRender(-1); return; }
    if (b.dataset.add) { C().add && C().add(b.dataset.add, b); return; }
    if (b.hasAttribute('data-again')) return quizStart();
    if (b.hasAttribute('data-share')) return shareCard(qd._res, b);
  });
  qd.addEventListener('keydown', function (e) { var k = e.key.toUpperCase(); var i = 'ABCD'.indexOf(k); if (i >= 0 && !e.altKey && !e.ctrlKey && !e.metaKey) { var o = qd.querySelectorAll('.qz__opt')[i]; if (o && !o.disabled) o.click(); } });

  /* the share card: a 1080x1350 picture for Instagram */
  function shareCard(id, btn) {
    var r = RES[id], d = C().dish(id), A = ar(), nm = L(r.n);
    var cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; var x = cv.getContext('2d');
    var img = new Image(); img.src = 'cut/' + id + '.webp?v=2';
    var draw = function () {
      x.fillStyle = '#fbf5ea'; x.fillRect(0, 0, 1080, 1350);
      x.fillStyle = '#a8492a'; x.fillRect(0, 0, 1080, 230);
      x.fillStyle = 'rgba(255,255,255,.08)'; for (var i = 0; i < 1080; i += 36) for (var j = 0; j < 230; j += 36) { x.beginPath(); x.arc(i + 18, j + 18, 3, 0, 7); x.fill(); }
      x.textAlign = 'center'; x.direction = A ? 'rtl' : 'ltr';
      x.fillStyle = '#fbf5ea'; x.font = '700 92px "Aref Ruqaa", serif'; x.fillText('تيتا وتيتا', 540, 150);
      x.fillStyle = '#5b4a3e'; x.font = (A ? '500 52px "El Messiri"' : 'italic 400 56px "Playfair Display"') + ', serif'; x.fillText(L(QT.imA) + '…', 540, 330);
      x.fillStyle = '#2a1e17'; x.font = (A ? '600 120px "El Messiri"' : '500 116px "Playfair Display"') + ', serif';
      var size = A ? 120 : 116; while (x.measureText(nm).width > 960 && size > 60) { size -= 6; x.font = (A ? '600 ' + size + 'px "El Messiri"' : '500 ' + size + 'px "Playfair Display"') + ', serif'; }
      x.fillText(nm, 540, 470);
      x.fillStyle = '#f3dccd'; x.beginPath(); x.arc(540, 820, 300, 0, 7); x.fill();
      if (img.complete && img.naturalWidth) x.drawImage(img, 540 - 290, 820 - 290, 580, 580);
      x.font = '600 40px ' + (A ? '"IBM Plex Sans Arabic"' : 'Karla') + ', sans-serif'; x.fillStyle = '#88391c';
      x.fillText(r.tr.map(function (t) { return L(t); }).join('  ·  '), 540, 1185);
      x.fillStyle = '#1f4d47'; x.fillRect(0, 1250, 1080, 100);
      x.fillStyle = '#fbf5ea'; x.font = '600 36px ' + (A ? '"IBM Plex Sans Arabic"' : 'Karla') + ', sans-serif'; x.fillText(L(QT.cta), 540, 1312);
      cv.toBlob(function (blob) {
        var name = 'teta-and-teta-' + id + '.png', file = new File([blob], name, { type: 'image/png' }), msg = qd.querySelector('.qr__msg');
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: L(QT.title), text: L(QT.imA) + ' ' + nm + '! ' + L(QT.cta) }).catch(function () {});
        } else {
          var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
          if (msg) msg.textContent = L(QT.saved);
        }
      }, 'image/png');
    };
    var go = function () { if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw); else draw(); };
    if (img.complete) go(); else { img.onload = go; img.onerror = go; }
  }

  /* =================================================================== game */
  var GT = {
    title: ['Flip the maqluba', 'اقلب المقلوبة'], close: ['Close', 'اقفل'],
    how: ['Tap, click or press Space when the needle is in the green. The smaller the green, the bigger the challenge.', 'دوس أو اضغط مسافة لما المؤشر يبقى في الأخضر. كل ما الأخضر يصغر، التحدي يكبر.'],
    start: ['Start', 'ابدأ'], again: ['Play again', 'العب تاني'], score: ['Score', 'النقط'], best: ['Best', 'أعلى نتيجة'], lives: ['Lives', 'الأرواح'],
    flip: ['Tap to flip!', 'دوس عشان تقلب!'], perfect: ['Perfect dome!', 'قبّة مظبوطة!'], good: ['Not bad!', 'مش وحش!'], fail: ['Salad!', 'سلطة!'],
    over: ['Game over', 'خلصت اللعبة'], newBest: ['New best score!', 'رقم قياسي جديد!'], combo: ['Combo ×', 'كومبو ×'],
    tp: [['Mashallah! Look at that dome!', 'ما شاء الله! بص على القبّة!'], ['You flip like my mother.', 'بتقلب زي أمي.'], ['The family is clapping!', 'العيلة بتسقف!']],
    tg: [['A little shy, but good.', 'مكسوفة شوية بس حلوة.'], ['It stood! Mostly.', 'وقفت! تقريبًا.']],
    tf: [['We call that salad.', 'دي اسمها سلطة.'], ['Don’t worry, it still tastes good.', 'ماتقلقش، طعمها حلو برضه.'], ['Too early, habibi!', 'بدري يا حبيبي!']],
    endL: [['Ya habibi, you have the hands of a Teta!', 'يا حبيبي، إيديك إيدين تيتا!'], ['Not bad! Come back and practise.', 'مش وحش! تعالى اتمرن تاني.'], ['Maybe just order the maqluba.', 'يمكن الأحسن تطلب المقلوبة جاهزة.']],
    order: ['Order a real one', 'اطلب واحدة بجد'],
  };
  var gd = dialog('pg--game', 'game-h');
  gd.innerHTML = '<header class="pg__head"><h2 class="pg__title" id="game-h"></h2><button type="button" class="pg__x" data-x>' + closeIcon + '</button></header>' +
    '<div class="gm"><div class="gm__hud"><span class="gm__lives" data-lives></span><span class="gm__score"><small data-score-l></small><b data-score>0</b></span><span class="gm__best"><small data-best-l></small><b data-best>0</b></span></div>' +
    '<div class="gm__stage" data-stage><canvas width="800" height="960" data-cv></canvas>' +
    '<div class="gm__over" data-over><div class="gm__panel"><div class="gm__teta" data-teta></div><h3 data-over-h></h3><p data-over-p></p><div class="gm__btns"><button type="button" class="btn btn--primary" data-start></button><button type="button" class="btn btn--ghost" data-order hidden></button></div></div></div></div>' +
    '<p class="sr-only" role="status" aria-live="assertive" data-live></p></div>';
  var cv = gd.querySelector('[data-cv]'), ctx = cv.getContext('2d'), stage = gd.querySelector('[data-stage]');
  var maq = new Image(); maq.src = 'cut/maqluba.webp?v=2';
  var G = { state: 'idle', score: 0, lives: 3, combo: 0, zone: .24, zc: .5, speed: .8, t: 0, needle: 0, phase: 0, res: null, pieces: [], msg: '', msgT: 0, best: store.get('tt-flip-best') || 0, raf: 0, last: 0 };
  function glabels() {
    gd.querySelector('#game-h').textContent = L(GT.title); gd.querySelector('[data-x]').setAttribute('aria-label', L(GT.close));
    gd.querySelector('[data-score-l]').textContent = L(GT.score); gd.querySelector('[data-best-l]').textContent = L(GT.best);
    stage.setAttribute('aria-label', L(GT.flip)); stage.setAttribute('role', 'button'); stage.tabIndex = 0;
  }
  function hud() {
    gd.querySelector('[data-score]').textContent = G.score; gd.querySelector('[data-best]').textContent = G.best;
    var lv = gd.querySelector('[data-lives]'); lv.setAttribute('aria-label', L(GT.lives) + ': ' + G.lives);
    lv.innerHTML = [0, 1, 2].map(function (i) { return '<i class="' + (i < G.lives ? 'on' : '') + '"></i>'; }).join('');
  }
  function overlay(kind) {
    var o = gd.querySelector('[data-over]'); o.hidden = false;
    var tt = gd.querySelector('[data-teta]'); tt.replaceChildren(faceEl('jo'), faceEl('eg'));
    var btn = gd.querySelector('[data-start]'), ord = gd.querySelector('[data-order]');
    if (kind === 'start') {
      gd.querySelector('[data-over-h]').textContent = L(GT.title); gd.querySelector('[data-over-p]').textContent = L(GT.how);
      btn.textContent = L(GT.start); ord.hidden = true;
    } else {
      var nb = G.score > 0 && G.score >= G.best && G.newBest;
      gd.querySelector('[data-over-h]').textContent = nb ? L(GT.newBest) : L(GT.over);
      var line = G.score >= 600 ? GT.endL[0] : G.score >= 200 ? GT.endL[1] : GT.endL[2];
      gd.querySelector('[data-over-p]').textContent = L(GT.score) + ': ' + G.score + '. ' + L(line);
      btn.textContent = L(GT.again); ord.hidden = false; ord.textContent = L(GT.order);
    }
    setTimeout(function () { btn.focus(); }, 30);
  }
  function startGame() {
    Object.assign(G, { state: 'aim', score: 0, lives: 3, combo: 0, zone: .26, speed: .75, t: 0, phase: 0, res: null, pieces: [], msg: L(GT.flip), msgT: 2.2, newBest: false });
    G.zc = .25 + Math.random() * .5; gd.querySelector('[data-over]').hidden = true; hud(); stage.focus({ preventScroll: true });
    cancelAnimationFrame(G.raf); G.last = performance.now(); G.raf = requestAnimationFrame(frame);
  }
  function tap() {
    if (G.state !== 'aim') return;
    var d = Math.abs(G.needle - G.zc), half = G.zone / 2;
    G.res = d <= half * .42 ? 'perfect' : d <= half ? 'good' : 'fail';
    G.state = 'flip'; G.t = 0;
  }
  function settle() {
    var live = gd.querySelector('[data-live]');
    if (G.res === 'perfect') { tell('flipperfect', {}); G.combo = Math.min(5, G.combo + 1); G.score += 100 * G.combo; G.msg = L(GT.perfect) + (G.combo > 1 ? '  ' + L(GT.combo) + G.combo : ''); G.sub = L(GT.tp[Math.floor(Math.random() * GT.tp.length)]); G.zone = Math.max(.08, G.zone - .02); G.speed = Math.min(2.1, G.speed + .1); }
    else if (G.res === 'good') { G.combo = 0; G.score += 40; G.msg = L(GT.good); G.sub = L(GT.tg[Math.floor(Math.random() * GT.tg.length)]); G.zone = Math.max(.08, G.zone - .01); G.speed = Math.min(2.1, G.speed + .05); }
    else {
      G.combo = 0; G.lives--; G.msg = L(GT.fail); G.sub = L(GT.tf[Math.floor(Math.random() * GT.tf.length)]);
      G.pieces = Array.from({ length: 9 }, function (_, i) { return { i: i, x: 0, y: 0, vx: (Math.random() - .5) * 420, vy: -Math.random() * 380 - 120, r: 0, vr: (Math.random() - .5) * 8 }; });
    }
    if (G.score > G.best) { G.best = G.score; G.newBest = true; store.set('tt-flip-best', G.best); }
    live.textContent = G.msg + '. ' + G.sub;
    hud(); bestLabel();
  }
  function frame(now) {
    var dt = Math.min(.05, (now - G.last) / 1000); G.last = now; var R = reduce();
    G.t += dt; if (G.msgT > 0) G.msgT -= dt;
    if (G.state === 'aim') { G.phase += dt * G.speed * Math.PI; G.needle = .5 + .5 * Math.sin(G.phase); }
    else if (G.state === 'flip' && G.t > (R ? .15 : .7)) { G.state = 'lift'; G.t = 0; settle(); }
    else if (G.state === 'lift' && G.t > (R ? .2 : .55)) { G.state = 'show'; G.t = 0; G.msgT = 1.4; }
    else if (G.state === 'show') {
      G.pieces.forEach(function (p) { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; });
      if (G.t > (R ? .9 : 1.5)) {
        if (G.lives <= 0) { G.state = 'over'; draw(); tell('flipgame', { score: G.score }); overlay('over'); return; }
        G.state = 'aim'; G.t = 0; G.res = null; G.pieces = []; G.zc = .15 + Math.random() * .7;
      }
    }
    draw();
    G.raf = requestAnimationFrame(frame);
  }
  /* drawing, in an 800 x 960 canvas */
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function plate(cx, cy) {
    ctx.fillStyle = 'rgba(42,30,23,.18)'; ctx.beginPath(); ctx.ellipse(cx, cy + 16, 260, 44, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fffdf8'; ctx.strokeStyle = '#2a1e17'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(cx, cy, 250, 52, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d9c7ae'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy - 2, 190, 36, 0, 0, 7); ctx.stroke();
  }
  function pot(cx, cy, ang, withPlate) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    var g = ctx.createLinearGradient(-170, 0, 170, 0); g.addColorStop(0, '#3a3633'); g.addColorStop(.45, '#7b736c'); g.addColorStop(.6, '#5c5550'); g.addColorStop(1, '#2c2826');
    ctx.fillStyle = '#2a1e17'; rr(-196, -18, 26, 34, 10); ctx.fill(); rr(170, -18, 26, 34, 10); ctx.fill();
    ctx.fillStyle = g; ctx.strokeStyle = '#1b1512'; ctx.lineWidth = 5; rr(-170, -110, 340, 220, 26); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.16)'; rr(-120, -96, 26, 190, 13); ctx.fill();
    ctx.fillStyle = '#4a4440'; ctx.beginPath(); ctx.ellipse(0, -110, 176, 22, 0, 0, 7); ctx.fill(); ctx.stroke();
    if (withPlate) {
      ctx.fillStyle = '#fffdf8'; ctx.strokeStyle = '#2a1e17'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -122, 250, 40, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#d9c7ae'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -124, 190, 26, 0, 0, 7); ctx.stroke();
    }
    ctx.restore();
  }
  function maqluba(cx, cy, s, tilt) {
    if (!maq.complete || !maq.naturalWidth) return;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt || 0); ctx.scale(s, s);
    ctx.drawImage(maq, -230, -200, 460, 460); ctx.restore();
  }
  function stars(cx, cy, t) {
    ctx.save(); ctx.fillStyle = '#e2a53a';
    for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2 + t, r = 250 + t * 120; ctx.globalAlpha = Math.max(0, 1 - t / 1.2); ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .6, 10, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function draw() {
    var W = 800, Hh = 960, cx = 400, by = 640;
    ctx.clearRect(0, 0, W, Hh);
    var dark = H.classList.contains('theme-dark');
    ctx.fillStyle = dark ? '#221a15' : '#fbf5ea'; ctx.fillRect(0, 0, W, Hh);
    ctx.fillStyle = dark ? 'rgba(255,255,255,.04)' : 'rgba(168,73,42,.07)'; for (var i = 20; i < W; i += 40) for (var j = 20; j < 760; j += 40) { ctx.beginPath(); ctx.arc(i, j, 2.5, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#a8492a'; ctx.fillRect(0, 760, W, 200);
    ctx.fillStyle = 'rgba(255,255,255,.08)'; for (var k = 0; k < W; k += 48) ctx.fillRect(k, 760, 24, 200);
    var R = reduce(), st = G.state, t = G.t;
    if (st === 'idle' || st === 'aim') { ctx.fillStyle = 'rgba(42,30,23,.2)'; ctx.beginPath(); ctx.ellipse(cx, by + 112, 190, 26, 0, 0, 7); ctx.fill(); pot(cx, by + 2 + (st === 'aim' ? Math.sin(performance.now() / 300) * 2 : 0), 0, true); }
    else if (st === 'flip') {
      var p = Math.min(1, t / (R ? .15 : .7)), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      var lift = Math.sin(p * Math.PI) * 150;
      if (p > .5) plate(cx, by + 110);
      pot(cx, by + 2 - lift - (by + 2 - (by - 40)) * e, e * Math.PI, true);
    } else {
      var lp = st === 'lift' ? Math.min(1, t / (R ? .2 : .55)) : 1;
      plate(cx, by + 110);
      if (G.res === 'fail') {
        if (st === 'lift') maqluba(cx, by - 10, 1, 0);
        else G.pieces.forEach(function (pc) {
          if (!maq.naturalWidth) return; var sw = maq.naturalWidth / 3, sh = maq.naturalHeight / 3, col = pc.i % 3, row = Math.floor(pc.i / 3);
          ctx.save(); ctx.translate(cx - 153 + col * 153 + pc.x * .6, by - 133 + row * 153 + Math.min(pc.y, 130 + row * 10) * .6); ctx.rotate(pc.r * .3);
          ctx.drawImage(maq, col * sw, row * sh, sw, sh, -76, -76, 153, 153); ctx.restore();
        });
      } else {
        var bounce = st === 'show' && G.res === 'perfect' && !R ? 1 + Math.sin(Math.min(1, t * 2.5) * Math.PI) * .06 : 1;
        maqluba(cx, by - 10, bounce, G.res === 'good' ? -.08 : 0);
        if (G.res === 'good' && st === 'show') { ctx.fillStyle = '#c98b3a'; [[-160, 90], [170, 96], [-120, 110], [140, 112], [60, 118]].forEach(function (c) { ctx.beginPath(); ctx.arc(cx + c[0], by + c[1], 9, 0, 7); ctx.fill(); }); }
        if (G.res === 'perfect' && st === 'show' && !R) stars(cx, by - 20, t);
      }
      ctx.globalAlpha = 1 - lp; pot(cx, by - 40 - lp * 320, Math.PI, false); ctx.globalAlpha = 1;
    }
    // meter
    var mx = 100, mw = 600, my = 860;
    ctx.fillStyle = '#2a1e17'; rr(mx - 8, my - 8, mw + 16, 56, 28); ctx.fill();
    ctx.fillStyle = '#fbf5ea'; rr(mx, my, mw, 40, 20); ctx.fill();
    ctx.fillStyle = '#e2a53a'; ctx.fillRect(mx + (G.zc - G.zone / 2) * mw, my, G.zone * mw, 40);
    ctx.fillStyle = '#2f8a4a'; ctx.fillRect(mx + (G.zc - G.zone * .21) * mw, my, G.zone * .42 * mw, 40);
    var nx = mx + G.needle * mw; ctx.fillStyle = '#2a1e17'; ctx.beginPath(); ctx.moveTo(nx, my - 18); ctx.lineTo(nx - 14, my - 38); ctx.lineTo(nx + 14, my - 38); ctx.closePath(); ctx.fill(); ctx.fillRect(nx - 3, my - 20, 6, 64);
    // message
    if (G.msgT > 0 && G.msg) {
      ctx.save(); ctx.globalAlpha = Math.min(1, G.msgT * 2);
      ctx.textAlign = 'center'; ctx.direction = ar() ? 'rtl' : 'ltr';
      ctx.font = (ar() ? '700 64px "El Messiri"' : 'italic 500 66px "Playfair Display"') + ', serif';
      ctx.lineWidth = 10; ctx.strokeStyle = dark ? '#221a15' : '#fbf5ea'; ctx.strokeText(G.msg, 400, 140); ctx.fillStyle = G.res === 'fail' ? '#b3261e' : G.res ? '#1f4d47' : '#a8492a'; ctx.fillText(G.msg, 400, 140);
      if (G.sub && G.state !== 'aim') { ctx.font = '600 34px ' + (ar() ? '"IBM Plex Sans Arabic"' : 'Karla') + ', sans-serif'; ctx.lineWidth = 8; ctx.strokeText(G.sub, 400, 200); ctx.fillStyle = dark ? '#f3e9da' : '#2a1e17'; ctx.fillText(G.sub, 400, 200); }
      ctx.restore();
    }
  }
  stage.addEventListener('pointerdown', function (e) { if (e.target.closest('[data-over]') && !gd.querySelector('[data-over]').hidden) return; e.preventDefault(); tap(); });
  gd.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && G.state === 'aim' && !e.target.closest('button')) { e.preventDefault(); tap(); } });
  gd.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-x')) gd.close();
    if (b.hasAttribute('data-start')) startGame();
    if (b.hasAttribute('data-order')) { gd.close(); C().add && C().add('maqluba', document.querySelector('.cart-btn')); }
  });
  gd.addEventListener('close', function () { cancelAnimationFrame(G.raf); G.state = 'idle'; });
  function bestLabel() {
    var el = document.querySelector('[data-play-best]'); if (!el) return;
    if (G.best) { el.hidden = false; el.textContent = L(GT.best) + ': ' + G.best; } else el.hidden = true;
  }

  /* opening */
  function openQuiz(e) { quizStart(); qd.showModal(); }
  function openGame() { glabels(); hud(); G.state = 'idle'; G.needle = .5; G.zc = .5; G.zone = .26; G.msgT = 0; draw(); gd.querySelector('[data-over]').hidden = false; overlay('start'); gd.showModal(); }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-open-quiz]')) openQuiz();
    if (e.target.closest('[data-open-game]')) openGame();
  });
  new MutationObserver(function () {
    bestLabel();
    if (qd.open) { if (qi >= QUIZ.length) quizResult(); else quizRender(); }
    if (gd.open) { glabels(); if (!gd.querySelector('[data-over]').hidden) overlay(G.state === 'over' ? 'over' : 'start'); }
  }).observe(H, { attributes: true, attributeFilter: ['lang'] });
  maq.onload = function () { if (gd.open) draw(); };
  bestLabel();
  window.ttPlay = { quiz: openQuiz, game: openGame };
})();
