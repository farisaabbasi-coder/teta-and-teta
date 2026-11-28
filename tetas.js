/* Teta & Teta: two pixel grandmothers who turn up all down the page.
   Every sprite is drawn pixel by pixel here (no images): a 20 x 26 grid per frame, then a dark outline pass. */
{
const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const W = 20, H = 26;
const C = {
  skin: '#e8b48f', skinD: '#c98d6a', eye: '#2a1e17', blush: '#e8897a', mouth: '#8e3b2c', line: '#2a1e17',
  shoe: '#3a2a22', glass: '#c58f3a', lens: '#fff6e0', white: '#fffdf8',
};
const WHO = {
  jo: { hijab: '#f6f1e7', hijabD: '#d8cdb9', dress: '#2a2320', dressD: '#1c1715', stitch: '#c0392b' },
  eg: { hijab: '#b5532e', hijabD: '#88391c', dress: '#2c6a61', dressD: '#1f4d47', dot: '#f6f1e7', glasses: true },
};

/* ---------- build one frame as a pixel map ---------- */
function build(who, pose, f, look = 0) {
  const P = WHO[who], g = Array.from({ length: H }, () => Array(W).fill(null));
  const put = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, c); };
  // dress
  rect(5, 12, 14, 17, P.dress); rect(4, 18, 15, 22, P.dress);
  rect(4, 22, 15, 22, P.dressD);
  if (who === 'jo') {
    [[8, 13], [10, 13], [9, 14], [11, 14], [8, 15], [10, 15], [9, 16], [11, 16]].forEach(([x, y]) => put(x, y, P.stitch));
    for (let x = 4; x <= 15; x += 2) put(x, 21, P.stitch);
  } else {
    [[6, 14], [13, 16], [8, 19], [12, 20], [10, 17], [6, 20], [14, 13]].forEach(([x, y]) => put(x, y, P.dot));
  }
  // feet
  const step = (pose === 'walk' || pose === 'carry' || pose === 'ride') ? f % 2 : 0;
  if (pose !== 'sit' && pose !== 'ride') { rect(6 + step, 23, 8 + step, 23, C.shoe); rect(11 - step, 23, 13 - step, 23, C.shoe); }
  // hijab
  rect(7, 1, 12, 1, P.hijab); rect(6, 2, 13, 2, P.hijab); rect(5, 3, 14, 9, P.hijab); rect(4, 10, 15, 11, P.hijab);
  rect(4, 11, 15, 11, P.hijabD); put(5, 9, P.hijabD); put(14, 9, P.hijabD);
  // face
  rect(8, 3, 11, 3, C.skin); rect(7, 4, 12, 8, C.skin); rect(8, 9, 11, 9, C.skin);
  const blink = f % 23 === 0;
  if (P.glasses) {
    // thin gold frames: a rim over each eye, the sides and a bridge; her eyes sit inside and glance with a lens glint
    [[7, 4], [8, 4], [11, 4], [12, 4], [7, 5], [12, 5], [9, 5], [10, 5]].forEach(([x, y]) => put(x, y, C.glass));
    if (blink) { put(8, 5, C.skinD); put(11, 5, C.skinD); }
    else { put(8, 5, C.eye); put(11, 5, C.eye); if (look) { put(look < 0 ? 7 : 12, 5, C.lens); } }
  } else if (blink) { put(8, 5, C.skinD); put(11, 5, C.skinD); } else { put(8 + look, 5, C.eye); put(11 + look, 5, C.eye); }
  put(7, 7, C.blush); put(12, 7, C.blush);
  const talk = (pose === 'talk' || pose === 'cheer' || pose === 'point') && f % 2;
  if (talk) { put(9, 7, C.mouth); put(10, 7, C.mouth); put(9, 8, C.mouth); put(10, 8, C.mouth); } else { put(9, 8, C.mouth); put(10, 8, C.mouth); put(8, 7, C.skinD); put(11, 7, C.skinD); }
  if (pose === 'sleep') { put(8, 5, C.skinD); put(11, 5, C.skinD); }
  // arms
  const sleeve = P.dress, hand = C.skin;
  const armL = (pts, h) => { pts.forEach(([x, y]) => put(x, y, sleeve)); put(h[0], h[1], hand); };
  const down = () => { armL([[4, 12], [4, 13], [4, 14], [4, 15], [4, 16]], [4, 17]); armL([[15, 12], [15, 13], [15, 14], [15, 15], [15, 16]], [15, 17]); };
  if (pose === 'wave') {
    armL([[4, 12], [4, 13], [4, 14], [4, 15], [4, 16]], [4, 17]);
    if (f % 2) armL([[15, 12], [16, 11], [16, 10], [17, 9]], [17, 8]); else armL([[15, 12], [16, 11], [17, 10], [18, 9]], [18, 8]);
  } else if (pose === 'cheer') {
    if (f % 2) { armL([[4, 11], [3, 10], [3, 9]], [3, 8]); armL([[15, 11], [16, 10], [16, 9]], [16, 8]); }
    else { armL([[4, 11], [4, 10], [4, 9]], [4, 8]); armL([[15, 11], [15, 10], [15, 9]], [15, 8]); }
  } else if (pose === 'clap') {
    if (f % 2) { armL([[5, 13], [6, 14], [7, 14]], [8, 14]); armL([[14, 13], [13, 14], [12, 14]], [11, 14]); }
    else { armL([[5, 13], [5, 14], [6, 15]], [7, 15]); armL([[14, 13], [14, 14], [13, 15]], [12, 15]); }
  } else if (pose === 'point') {
    armL([[4, 12], [4, 13], [4, 14], [4, 15], [4, 16]], [4, 17]);
    const k = f % 2; armL([[15, 12], [16, 11], [17, 10]], [17 + k, 9]); put(17 + k, 8, hand);
  } else if (pose === 'carry') {
    armL([[4, 11], [4, 10], [4, 9]], [4, 8]); armL([[15, 11], [15, 10], [15, 9]], [15, 8]);
  } else if (pose === 'hold' || pose === 'sit' || pose === 'ride') {
    armL([[5, 13], [6, 14]], [7, 15]); armL([[14, 13], [13, 14]], [12, 15]);
  } else if (pose === 'hug') {
    armL([[15, 12], [16, 13], [17, 13]], [18, 13]); armL([[4, 12], [4, 13], [4, 14], [4, 15], [4, 16]], [4, 17]);
  } else down();
  // outline pass
  const out = g.map((r) => r.slice());
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (g[y][x]) continue;
    if ((g[y - 1] && g[y - 1][x]) || (g[y + 1] && g[y + 1][x]) || g[y][x - 1] || g[y][x + 1]) out[y][x] = C.line;
  }
  return out;
}
const cache = new Map();
window.ttSprite = (...a) => sprite(...a);
function sprite(who, pose, f, flip, look = 0) {
  const fr = pose === 'stand' || pose === 'sleep' ? (f % 23 === 0 ? 0 : 1) : f % 2;
  const key = `${who}|${pose}|${fr}|${f % 23 === 0}|${flip}|${look}`;
  if (cache.has(key)) return cache.get(key);
  const m = build(who, pose, f % 23 === 0 ? 0 : fr === 0 ? 2 : 1, pose === 'sleep' ? 0 : look);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const col = m[y][flip ? W - 1 - i : i]; if (col) { x.fillStyle = col; x.fillRect(i, y, 1, 1); } }
  cache.set(key, c); return c;
}

