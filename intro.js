/* Teta & Teta: the opening intro the client asked for. The logo appears, the loop of the و fills with
   terracotta and the view zooms through it onto the terracotta hero. Once a session; skipped under reduced
   motion; any click, tap or key skips it. Built by script, so without script the page simply stands. */
(function () {
  var html = document.documentElement;
  var seen = false;
  try { seen = sessionStorage.getItem('tt-intro') === '1'; } catch (e) {}
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (seen || reduce) return;
  try { sessionStorage.setItem('tt-intro', '1'); } catch (e) {}

  var rtl = false;
  try { var sl = localStorage.getItem('tt-lang'); rtl = sl ? JSON.parse(sl) === 'ar' : (navigator.language || '').indexOf('ar') === 0; } catch (e) {}
  var CREAM = '#FBF5EA', CLAY = '#A8492A', INK = '#2A1E17';

  var o = document.createElement('div');
  o.className = 'intro';
  o.setAttribute('aria-hidden', 'true');
  o.innerHTML =
    '<div class="intro__logo">' +
      '<div class="intro__ar" dir="rtl">تيتا <span class="intro__waw">و<span class="intro__base"></span></span>تيتا<span class="intro__hole"></span></div>' +
      '<div class="intro__en">TETA &amp; TETA</div>' +
    '</div>';
  var skip = document.createElement('button');
  skip.type = 'button';
  skip.className = 'intro__skip';
  skip.textContent = rtl ? 'تخطَّ المقدمة' : 'Skip intro';
  o.appendChild(skip);
  html.classList.add('intro-on');
  (document.body || html).appendChild(o);

  var logo = o.querySelector('.intro__logo'), row = o.querySelector('.intro__ar'),
      waw = o.querySelector('.intro__waw'), base = o.querySelector('.intro__base'),
      hole = o.querySelector('.intro__hole'), en = o.querySelector('.intro__en');
  var timers = [], done = false;

  function finish() {
    if (done) return; done = true;
    timers.forEach(clearTimeout);
    o.classList.add('is-out');
    html.classList.remove('intro-on');
    setTimeout(function () { o.remove(); }, 320);
    document.removeEventListener('keydown', finish);
  }
  o.addEventListener('click', finish);
  document.addEventListener('keydown', finish);
  timers.push(setTimeout(finish, 6000)); // never longer than this

  var started = false;
  function run() {
    if (done || started) return;
    started = true;
    var g = null;
    try { g = window.ttLoop && window.ttLoop.glyph(); } catch (e) {}
    if (!g) { timers.push(setTimeout(finish, 900)); return; }
    var fs = parseFloat(getComputedStyle(row).fontSize);
    var rr = row.getBoundingClientRect(), sr = waw.getBoundingClientRect(), br = base.getBoundingClientRect();
    var d = g.er * fs;
    var cx = sr.left - rr.left + g.ex * fs, cy = br.top - rr.top + g.ey * fs;
    hole.style.cssText = 'left:' + (cx - d / 2) + 'px;top:' + (cy - d / 2) + 'px;width:' + d + 'px;height:' + d + 'px';
    // the zoom's origin: the hole's centre, in the logo block's own box
    var lr = logo.getBoundingClientRect(), hr = hole.getBoundingClientRect();
    var oxp = (hr.left + hr.width / 2 - lr.left) / lr.width * 100, oyp = (hr.top + hr.height / 2 - lr.top) / lr.height * 100;
    logo.style.transformOrigin = oxp + '% ' + oyp + '%';
    // the scale that makes the hole cover the whole screen from where it sits
    var hx = hr.left + hr.width / 2, hy = hr.top + hr.height / 2;
    var far = Math.max(Math.hypot(hx, hy), Math.hypot(innerWidth - hx, hy), Math.hypot(hx, innerHeight - hy), Math.hypot(innerWidth - hx, innerHeight - hy));
    var scale = Math.ceil(far / (d / 2) * 1.08);
    o.classList.add('is-ready');
    timers.push(setTimeout(function () { o.classList.add('is-fill'); }, 900));
    timers.push(setTimeout(function () {
      o.classList.add('is-zoom');
      logo.style.transform = 'scale(' + scale + ')';
    }, 1350));
    timers.push(setTimeout(function () { o.style.background = CLAY; }, 2300));
    timers.push(setTimeout(finish, 2650));
  }

  var go = function () { requestAnimationFrame(run); };
  if (document.fonts && document.fonts.load) {
    var t = setTimeout(go, 1500);
    document.fonts.load("700 100px 'Aref Ruqaa'", 'و').then(function () { clearTimeout(t); go(); }, function () { clearTimeout(t); go(); });
  } else go();
})();
