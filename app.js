/* Teta & Teta: menu, basket, booking, language and motion. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
html.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

/* ---------- the menu ---------- */
const DISHES = [
  { id: 'mansaf', o: 'jo', art: 'd-mansaf', p: 415, en: ['Mansaf with lamb', 'Lamb cooked in jameed yogurt, over rice and shrak bread, with toasted almonds.'], ar: ['منسف باللحمة', 'لحمة مطبوخة في الجميد على رز وخبز شراك، مع لوز محمّص.'], tip: { en: 'Eat it the Jordanian way: right hand, and extra jameed poured over the rice.', ar: 'كُله على الطريقة الأردنية: بإيدك اليمين، وزوّد الجميد على الرز.' }, veg: false, hot: 0 },
  { id: 'maqluba', o: 'jo', art: 'd-maqluba', p: 305, en: ['Chicken maqluba', 'Rice, fried aubergine and chicken, cooked in one pot and flipped onto the plate.'], ar: ['مقلوبة فراخ', 'رز وباذنجان مقلي وفراخ، تتطبخ في حلّة واحدة وتتقلب على الطبق.'], tip: { en: 'Let it rest five minutes before the flip, so the dome holds.', ar: 'سيبها خمس دقايق قبل ما تقلبها، عشان القبّة تمسك.' }, veg: false, hot: 0 },
  { id: 'musakhan', o: 'jo', art: 'd-musakhan', p: 265, en: ['Musakhan', 'Roast chicken on taboon bread with sumac onions and olive oil.'], ar: ['مسخّن', 'فراخ مشوية على خبز الطابون مع بصل بالسماق وزيت زيتون.'], tip: { en: 'Tear it with your hands. A knife and fork only slow you down.', ar: 'قطّعه بإيدك. السكينة والشوكة بيعطّلوك بس.' }, veg: false, hot: 0 },
  { id: 'galaya', o: 'jo', art: 'd-galaya', p: 135, en: ['Galayet bandora', 'Tomatoes fried in olive oil with garlic and green chilli, served sizzling.'], ar: ['قلاية بندورة', 'طماطم مقلية في زيت الزيتون مع التوم والفلفل الأخضر، تتقدم سخنة.'], tip: { en: 'Wipe the pan clean with bread. That’s the best bite.', ar: 'امسح الطاسة بالعيش. دي أحلى لقمة.' }, veg: true, hot: 1 },
  { id: 'molokhia', o: 'eg', art: 'd-molokhia', p: 285, en: ['Molokhia with chicken', 'Green molokhia with the fried-garlic sizzle, rice and half a roast chicken.'], ar: ['ملوخية بالفراخ', 'ملوخية خضرا بطشّة التوم، مع رز ونص فرخة محمّرة.'], tip: { en: 'Add a squeeze of lemon and dip bread straight into the bowl.', ar: 'زوّد شوية ليمون، وغمّس العيش في الطبق على طول.' }, veg: false, hot: 0 },
  { id: 'mahshi', o: 'eg', art: 'd-mahshi', p: 215, en: ['Mahshi pot', 'Vine leaves, peppers and courgettes, rolled and stuffed with herbed rice.'], ar: ['حلّة محشي', 'ورق عنب وفلفل وكوسة، محشيين رز بالخضرة.'], tip: { en: 'The best rolls are at the bottom of the pot. Ask for those.', ar: 'أحلى صوابع في قعر الحلّة. اطلبهم.' }, veg: true, hot: 0 },
  { id: 'fatta', o: 'eg', art: 'd-fatta', p: 385, en: ['Fatta with lamb', 'Crisp bread, garlic-vinegar rice and tomato sauce under tender lamb.'], ar: ['فتة باللحمة', 'عيش محمّص ورز بالخل والتوم وصلصة طماطم تحت لحمة طرية.'], tip: { en: 'Stir the garlic-vinegar sauce through before your first bite.', ar: 'قلّب صلصة الخل والتوم قبل أول معلقة.' }, veg: false, hot: 0 },
  { id: 'koshari', o: 'eg', art: 'd-koshari', p: 115, en: ['Koshari', 'Rice, lentils and pasta with spiced tomato sauce, chickpeas and crispy onions.'], ar: ['كشري', 'رز وعدس ومكرونة مع صلصة حارة وحمص وبصل مقرمش.'], tip: { en: 'Add the hot dakka sauce slowly. You’ve been warned.', ar: 'زوّد الدقّة الحارة شوية شوية. وإنت اتحذّرت.' }, veg: true, hot: 2 },
  { id: 'knafeh', o: 'sw', art: 'd-knafeh', p: 165, en: ['Knafeh nabulsieh', 'Warm, stretchy cheese under orange kataifi, soaked in syrup, with pistachio.'], ar: ['كنافة نابلسية', 'جبنة سايحة تحت كنافة برتقالي، مسقية شربات، مع فستق.'], tip: { en: 'Eat it in the first ten minutes, while the cheese still stretches.', ar: 'كُلها في أول عشر دقايق، والجبنة لسه بتمط.' }, veg: true, hot: 0 },
  { id: 'omali', o: 'sw', art: 'd-omali', p: 110, en: ['Om Ali', 'Baked pastry in hot milk with nuts, coconut and raisins.'], ar: ['أم علي', 'رقاق مخبوز في لبن سخن مع مكسرات وجوز هند وزبيب.'], tip: { en: 'Warm is good. Straight from the oven is better.', ar: 'سخنة حلوة، وطالعة من الفرن أحلى.' }, veg: true, hot: 0 },
  { id: 'basbousa', o: 'sw', art: 'd-basbousa', p: 85, en: ['Basbousa', 'Semolina cake in syrup, with an almond on every piece.'], ar: ['بسبوسة', 'كيكة سميد بالشربات، ولوزة على كل حتة.'], tip: { en: 'Best with a glass of mint tea straight after.', ar: 'أحلى مع كوباية شاي بالنعناع بعدها.' }, veg: true, hot: 0 },
  { id: 'roz', o: 'sw', art: 'd-rozbellaban', p: 75, en: ['Roz bel laban', 'Rice pudding with cinnamon and crushed pistachio.'], ar: ['رز بلبن', 'رز بلبن بالقرفة والفستق.'], tip: { en: 'Cold from the fridge, on a hot Cairo night.', ar: 'ساقعة من التلاجة، في ليلة حر في القاهرة.' }, veg: true, hot: 0 },
  { id: 'tea', o: 'dr', art: 'd-tea', p: 45, en: ['Mint tea', 'Black tea in a glass with fresh mint.'], ar: ['شاي بالنعناع', 'شاي في كوباية بالنعناع الفريش.'], tip: { en: 'Tell us light or dark; we brew it both ways.', ar: 'قول لنا خفيف ولا تقيل، بنعمله الاتنين.' }, veg: true, hot: 0 },
  { id: 'lemon', o: 'dr', art: 'd-lemonade', p: 70, en: ['Lemon and mint', 'Fresh lemon blended with mint and ice.'], ar: ['ليمون بالنعناع', 'ليمون فريش مضروب بالنعناع والتلج.'], tip: { en: 'Ask for extra mint on hot days.', ar: 'اطلبه بنعناع زيادة في الأيام الحر.' }, veg: true, hot: 0 },
  { id: 'bread', o: 'dr', art: 'd-bread', p: 25, en: ['Basket of warm bread', 'Round Arabic flatbreads, warm from the oven.'], ar: ['سبت عيش سخن', 'عيش عربي مدوّر، سخن من الفرن.'], tip: { en: 'Tear it, dip it, and wipe the plate clean with it.', ar: 'قطّعه، غمّسه، وامسح بيه الطبق.' }, veg: true, hot: 0 },
  { id: 'combo', o: 'combo', art: 'd-mansaf', p: 1250, hidden: true, en: ['Teta’s family table', ''], ar: ['سفرة تيتا العائلية', ''] },
];
DISHES.forEach((d) => { d.img = `cut/${d.id}.webp?v=2`; d.sm = `cut/s/${d.id}.webp?v=2`; });
const BY = Object.fromEntries(DISHES.map((d) => [d.id, d]));