/* ---------- props ---------- */
function px(ctx, rows, x0, y0, pal) {
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.' && pal[ch]) { ctx.fillStyle = pal[ch]; ctx.fillRect(x0 + x, y0 + y, 1, 1); } }));
}
const HEART = ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'];
const TRAY = ['....yyyyyy....', '..yybyyybyyy..', '.yyyyybyyyyyy.', 'kssssssssssssk', '.kkkkkkkkkkkk.'];
const GLASS = ['wkkw', 'kaak', 'kaak', '.kk.'];
const SCOOTER = [
  '..............kkkkkk....',
  '..............koooook...',
  '..............koTToOk...',
  '..k...........koooook...',
  '..kk...........kkkkkk...',
  '...kk..................k',
  '...krrrrrrrrrrrrrrrrrrrk',
  '...krrrrrrrrrrrrrrrrrrk.',
  '..kkkk..............kkkk',
  '.kgggk.............kgggk',
  '.kgwgk.............kgwgk',
  '..kkk...............kkk.',
];
const SCOOTER_R = SCOOTER.map((r) => [...r].reverse().join(''));
const TABLE = ['kkkkkkkkkkkkkkkkkkkkkk', 'kbbbbbbbbbbbbbbbbbbbbk', 'kkkkkkkkkkkkkkkkkkkkkk', '..kb..............bk..', '..kb..............bk..', '..kb..............bk..', '..kk..............kk..'];
const ZZZ = ['kkk', '..k', '.k.', 'kkk'];
const PAL = { r: '#d6453b', y: '#f0bf4c', b: '#7a4529', s: '#cfcfcf', k: '#2a1e17', w: '#fffdf8', a: '#b8641e', o: '#e2a53a', T: '#a8492a', g: '#555', i: '#c98d6a' };

