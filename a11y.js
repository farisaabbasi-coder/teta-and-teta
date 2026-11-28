/* Teta & Teta accessibility panel: text size, colour vision, contrast, easy-read font, big cursor,
   reduced motion, link highlighting, hiding the pixel Tetas, voice control and reading aloud.
   Everything is saved on this device (localStorage 'tt-a11y'); a11y-boot.js applies it before paint. */
(function () {
  var H = document.documentElement;
  var ar = function () { return H.lang === 'ar'; };
  var S = {}; try { S = JSON.parse(localStorage.getItem('tt-a11y') || '{}') || {}; } catch (e) {}
  var save = function () { try { localStorage.setItem('tt-a11y', JSON.stringify(S)); } catch (e) {} };

  var T = {
    title: ['Accessibility', 'إمكانية الوصول'], open: ['Accessibility options', 'خيارات إمكانية الوصول'], close: ['Close', 'اقفل'],
    theme: ['Appearance', 'المظهر'], light: ['Light', 'فاتح'], dark: ['Dark', 'غامق'], auto: ['Auto', 'تلقائي'],
    size: ['Text size', 'حجم الخط'], cvd: ['Colour vision', 'رؤية الألوان'], contrast: ['Contrast', 'التباين'], font: ['Font', 'الخط'],
    cursor: ['Cursor', 'مؤشر الماوس'], motion: ['Animations', 'الحركة'], links: ['Links and focus', 'الروابط والتركيز'], tetas: ['Pixel Tetas', 'التيتات الصغيرين'],
    voice: ['Voice', 'الصوت'],
    std: ['Standard', 'عادي'], high: ['High', 'عالي'], easy: ['Easy-read', 'سهل القراءة'], big: ['Big', 'كبير'],
    on: ['On', 'شغّال'], reduced: ['Reduced', 'أقل'], show: ['Show', 'إظهار'], hide: ['Hide', 'إخفاء'], highlight: ['Highlight', 'تمييز'],
    protan: ['Red-weak', 'ضعف الأحمر'], deutan: ['Green-weak', 'ضعف الأخضر'], tritan: ['Blue-yellow', 'أزرق وأصفر'], vivid: ['Stronger', 'ألوان أقوى'],
    easyNote: ['Clearer letters and wider spacing, helpful for dyslexia.', 'حروف أوضح ومسافات أوسع، تساعد في عسر القراءة.'],
    cvdNote: ['Adjusts colours so reds, greens and blues stay easy to tell apart.', 'بتعدّل الألوان عشان الأحمر والأخضر والأزرق يفضلوا واضحين.'],
    motionNote: ['Reload the page to calm every animation.', 'اعمل تحديث للصفحة عشان كل الحركة تهدى.'],
    mic: ['Voice control', 'التحكم بالصوت'], micStop: ['Stop listening', 'وقف الاستماع'], readAloud: ['Read Teta’s words aloud', 'اقرأ كلام تيتا بصوت عالي'],
    readHere: ['Read this section', 'اقرأ الجزء ده'], stopRead: ['Stop reading', 'وقف القراءة'],
    voiceHelp: ['Say: “menu”, “book”, “basket”, “add mansaf”, “read”, “Arabic”, “scroll down”, “top”.', 'قول: «المنيو»، «احجز»، «السلة»، «ضيف منسف»، «اقرا»، «إنجليزي»، «انزل»، «فوق».'],
    listening: ['Listening…', 'بسمعك…'], heard: ['Heard: ', 'سمعت: '], notUnderstood: ['Didn’t catch that. Try “menu” or “add koshari”.', 'مفهمتش. جرّب «المنيو» أو «ضيف كشري».'],
    micDenied: ['Microphone is blocked. Allow it in your browser settings.', 'المايك مقفول. اسمح بيه من إعدادات المتصفح.'],
    reset: ['Reset all', 'رجّع الكل'], saved: ['Saved on this device.', 'محفوظ على الجهاز ده.'],
  };
  var t = function (k) { return T[k][ar() ? 1 : 0]; };

  /* colour-vision filters (daltonised correction matrices) */
  var svgNS = 'http://www.w3.org/2000/svg';
  var fx = document.createElementNS(svgNS, 'svg'); fx.setAttribute('aria-hidden', 'true'); fx.setAttribute('width', '0'); fx.setAttribute('height', '0'); fx.style.position = 'absolute';
  fx.innerHTML = '<defs>' +
    '<filter id="cvd-p" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values="1 0 0 0 0 0.479 0.477 0.044 0 0 0.597 -0.689 1.091 0 0 0 0 0 1 0"/></filter>' +
    '<filter id="cvd-d" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values="1 0 0 0 0 0.163 0.725 0.112 0 0 0.455 -0.645 1.191 0 0 0 0 0 1 0"/></filter>' +
    '<filter id="cvd-t" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values="0.741 -0.407 0.666 0 0 0.075 0.585 0.340 0 0 0 0 1 0 0 0 0 0 1 0"/></filter>' +
    '</defs>';
  document.body.prepend(fx);

  var GROUPS = [
    { k: 'size', opts: [['1', 'A'], ['2', 'A+'], ['3', 'A++'], ['4', 'A+++']], sizes: true },
    { k: 'cvd', opts: [['n', 'std'], ['p', 'protan'], ['d', 'deutan'], ['t', 'tritan'], ['v', 'vivid']], note: 'cvdNote' },
    { k: 'contrast', opts: [['0', 'std'], ['1', 'high']] },
    { k: 'font', opts: [['0', 'std'], ['1', 'easy']], note: 'easyNote' },
    { k: 'cursor', opts: [['0', 'std'], ['1', 'big']], fine: true },
    { k: 'links', opts: [['0', 'std'], ['1', 'highlight']] },
    { k: 'motion', opts: [['0', 'on'], ['1', 'reduced']], note: 'motionNote', noteHidden: true },
    { k: 'tetas', opts: [['1', 'show'], ['0', 'hide']] },
  ];
  var DEF = { size: '1', cvd: 'n', contrast: '0', font: '0', cursor: '0', links: '0', motion: '0', tetas: '1' };
  var val = function (k) { return S[k] || DEF[k]; };

  function apply() {
    ['az2', 'az3', 'az4'].forEach(function (c) { H.classList.remove(c); });
    if (val('size') !== '1') H.classList.add('az' + val('size'));
    if (val('cvd') !== 'n') H.setAttribute('data-cvd', val('cvd')); else H.removeAttribute('data-cvd');
    H.classList.toggle('ahc', val('contrast') === '1');
    H.classList.toggle('aef', val('font') === '1');
    H.classList.toggle('abc', val('cursor') === '1');
    H.classList.toggle('alk', val('links') === '1');
    H.classList.toggle('arm', val('motion') === '1');
    H.classList.toggle('anotetas', val('tetas') === '0');
    if (val('font') === '1') loadEasyFont();
    setTimeout(function () { dispatchEvent(new Event('resize')); }, 30);
  }
  var fontLoaded = false;
  function loadEasyFont() {
    if (fontLoaded) return; fontLoaded = true;
    var l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&display=swap';
    document.head.append(l);
  }
  if (val('font') === '1') loadEasyFont();

  /* the button in the nav */
  var tools = document.querySelector('.nav__tools');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'a11y-btn'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'a11y-panel');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.2" r="2.2"/><path d="M4 8.2c2.6.8 5.2 1.2 8 1.2s5.4-.4 8-1.2M12 9.4v5.2m0 0-3.4 6.6M12 14.6l3.4 6.6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  tools.prepend(btn);

  /* the panel */
  var panel = document.createElement('div'); panel.className = 'a11y'; panel.id = 'a11y-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'false'); panel.hidden = true;
  document.body.append(panel);
  var rec = null, listening = false, reading = false;
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var canSpeak = 'speechSynthesis' in window;

  function render() {
    btn.setAttribute('aria-label', t('open')); btn.title = t('title');
    panel.setAttribute('aria-label', t('title'));
    var h = '<div class="a11y__head"><h2 class="a11y__title">' + t('title') + '</h2><button type="button" class="a11y__x" data-a11y-close aria-label="' + t('close') + '">×</button></div><div class="a11y__body">';
    if (window.ttTheme) {
      var cur = window.ttTheme.get();
      h += '<div class="a11y__g"><p class="a11y__h" id="a11y-theme">' + t('theme') + '</p><div class="a11y__seg" role="group" aria-labelledby="a11y-theme">' +
        ['light', 'dark', 'auto'].map(function (v) { return '<button type="button" data-theme="' + v + '" aria-pressed="' + (cur === v) + '">' + t(v) + '</button>'; }).join('') + '</div></div>';
    }
    GROUPS.forEach(function (g) {
      if (g.fine && !matchMedia('(pointer: fine)').matches) return;
      h += '<div class="a11y__g"><p class="a11y__h" id="a11y-' + g.k + '">' + t(g.k) + '</p><div class="a11y__seg' + (g.opts.length > 3 ? ' a11y__seg--wrap' : '') + '" role="group" aria-labelledby="a11y-' + g.k + '">';
      g.opts.forEach(function (o, i) {
        var label = g.sizes ? '<bdi dir="ltr">' + o[1] + '</bdi>' : t(o[1]);
        h += '<button type="button" data-k="' + g.k + '" data-v="' + o[0] + '" aria-pressed="' + (val(g.k) === o[0]) + '"' + (g.sizes ? ' style="font-size:' + (13 + i * 2) + 'px" aria-label="' + t('size') + ' ' + (100 + [0, 15, 30, 50][i]) + '%"' : '') + '>' + label + '</button>';
      });
      h += '</div>';
      if (g.note) h += '<p class="a11y__n" data-note="' + g.k + '"' + (g.noteHidden && !panel._motionChanged ? ' hidden' : '') + '>' + t(g.note) + '</p>';
      h += '</div>';
    });
    if (SR || canSpeak) {
      h += '<div class="a11y__g"><p class="a11y__h">' + t('voice') + '</p><div class="a11y__voice">';
      if (SR) h += '<button type="button" class="a11y__wide" data-mic aria-pressed="' + listening + '">' + micIcon() + '<span>' + (listening ? t('micStop') : t('mic')) + '</span></button>';
      if (canSpeak) {
        h += '<button type="button" class="a11y__wide" data-read aria-pressed="' + reading + '">' + speakIcon() + '<span>' + (reading ? t('stopRead') : t('readHere')) + '</span></button>';
        h += '<label class="a11y__check"><input type="checkbox" data-say-aloud' + (S.aloud === '1' ? ' checked' : '') + '> <span>' + t('readAloud') + '</span></label>';
      }
      h += '</div>' + (SR ? '<p class="a11y__n">' + t('voiceHelp') + '</p>' : '') + '</div>';
    }
    h += '<div class="a11y__foot"><button type="button" class="a11y__reset" data-reset>' + t('reset') + '</button><p class="a11y__n">' + t('saved') + '</p></div></div>';
    panel.innerHTML = h;
  }
  function micIcon() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'; }
  function speakIcon() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'; }

  var lastFocus = null;
  function open() {
    render(); panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); lastFocus = document.activeElement;
    place();
    requestAnimationFrame(function () { panel.classList.add('is-on'); var f = panel.querySelector('[aria-pressed="true"]') || panel.querySelector('button'); f && f.focus(); });
  }
  // sit just under the button (desktop); phones use the full-width CSS layout
  function place() {
    if (innerWidth <= 760) { panel.style.left = panel.style.right = panel.style.top = ''; return; }
    var z = parseFloat(getComputedStyle(document.body).zoom) || 1, r = btn.getBoundingClientRect(), w = 360;
    var left = (H.dir === 'rtl' ? r.left : r.right - w * z) / z;
    left = Math.max(10, Math.min(left, innerWidth / z - w - 10));
    panel.style.right = 'auto'; panel.style.left = left + 'px'; panel.style.top = (r.bottom + 10) / z + 'px';
  }
  addEventListener('resize', function () { if (!panel.hidden) place(); });
  function close(back) {
    panel.classList.remove('is-on'); btn.setAttribute('aria-expanded', 'false');
    setTimeout(function () { if (!panel.classList.contains('is-on')) panel.hidden = true; }, 200);
    if (back !== false) (lastFocus && lastFocus.focus ? lastFocus : btn).focus();
  }
  btn.addEventListener('click', function () { panel.hidden ? open() : close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); close(); } }, true);
  document.addEventListener('pointerdown', function (e) { if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) close(false); });

  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-a11y-close')) return close();
    if (b.hasAttribute('data-reset')) { S = {}; save(); apply(); window.ttTheme && window.ttTheme.set('auto'); render(); var f = panel.querySelector('[data-reset]'); f && f.focus(); return; }
    if (b.dataset.theme) { window.ttTheme && window.ttTheme.set(b.dataset.theme); panel.querySelectorAll('[data-theme]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.theme === b.dataset.theme); }); return; }
    if (b.hasAttribute('data-mic')) { listening ? stopMic() : startMic(); return; }
    if (b.hasAttribute('data-read')) { reading ? stopRead() : readSection(); return; }
    if (b.dataset.k) {
      S[b.dataset.k] = b.dataset.v; save();
      if (b.dataset.k === 'motion') panel._motionChanged = true;
      apply();
      var k = b.dataset.k, v = b.dataset.v;
      panel.querySelectorAll('[data-k="' + k + '"]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.v === v); });
      if (k === 'motion') { var n = panel.querySelector('[data-note="motion"]'); if (n) n.hidden = false; }
    }
  });
  panel.addEventListener('change', function (e) { if (e.target.matches('[data-say-aloud]')) { S.aloud = e.target.checked ? '1' : '0'; save(); } });
  // the panel follows the language switch
  new MutationObserver(function () { if (!panel.hidden) render(); }).observe(H, { attributes: true, attributeFilter: ['lang'] });

  /* ---------- speaking ---------- */
  function voiceFor(lang) {
    var vs = speechSynthesis.getVoices(), pre = lang === 'ar' ? 'ar' : 'en';
    return vs.find(function (v) { return v.lang.toLowerCase().indexOf(pre) === 0 && /natural|neural|google|premium|enhanced/i.test(v.name); }) || vs.find(function (v) { return v.lang.toLowerCase().indexOf(pre) === 0; }) || null;
  }
  function speak(text, onend) {
    if (!canSpeak || !text) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text); u.lang = ar() ? 'ar-EG' : 'en-GB'; var v = voiceFor(ar() ? 'ar' : 'en'); if (v) u.voice = v;
    u.rate = 0.98; u.onend = onend || null; u.onerror = onend || null; speechSynthesis.speak(u);
  }
  if (canSpeak) { speechSynthesis.getVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', function () {}); }
  document.addEventListener('tt:said', function (e) { if (S.aloud === '1' && !reading) speak(e.detail.text); });
  function sectionInView() {
    var secs = [].slice.call(document.querySelectorAll('main > section, footer'));
    var mid = innerHeight * 0.45;
    return secs.find(function (s) { var r = s.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; }) || secs[0];
  }
  function readSection() {
    var s = sectionInView(); if (!s) return;
    var parts = [].slice.call(s.querySelectorAll('h1, h2, h3, p, li, .price, .btn'))
      .filter(function (el) { return el.offsetParent !== null && !el.closest('[aria-hidden="true"], .tt-scene, .marquee') && !el.parentElement.closest('li, p'); })
      .map(function (el) { return el.innerText.trim(); }).filter(Boolean);
    var seen = {}; parts = parts.filter(function (p) { if (seen[p]) return false; seen[p] = 1; return true; });
    reading = true; refreshVoice();
    speak(parts.join('. ').replace(/\.\./g, '.'), function () { reading = false; refreshVoice(); });
  }
  function stopRead() { if (canSpeak) speechSynthesis.cancel(); reading = false; refreshVoice(); }
  function refreshVoice() {
    var r = panel.querySelector('[data-read]'); if (r) { r.setAttribute('aria-pressed', reading); r.querySelector('span').textContent = reading ? t('stopRead') : t('readHere'); }
    var m = panel.querySelector('[data-mic]'); if (m) { m.setAttribute('aria-pressed', listening); m.querySelector('span').textContent = listening ? t('micStop') : t('mic'); }
    pill.classList.toggle('is-on', listening);
  }

  /* ---------- voice control ---------- */
  var pill = document.createElement('div'); pill.className = 'a11y-pill'; pill.setAttribute('role', 'status'); pill.setAttribute('aria-live', 'polite');
  var pillTxt = document.createElement('span'); pill.append(pillTxt);
  var pillX = document.createElement('button'); pillX.type = 'button'; pillX.className = 'a11y-pill__x'; pillX.textContent = '×'; pill.append(pillX);
  pillX.addEventListener('click', function () { stopMic(); });
  document.body.append(pill);
  function setPill(msg) { pillTxt.textContent = msg; pillX.setAttribute('aria-label', t('micStop')); }

  var DISHES = [
    ['mansaf', /mansa?f|منسف/], ['maqluba', /maq?lou?ba|maklouba|مقلوب/], ['musakhan', /mus?akh?an|مسخن/], ['galaya', /galay|qalay|قلاي/],
    ['molokhia', /molo?kh|mulukh|ملوخي/], ['mahshi', /mah?shi|stuffed|محشي/], ['fatta', /fatt?a|فت(ة|ه)/], ['koshari', /kosh|kush|كشر/],
    ['knafeh', /kn?afe?h|kunafa|كناف/], ['omali', /om ?ali|um ?ali|أم علي|ام علي/], ['basbousa', /basbou?sa|بسبوس/], ['roz', /rice pudding|roz|رز ب?ل?لبن/],
    ['tea', /\btea\b|شاي/], ['lemon', /lemon|ليمون/], ['bread', /bread|عيش|خبز/],
  ];
  var go = function (sel) { var el = document.querySelector(sel); if (el) el.scrollIntoView({ behavior: H.classList.contains('arm') ? 'auto' : 'smooth' }); };
  var CMDS = [
    [/^(stop|stop listening|وقف|خلاص|اسكت)$/, function () { if (reading) stopRead(); else stopMic(); }],
    [/(add|ضيف|زود|عايز|أضف|اضف)/, function (s) {
      var d = DISHES.find(function (x) { return x[1].test(s); });
      if (d && window.ttCart) { window.ttCart.add(d[0], document.querySelector('.cart-btn')); return true; } return false; }],
    [/(chat|ask the tetas|اسأل|اسال|الشات)/, function () { document.dispatchEvent(new Event('tt:chat-open')); }],
    [/(basket|cart|السل(ة|ه)|الشنط)/, function () { var b = document.querySelector('.cart-btn'); b && b.click(); }],
    [/(check ?out|place order|كمل الطلب|اطلب)/, function () { var b = document.querySelector('.cart-btn'); b && b.click(); }],
    [/(menu|food|dishes|المني?و|القائم(ة|ه)|الأكل|الاكل)/, function () { go('#menu'); }],
    [/(book|table|reserv|احجز|حجز|ترابيز)/, function () { go('#book'); }],
    [/(visit|where|address|location|map|العنوان|المكان|فين)/, function () { go('#visit'); }],
    [/(story|about|tetas|الحكاي|قصت|التيتات)/, function () { go('#tetas'); }],
    [/(how|works|طريق(ة|ه) الطلب|ازاي)/, function () { go('#how'); }],
    [/(read|اقر(ا|أ)|اقرى)/, function () { readSection(); }],
    [/(arabic|عربي)/, function () { if (!ar()) { var b = document.querySelector('[data-lang-toggle]'); b && b.click(); } }],
    [/(english|انجليزي|إنجليزي)/, function () { if (ar()) { var b = document.querySelector('[data-lang-toggle]'); b && b.click(); } }],
    [/(top|start|beginning|home|فوق|البداي(ة|ه)|الأول|الاول)/, function () { scrollTo({ top: 0, behavior: 'smooth' }); }],
    [/(bottom|end|الآخر|الاخر|تحت خالص)/, function () { scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }],
    [/(down|next|انزل|نزل|اللي بعده)/, function () { scrollBy({ top: innerHeight * 0.8, behavior: 'smooth' }); }],
    [/(up|back|previous|اطلع|طلع|اللي قبله)/, function () { scrollBy({ top: -innerHeight * 0.8, behavior: 'smooth' }); }],
    [/(close|اقفل|قفل)/, function () { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); var d = document.querySelector('dialog[open]'); d && d.close(); }],
    [/(bigger|larger|كبر)/, function () { S.size = String(Math.min(4, +val('size') + 1)); save(); apply(); }],
    [/(smaller|صغر)/, function () { S.size = String(Math.max(1, +val('size') - 1)); save(); apply(); }],
  ];
  function handle(raw) {
    var s = raw.toLowerCase().trim();
    setPill(t('heard') + '“' + raw + '”');
    for (var i = 0; i < CMDS.length; i++) {
      if (CMDS[i][0].test(s)) { var r = CMDS[i][1](s); if (r !== false) return; }
    }
    setPill(t('notUnderstood'));
  }
  function startMic() {
    if (!SR) return;
    rec = new SR(); rec.lang = ar() ? 'ar-EG' : 'en-US'; rec.continuous = true; rec.interimResults = false;
    rec.onresult = function (e) { var r = e.results[e.results.length - 1]; if (r.isFinal) handle(r[0].transcript); };
    rec.onerror = function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { setPill(t('micDenied')); listening = false; refreshVoice(); pill.classList.add('is-on'); setTimeout(function () { pill.classList.remove('is-on'); }, 4000); } };
    rec.onend = function () { if (listening) { try { rec.lang = ar() ? 'ar-EG' : 'en-US'; rec.start(); } catch (e) {} } };
    try { rec.start(); listening = true; setPill(t('listening')); refreshVoice(); } catch (e) {}
  }
  function stopMic() { listening = false; if (rec) { try { rec.stop(); } catch (e) {} } refreshVoice(); }

  render();
})();