/* ---------- choices for each dish (sizes, extras, spice/sugar) ---------- */
const r5 = (x) => Math.round(x / 5) * 5;
const X = (arr) => arr.map(([k, en, ar, p]) => ({ k, en, ar, p }));
const EXTRAS = {
  mansaf: X([['jameed', 'Extra jameed sauce', 'جميد زيادة', 40], ['lamb', 'Extra lamb', 'لحمة زيادة', 150], ['nuts', 'Extra almonds and pine nuts', 'لوز وصنوبر زيادة', 35], ['shrak', 'Extra shrak bread', 'خبز شراك زيادة', 20]]),
  maqluba: X([['yogurt', 'Yogurt on the side', 'زبادي جنبها', 25], ['eggplant', 'Extra fried aubergine', 'باذنجان زيادة', 30], ['nuts', 'Toasted almonds', 'لوز محمّص', 30], ['salad', 'Arabic salad', 'سلطة عربي', 45]]),
  musakhan: X([['onions', 'Extra sumac onions', 'بصل بالسماق زيادة', 25], ['pine', 'Extra pine nuts', 'صنوبر زيادة', 35], ['garlic', 'Garlic sauce', 'صلصة توم', 15]]),
  galaya: X([['egg', 'Fried egg on top', 'بيضة مقلية فوقها', 20], ['bread', 'Extra bread', 'عيش زيادة', 15]]),
  molokhia: X([['rice', 'Extra rice', 'رز زيادة', 30], ['chicken', 'Extra chicken', 'فراخ زيادة', 90], ['onions', 'Onions in vinegar', 'بصل بالخل', 10]]),
  mahshi: X([['kousa', 'Stuffed courgettes', 'كوسة محشية', 40], ['yogurt', 'Yogurt on the side', 'زبادي جنبه', 25]]),
  fatta: X([['lamb', 'Extra lamb', 'لحمة زيادة', 150], ['sauce', 'Extra garlic-vinegar sauce', 'صلصة خل وتوم زيادة', 15], ['bread', 'Extra crispy bread', 'عيش محمّص زيادة', 15]]),
  koshari: X([['onions', 'Extra crispy onions', 'بصل مقرمش زيادة', 15], ['chick', 'Extra chickpeas', 'حمص زيادة', 15], ['daqqa', 'Garlic-vinegar dakka', 'دقّة', 0]]),
  knafeh: X([['pist', 'Extra pistachio', 'فستق زيادة', 30], ['ice', 'Ice cream on the side', 'آيس كريم جنبها', 40]]),
  omali: X([['nuts', 'Extra nuts', 'مكسرات زيادة', 25], ['cream', 'Cream on top', 'قشطة فوقها', 20]]),
  basbousa: X([['cream', 'Cream filling', 'محشية قشطة', 20], ['nuts', 'Extra almonds', 'لوز زيادة', 15]]),
  roz: X([['pist', 'Extra pistachio', 'فستق زيادة', 20]]),
  tea: X([['mint', 'Extra mint', 'نعناع زيادة', 0]]),
  lemon: X([['mint', 'Extra mint', 'نعناع زيادة', 0]]),
  bread: X([['zaatar', 'Za’atar and olive oil on the side', 'زعتر وزيت جنبه', 20]]),
};
const SPICE = { k: 'spice', en: 'Spice level', ar: 'درجة الشطة', opts: X([['mild', 'Mild', 'خفيف', 0], ['medium', 'Medium', 'وسط', 0], ['hot', 'Hot', 'حرّاق', 0]]) };
const GROUPS = {
  galaya: [SPICE], koshari: [SPICE], molokhia: [SPICE],
  tea: [{ k: 'sugar', en: 'Sugar', ar: 'السكر', opts: X([['one', '1 spoon', 'معلقة', 0], ['two', '2 spoons', 'معلقتين', 0], ['none', 'No sugar', 'من غير سكر', 0], ['three', '3 spoons', '٣ معالق', 0]]) }],
  lemon: [{ k: 'sugar', en: 'Sweetness', ar: 'السكر', opts: X([['normal', 'Sweet', 'مسكّر', 0], ['less', 'Less sugar', 'سكر خفيف', 0], ['none', 'No sugar', 'من غير سكر', 0]]) }],
  roz: [{ k: 'temp', en: 'Served', ar: 'يتقدم', opts: X([['cold', 'Cold', 'ساقع', 0], ['warm', 'Warm', 'سخن', 0]]) }],
};
function optsFor(d) {
  const S = (arr) => arr.map(([k, en, ar, m]) => ({ k, en, ar, p: r5(d.p * m) }));
  let sizes;
  if (d.id === 'galaya') sizes = S([['reg', 'Small pan', 'طاسة صغيرة', 1], ['big', 'Big pan', 'طاسة كبيرة', 1.6]]);
  else if (d.o === 'jo' || d.o === 'eg') sizes = S([['reg', 'Regular', 'عادي', 1], ['large', 'Large', 'كبير', 1.45], ['family', 'Family tray, for 4', 'صينية للعيلة، لأربعة', 3.3]]);
  else if (d.o === 'sw') sizes = S([['reg', 'Single', 'طبق فردي', 1], ['share', 'Sharing, for 4', 'للمشاركة، لأربعة', 3]]);
  else if (d.id === 'tea') sizes = S([['reg', 'Glass', 'كوباية', 1], ['pot', 'Pot, for 4', 'براد لأربعة', 3]]);
  else if (d.id === 'lemon') sizes = S([['reg', 'Glass', 'كوباية', 1], ['jug', 'Jug, for 4', 'دورق لأربعة', 3]]);
  else sizes = S([['reg', 'One basket', 'سبت واحد', 1]]);
  return { sizes, extras: EXTRAS[d.id] || [], groups: GROUPS[d.id] || [] };
}
const defaults = (id) => { const o = optsFor(BY[id]); const g = {}; o.groups.forEach((x) => { g[x.k] = x.opts[0].k; }); return { size: 'reg', extras: [], groups: g, note: '' }; };
const keyOf = (id, c) => (c.size === 'reg' && !c.extras.length && !c.note && Object.entries(c.groups).every(([k, v]) => v === defaults(id).groups[k])) ? id : [id, c.size, [...c.extras].sort().join('+'), Object.entries(c.groups).map((e) => e.join(':')).sort().join(','), c.note].join('|');
function unitPrice(it) {
  const o = optsFor(BY[it.id]); const sz = o.sizes.find((x) => x.k === it.size) || o.sizes[0];
  return sz.p + it.extras.reduce((a, k) => a + ((o.extras.find((x) => x.k === k) || {}).p || 0), 0);
}
function describe(it) {
  const o = optsFor(BY[it.id]), L = lang, bits = [];
  if (it.size !== 'reg') { const sz = o.sizes.find((x) => x.k === it.size); sz && bits.push(sz[L]); }
  o.groups.forEach((g) => { const v = g.opts.find((x) => x.k === it.groups[g.k]); if (v && v.k !== g.opts[0].k) bits.push(v[L]); });
  it.extras.forEach((k) => { const e = o.extras.find((x) => x.k === k); e && bits.push('+ ' + e[L]); });
  if (it.note) bits.push('“' + it.note + '”');
  return bits.join(' · ');
}

const FLAG = {
  jo: '<svg viewBox="0 0 40 40" aria-hidden="true"><defs><clipPath id="fc-jo"><circle cx="20" cy="20" r="19"/></clipPath></defs><g clip-path="url(#fc-jo)"><rect width="40" height="13.4" fill="#111"/><rect y="13.3" width="40" height="13.4" fill="#fff"/><rect y="26.6" width="40" height="13.4" fill="#007a3d"/><path d="M0 0 22 20 0 40z" fill="#ce1126"/><path d="M7.5 15.8l1 2.6 2.7-.9-1.5 2.4 2.4 1.5-2.8.3.3 2.8-2.1-1.9-2.1 1.9.3-2.8-2.8-.3 2.4-1.5-1.5-2.4 2.7.9z" fill="#fff"/></g><circle cx="20" cy="20" r="19" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/></svg>',
  eg: '<svg viewBox="0 0 40 40" aria-hidden="true"><defs><clipPath id="fc-eg"><circle cx="20" cy="20" r="19"/></clipPath></defs><g clip-path="url(#fc-eg)"><rect width="40" height="13.4" fill="#ce1126"/><rect y="13.3" width="40" height="13.4" fill="#fff"/><rect y="26.6" width="40" height="13.4" fill="#111"/><path d="M20 15.2c-1.2 0-2 .9-2 1.9v1.3l-2.6 1.2 1.4 3.6h6.4l1.4-3.6-2.6-1.2v-1.3c0-1-.8-1.9-2-1.9z" fill="#c09300"/></g><circle cx="20" cy="20" r="19" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/></svg>',
};
const ORIGIN = { jo: { en: 'Jordan', ar: 'الأردن' }, eg: { en: 'Egypt', ar: 'مصر' }, sw: { en: 'Sweet', ar: 'حلو' }, dr: { en: 'On the side', ar: 'جنب الأكل' } };
const FEE = 35;