/* ---------- words ---------- */
const SAY = {
  hello: ['Ahlan wa sahlan!', 'أهلاً وسهلاً!'], cold: ['Come in, the food’s getting cold!', 'ادخل، الأكل هيبرد!'],
  mansaf: ['Mansaf is the best.', 'المنسف أحلى حاجة.'], molokhia: ['Molokhia, habibti!', 'الملوخية يا حبيبتي!'], both: ['…fine. Both.', '…خلاص. الاتنين.'],
  flip: ['Yalla, flip it!', 'يلا، اقلبها!'], who: ['Who ordered mansaf?', 'مين طلب منسف؟'], way: ['On my way!', 'أنا جاية!'],
  thin: ['Eat! You look thin.', 'كُل! إنت خسّيت.'], tea: ['Sit, sit. Tea?', 'اقعد اقعد. شاي؟'], sugar: ['Three sugars.', 'تلات معالق سكر.'],
  bye: ['Ma’a salama!', 'مع السلامة!'], come: ['Come back tomorrow!', 'تعالى بكرة تاني!'],
  morning: ['Sabah el kheir! Hungry already?', 'صباح الخير! جعت بدري كده؟'], lunch: ['Lunchtime! Come in, sit.', 'وقت الغدا! اتفضل اقعد.'],
  dinner: ['Dinner time, habibi.', 'وقت العشا يا حبيبي.'], late: ['It’s late! Eat, then sleep.', 'الوقت اتأخر! كُل ونام.'],
  friday: ['Friday! Mansaf day.', 'الجمعة! يوم المنسف.'], ramadan: ['Ramadan kareem! Iftar is ready.', 'رمضان كريم! الفطار جاهز.'],
  back: ['Welcome back! More {d}?', 'نوّرت تاني! {d} تاني؟'], backHi: ['You came back! I knew you were hungry.', 'رجعت! كنت عارفة إنك جعان.'],
  idle: ['Still deciding? Try today’s {d}.', 'لسه بتفكر؟ جرّب {d} بتاع النهارده.'], idle2: ['Hello? Are you asleep?', 'ألو؟ إنت نمت؟'],
  fast: ['Slow down! The food isn’t going anywhere.', 'براحة! الأكل مش هيطير.'],
  remove: ['Why? It was good!', 'ليه؟ ده كان حلو!'], three: ['Now you’re eating properly.', 'أيوه كده، ده أكل.'],
  six: ['Are you feeding the whole building?', 'إنت بتأكّل العمارة كلها؟'], same3: ['Three? You really love it.', 'تلاتة؟ ده إنت بتحبه بجد.'],
  bread: ['No bread? Add a basket, habibi.', 'من غير عيش؟ ضيف سبت يا حبيبي.'], almost: ['Almost there. I’m warming the plates.', 'خلاص قربنا. بسخّن الأطباق.'],
  ordered: ['Sahtein! Send it and we start cooking.', 'بالهنا والشفا! ابعته ونبدأ الطبخ.'],
  bigTable: ['{n} people? I’ll cook for {m}.', '{n} أفراد؟ هطبخ لـ{m}.'], table: ['We’ll save you the best table.', 'هنحجز لك أحلى ترابيزة.'],
  toAr: ['Finally, Arabic!', 'أخيرًا! بنتكلم عربي.'], toEn: ['English? Okay, habibi.', 'إنجليزي؟ ماشي يا حبيبي.'],
  dish: {
    mansaf: ['Mansaf! Now that’s a real meal.', 'منسف! هو ده الأكل ولا بلاش.'], maqluba: ['Maqluba! Flip it with confidence.', 'مقلوبة! اقلبها وإنت واثق.'],
    musakhan: ['Musakhan. Eat it with your hands!', 'مسخّن. كُله بإيدك!'], galaya: ['Galaya! Wipe the pan with bread.', 'قلاية! امسح الطاسة بالعيش.'],
    molokhia: ['Molokhia! Did you hear the garlic?', 'ملوخية! سمعت شهقة التوم؟'], mahshi: ['Mahshi! I rolled every one.', 'محشي! لفّيت كل صباع بإيدي.'],
    fatta: ['Fatta! Extra garlic, trust me.', 'فتة! زوّد التوم، صدّقني.'], koshari: ['Koshari! Careful with the dakka.', 'كشري! حاسب من الدقّة.'],
    knafeh: ['Knafeh! Eat it while it’s hot.', 'كنافة! كُلها وهي سخنة.'], omali: ['Om Ali. Good choice, habibi.', 'أم علي. اختيار حلو يا حبيبي.'],
    basbousa: ['Basbousa! Take two pieces.', 'بسبوسة! خد حتتين.'], roz: ['Roz bel laban, like when you were small.', 'رز بلبن، زي وإنت صغير.'],
    tea: ['Tea! Now we can talk.', 'شاي! كده نقدر نتكلم.'], lemon: ['Lemon and mint. So fresh!', 'ليمون بالنعناع. فريش!'],
    bread: ['Bread! Now wipe that plate clean.', 'عيش! كده امسح الطبق كويس.'], combo: ['The family table! Who’s coming?', 'سفرة العيلة! مين جاي؟'],
  },
  offer: {
    bread: ['No bread? Teta won’t allow it.', 'من غير عيش؟ تيتا مش هتسمح.'],
    tea: ['Mansaf without tea after? Never.', 'منسف من غير شاي بعده؟ مستحيل.'],
    lemon: ['Koshari is spicy. Get a cold lemon.', 'الكشري حامي. خد ليمون ساقع.'],
    knafeh: ['Save room. There’s still knafeh.', 'اعمل حسابك، لسه في كنافة.'],
    basbousa: ['Something sweet with your tea?', 'حاجة حلوة مع الشاي؟'],
    roz: ['Room for roz bel laban? A small one.', 'فيه مكان لرز بلبن؟ واحد صغير.'],
  },
  offerYes: ['Add · EGP {p}', 'ضيف · {p} ج.م'], offerThanks: ['That’s my habibi.', 'أيوه كده يا حبيبي.'],
  closed: ['We’re cooking from 1 pm. Book a table for tonight?', 'بنطبخ من الساعة ١ الضهر. تحجز ترابيزة النهارده؟'],
  closing: ['Kitchen closes at midnight. Order soon!', 'المطبخ بيقفل الساعة ١٢. اطلب بسرعة!'],
  big: ['EGP {t}? That’s a proper sofra.', '{t} ج.م؟ دي سفرة بجد.'],
  veg: ['All vegetarian? Teta approves.', 'كله نباتي؟ تيتا موافقة.'],
  poke: ['Stop poking me!', 'بطّل تزقّني!'], poke2: ['Okay, okay. A hug.', 'خلاص خلاص. تعالى في حضني.'],
  quiet: ['Fine. I’ll be quiet.', 'ماشي. هسكت.'],
  tipHead: ['Teta’s tip: ', 'نصيحة تيتا: '],
  dark: ['Who turned off the lights?', 'مين طفى النور؟'], light: ['Ah, I can see the food again.', 'آه، شايفة الأكل تاني.'],
  ram: ['Ramadan kareem, habibi!', 'رمضان كريم يا حبيبي!'], party: ['YALLA! Dance!', 'يلااا! ارقص!'],
  quizTop: ['I knew it! You’re a {d}.', 'كنت عارفة! إنت {d}.'], flipBig: ['{n} points? Marry into the family.', '{n} نقطة؟ اتجوز في العيلة.'], flipLow: ['{n} points. We still love you.', '{n} نقطة. بنحبك برضه.'],
  tap: [['Did you eat?', 'كلت؟'], ['One more plate?', 'طبق كمان؟'], ['You’re too skinny!', 'إنت رفيع أوي!'], ['Take some home.', 'خد معاك للبيت.'], ['Call your mother!', 'كلّم مامتك!'], ['Seconds?', 'تاني؟']],
};
const say = (k, vars = {}) => {
  let txt = (Array.isArray(k) ? k : SAY[k])[html.lang === 'ar' ? 1 : 0];
  Object.entries(vars || {}).forEach(([a, b]) => { txt = txt.replace('{' + a + '}', b); });
  return txt;
};
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

