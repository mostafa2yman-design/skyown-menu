/* SKYOWN digital menu - dependency-free renderer.
   Data comes from data/menu.js (window.SKYOWN_MENU). */
(function () {
  'use strict';

  var data = window.SKYOWN_MENU;
  if (!data) { return; }

  var sections = data.sections;
  var total = sections.reduce(function (n, s) { return n + s.items.length; }, 0);
  var subtitles = { bar: 'BAR MENU', kitchen: 'KITCHEN MENU' };
  var arabic = { bar: 'البار', kitchen: 'المطبخ' };
  var PHOTO_DIR = 'assets/photos/';

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function photo(key) {
    var map = window.SKYOWN_PHOTOS || {};
    return map[key] || (PHOTO_DIR + key + (key === 'brand' ? '.png' : '.jpg'));
  }

  var chips = sections.map(function (s) {
    var label = s.ar === 'إضافات' ? s.ar + ' · ' + arabic[s.group] : s.ar;
    return '<button type="button" data-to="' + esc(s.id) + '">' + esc(label) + '</button>';
  }).join('');

  var body = '';
  sections.forEach(function (s, i) {
    if (i === 0 || sections[i - 1].group !== s.group) {
      body += '<div class="sky-group">' + esc(arabic[s.group]) +
        ' <bdi lang="en">' + esc(subtitles[s.group]) + '</bdi></div>';
    }

    var head = s.hero
      ? '<header class="sky-sec-head sky-photo"><img src="' + esc(photo(s.hero)) + '" alt="" loading="' +
        (i === 0 ? 'eager' : 'lazy') + '" decoding="async"><div><h2>' + esc(s.ar) +
        '</h2><span lang="en" dir="ltr">' + esc(s.en) + '</span></div></header>'
      : '<header class="sky-sec-head"><div><h2>' + esc(s.ar) +
        '</h2><span lang="en" dir="ltr">' + esc(s.en) + '</span></div></header>';

    var rows = s.items.map(function (item, idx) {
      var ar = item[0], en = item[1], price = item[2], sub = item[3], desc = item[4];
      var prev = s.items[idx - 1];
      var out = '';
      if (sub && sub !== (prev ? prev[3] : undefined)) {
        out += '<li class="sky-sub"><span>فرابيه <bdi lang="en">' + esc(sub) + '</bdi></span></li>';
      }
      out += '<li class="sky-row"><div class="sky-names"><strong>' + esc(ar) +
        '</strong><span lang="en" dir="ltr">' + esc(en) + '</span>' +
        (desc ? '<small>' + esc(desc) + '</small>' : '') +
        '</div><bdi class="sky-price">' + esc(price) + ' <small>EGP</small></bdi></li>';
      return out;
    }).join('');

    body += '<section class="sky-section" id="menu-' + esc(s.id) + '">' + head +
      '<ul class="sky-rows">' + rows + '</ul>' +
      (s.note ? '<p class="sky-note">' + esc(s.note) + '</p>' : '') + '</section>';
  });

  document.getElementById('root').innerHTML =
    '<div class="sky-menu">' +
      '<header class="sky-head">' +
        '<div class="sky-brand"><img src="' + PHOTO_DIR + 'brand.png" alt="SKYOWN"></div>' +
        '<p>' + esc(data.brand.tagline_ar) + '</p>' +
        '<nav class="sky-chips" aria-label="أقسام المنيو">' + chips + '</nav>' +
      '</header>' +
      '<div class="sky-scroll" tabindex="0" aria-label="قائمة الطعام والمشروبات">' +
        '<div class="sky-cover"><img src="' + photo('brand') + '" alt="">' +
          '<h1>منيو <bdi>SKYOWN</bdi></h1>' +
          '<p lang="en" dir="ltr">' + esc(data.brand.tagline_en) + '</p>' +
          '<span>' + total + ' صنف · الأسعار بالجنيه المصري</span></div>' +
        '<div class="sky-main">' + body + '</div>' +
        '<footer class="sky-footer">صور الأطباق والمشروبات من منيو سكاي تاون.</footer>' +
      '</div>' +
    '</div>';

  var menu = document.querySelector('.sky-menu');
  var scroller = document.querySelector('.sky-scroll');
  var strip = document.querySelector('.sky-chips');
  var buttons = {};
  var positions = {};
  var active = sections[0].id;
  var moving = false;
  var timer;

  Array.prototype.forEach.call(strip.querySelectorAll('button'), function (b) {
    buttons[b.getAttribute('data-to')] = b;
  });
  sections.forEach(function (s) { positions[s.id] = document.getElementById('menu-' + s.id); });

  function size() {
    var h = window.innerHeight || document.documentElement.clientHeight || 690;
    menu.style.setProperty('--sky-height', Math.max(545, h) + 'px');
  }

  function renderActive() {
    Object.keys(buttons).forEach(function (key) {
      if (key === active) { buttons[key].setAttribute('aria-current', 'true'); }
      else { buttons[key].removeAttribute('aria-current'); }
    });
    var el = buttons[active];
    if (!el) { return; }
    var box = strip.getBoundingClientRect();
    var chip = el.getBoundingClientRect();
    if (chip.left < box.left || chip.right > box.right) {
      strip.scrollBy({ left: chip.left + chip.width / 2 - box.left - box.width / 2, behavior: 'smooth' });
    }
  }

  function go(id) {
    var el = positions[id];
    if (!el) { return; }
    moving = true;
    active = id;
    renderActive();
    scroller.scrollTo({
      top: scroller.scrollTop + el.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 10,
      behavior: 'auto'
    });
    window.clearTimeout(timer);
    timer = window.setTimeout(function () { moving = false; }, 100);
  }

  function track() {
    if (moving) { return; }
    var top = scroller.getBoundingClientRect().top;
    var id = sections[0].id;
    sections.forEach(function (s) {
      var el = positions[s.id];
      if (el && el.getBoundingClientRect().top <= top + 28) { id = s.id; }
    });
    if (id !== active) { active = id; renderActive(); }
  }

  strip.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-to]');
    if (button) { go(button.getAttribute('data-to')); }
  });
  scroller.addEventListener('scroll', track, { passive: true });
  window.addEventListener('resize', size);

  size();
  renderActive();
}());