/* ---------- words ---------- */
const AR = {
  'contact.h': 'قول أهلًا', 'contact.p': 'عندك سؤال، أو طلب كبير، أو عايز تقول لتيتا إن الأكل كان حلو؟ كلّمنا على واتساب، أو تابع المطبخ على إنستجرام وفيسبوك.',
  'contact.wa': 'كلّمنا على واتساب', 'contact.ig': 'تابعنا على إنستجرام', 'contact.fb': 'تابعنا على فيسبوك', 'contact.find': 'لاقينا',
  'mini.coffeeH': 'تيتا بتقرالك الفنجان', 'mini.coffeeP': 'اشرب واقلب الفنجان واعرف التفل بيقول إيه عن بختك. قراية جديدة كل يوم.', 'mini.coffeeGo': 'اقريلي الفنجان',
  'mini.sofraH': 'اعمل سفرتك بنفسك', 'mini.sofraP': 'املا سفرة تيتا باللي نفسك فيه، شوف الحساب، وابعت السفرة كلها للسلة.', 'mini.sofraGo': 'جهّز السفرة',
  'mini.nickH': 'اسم الدلع بتاعك عند تيتا', 'mini.nickP': 'كل حفيد ليه اسم دلع. اكتب اسمك واعرف اسمك إيه.', 'mini.nickGo': 'سمّيني',
  'mini.fridgeH': 'تلاجة تيتا', 'mini.fridgeP': 'اجمع مغناطيسات التلاجة على الحاجات اللي بتعملها في الموقع. تقدر تلاقيهم كلهم؟', 'mini.fridgeGo': 'افتح التلاجة',
  'gift.h': 'ابعتها هدية سرية', 'gift.p': 'إنت تدفع، وصاحبك ياخد الأكل لحد باب بيته، مع كارت من تيتا.', 'gift.name': 'اسم صاحبك', 'gift.nameErr': 'مين المحظوظ؟',
  'gift.phone': 'موبايل صاحبك (عشان الدليفري)', 'gift.phoneErr': 'الدليفري محتاج رقم يكلمه.', 'gift.msg': 'الكلام اللي على الكارت', 'gift.msgPh': 'كُل كويس. إنت تستاهل.',
  'gift.secret': 'خليني سر', 'gift.secretP': 'الكارت هيقول «من حد بيحبك». تيتا عارفة، بس تيتا مش هتقول.',
  'gift.note': 'تحت، اكتب اسمك ورقمك إنت عشان نأكد معاك وتدفع، وعنوان صاحبك.', 'gift.done': 'هسس. دي هدية سرية. تيتا مش هتنطق.',
  'play.eyebrow': 'العب مع التيتات', 'play.h2': 'لعبتين. <em>وصفر سعرات.</em>', 'play.lead': 'اعرف إنت أنهي أكلة بجد، أو جرّب تقلب مقلوبة من غير ما تبقى سلطة.',
  'play.quizKick': 'اختبار · دقيقة واحدة', 'play.quizH': 'إنت أنهي أكلة؟', 'play.quizP': 'ست أسئلة. وإجابة صريحة جدًا من التيتات. وبعدين شاركها ومنشن صحابك.', 'play.quizGo': 'ابدأ الاختبار',
  'play.gameKick': 'لعبة', 'play.gameH': 'اقلب المقلوبة', 'play.gameP': 'دوس في اللحظة المظبوطة. القبّة بتجيب نقط. والسلطة بتخسّرك روح.', 'play.gameGo': 'العب دلوقتي',
  'ram.preview': 'جرّب وضع رمضان',
  'skip': 'انتقل إلى المحتوى',
  'nav.story': 'حكايتنا', 'nav.menu': 'المنيو', 'nav.how': 'إزاي تطلب', 'nav.book': 'احجز ترابيزة', 'nav.visit': 'زورنا', 'nav.toggle': 'افتح القائمة',
  'cta.order': 'اطلب دلوقتي', 'cta.book': 'احجز ترابيزة', 'cart.open': 'السلة بتاعتك',
  'hero.eyebrow': 'أكل بيت أردني ومصري · القاهرة',
  'hero.h1': 'أكل بيت من <em>تيتتين</em>، واحدة من الأردن وواحدة من مصر.',
  'hero.lead': 'منسف وملوخية ومقلوبة وكنافة سخنة، مطبوخين من وصفات جدّاتنا بنفسهم. اطلب توصيل أو احجز ترابيزة.',
  'fact.hours': 'مفتوحين كل يوم، من ١ الضهر لنص الليل', 'fact.delivery': 'توصيل في القاهرة', 'fact.dinein': 'ترابيزات للأكل عندنا',
  'hero.art': 'سفرة من فوق: منسف في النص، وحواليه ملوخية ومقلوبة وكنافة وعيش وشاي',
  'hero.scroll': 'انزل لحكايتنا',
  'hero.sticker': '<span><b>سخن</b> من حلّة تيتا</span>',
  'tetas.eyebrow': 'ليه الاسم ده', 'tetas.h2': 'تيتا من الأردن، <em>وتيتا من مصر.</em>',
  'tetas.lead': 'تيتا يعني الجدّة. جدّاتنا كانوا بيطبخوا في مطبخين مختلفين، وهنا أخيرًا وصفاتهم بقت على سفرة واحدة.',
  'jo.tag': 'تيتا من الأردن', 'jo.h3': 'منسف للعيلة كلها، ومقلوبة تتقلب على السفرة.',
  'jo.p': 'لحمة مطبوخة على نار هادية في الجميد، ورز غني بالسمنة والمكسرات المحمّصة، ومسخّن بالسماق على عيش طالع من الفرن.', 'jo.cta': 'شوف أكلاتها',
  'eg.tag': 'تيتا من مصر', 'eg.h3': 'ملوخية بطشّة التوم، ومحشي ملفوف بالإيد.',
  'eg.p': 'ملوخية خضرا بالتوم المقلي والكزبرة، وورق عنب ملفوف ورقة ورقة، وفتة بالعيش المحمّص ورز بالخل والتوم.', 'eg.cta': 'شوف أكلاتها',
  'menu.eyebrow': 'المنيو', 'menu.h2': 'اختار أكلك. <em>والباقي علينا.</em>', 'menu.tabs': 'أقسام المنيو',
  'tab.all': 'كل حاجة', 'tab.jo': 'من الأردن', 'tab.eg': 'من مصر', 'tab.sw': 'الحلو', 'tab.dr': 'العيش والمشروبات',
  'combo.h3': 'سفرة تيتا العائلية، لأربعة', 'combo.p': 'منسف، وملوخية برز، وحلّة محشي، وعيش سخن، وصينية بسبوسة في الآخر.',
  'how.eyebrow': 'إزاي تطلب', 'how.h2': 'من حلّة تيتا <em>لسفرتك</em> في تلات خطوات.',
  's1.h': 'اختار أكلاتك', 's1.p': 'ضيف أي حاجة من المنيو، والسلة بتعدّ معاك.',
  's2.h': 'توصيل أو ترابيزة', 's2.p': 'نوصّلك لحد باب البيت في القاهرة، أو نجهّز لك ترابيزة.',
  's3.h': 'كُل كأنك عند تيتا', 's3.p': 'أطباق كبيرة وعيش سخن، والطبق التاني مسموح. زي البيت بالظبط.',
  'book.eyebrow': 'احجز ترابيزة', 'book.h2': 'اتفضل اقعد. <em>تيتا مستنياك.</em>',
  'book.lead': 'اختار اليوم والساعة، وقول لنا جايين كام، وإحنا نجهّز الترابيزة.',
  'book.day': 'اليوم', 'book.time': 'الساعة', 'book.guests': 'عدد الأفراد', 'book.less': 'فرد أقل', 'book.more': 'فرد زيادة',
  'f.name': 'الاسم', 'f.phone': 'رقم الموبايل', 'f.address': 'العنوان في القاهرة', 'f.notes': 'ملاحظات للمطبخ',
  'err.name': 'اكتب الاسم اللي الحجز باسمه.', 'err.nameOrder': 'اكتب الاسم اللي الطلب باسمه.', 'err.phone': 'اكتب رقم موبايل نقدر نكلمك عليه.', 'err.address': 'اكتب المنطقة والشارع والعمارة.',
  'book.submit': 'اطلب ترابيزة', 'book.doneH': 'طلب الحجز جاهز', 'book.doneP': 'انسخ التفاصيل وابعتها لنا، وإحنا نأكّد الترابيزة.', 'copy': 'انسخ التفاصيل', 'book.again': 'غيّر الحجز',
  'visit.eyebrow': 'زورنا', 'visit.h2': 'تعالى جعان. <em>وامشي من العيلة.</em>', 'visit.where': 'في القاهرة',
  'visit.whereP': 'أكل بيت أردني ومصري، على ترابيزاتنا أو لحد سفرتك.', 'visit.hours': 'مواعيد الفتح', 'visit.daily': 'كل يوم', 'visit.time': 'من ١ الضهر لنص الليل',
  'visit.delivery': 'توصيل وترابيزات', 'visit.deliveryP': 'اطلب من المنيو والأكل يوصلك في القاهرة، أو احجز ترابيزة وكُل معانا.',
  'footer.lede': 'أكل بيت أردني ومصري في القاهرة، من وصفات جدّتينا.', 'footer.menu': 'المنيو', 'footer.visit': 'زورنا', 'footer.lang': 'اللغة', 'footer.made': 'مطبوخ من كشكولين وصفات في العيلة.',
  'flip.eyebrow': 'أكلة البيت', 'flip.h2': 'مقلوبة يعني <em>متقلّبة.</em>', 'flip.lead': 'حلّة واحدة، وطبق واحد، ورفعة جريئة. كمّل نزول وشوفها بنفسك.',
  'flip.s1': 'اقلبها', 'flip.s1p': 'الحلّة بتتقلب على طبق كبير.',
  'flip.s2': 'ارفعها', 'flip.s2p': 'الحلّة تطلع، والمقلوبة تقف لوحدها.',
  'flip.s3': 'كل طبقة', 'flip.s3p': 'رز، وباذنجان، وفراخ، وبعدين لوز وبقدونس.',
  'flip.s4': 'صحتين', 'flip.s4p': 'اطلع لفوق وكل حاجة ترجع مكانها.',
  'flip.art': 'حلّة بتترفع من على مقلوبة، وبعدين طبقات الرز والباذنجان والفراخ واللوز والبقدونس بتطير بعيد عن بعض',
  'today.label': 'أكلة النهارده من تيتا',
  'rules.eyebrow': 'قواعد بيت تيتا', 'rules.h2': 'أربع قواعد. <em>من غير استثناء.</em>', 'rules.lead': 'كل مطبخ في العيلة ليه قواعده. وقواعدنا جت في نفس الكشاكيل اللي فيها الوصفات.',
  'rule1': 'محدش يقوم من على السفرة جعان.', 'rule2': 'الرز يا مفلفل يا بلاش.', 'rule4': 'اعمل حسابك، لسه في كنافة.', 'rule5': 'الطبق التاني مش سؤال، ده قاعدة.',
  'sheet.tip': 'نصيحة تيتا', 'sheet.add': 'ضيف للسلة', 'sheet.qty': 'العدد', 'sheet.less': 'واحد أقل', 'sheet.more': 'واحد زيادة', 'sheet.prev': 'الطبق اللي قبله', 'sheet.next': 'الطبق اللي بعده', 'sheet.close': 'اقفل',
  'cart.title': 'السلة بتاعتك', 'cart.close': 'اقفل السلة', 'cart.emptyH': 'طبقك فاضي', 'cart.emptyP': 'تيتا مش هترضى بكده. ضيف طبق أو اتنين من المنيو.', 'cart.browse': 'شوف المنيو',
  'cart.subtotal': 'الحساب', 'cart.fee': 'التوصيل', 'cart.total': 'الإجمالي', 'cart.checkout': 'كمّل الطلب', 'cart.back': 'ارجع للسلة',
  'co.how': 'عايزه إزاي؟', 'co.delivery': 'توصيل', 'co.pickup': 'هاخده من عندكم', 'co.when': 'إمتى', 'co.now': 'في أسرع وقت', 'co.later': 'بعدين النهارده',
  'co.doneH': 'طلبك جاهز', 'co.doneP': 'انسخه وابعته لنا، وإحنا نأكّده ونبدأ الطبخ.', 'toast.view': 'شوف السلة',
};
const T = {
  en: { size: 'Size', extras: 'Make it yours', note: 'Anything else?', notePh: 'For example: no onions, please', free: 'Free', veg: 'Vegetarian', hot1: 'A little spicy', hot2: 'Spicy', see: 'Customise', add: 'Add', added: (n) => `${n} added to your basket`, place: 'Place order', copyOrder: 'Copy order', newOrder: 'Start a new order', copied: 'Copied. Now send it to us.', today: 'Today', tomorrow: 'Tomorrow', guests: (n) => `${n} ${n === 1 ? 'guest' : 'guests'}`, items: (n) => `${n} ${n === 1 ? 'dish' : 'dishes'}`, basketN: (n) => `Basket (${n})`, free: 'Free', remove: 'Remove one', addOne: 'Add one', orderTitle: 'Your details', doneTitle: 'Order ready', dishes: 'Dishes', mode: { delivery: 'Delivery', pickup: 'Pick up' }, when: { now: 'As soon as possible', later: 'Later today' }, book: 'Table request', name: 'Name', phone: 'Mobile', address: 'Address', notes: 'Notes', day: 'Day', time: 'Time', total: 'Total' },
  ar: { size: 'الحجم', extras: 'زوّد على مزاجك', note: 'عايز حاجة تانية؟', notePh: 'مثلًا: من غير بصل لو سمحت', free: 'ببلاش', veg: 'نباتي', hot1: 'حرّاق شوية', hot2: 'حرّاق', see: 'اختار على مزاجك', add: 'ضيف', added: (n) => `${n} اتضاف للسلة`, place: 'ابعت الطلب', copyOrder: 'انسخ الطلب', newOrder: 'ابدأ طلب جديد', copied: 'اتنسخ. ابعته لنا دلوقتي.', today: 'النهارده', tomorrow: 'بكرة', guests: (n) => `${n} ${n === 1 ? 'فرد' : 'أفراد'}`, items: (n) => `${n} ${n === 1 ? 'طبق' : 'أطباق'}`, basketN: (n) => `السلة (${n})`, free: 'مجانًا', remove: 'شيل واحد', addOne: 'ضيف واحد', orderTitle: 'بياناتك', doneTitle: 'الطلب جاهز', dishes: 'الأكلات', mode: { delivery: 'توصيل', pickup: 'استلام' }, when: { now: 'في أسرع وقت', later: 'بعدين النهارده' }, book: 'طلب حجز ترابيزة', name: 'الاسم', phone: 'الموبايل', address: 'العنوان', notes: 'ملاحظات', day: 'اليوم', time: 'الساعة', total: 'الإجمالي' },
};
let lang = 'en';
const t = () => T[lang];
const money = (n) => lang === 'ar' ? `${n.toLocaleString('ar-EG')} ج.م` : `EGP ${n.toLocaleString('en-US')}`;
const name = (d) => d[lang][0];