/* ---------- a scene: one small canvas with characters, props and bubbles ---------- */
const scenes = [];
const pointer = { x: null, idle: 0 };
let partyUntil = 0;
addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.idle = 0; }, { passive: true });
let tick = 0;
function makeScene(host, cls, w, h, script, where = 'append') {
  if (!host) return null;
  const el = document.createElement('div'); el.className = 'tt-scene ' + cls; el.setAttribute('aria-hidden', 'true');
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; el.append(cv);
  if (where === 'prepend') host.prepend(el); else if (where === 'before') host.before(el); else if (where === 'after') host.after(el); else host.append(el);
  const s = { el, cv, ctx: cv.getContext('2d'), w, h, script, chars: [], visible: false, bubbles: new Map(), t0: 0 };
  s.ctx.imageSmoothingEnabled = false;
  new IntersectionObserver((es) => { s.visible = es[0].isIntersecting; if (s.visible && !s.t0) s.t0 = tick; }, { rootMargin: '80px' }).observe(el);
  cv.addEventListener('click', (e) => {
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * w;
    let best = null, d = 1e9; s.chars.forEach((c) => { const dd = Math.abs(c.x + W / 2 - x); if (dd < d) { d = dd; best = c; } });
    if (best) { best.jump = 6; bubble(s, best, SAY.tap[Math.floor(Math.random() * SAY.tap.length)], 22); }
  });
  scenes.push(s); return s;
}
function bubble(s, c, key, life = 26, vars) {
  let b = s.bubbles.get(c.who);
  if (!b) { b = document.createElement('span'); b.className = 'tt-bubble'; s.el.append(b); s.bubbles.set(c.who, b); }
  b.textContent = typeof key === 'string' && !SAY[key] ? key : say(key, vars); b._life = life; b._c = c; b.classList.add('is-on');
}
function draw(s) {
  const { ctx, w, h } = s; ctx.clearRect(0, 0, w, h);
  const t = tick - s.t0;
  s.chars = []; s.props = [];
  s.script(t, s);
  s.chars.forEach((c) => {
    const partying = tick < partyUntil;
    if (partying && c.pose !== 'ride' && c.pose !== 'sleep') { c.pose = (tick >> 1) % 2 ? 'cheer' : 'clap'; c.flip = (tick >> 2) % 2 ? !c.flip : c.flip; }
    const j = partying ? -Math.round(Math.abs(Math.sin(tick * .9)) * 4) : c.jump ? -Math.round(Math.sin((6 - c.jump) / 6 * Math.PI) * 4) : 0; if (c.jump) c.jump--;
    ctx.fillStyle = 'rgba(42,30,23,.22)'; ctx.fillRect(Math.round(c.x) + 5, h - 2, 10, 1); ctx.fillRect(Math.round(c.x) + 4, h - 1, 12, 1);
    let look = 0;
    if (pointer.x != null) {
      const r = s.cv.getBoundingClientRect(), sc = r.width / w, cx = r.left + (c.x + W / 2) * sc;
      const dx = pointer.x - cx; look = dx < -60 ? -1 : dx > 60 ? 1 : 0;
      if (c.flip) look = -look;
      if (pointer.idle > 80) look = 0;
    }
    ctx.drawImage(sprite(c.who, c.pose, c.f ?? tick, c.flip, look), Math.round(c.x), Math.round(c.y + j + (c.bob ? (tick % 4 < 2 ? -1 : 0) : 0)));
    c._j = j;
  });
  (s.after || []).forEach((fn) => fn(ctx));
  s.after = [];
  // bubbles follow their speaker
  s.bubbles.forEach((b) => {
    if (b._life > 0) b._life--; else b.classList.remove('is-on');
    const c = b._c && (s.chars.find((x) => x.who === b._c.who) || b._c); b._c = c; if (!c) return;
    const sc = s.cv.clientWidth / w;
    b.style.left = ((c.x + W / 2) * sc) + 'px'; b.style.bottom = ((h - (c.y + (c._j || 0)) + 2) * sc) + 'px';
    // keep the bubble on screen (phones)
    if (b.classList.contains('is-on')) {
      b.style.marginLeft = '0px'; const r = b.getBoundingClientRect(), vw = document.documentElement.clientWidth;
      if (r.left < 8) b.style.marginLeft = (8 - r.left) + 'px'; else if (r.right > vw - 8) b.style.marginLeft = (vw - 8 - r.right) + 'px';
    }
  });
}
function keep(s, c) { const prev = s._prev && s._prev.find((p) => p.who === c.who); if (prev && prev.jump) c.jump = prev.jump; s.chars.push(c); return c; }
function loop() {
  tick++; pointer.idle++;
  scenes.forEach((s) => { if (s.visible) { s._prev = s.chars; draw(s); } });
}


