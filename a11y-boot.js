/* Applies saved accessibility settings before the page paints, and makes "reduce motion" look like the device setting to every script. */
(function () {
  var H = document.documentElement, a = {};
  try { a = JSON.parse(localStorage.getItem('tt-a11y') || '{}') || {}; } catch (e) {}
  if (a.size && a.size !== '1') H.classList.add('az' + a.size);
  if (a.cvd && a.cvd !== 'n') H.setAttribute('data-cvd', a.cvd);
  if (a.contrast === '1') H.classList.add('ahc');
  if (a.font === '1') H.classList.add('aef');
  if (a.cursor === '1') H.classList.add('abc');
  if (a.motion === '1') H.classList.add('arm');
  if (a.links === '1') H.classList.add('alk');
  if (a.tetas === '0') H.classList.add('anotetas');
  try { var th = localStorage.getItem('tt-theme'); if (th === 'dark' || (th !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches)) H.classList.add('theme-dark'); } catch (e) {}
  var mm = window.matchMedia && window.matchMedia.bind(window);
  if (mm) window.matchMedia = function (q) {
    if (/prefers-reduced-motion:\s*reduce/.test(q) && H.classList.contains('arm'))
      return { matches: true, media: q, onchange: null, addListener: function () {}, removeListener: function () {}, addEventListener: function () {}, removeEventListener: function () {}, dispatchEvent: function () { return false; } };
    return mm(q);
  };
})();