const EN = {};
$$('[data-i18n]').forEach((el) => { EN[el.dataset.i18n] = el.textContent; });
$$('[data-i18n-html]').forEach((el) => { EN[el.dataset.i18nHtml] = el.innerHTML; });
$$('[data-i18n-aria]').forEach((el) => { EN['@' + el.dataset.i18nAria] = el.getAttribute('aria-label'); });

function setLang(l, save = true) {
  lang = l === 'ar' ? 'ar' : 'en';
  html.lang = lang; html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  const pick = (k) => lang === 'ar' ? AR[k] : EN[k];
  $$('[data-i18n]').forEach((el) => { const v = lang === 'ar' ? AR[el.dataset.i18n] : EN[el.dataset.i18n]; if (v != null) el.textContent = v; });
  $$('[data-i18n-html]').forEach((el) => { const v = pick(el.dataset.i18nHtml); if (v != null) el.innerHTML = v; });
  $$('[data-i18n-ph]').forEach((el) => { if (!EN['ph:' + el.dataset.i18nPh]) EN['ph:' + el.dataset.i18nPh] = el.placeholder; el.placeholder = lang === 'ar' ? AR[el.dataset.i18nPh] : EN['ph:' + el.dataset.i18nPh]; });
  $$('[data-i18n-aria]').forEach((el) => { const v = lang === 'ar' ? AR[el.dataset.i18nAria] : EN['@' + el.dataset.i18nAria]; if (v) el.setAttribute('aria-label', v); });
  const tg = $('[data-lang-toggle]');
  tg.innerHTML = lang === 'ar' ? '<span lang="en">English</span>' : '<span lang="ar">عربي</span>';
  tg.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
  document.title = lang === 'ar' ? 'تيتا وتيتا: أكل بيت أردني ومصري في القاهرة' : 'Teta & Teta: Jordanian and Egyptian home cooking in Cairo';
  if (save) { store.set('tt-lang', lang); tell('lang', { lang }); }
  renderMarquee(); renderTetaChips(); if (typeof renderToday === 'function' && $('[data-today-name]')) renderToday(); renderDishes(false); renderCart(); renderBooking(); renderPrices(); moveInk(false); if (sheet.open) fillSheet(false);
  requestAnimationFrame(() => window.ttLoop && window.ttLoop.refresh && window.ttLoop.refresh());
}
$('[data-lang-toggle]').addEventListener('click', () => setLang(lang === 'ar' ? 'en' : 'ar'));
$$('[data-set-lang]').forEach((b) => b.addEventListener('click', () => { setLang(b.dataset.setLang); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }));

/* ---------- marquee ---------- */
function renderMarquee() {
  const track = $('[data-marquee]');
  const words = ['mansaf', 'molokhia', 'maqluba', 'mahshi', 'musakhan', 'koshari', 'fatta', 'knafeh', 'omali', 'basbousa'];
  const group = () => {
    const g = document.createElement('div'); g.className = 'marquee__group';
    words.forEach((id) => {
      const d = BY[id], it = document.createElement('span'); it.className = 'marquee__item';
      const pic = document.createElement('img'); pic.className = 'marquee__pic'; pic.src = d.sm; pic.decoding = 'async'; pic.alt = ''; pic.loading = 'lazy';
      const en = document.createElement('span'); en.textContent = d.en[0].replace(/ with .*/, '');
      const ar = document.createElement('span'); ar.lang = 'ar'; ar.textContent = d.ar[0].split(' ')[0] === 'حلّة' ? 'محشي' : d.ar[0].split(' ')[0];
      const dot = document.createElement('i'); dot.className = 'marquee__dot';
      it.append(pic, en, ar, dot); g.append(it);
    });
    return g;
  };
  track.replaceChildren(group(), group());
}

/* ---------- basket state: one line per dish + choices ---------- */
let cart = store.get('tt-cart2', {});
Object.keys(cart).forEach((k) => { const it = cart[k]; if (!it || !BY[it.id] || !(it.q > 0)) delete cart[k]; });
const count = () => Object.values(cart).reduce((a, it) => a + it.q, 0);
const subtotal = () => Object.values(cart).reduce((a, it) => a + unitPrice(it) * it.q, 0);
let mode = 'delivery', when = 'now', step = 'cart';
const save = () => store.set('tt-cart2', cart);

const tell = (type, detail = {}) => document.dispatchEvent(new CustomEvent('tt:' + type, { detail }));
function setQty(key, q, from) {
  const it = cart[key] || (BY[key] ? { id: key, ...defaults(key), q: 0 } : null); if (!it) return;
  const before = it.q;
  it.q = Math.max(0, Math.min(20, q));
  if (it.q) cart[key] = it; else delete cart[key];
  save();
  if (it.q > before && from) { fly(it.id, from); toast(t().added(name(BY[it.id]))); }
  renderAddSlots(); renderCart(); updateCount(it.q > before);
  tell(it.q > before ? 'add' : 'remove', { id: it.id, q: it.q, count: count(), name: name(BY[it.id]) });
}
function addCustom(conf, q, from) {
  const key = keyOf(conf.id, conf);
  const it = cart[key] || { ...conf, q: 0 };
  it.q = Math.min(20, it.q + q); cart[key] = it; save();
  fly(conf.id, from); toast(t().added(name(BY[conf.id])));
  renderAddSlots(); renderCart(); updateCount(true);
  tell('add', { id: conf.id, q: it.q, count: count(), name: name(BY[conf.id]) });
}
// a small door for the Tetas: what is in the basket, and adding one of a dish
window.ttCart = {
  has: (id) => Object.values(cart).some((it) => it.id === id),
  ids: () => Object.values(cart).map((it) => it.id),
  total: () => subtotal(),
  price: (id) => BY[id] && BY[id].p,
  name: (id) => BY[id] && name(BY[id]),
  tip: (id) => BY[id] && BY[id].tip && BY[id].tip[lang === 'ar' ? 'ar' : 'en'],
  origin: (id) => BY[id] && BY[id].o,
  add(id, from) { const k = id; setQty(k, ((cart[k] && cart[k].q) || 0) + 1, from); },
  dish: (id) => BY[id] && { en: BY[id].en, ar: BY[id].ar, p: BY[id].p, veg: BY[id].veg, hot: BY[id].hot, o: BY[id].o, img: BY[id].img },
  list: () => DISHES.filter((d) => !d.hidden).map((d) => d.id),
  count: () => count(),
  today: () => TODAY,
  tab(id) { setTab(id); const m = $('#menu'); m && m.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); },
  open() { const b = $('.cart-btn'); b && b.click(); },
};
function updateCount(bump) {
  const n = count();
  $$('[data-cart-count]').forEach((el) => { el.textContent = n; });
  $$('.cart-btn').forEach((b) => { b.classList.toggle('has-items', n > 0); b.setAttribute('aria-label', n ? t().basketN(n) : (lang === 'ar' ? AR['cart.open'] : EN['@cart.open'])); });
  const ml = $('[data-mbar-label]'); if (ml) ml.textContent = n ? `${t().basketN(n)} · ${money(subtotal())}` : (lang === 'ar' ? AR['cta.order'] : EN['cta.order']);
  if (bump && !reduce) $$('.cart-btn').forEach((b) => { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); });
}