/* ---------- the brain: what time it is, who you are, what you are doing ---------- */
function greeting() {
  const last = store.get('tt-last');
  if (last && last.name && !greeting.done) { greeting.done = true; return ['back', { d: last.name }]; }
  const d = new Date(), h = d.getHours();
  try {
    const m = +new Intl.DateTimeFormat('en-u-ca-islamic', { month: 'numeric' }).format(d).replace(/\D/g, '');
    if (m === 9 && h >= 15) return ['ramadan'];
  } catch (e) {}
  if (d.getDay() === 5 && h >= 11) return ['friday'];
  if (h >= 5 && h < 12) return ['morning'];
  if (h >= 12 && h < 17) return ['lunch'];
  if (h >= 17 && h < 23) return ['dinner'];
  return ['late'];
}

/* a little Teta who pops up from the corner to react */
const quiet = () => { try { return sessionStorage.getItem('tt-quiet') === '1'; } catch (e) { return false; } };
const buddy = (() => {
  const el = document.createElement('div'); el.className = 'tt-buddy';
  const cv = document.createElement('canvas'); cv.width = 24; cv.height = 28; cv.setAttribute('aria-hidden', 'true'); el.append(cv);
  const b = document.createElement('div'); b.className = 'tt-bubble tt-bubble--buddy'; el.append(b);
  const txt = document.createElement('span'); b.append(txt);
  const act = document.createElement('button'); act.type = 'button'; act.className = 'tt-act'; act.hidden = true; b.append(act);
  const x = document.createElement('button'); x.type = 'button'; x.className = 'tt-x'; x.textContent = '×'; b.append(x);
  const live = document.createElement('p'); live.className = 'sr-only'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
  let who = 'jo', life = 0, f = 0, hideT, pose = 'stand', onAct = null, pokes = 0, pokeT, dismissed = 0, heart = 0;
  function paint() {
    ctx.clearRect(0, 0, 24, 28);
    let look = 0;
    if (pointer.x != null && pointer.idle < 80) { const r = cv.getBoundingClientRect(); const dx = pointer.x - (r.left + r.width / 2); look = dx < -60 ? -1 : dx > 60 ? 1 : 0; }
    const flip = html.dir === 'rtl';
    ctx.drawImage(sprite(who, life > 0 && pose === 'stand' ? 'talk' : pose, f, flip, flip ? -look : look), 2, 2);
    if (heart > 0) { px(ctx, HEART, 16, 0, PAL); heart--; }
  }
  function hide() { b.classList.remove('is-on'); setTimeout(() => { if (!b.classList.contains('is-on')) el.classList.remove('is-on'); }, 250); }
  const api = {
    el, live,
    say(w, text, opts = {}) {
      who = w; f = 1; life = 30; pose = opts.pose || 'stand'; heart = opts.heart ? 24 : 0;
      txt.textContent = text; live.textContent = text;
      document.dispatchEvent(new CustomEvent('tt:said', { detail: { text } }));
      onAct = opts.action || null; act.hidden = !onAct; if (onAct) act.textContent = opts.label;
      x.setAttribute('aria-label', html.lang === 'ar' ? 'اقفل' : 'Close');
      el.classList.add('is-on'); b.classList.add('is-on'); paint();
      clearTimeout(hideT); hideT = setTimeout(hide, onAct ? 7000 : Math.max(3600, text.length * 70));
    },
    tick() { if (!el.classList.contains('is-on')) return; f++; if (life > 0) life--; paint(); },
  };
  act.addEventListener('click', () => { const fn = onAct; onAct = null; fn && fn(act); });
  x.addEventListener('click', () => {
    clearTimeout(hideT); dismissed++;
    if (dismissed >= 2) { try { sessionStorage.setItem('tt-quiet', '1'); } catch (e) {} api.say(who, say('quiet')); setTimeout(hide, 1800); }
    else hide();
  });
  cv.addEventListener('click', () => {
    pokes++; clearTimeout(pokeT); pokeT = setTimeout(() => { pokes = 0; }, 2500);
    if (pokes === 4) return api.say(who, say('poke'), { pose: 'point' });
    if (pokes === 6) { pokes = 0; document.dispatchEvent(new CustomEvent('tt:poked')); return api.say(who, say('poke2'), { pose: 'hug', heart: true }); }
    api.say(who, say(SAY.tap[Math.floor(Math.random() * SAY.tap.length)]), { pose: 'wave' });
  });
  return api;
})();

