/* WhatsApp, Instagram and Facebook links, from settings.js. Empty settings show "coming soon". */
(function () {
  var S = window.TT_SETTINGS || {}, H = document.documentElement;
  var ar = function () { return H.lang === 'ar'; };
  var MSG = { en: 'Ahlan Teta & Teta! ', ar: 'أهلًا تيتا وتيتا! ' };
  var SOON = {
    whatsapp: ['Our WhatsApp is coming soon, when the kitchen opens.', 'رقم الواتساب جاي قريب، أول ما المطبخ يفتح.'],
    instagram: ['Our Instagram is coming soon. Teta is still learning hashtags.', 'الإنستجرام جاي قريب. تيتا لسه بتتعلم الهاشتاج.'],
    facebook: ['Our Facebook page is coming soon.', 'صفحة الفيسبوك جاية قريب.'],
  };
  function url(kind) {
    var v = (S[kind] || '').trim(); if (!v) return '';
    if (kind === 'whatsapp') return 'https://wa.me/' + v.replace(/\D/g, '') + '?text=' + encodeURIComponent(ar() ? MSG.ar : MSG.en);
    if (kind === 'instagram') return 'https://instagram.com/' + v.replace(/^@/, '');
    if (kind === 'facebook') return 'https://facebook.com/' + v;
    return '';
  }
  function wire() {
    document.querySelectorAll('[data-social]').forEach(function (a) {
      var u = url(a.dataset.social);
      if (u) { a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.removeAttribute('aria-disabled'); }
      else { a.href = '#'; a.removeAttribute('target'); }
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-social]'); if (!a) return;
    if (url(a.dataset.social)) return;
    e.preventDefault();
    var m = SOON[a.dataset.social][ar() ? 1 : 0];
    if (typeof toast === 'function') toast(m, false);
  });
  wire();
  new MutationObserver(wire).observe(H, { attributes: true, attributeFilter: ['lang'] });
  window.ttContact = { url: url };
})();