function addControl(id) {
  const q = cart[id] ? cart[id].q : 0;
  const wrap = document.createElement('span');
  if (!q) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'add';
    b.setAttribute('aria-label', `${t().add}: ${name(BY[id])}`);
    b.innerHTML = '<span class="add__label"><svg aria-hidden="true"><use href="#i-plus"/></svg><span></span></span>';
    b.querySelector('.add__label span').textContent = t().add;
    b.addEventListener('click', () => setQty(id, 1, b));
    wrap.append(b);
  } else wrap.append(qtyControl(id, q));
  return wrap;
}
function qtyControl(id, q) {
  const dish = cart[id] ? cart[id].id : id;
  const s = document.createElement('span'); s.className = 'qty';
  s.innerHTML = '<button type="button" data-d="-1"><svg aria-hidden="true"><use href="#i-minus"/></svg></button><output aria-live="polite"></output><button type="button" data-d="1"><svg aria-hidden="true"><use href="#i-plus"/></svg></button>';
  s.querySelector('output').textContent = q;
  const [minus, plus] = s.querySelectorAll('button');
  minus.setAttribute('aria-label', `${t().remove}: ${name(BY[dish])}`); plus.setAttribute('aria-label', `${t().addOne}: ${name(BY[dish])}`);
  minus.addEventListener('click', () => setQty(id, (cart[id] ? cart[id].q : 0) - 1));
  plus.addEventListener('click', () => setQty(id, (cart[id] ? cart[id].q : 0) + 1, plus));
  return s;
}
function renderAddSlots() {
  $$('[data-add-slot]').forEach((slot) => {
    const id = slot.dataset.addSlot, had = slot.contains(document.activeElement);
    if (!BY[id]) return;
    slot.replaceChildren(addControl(id));
    if (had) { const f = slot.querySelector('button[data-d="1"], .add'); f && f.focus({ preventScroll: true }); }
  });
}

/* ---------- dish cards ---------- */
let tab = 'all';
function renderDishes(animate) {
  const box = $('[data-dishes]');
  const list = DISHES.filter((d) => !d.hidden && (tab === 'all' || d.o === tab));
  box.replaceChildren(...list.map((d, i) => {
    const c = document.createElement('article'); c.className = 'card'; c.dataset.origin = d.o; c.style.setProperty('--i', i); c.style.setProperty('--fd', `${-(i * 1.3) % 7}s`);
    c.innerHTML = `<button class="card__open" type="button" data-open-dish="${d.id}"><span class="card__art" data-tilt><span class="plate3d"><img src="${d.img}" srcset="cut/s/${d.id}.webp?v=2 360w, ${d.img} 520w" sizes="(max-width: 600px) 118px, 300px" alt="" loading="lazy" decoding="async" width="520" height="520"></span><span class="card__flag"></span><span class="card__more"></span></span></button>
      <div class="card__body"><div class="card__name"><h3></h3><span class="card__ar"></span></div><p class="card__desc"></p>
      <div class="tags"></div>
      <div class="card__foot"><span class="price"></span><span data-add-slot="${d.id}"></span></div></div>`;
    c.querySelector('.card__open').setAttribute('aria-label', `${t().see}: ${name(d)}`);
    c.querySelector('.card__more').textContent = t().see;
    c.querySelector('.tags').replaceChildren(...tagEls(d));
    const fl = c.querySelector('.card__flag');
    if (FLAG[d.o]) { fl.innerHTML = FLAG[d.o]; fl.classList.add('card__flag--round'); fl.setAttribute('role', 'img'); fl.setAttribute('aria-label', (lang === 'ar' ? 'من ' : 'From ') + ORIGIN[d.o][lang]); fl.title = ORIGIN[d.o][lang]; }
    else { fl.textContent = ORIGIN[d.o][lang]; fl.classList.remove('card__flag--round'); fl.removeAttribute('role'); fl.removeAttribute('aria-label'); }
    c.querySelector('h3').textContent = name(d);
    const other = lang === 'ar' ? d.en[0] : d.ar[0];
    const ar = c.querySelector('.card__ar'); ar.textContent = other; ar.lang = lang === 'ar' ? 'en' : 'ar';
    c.querySelector('.card__desc').textContent = d[lang][1];
    c.querySelector('.price').textContent = money(d.p);
    return c;
  }));
  if (animate && !reduce) { box.classList.remove('is-swapping'); void box.offsetWidth; box.classList.add('is-swapping'); }
  renderAddSlots();
}
function tagEls(d) {
  const out = [];
  const mk = (cls, icon, txt) => { const s = document.createElement('span'); s.className = 'tag ' + cls; s.innerHTML = `<svg aria-hidden="true"><use href="#${icon}"/></svg><span></span>`; s.lastChild.textContent = txt; return s; };
  if (d.veg) out.push(mk('tag--veg', 'i-leaf', t().veg));
  if (d.hot) out.push(mk('tag--hot', 'i-chili', d.hot > 1 ? t().hot2 : t().hot1));
  return out;
}