let lastSpoke = 0;
function react(who, key, vars, force, opts) {
  const now = Date.now();
  if (html.classList.contains('anotetas')) return;
  if (quiet() && !(opts && opts.always)) return;
  if (!force && now - lastSpoke < 2500) return;
  lastSpoke = now;
  buddy.say(who, say(key, vars), opts);
}
const cartApi = () => window.ttCart;
const pickWho = (id) => { const o = cartApi() && cartApi().origin(id); return o === 'jo' ? 'jo' : o === 'eg' ? 'eg' : (id === 'knafeh' || id === 'tea' || id === 'bread' || id === 'combo' ? 'jo' : 'eg'); };
const MAINS = ['mansaf', 'maqluba', 'musakhan', 'molokhia', 'mahshi', 'fatta', 'koshari', 'galaya'];
const SWEETS = ['knafeh', 'omali', 'basbousa', 'roz'];
const offered = new Set(store.get('tt-offered') || []);
// what a good grandmother would put next to this plate
function nextOffer(id) {
  const c = cartApi(); if (!c) return null;
  const ids = c.ids(), has = (x) => ids.includes(x), mains = ids.filter((x) => MAINS.includes(x)).length;
  const want = [];
  if (MAINS.includes(id) && !has('bread') && !has('combo')) want.push('bread');
  if (id === 'koshari' && !has('lemon')) want.push('lemon');
  if ((id === 'mansaf' || id === 'fatta' || id === 'maqluba') && !has('tea')) want.push('tea');
  if (mains >= 2 && !ids.some((x) => SWEETS.includes(x))) want.push('knafeh');
  if (id === 'tea' && !ids.some((x) => SWEETS.includes(x))) want.push('basbousa');
  if (MAINS.includes(id) && mains === 1 && !ids.some((x) => SWEETS.includes(x)) && new Date().getHours() >= 20) want.push('roz');
  return want.find((w) => !offered.has(w) && !has(w)) || null;
}
function offer(who, w) {
  offered.add(w); store.set('tt-offered', [...offered]);
  react(who, SAY.offer[w], null, true, {
    pose: 'point',
    label: say('offerYes', { p: cartApi().price(w) }),
    action: (btn) => { cartApi().add(w, btn); },
  });
}
let shown = { three: false, six: false, big: false, veg: false }, thanking = false;
document.addEventListener('tt:add', (e) => {
  const { id, q, count, name } = e.detail; const who = pickWho(id);
  store.set('tt-last', { id, name });
  if (thanking) return;
  if (SAY.offer[id] && offered.has(id) && q === 1 && Date.now() - lastSpoke < 8000) { thanking = true; setTimeout(() => { thanking = false; }, 50); return react(who, 'offerThanks', null, true, { pose: 'cheer', heart: true }); }
  const c = cartApi(), w = nextOffer(id);
  if (w) { react(who, SAY.dish[id] || 'three', null, true); setTimeout(() => offer(who, w), 2600); return; }
  if (c && c.total() >= 1500 && !shown.big) { shown.big = true; return react('jo', 'big', { t: c.total() }, true, { pose: 'cheer' }); }
  if (count >= 6 && !shown.six) { shown.six = true; return react('eg', 'six', null, true, { pose: 'cheer' }); }
  if (count >= 3 && !shown.three) {
    shown.three = true;
    const allVeg = c && c.ids().every((x) => ['galaya', 'mahshi', 'koshari', 'knafeh', 'omali', 'basbousa', 'roz', 'tea', 'lemon', 'bread'].includes(x));
    if (allVeg && !shown.veg) { shown.veg = true; return react('eg', 'veg', null, true, { pose: 'clap' }); }
    return react('jo', 'three', null, true, { pose: 'clap' });
  }
  if (q === 3) return react(who, 'same3', null, true);
  react(who, SAY.dish[id] || 'three', null, true);
});
document.addEventListener('tt:remove', (e) => { if (e.detail.q === 0) react(pickWho(e.detail.id), 'remove'); });
document.addEventListener('tt:checkout', (e) => {
  if (e.detail.hasMains && !e.detail.hasBread && cartApi()) {
    offered.add('bread');
    return react('eg', SAY.offer.bread, null, true, { pose: 'point', label: say('offerYes', { p: cartApi().price('bread') }), action: (btn) => cartApi().add('bread', btn) });
  }
  react('eg', 'almost', null, true);
});
document.addEventListener('tt:ordered', () => react('jo', 'ordered', null, true, { pose: 'cheer', heart: true, always: true }));
document.addEventListener('tt:booked', (e) => { const n = e.detail.guests; react('eg', n >= 6 ? 'bigTable' : 'table', { n, m: n * 2 }, true, { pose: 'clap', always: true }); });
document.addEventListener('tt:lang', (e) => react(e.detail.lang === 'ar' ? 'eg' : 'jo', e.detail.lang === 'ar' ? 'toAr' : 'toEn', null, true, { pose: 'wave' }));

// Teta whispers her tip when you linger over a dish (mouse only)
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let hoverT, tipped = new Set();
  document.addEventListener('pointerover', (e) => {
    const o = e.target.closest && e.target.closest('[data-open-dish]');
    clearTimeout(hoverT); if (!o) return;
    const id = o.dataset.openDish;
    if (!id || tipped.has(id) || !cartApi() || !cartApi().tip(id)) return;
    hoverT = setTimeout(() => { if (Date.now() - lastSpoke < 6000) return; tipped.add(id); react(pickWho(id), [say('tipHead') + cartApi().tip(id), say('tipHead') + cartApi().tip(id)]); }, 1600);
  });
}

// opening hours: 1 pm to midnight, Cairo time
function kitchenNote() {
  let h;
  try { h = +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Africa/Cairo' }).format(new Date()); } catch (e) { h = new Date().getHours(); }
  if (h < 13) return 'closed';
  if (h === 23) return 'closing';
  return null;
}
setTimeout(() => { const k = kitchenNote(); if (k && !quiet()) react('eg', k, null, false, { pose: 'point' }); }, 9000);

document.addEventListener('tt:theme', (e) => react(e.detail.dark ? 'eg' : 'jo', e.detail.dark ? 'dark' : 'light', null, true, { pose: e.detail.dark ? 'point' : 'wave' }));
document.addEventListener('tt:ramadan', () => react('jo', 'ram', null, true, { pose: 'cheer', heart: true }));
document.addEventListener('tt:party', () => react('eg', 'party', null, true, { pose: 'cheer', heart: true, always: true }));
document.addEventListener('tt:quiz', (e) => setTimeout(() => react(pickWho(e.detail.id), 'quizTop', { d: e.detail.name }, true, { pose: 'clap' }), 400));
document.addEventListener('tt:flipgame', (e) => react('jo', e.detail.score >= 400 ? 'flipBig' : 'flipLow', { n: e.detail.score }, true, { pose: e.detail.score >= 400 ? 'cheer' : 'hug' }));
// a dance party makes every Teta on the page cheer
document.addEventListener('tt:party', () => { partyUntil = tick + 40; scenes.forEach((s) => { if (s.visible) bubble(s, s.chars[0] || { who: 'jo', x: 0 }, 'party', 30); }); });

// idle, fast scrolling, leaving and coming back
let idle = 0, lastY = scrollY, fastCool = 0, idleSaid = 0, awayAt = 0;
['pointermove', 'keydown', 'scroll', 'touchstart'].forEach((ev) => addEventListener(ev, () => { idle = 0; }, { passive: true }));
setInterval(() => {
  idle++; if (fastCool > 0) fastCool--;
  const dy = Math.abs(scrollY - lastY); lastY = scrollY;
  if (dy > innerHeight * 2.2 && fastCool === 0 && scrollY > innerHeight) { fastCool = 60; react('jo', 'fast'); }
  if (idle === 25 && idleSaid < 2) {
    idleSaid++;
    const today = document.querySelector('[data-today-name]');
    if (idleSaid === 1 && today && today.textContent) react('eg', 'idle', { d: today.textContent }); else react('jo', 'idle2');
  }
}, 1000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) awayAt = Date.now();
  else if (awayAt && Date.now() - awayAt > 20000) { setTimeout(() => react('eg', 'backHi', null, true), 600); awayAt = 0; }
});