/* ---------- dish sheet ---------- */
const sheet = $('[data-sheet]');
let sheetId = null, sheetFrom = null;
const browsable = () => DISHES.filter((d) => !d.hidden);
function fillSheet(spin) {
  const d = BY[sheetId]; if (!d) return;
  $('[data-sheet-bg]').dataset.o = d.o;
  const art = $('[data-sheet-art]'); art.src = d.img; art.alt = name(d);
  const svg = art;
  if (spin && !reduce) { svg.classList.remove('spin-in'); void svg.getBoundingClientRect(); svg.classList.add('spin-in'); }
  $('[data-sheet-origin]').textContent = ORIGIN[d.o][lang];
  $('[data-sheet-name]').textContent = name(d);
  const alt = $('[data-sheet-alt]'); alt.textContent = lang === 'ar' ? d.en[0] : d.ar[0]; alt.lang = lang === 'ar' ? 'en' : 'ar';
  $('[data-sheet-desc]').textContent = d[lang][1];
  $('[data-sheet-tags]').replaceChildren(...tagEls(d));
  $('[data-sheet-tip]').textContent = d.tip ? d.tip[lang] : '';
  $('[data-sheet-tip]').parentNode.hidden = !d.tip;
  buildCustom(d);
}
let conf = null, sq = 1;
function buildCustom(d) {
  const keep = conf && conf.id === d.id ? conf : null;
  conf = keep || { id: d.id, ...defaults(d.id) };
  if (!keep) sq = 1;
  const o = optsFor(d), L = t(), form = $('[data-custom]');
  const plus = (p) => p ? `+ ${money(p)}` : L.free;
  const group = (title, type, nameAttr, items, isOn, priceOf) => {
    const fs = document.createElement('fieldset'); fs.className = 'opt';
    const lg = document.createElement('legend'); lg.textContent = title; fs.append(lg);
    const wrap = document.createElement('div'); wrap.className = type === 'radio' ? 'opt__chips' : 'opt__rows';
    items.forEach((it) => {
      const lab = document.createElement('label'); lab.className = type === 'radio' ? 'opt__chip' : 'opt__row';
      const inp = document.createElement('input'); inp.type = type; inp.name = nameAttr; inp.value = it.k; inp.checked = isOn(it);
      const txt = document.createElement('span'); txt.className = 'opt__txt'; txt.textContent = it[lang];
      lab.append(inp);
      if (type === 'checkbox') { const box = document.createElement('span'); box.className = 'opt__box'; box.innerHTML = '<svg aria-hidden="true"><use href="#i-check"/></svg>'; lab.append(box); }
      lab.append(txt);
      const pr = priceOf(it); if (pr != null) { const p = document.createElement('span'); p.className = 'opt__price'; p.textContent = pr; lab.append(p); }
      wrap.append(lab);
    });
    fs.append(wrap); return fs;
  };
  const parts = [];
  if (o.sizes.length > 1) parts.push(group(L.size, 'radio', 'size', o.sizes, (x) => x.k === conf.size, (x) => money(x.p)));
  o.groups.forEach((g) => parts.push(group(g[lang], 'radio', 'g-' + g.k, g.opts, (x) => conf.groups[g.k] === x.k, () => null)));
  if (o.extras.length) parts.push(group(L.extras, 'checkbox', 'extra', o.extras, (x) => conf.extras.includes(x.k), (x) => plus(x.p)));
  const nf = document.createElement('div'); nf.className = 'field opt';
  nf.innerHTML = '<label class="label" for="s-note"></label><input class="input" id="s-note" maxlength="80" autocomplete="off">';
  nf.querySelector('label').textContent = L.note; const ni = nf.querySelector('input'); ni.placeholder = L.notePh; ni.value = conf.note;
  parts.push(nf);
  form.replaceChildren(...parts);
  updateSheetTotal(false);
}
function readCustom() {
  const f = $('[data-custom]'), o = optsFor(BY[conf.id]);
  const sz = f.querySelector('input[name="size"]:checked'); conf.size = sz ? sz.value : 'reg';
  o.groups.forEach((g) => { const v = f.querySelector(`input[name="g-${g.k}"]:checked`); if (v) conf.groups[g.k] = v.value; });
  conf.extras = [...f.querySelectorAll('input[name="extra"]:checked')].map((x) => x.value);
  conf.note = ($('#s-note') || { value: '' }).value.trim();
}
function updateSheetTotal(bump = true) {
  $('[data-sq-out]').textContent = sq;
  const el = $('[data-sheet-total]'); el.textContent = money(unitPrice(conf) * sq);
  if (bump && !reduce) el.animate([{ transform: 'translateY(-4px)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' });
}
$('[data-custom]').addEventListener('change', () => { readCustom(); updateSheetTotal(); });
$('[data-custom]').addEventListener('input', (e) => { if (e.target.id === 's-note') conf.note = e.target.value.trim(); });
$('[data-custom]').addEventListener('submit', (e) => e.preventDefault());
$$('[data-sq]').forEach((b) => b.addEventListener('click', () => { sq = Math.max(1, Math.min(20, sq + +b.dataset.sq)); updateSheetTotal(); }));
$('[data-sheet-add]').addEventListener('click', (e) => {
  readCustom();
  const r = $('[data-sheet-art]').getBoundingClientRect(), ghost = document.createElement('div');
  ghost.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;pointer-events:none`;
  document.body.append(ghost);
  const item = { id: conf.id, size: conf.size, extras: [...conf.extras], groups: { ...conf.groups }, note: conf.note };
  conf = null; sheet.close();
  addCustom(item, sq, ghost);
  setTimeout(() => ghost.remove(), 50);
});
/* ---------- the dish panel: the plate flies from the card into the panel, and rolls between dishes ---------- */
const still = () => reduce || html.classList.contains('arm');
const plateOf = (el) => el && el.querySelector && el.querySelector('.plate3d img, img');
function flyPlate(src, fromR, toR, opts = {}) {
  // a copy of the plate travels between two rectangles, inside the dialog so it shows above the backdrop
  const c = document.createElement('img'); c.src = src; c.alt = ''; c.className = 'plate-fly';
  c.style.cssText = `left:${toR.left}px;top:${toR.top}px;width:${toR.width}px;height:${toR.height}px`;
  sheet.append(c);
  const sx = fromR.width / toR.width, dx = fromR.left + fromR.width / 2 - (toR.left + toR.width / 2), dy = fromR.top + fromR.height / 2 - (toR.top + toR.height / 2);
  const spin = opts.spin ?? -200;
  const kf = opts.reverse
    ? [{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) rotate(${-spin}deg) scale(${sx})` }]
    : [{ transform: `translate(${dx}px, ${dy}px) rotate(${spin}deg) scale(${sx})` }, { transform: `translate(${dx * .08}px, ${dy * -.06}px) rotate(8deg) scale(1.06)`, offset: .72 }, { transform: 'none' }];
  const an = c.animate(kf, { duration: opts.reverse ? 460 : 720, easing: opts.reverse ? 'cubic-bezier(.55,0,.6,1)' : 'cubic-bezier(.2,.9,.25,1)', fill: 'forwards' });
  return an.finished.then(() => c.remove(), () => c.remove());
}
function bodyIn(dir = 0) {
  if (still()) return;
  const kids = [...$('.sheet__body').children].filter((el) => !el.classList.contains('sheet__close') && !el.hidden);
  kids.forEach((el, i) => el.animate(
    [{ opacity: 0, transform: `translate(${dir * 28}px, ${dir ? 0 : 18}px)` }, { opacity: 1, transform: 'none' }],
    { duration: 480, delay: 60 + i * 38, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
}
function openDish(id, from) {
  if (sheetId !== id) conf = null;
  sheetId = id; sheetFrom = from || document.activeElement;
  const srcImg = plateOf(from), fromR = srcImg && srcImg.getBoundingClientRect();
  const canFly = !still() && srcImg && fromR.width > 20 && !sheet.open;
  fillSheet(!canFly && !still());
  $('.sheet__body').scrollTop = 0;
  sheet.classList.toggle('is-flying', canFly);
  if (!sheet.open) { try { sheet.showModal(); } catch (e) { sheet.setAttribute('open', ''); } }
  html.style.overflow = 'hidden';
  if (canFly) {
    const plate = $('.sheet__art .plate3d--big'), art = $('[data-sheet-art]');
    plate.style.visibility = 'hidden'; srcImg.style.visibility = 'hidden';
    requestAnimationFrame(() => {
      flyPlate(art.src, fromR, art.getBoundingClientRect()).then(() => {
        plate.style.visibility = ''; srcImg.style.visibility = '';
        plate.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
      });
    });
  }
  bodyIn(0);
  setTimeout(() => $('[data-sheet-close]').focus({ preventScroll: true }), 30);
}
let closing = false;
function closeSheet() {
  if (!sheet.open || closing) return;
  if (still()) { sheet.close(); return; }
  closing = true;
  const art = $('[data-sheet-art]'), srcImg = plateOf(sheetFrom), back = srcImg && srcImg.isConnected && (() => { const r = srcImg.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 20 ? r : null; })();
  sheet.classList.add('is-leaving');
  let done = Promise.resolve();
  if (back && BY[sheetId] && srcImg.closest('[data-open-dish]') && srcImg.closest('[data-open-dish]').dataset.openDish === sheetId) {
    const plate = $('.sheet__art .plate3d--big'); const toR = art.getBoundingClientRect();
    plate.style.visibility = 'hidden'; srcImg.style.visibility = 'hidden';
    done = flyPlate(art.src, back, toR, { reverse: true, spin: -160 }).then(() => { srcImg.style.visibility = ''; plate.style.visibility = ''; });
  } else done = new Promise((r) => setTimeout(r, 260));
  done.then(() => { sheet.classList.remove('is-leaving', 'is-flying'); closing = false; sheet.close(); });
}
let stepping = null;
function stepDish(k, vis) {
  const list = browsable(), i = list.findIndex((d) => d.id === sheetId);
  vis = vis ?? (html.dir === 'rtl' ? -k : k);
  if (still()) { sheetId = list[(i + k + list.length) % list.length].id; conf = null; fillSheet(false); return; }
  const plate = $('.sheet__art .plate3d--big'), art = $('[data-sheet-art]');
  // the old plate rolls out one side…
  const r = art.getBoundingClientRect(), old = document.createElement('img');
  old.src = art.src; old.alt = ''; old.className = 'plate-fly';
  old.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  sheet.append(old);
  old.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-vis * 70}vw) rotate(${-vis * 200}deg) scale(.7)`, opacity: 0 }],
    { duration: 520, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }).finished.then(() => old.remove(), () => old.remove());
  // …and the new one rolls in from the other side
  sheetId = list[(i + k + list.length) % list.length].id; conf = null; fillSheet(false);
  $('.sheet__body').scrollTop = 0;
  if (stepping) stepping.cancel();
  stepping = plate.animate([
    { transform: `translateX(${vis * 60}vw) rotate(${vis * 240}deg) scale(.7)`, opacity: 0 },
    { transform: `translateX(${vis * -3}%) rotate(${vis * -10}deg) scale(1.03)`, opacity: 1, offset: .75 },
    { transform: 'none', opacity: 1 }], { duration: 640, delay: 90, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' });
  bodyIn(vis);
}
sheet.addEventListener('close', () => { html.style.overflow = ''; sheet.classList.remove('is-leaving', 'is-flying'); closing = false; if (sheetFrom && sheetFrom.isConnected) sheetFrom.focus({ preventScroll: true }); });
sheet.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(); });
sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
$('[data-sheet-close]').addEventListener('click', () => closeSheet());
$('[data-sheet-prev]').addEventListener('click', () => stepDish(html.dir === 'rtl' ? 1 : -1, html.dir === 'rtl' ? 1 : -1));
$('[data-sheet-next]').addEventListener('click', () => stepDish(html.dir === 'rtl' ? -1 : 1, html.dir === 'rtl' ? -1 : 1));
sheet.addEventListener('keydown', (e) => { if (e.target.closest('input, textarea')) return; if (e.key === 'ArrowRight') stepDish(html.dir === 'rtl' ? -1 : 1, 1); if (e.key === 'ArrowLeft') stepDish(html.dir === 'rtl' ? 1 : -1, -1); });
// swipe the picture to change dish (phones)
(() => {
  const artBox = $('.sheet__art'); let sx = null, sy = 0;
  artBox.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; sx = e.clientX; sy = e.clientY; });
  artBox.addEventListener('pointerup', (e) => {
    if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { const vis = dx < 0 ? 1 : -1; stepDish(html.dir === 'rtl' ? -vis : vis, vis); }
  });
  artBox.style.touchAction = 'pan-y';
})();
document.addEventListener('click', (e) => { const o = e.target.closest('[data-open-dish]'); if (o) openDish(o.dataset.openDish, o); });

function renderPrices() { $$('[data-price]').forEach((el) => { el.textContent = money(+el.dataset.price); }); }

/* tabs with a sliding pill */
const tabs = $('[data-tabs]'), ink = $('.tabs__ink');
function moveInk(anim = true) {
  const sel = $(`[data-tab="${tab}"]`, tabs); if (!sel) return;
  if (!anim) ink.style.transition = 'none';
  const x = sel.offsetLeft;
  ink.style.width = sel.offsetWidth + 'px'; ink.style.transform = `translateX(${x}px)`;
  if (!anim) { void ink.offsetWidth; ink.style.transition = ''; }
}
function setTab(id, focus) {
  if (id === tab) return;
  tab = id;
  $$('[role="tab"]', tabs).forEach((b) => { b.setAttribute('aria-selected', String(b.dataset.tab === id)); b.tabIndex = b.dataset.tab === id ? 0 : -1; });
  moveInk(); renderDishes(true);
  if (focus) $(`[data-tab="${id}"]`, tabs).focus();
}
$$('[role="tab"]', tabs).forEach((b, i, all) => {
  b.tabIndex = b.dataset.tab === tab ? 0 : -1;
  b.addEventListener('click', () => setTab(b.dataset.tab));
  b.addEventListener('keydown', (e) => {
    const k = e.key, rtl = html.dir === 'rtl';
    let j = null;
    if (k === (rtl ? 'ArrowLeft' : 'ArrowRight')) j = (i + 1) % all.length;
    if (k === (rtl ? 'ArrowRight' : 'ArrowLeft')) j = (i - 1 + all.length) % all.length;
    if (k === 'Home') j = 0; if (k === 'End') j = all.length - 1;
    if (j != null) { e.preventDefault(); setTab(all[j].dataset.tab, true); }
  });
});
addEventListener('resize', () => moveInk(false));
$$('[data-go-tab]').forEach((a) => a.addEventListener('click', () => setTab(a.dataset.goTab)));

function renderTetaChips() {
  ['jo', 'eg'].forEach((o) => {
    const box = $(`[data-teta="${o}"]`);
    box.replaceChildren(...DISHES.filter((d) => d.o === o).slice(0, 3).map((d) => {
      const b = document.createElement('button'); b.type = 'button';
      b.textContent = name(d).replace(/ with .*| باللحمة| بالفراخ| فراخ/, '');
      b.dataset.openDish = d.id;
      return b;
    }));
  });
}

/* ---------- fly to basket ---------- */
function fly(id, fromEl) {
  if (reduce) return;
  const target = [...$$('.cart-btn'), $('[data-mbar] .btn:last-child')].find((el) => el && el.getBoundingClientRect().width && getComputedStyle(el).visibility !== 'hidden' && el.getBoundingClientRect().top < innerHeight && el.getBoundingClientRect().bottom > 0);
  if (!target) return;
  const card = fromEl.closest('.card, .combo');
  const src = (card && card.querySelector('.card__art img, .combo__photo')) || (fromEl.closest('.today') && fromEl.closest('.today').querySelector('img')) || fromEl;
  const a = src.getBoundingClientRect(), b = target.getBoundingClientRect();
  const size = Math.min(a.width, 120);
  const el = document.createElement('img');
  el.className = 'flyer'; el.src = BY[id].img; el.alt = '';
  el.style.width = el.style.height = size + 'px';
  document.body.append(el);
  const x0 = a.left + a.width / 2 - size / 2, y0 = a.top + a.height / 2 - size / 2;
  const x1 = b.left + b.width / 2 - size / 2, y1 = b.top + b.height / 2 - size / 2;
  const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 120;
  el.animate([
    { transform: `translate(${x0}px, ${y0}px) scale(1) rotate(0deg)`, opacity: 1 },
    { transform: `translate(${mx}px, ${my}px) scale(.7) rotate(160deg)`, opacity: 1, offset: .55 },
    { transform: `translate(${x1}px, ${y1}px) scale(.18) rotate(300deg)`, opacity: .6 },
  ], { duration: 820, easing: 'cubic-bezier(.45, 0, .2, 1)' }).onfinish = () => el.remove();
}

/* ---------- toast ---------- */
let toastT;
function toast(msg, withBtn = true) {
  const el = $('[data-toast]');
  $('[data-toast-text]', el).textContent = msg;
  $('button', el).hidden = !withBtn;
  el.classList.add('is-on'); clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('is-on'), 2600);
}

/* ---------- drawer ---------- */
const drawer = $('[data-drawer]'), scrim = $('[data-scrim]');
let lastFocus = null;
function openCart() {
  if (sheet.open) sheet.close();
  $('[data-toast]').classList.remove('is-on');
  lastFocus = document.activeElement;
  if (step === 'done' && !count()) step = 'cart';
  renderCart();
  drawer.inert = false; drawer.classList.add('is-open'); scrim.classList.add('is-open');
  html.style.overflow = 'hidden';
  setTimeout(() => $('[data-close-cart]', drawer).focus(), 60);
}
function closeCart() {
  drawer.classList.remove('is-open'); scrim.classList.remove('is-open'); drawer.inert = true; html.style.overflow = '';
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}
document.addEventListener('click', (e) => {
  const o = e.target.closest('[data-open-cart]');
  if (o) {
    if (o.closest('[data-mbar]') && !count()) { $('#menu').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
    openCart();
  }
  if (e.target.closest('[data-close-cart]')) closeCart();
});
scrim.addEventListener('click', closeCart);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeCart();
  if (e.key === 'Tab' && drawer.classList.contains('is-open')) {
    const f = $$('button:not([hidden]), a[href], input, textarea, [tabindex="0"]', drawer).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});

function renderCart() {
  const lines = $('[data-lines]'), n = count();
  $('[data-empty]').hidden = n > 0;
  lines.replaceChildren(...Object.entries(cart).map(([key, it]) => {
    const d = BY[it.id], row = document.createElement('div'); row.className = 'line';
    row.innerHTML = `<img class="thumb" src="${d.sm}" alt=""><div><div class="line__name"></div><div class="line__opts"></div><div class="line__price"></div></div>`;
    row.querySelector('.line__name').textContent = name(d);
    const ds = describe(it); row.querySelector('.line__opts').textContent = ds; row.querySelector('.line__opts').hidden = !ds;
    row.querySelector('.line__price').textContent = money(unitPrice(it) * it.q);
    row.append(qtyControl(key, it.q));
    return row;
  }));
  const fee = mode === 'delivery' && n ? FEE : 0;
  $('[data-subtotal]').textContent = n ? money(subtotal()) : '—';
  $('[data-fee]').textContent = n ? (fee ? money(fee) : t().free) : '—';
  $('[data-total]').textContent = n ? money(subtotal() + fee) : '—';
  $$('[data-step]').forEach((s) => { s.hidden = s.dataset.step !== step; });
  $('[data-cart-title]').textContent = step === 'cart' ? (lang === 'ar' ? AR['cart.title'] : EN['cart.title']) : step === 'details' ? t().orderTitle : t().doneTitle;
  const next = $('[data-next]'), label = $('[data-next-label]'), back = $('[data-back]');
  back.hidden = step === 'cart';
  back.textContent = step === 'done' ? t().newOrder : (lang === 'ar' ? AR['cart.back'] : EN['cart.back']);
  $('[data-foot] .totals').hidden = step === 'done';
  next.disabled = step === 'cart' && !n;
  next.style.opacity = next.disabled ? .45 : '';
  label.textContent = step === 'cart' ? (lang === 'ar' ? AR['cart.checkout'] : EN['cart.checkout']) : step === 'details' ? `${t().place} · ${money(subtotal() + fee)}` : t().copyOrder;
  $('[data-address]').hidden = mode !== 'delivery';
  const gifting = $('[data-gift]').checked;
  $('[data-gift-fields]').hidden = !gifting;
  $('[data-gift-box]').classList.toggle('is-on', gifting);
  $('[data-mode="pickup"]').disabled = gifting;
  $('label[for="c-addr"]').textContent = gifting ? (lang === 'ar' ? 'عنوان صاحبك في القاهرة' : 'Your friend’s address in Cairo') : (lang === 'ar' ? AR['f.address'] : EN['f.address']);
  $('label[for="c-name"]').textContent = gifting ? (lang === 'ar' ? 'اسمك إنت' : 'Your name') : (lang === 'ar' ? AR['f.name'] : EN['f.name']);
  $('label[for="c-phone"]').textContent = gifting ? (lang === 'ar' ? 'موبايلك إنت' : 'Your mobile') : (lang === 'ar' ? AR['f.phone'] : EN['f.phone']);
  $$('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  $$('[data-when]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.when === when)));
  $('[data-fee-row]').hidden = mode !== 'delivery';
  updateCount(false);
}
$$('[data-mode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; renderCart(); }));
$('[data-gift]').addEventListener('change', (e) => { if (e.target.checked) { mode = 'delivery'; setTimeout(() => $('#g-name').focus(), 30); tell('giftopen', {}); } renderCart(); });
$$('[data-when]').forEach((b) => b.addEventListener('click', () => { when = b.dataset.when; renderCart(); }));
$('[data-back]').addEventListener('click', () => {
  if (step === 'done') { cart = {}; store.set('tt-cart', cart); renderAddSlots(); }
  step = 'cart'; renderCart();
});

function check(input, errId) {
  const ok = input.value.trim().length > (input.type === 'tel' ? 6 : 1);
  input.setAttribute('aria-invalid', String(!ok)); $('#' + errId).hidden = ok; return ok;
}
let orderText = '';
function giftLines() {
  const A = lang === 'ar', secret = $('#g-secret').checked, msg = $('#g-msg').value.trim();
  return [
    '',
    A ? '— هدية —' : '— GIFT —',
    `${A ? 'لـ' : 'For'}: ${$('#g-name').value.trim()} · ${$('#g-phone').value.trim()}`,
    msg ? `${A ? 'الكارت' : 'Card'}: “${msg}”` : '',
    `${A ? 'توقيع الكارت' : 'Card signed'}: ${secret ? (A ? 'من حد بيحبك' : 'From someone who loves you') : (A ? 'من ' : 'From ') + $('#c-name').value.trim()}`,
    secret ? (A ? 'سر: ماتقولوش مين بعتها' : 'SECRET: do not tell them who sent it') : '',
  ];
}
$('[data-next]').addEventListener('click', async () => {
  if (step === 'cart') { if (!count()) return; step = 'details'; renderCart(); setTimeout(() => $('#c-name').focus(), 50);
    tell('checkout', { hasBread: Object.values(cart).some((it) => it.id === 'bread' || it.id === 'combo'), hasMains: Object.values(cart).some((it) => BY[it.id].o === 'jo' || BY[it.id].o === 'eg') }); return; }
  if (step === 'details') {
    const gifting = $('[data-gift]').checked;
    const fields = gifting ? [['g-name', 'g-name-err'], ['g-phone', 'g-phone-err'], ['c-name', 'c-name-err'], ['c-phone', 'c-phone-err']] : [['c-name', 'c-name-err'], ['c-phone', 'c-phone-err']];
    if (mode === 'delivery') fields.push(['c-addr', 'c-addr-err']);
    const bad = fields.filter(([i, e]) => !check($('#' + i), e));
    if (bad.length) { $('#' + bad[0][0]).focus(); return; }
    const fee = mode === 'delivery' ? FEE : 0, L = t();
    orderText = [
      `Teta & Teta · ${L.doneTitle}`,
      ...Object.values(cart).map((it) => { const ds = describe(it); return `${it.q} × ${name(BY[it.id])}${ds ? ` (${ds})` : ''} · ${money(unitPrice(it) * it.q)}`; }),
      `${L.total}: ${money(subtotal() + fee)}${fee ? ` (${lang === 'ar' ? AR['cart.fee'] : EN['cart.fee']} ${money(fee)})` : ''}`,
      `${L.mode[mode]} · ${L.when[when]}`,
      `${L.name}: ${$('#c-name').value.trim()}`, `${L.phone}: ${$('#c-phone').value.trim()}`,
      mode === 'delivery' ? `${L.address}: ${$('#c-addr').value.trim()}` : '',
      $('#c-notes').value.trim() ? `${L.notes}: ${$('#c-notes').value.trim()}` : '',
      ...(gifting ? giftLines() : []),
    ].filter(Boolean).join('\n');
    $('[data-gift-done]').hidden = !gifting;
    if (gifting) tell('gift', { secret: $('#g-secret').checked });
    $('[data-order-summary]').textContent = orderText;
    step = 'done'; renderCart();
    setTimeout(() => $('[data-step="done"]').focus(), 50);
    tell('ordered', { count: count() });
    return;
  }
  copy(orderText);
});
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast(t().copied, false); }
  catch (e) {
    const r = document.createRange(), box = $('[data-order-summary]').closest('[hidden]') ? $('[data-book-summary]') : $('[data-order-summary]');
    r.selectNodeContents(box); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }
}

/* ---------- booking ---------- */
let bDay = 0, bTime = null, guests = 4;
const HOURS = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
function renderBooking() {
  const days = $('[data-days]'), times = $('[data-times]'), now = new Date();
  if (now.getHours() >= 22 && bDay === 0) bDay = 1;
  const loc = lang === 'ar' ? 'ar-EG' : 'en-GB';
  days.replaceChildren(...Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now); d.setDate(now.getDate() + i);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip';
    b.setAttribute('aria-pressed', String(i === bDay));
    const top = document.createElement('span'); top.textContent = i === 0 ? t().today : i === 1 ? t().tomorrow : d.toLocaleDateString(loc, { weekday: 'short' });
    const sm = document.createElement('small'); sm.textContent = d.toLocaleDateString(loc, { day: 'numeric', month: 'short' });
    b.append(top, sm);
    b.disabled = i === 0 && now.getHours() >= 22;
    if (b.disabled) b.style.opacity = .4;
    b.addEventListener('click', () => { bDay = i; if (bDay === 0 && bTime != null && bTime <= now.getHours()) bTime = null; renderBooking(); days.children[i].focus(); });
    return b;
  }));
  times.replaceChildren(...HOURS.map((h) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip';
    const past = bDay === 0 && h <= now.getHours();
    b.disabled = past; if (past) b.style.opacity = .4;
    b.setAttribute('aria-pressed', String(h === bTime));
    const d = new Date(); d.setHours(h, 0, 0, 0);
    b.textContent = d.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' });
    b.addEventListener('click', () => { bTime = h; renderBooking(); times.children[HOURS.indexOf(h)].focus(); });
    return b;
  }));
  $('[data-guests-out]').textContent = t().guests(guests);
}
$$('[data-guests]').forEach((b) => b.addEventListener('click', () => { guests = Math.max(1, Math.min(20, guests + +b.dataset.guests)); renderBooking(); }));
let bookText = '';
$('[data-book]').addEventListener('submit', (e) => {
  e.preventDefault();
  const okN = check($('#b-name'), 'b-name-err'), okP = check($('#b-phone'), 'b-phone-err');
  const times = $('[data-times]');
  if (bTime == null) { const first = [...times.children].find((c) => !c.disabled); if (first) { first.focus(); times.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 280 }); toast(lang === 'ar' ? 'اختار الساعة' : 'Pick a time', false); } return; }
  if (!okN) { $('#b-name').focus(); return; } if (!okP) { $('#b-phone').focus(); return; }
  const L = t(), loc = lang === 'ar' ? 'ar-EG' : 'en-GB', d = new Date(); d.setDate(d.getDate() + bDay); const tm = new Date(); tm.setHours(bTime, 0, 0, 0);
  bookText = [`Teta & Teta · ${L.book}`, `${L.day}: ${d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' })}`, `${L.time}: ${tm.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' })}`, L.guests(guests), `${L.name}: ${$('#b-name').value.trim()}`, `${L.phone}: ${$('#b-phone').value.trim()}`].join('\n');
  $('[data-book-summary]').textContent = bookText;
  $('[data-book-form]').hidden = true; $('[data-book-done]').hidden = false; $('[data-book-done]').focus();
  tell('booked', { guests });
});
$('[data-book-again]').addEventListener('click', () => { $('[data-book-form]').hidden = false; $('[data-book-done]').hidden = true; $('#b-name').focus(); });
$('[data-copy="book"]').addEventListener('click', async () => { try { await navigator.clipboard.writeText(bookText); toast(t().copied, false); } catch (e) { const r = document.createRange(); r.selectNodeContents($('[data-book-summary]')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } });

/* ---------- nav ---------- */
const flipSec = $('[data-flip]');
const nav = $('#nav'), toggle = $('.menu-toggle'), links = $('#navlinks'), mbar = $('[data-mbar]');
function onScroll() {
  nav.classList.toggle('is-scrolled', scrollY > 12);
  const hero = $('.hero');
  const fr = flipSec ? flipSec.getBoundingClientRect() : null;
  const inFlip = fr && fr.top < innerHeight * .5 && fr.bottom > innerHeight * .5;
  mbar.classList.toggle('is-on', scrollY > hero.offsetHeight * .55 && !drawer.classList.contains('is-open') && !inFlip);
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open)); links.classList.toggle('is-open', open);
});
links.addEventListener('click', (e) => { if (e.target.closest('a')) { toggle.setAttribute('aria-expanded', 'false'); links.classList.remove('is-open'); } });
const navMap = new Map($$('a', links).map((a) => [a.getAttribute('href').slice(1), a]));
const secObs = new IntersectionObserver((es) => es.forEach((e) => { const a = navMap.get(e.target.id); if (a && e.isIntersecting) { navMap.forEach((x) => x.classList.remove('is-active')); a.classList.add('is-active'); } }), { rootMargin: '-45% 0px -50% 0px' });
navMap.forEach((_, id) => { const s = document.getElementById(id); s && secObs.observe(s); });

/* ---------- reveal on scroll ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
function armReveals() { $$('.reveal, .table').forEach((el) => io.observe(el)); }

/* ---------- today's dish from Teta (one a day, by weekday) ---------- */
const TODAY = ['musakhan', 'molokhia', 'mahshi', 'fatta', 'maqluba', 'mansaf', 'knafeh'][new Date().getDay()];
function renderToday() {
  const d = BY[TODAY]; if (!d) return;
  $('[data-today-art]').src = d.sm;
  $('[data-today-name]').textContent = name(d);
  $('[data-today-price]').textContent = money(d.p);
  const slot = $('[data-today-slot]'); slot.dataset.addSlot = d.id;
}
renderToday();

/* ---------- the maqluba reveal: real video frames, driven by scroll ---------- */
const flip = $('[data-flip]');
if (flip) {
  const canvas = $('[data-flip-canvas]'), ctx = canvas.getContext('2d'), poster = $('[data-flip-poster]');
  const steps = $$('[data-step-i]', flip), bar = $('.flip__bar i', flip);
  const conn = navigator.connection || {}, lite = matchMedia('(max-width: 760px)').matches || conn.saveData || /2g|3g/.test(conn.effectiveType || '');
  const N = lite ? 52 : 104, frames = new Array(N);
  let loaded = false, want = 0, shown = -1;
  const src = (i) => `flip/${lite ? 's/' : ''}f${String(i).padStart(3, '0')}.webp`;
  function paint(i) {
    let k = i; while (k > 0 && !(frames[k] && frames[k].complete && frames[k].naturalWidth)) k--;
    const im = frames[k]; if (!im || !im.complete || !im.naturalWidth || k === shown) return;
    ctx.drawImage(im, 0, 0, canvas.width, canvas.height); shown = k; canvas.classList.add('is-on');
  }
  function load() {
    if (loaded) return; loaded = true;
    const order = []; for (let s = 16; s >= 1; s = s >> 1) for (let i = 0; i < N; i += s) if (!order.includes(i)) order.push(i);
    order.forEach((i) => { const im = new Image(); im.decoding = 'async'; im.onload = () => { if (Math.abs(i - want) < 3 || shown < 0) paint(want); }; im.src = src(i); frames[i] = im; });
  }
  function draw(p) {
    want = Math.min(N - 1, Math.round(p * (N - 1))); paint(want);
    bar.style.transform = `scaleX(${p.toFixed(4)})`;
    const k = p < .1 ? 0 : p < .3 ? 1 : p < .8 ? 2 : 3;
    steps.forEach((li, i) => { li.classList.toggle('is-on', i === k); li.classList.toggle('is-done', i < k); });
    flip.classList.toggle('is-end', p > .8);
  }
  if (reduce) { steps.forEach((li) => li.classList.add('is-done')); flip.classList.add('is-end'); }
  else {
    new IntersectionObserver((es) => { if (es[0].isIntersecting) load(); }, { rootMargin: '150% 0px' }).observe(flip);
    let raf = 0;
    const onFlip = () => {
      raf = 0;
      const r = flip.getBoundingClientRect(), nh = nav.getBoundingClientRect().height, span = r.height - (innerHeight - nh);
      draw(Math.min(1, Math.max(0, (-r.top + nh) / span)));
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(onFlip); }, { passive: true });
    addEventListener('resize', onFlip);
    onFlip();
  }
}

/* ---------- start ---------- */
const saved = store.get('tt-lang', null);
setLang(saved || ((navigator.language || '').startsWith('ar') ? 'ar' : 'en'), false);
function start() { armReveals(); }
if (html.classList.contains('intro-on')) {
  const wait = () => html.classList.contains('intro-on') ? setTimeout(wait, 120) : start();
  wait();
} else start();
}