/* ---------- the eight scenes ---------- */
function setup() {
  const $ = (q) => document.querySelector(q);

  // 1. hello, standing on the dish-name strip
  makeScene($('.marquee'), 'tt-hero', 56, 28, (t, s) => {
    keep(s, { who: 'jo', x: 6, y: 2, pose: t % 40 < 24 ? 'wave' : 'stand', flip: false });
    keep(s, { who: 'eg', x: 30, y: 2, pose: t % 40 >= 16 && t % 40 < 36 ? 'wave' : 'stand', flip: true, f: tick + 1 });
    const first = t < 40;
    if (t % 40 === 2) { const g = first ? greeting() : null; g ? bubble(s, s.chars[0], g[0], 22, g[1]) : bubble(s, s.chars[0], 'hello', 18); }
    if (t % 40 === 20) bubble(s, s.chars[1], 'cold', 18);
  }, 'append');

  // 2. the friendly argument, beside the "Why the name" heading
  makeScene($('#tetas .section__head'), 'tt-argue', 60, 28, (t, s) => {
    const k = t % 64;
    const hug = k >= 44;
    keep(s, { who: 'jo', x: hug ? 16 : 8, y: 2, pose: hug ? 'hug' : k < 22 ? 'point' : 'stand' });
    keep(s, { who: 'eg', x: hug ? 26 : 32, y: 2, pose: hug ? 'stand' : k >= 22 ? 'point' : 'stand', flip: true });
    if (k === 2) bubble(s, s.chars[0], 'mansaf', 18);
    if (k === 22) bubble(s, s.chars[1], 'molokhia', 18);
    if (k === 42) bubble(s, s.chars[0], 'both', 20);
    if (hug) s.after = [(ctx) => px(ctx, HEART, 27, Math.max(-6, 3 - ((k - 44) >> 1)), PAL)];
  }, 'append');

  // 3. cheering on the maqluba
  makeScene($('.flip__stage'), 'tt-flip', 30, 28, (t, s) => {
    keep(s, { who: 'eg', x: 5, y: 2, pose: t % 24 < 12 ? 'cheer' : 'clap' });
    if (t % 48 === 2) bubble(s, s.chars[0], 'flip', 20);
  }, 'append');

  // 4. carrying a tray of mansaf across the menu
  const menuHost = $('[data-dishes]');
  makeScene(menuHost, 'tt-walk', 300, 34, (t, s) => {
    const span = s.w + 40, x = (t * 1.5) % span - 20;
    const dir = Math.floor((t * 1.5) / span) % 2 === 1;
    const xx = dir ? s.w - 20 - x : x;
    const c = keep(s, { who: 'jo', x: xx, y: 8, pose: 'carry', flip: dir, bob: true });
    s.after = [(ctx) => px(ctx, TRAY, Math.round(xx) + 3, 3 + (tick % 4 < 2 ? -1 : 0), PAL)];
    if (t % 60 === 8) bubble(s, c, 'who', 20);
  }, 'before');

  // 5. scooter delivery under "How it works"
  makeScene($('.steps'), 'tt-ride', 300, 34, (t, s) => {
    const x = (t * 2.4) % (s.w + 60) - 40;
    const c = keep(s, { who: 'eg', x: x + 6, y: 2, pose: 'ride', bob: true });
    s.after = [(ctx) => { px(ctx, SCOOTER_R, Math.round(x), 20 + (tick % 4 < 2 ? 0 : 1), PAL); if (tick % 6 < 3) { ctx.fillStyle = 'rgba(42,30,23,.18)'; ctx.fillRect(Math.round(x) - 3, 28, 2, 2); ctx.fillRect(Math.round(x) - 6, 27, 2, 2); } }];
    if (t % 70 === 10) bubble(s, c, 'way', 18);
  }, 'after');

  // 6. house rules: a wagging finger
  makeScene($('.rules__copy'), 'tt-rules', 34, 28, (t, s) => {
    const c = keep(s, { who: 'jo', x: 4, y: 2, pose: t % 30 < 18 ? 'point' : 'stand' });
    if (t % 60 === 2) bubble(s, c, 'thin', 22);
  }, 'append');

  // 7. tea together, in the booking section
  makeScene($('.book__grid > div'), 'tt-tea', 64, 30, (t, s) => {
    keep(s, { who: 'jo', x: 6, y: 1, pose: t % 30 < 10 ? 'hold' : 'sit' });
    keep(s, { who: 'eg', x: 38, y: 1, pose: t % 30 >= 15 && t % 30 < 25 ? 'hold' : 'sit', flip: true });
    s.after = [(ctx) => {
      px(ctx, TABLE, 21, 19, { k: '#2a1e17', b: '#b7742e' });
      px(ctx, GLASS, 25, 15, PAL); px(ctx, GLASS, 34, 15, PAL);
      if (tick % 8 < 4) { ctx.fillStyle = 'rgba(255,253,248,.7)'; ctx.fillRect(26, 12, 1, 2); ctx.fillRect(35, 11, 1, 2); }
    }];
    if (t % 60 === 4) bubble(s, s.chars[1], 'tea', 18);
    if (t % 60 === 30) bubble(s, s.chars[0], 'sugar', 18);
  }, 'append');

  // 8. waving goodbye on top of the footer
  makeScene($('.footer'), 'tt-bye', 56, 28, (t, s) => {
    const k = t % 80;
    const sleepy = k >= 56;
    keep(s, { who: 'eg', x: 6, y: 2, pose: sleepy ? 'sleep' : 'wave' });
    keep(s, { who: 'jo', x: 30, y: 2, pose: sleepy ? 'sleep' : 'wave', flip: true, f: tick + 1 });
    if (k === 4) bubble(s, s.chars[1], 'bye', 18);
    if (k === 28) bubble(s, s.chars[0], 'come', 18);
    if (sleepy) s.after = [(ctx) => { const z = (tick >> 1) % 6; px(ctx, ZZZ, 22, 2 - z, PAL); px(ctx, ZZZ, 46, 4 - ((z + 3) % 6), PAL); }];
  }, 'prepend');

  document.body.append(buddy.el, buddy.live);
  if (reduce) { tick = 5; scenes.forEach((s) => { s.visible = true; s._prev = []; draw(s); }); return; }
  setInterval(() => { if (html.classList.contains('anotetas')) return; if (html.classList.contains('arm')) { buddy.tick(); return; } loop(); buddy.tick(); }, 125);
  // keep the walking strips one logical pixel per 4 screen pixels
  const fit = () => scenes.forEach((s) => {
    if (s.el.classList.contains('tt-walk') || s.el.classList.contains('tt-ride')) {
      const nw = Math.max(80, Math.round(s.el.clientWidth / (innerWidth < 640 ? 3 : 4)));
      if (nw !== s.w) { s.w = nw; s.cv.width = nw; s.ctx.imageSmoothingEnabled = false; }
    }
  });
  fit(); addEventListener('resize', fit);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
}
