/* Metlonics website: menus, search, homepage motion, product galleries and the enquiry form. No libraries. */
(function () {
  'use strict';
  /* If your host does not run PHP, set this to a form service address. Without either, the form opens the visitor's email app. */
  var ENQUIRY_ENDPOINT = 'enquiry.php';
  var ENQUIRY_EMAIL = 'info@metlonics.com';

  var root = document.currentScript.getAttribute('data-root') || '';
  var INDEX = [["About Metlonics", "Company", "company.html"], ["Vision and mission", "Company", "company.html"], ["Leadership", "Company", "company.html"], ["Company journey", "Company", "company.html"], ["Global presence", "Company", "contact.html"], ["Contact us", "Company", "contact.html"], ["Railways and mobility", "Industries", "industries/railways.html"], ["Defence", "Industries", "industries/defence.html"], ["Mining", "Industries", "industries/mining.html"], ["Earthmoving", "Industries", "industries/earthmoving.html"], ["Automotive", "Industries", "industries/automotive.html"], ["Agriculture", "Industries", "industries/agriculture.html"], ["Heavy engineering", "Industries", "industries/heavy-engineering.html"], ["Bogie frames", "Products", "products/bogie-frames.html"], ["Bogie assemblies", "Products", "products/bogie-assemblies.html"], ["Head stock", "Products", "products/head-stock.html"], ["Traction transformer tanks", "Products", "products/traction-transformer-tanks.html"], ["Armoured vehicle shells", "Products", "products/armoured-vehicle-shells.html"], ["Chassis", "Products", "products/chassis.html"], ["Infrastructure", "Capabilities", "capabilities.html"], ["Engineering and fabrication", "Capabilities", "capabilities.html"], ["Welding", "Capabilities", "capabilities.html"], ["Machining", "Capabilities", "capabilities.html"], ["Assembly", "Capabilities", "capabilities.html"], ["Testing and inspection", "Capabilities", "capabilities.html"], ["Quality control", "Capabilities", "quality.html"], ["Quality management", "Quality", "quality.html"], ["Certifications", "Quality", "quality.html"], ["Manufacturing standards", "Quality", "quality.html"], ["Safety and compliance", "Quality", "quality.html"], ["Innovation", "Pages", "innovation.html"], ["Insights", "Pages", "insights.html"], ["Careers", "Pages", "careers.html"], ["Privacy policy and terms", "Pages", "legal.html"]];
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var onCalm = function (fn) { if (calm.addEventListener) calm.addEventListener('change', fn); };

  /* Header */
  var header = $('[data-header]');
  if (header) {
    var menus = $$('[data-menu]', header), searchBtn = $('[data-search-toggle]', header), mobileBtn = $('[data-mobile-toggle]', header);
    var all = menus.concat([searchBtn, mobileBtn]);
    var panelOf = function (b) { return document.getElementById(b.getAttribute('aria-controls')); };
    var show = function (btn) {
      all.forEach(function (b) { var on = b === btn; b.setAttribute('aria-expanded', on ? 'true' : 'false'); panelOf(b).hidden = !on; });
      header.classList.toggle('open', !!btn);
    };
    var isOpen = function (b) { return b.getAttribute('aria-expanded') === 'true'; };
    var hoveredAt = 0;
    menus.forEach(function (b) {
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !isOpen(b)) { hoveredAt = Date.now(); show(b); } });
      b.addEventListener('click', function () { if (isOpen(b) && Date.now() - hoveredAt > 500) show(null); else show(b); });
    });
    $$('.primary > a', header).forEach(function (a) { a.addEventListener('pointerenter', function () { if (menus.some(isOpen)) show(null); }); });
    header.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && menus.some(isOpen)) show(null); });
    header.addEventListener('focusout', function (e) { if (e.relatedTarget && !header.contains(e.relatedTarget)) show(null); });
    document.addEventListener('pointerdown', function (e) { if (!header.contains(e.target)) show(null); });
    header.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var o = all.filter(isOpen)[0]; show(null); if (o) o.focus(); } });
    mobileBtn.addEventListener('click', function () { show(isOpen(mobileBtn) ? null : mobileBtn); });
    window.matchMedia('(min-width:1180px)').addEventListener('change', function () { show(null); });
    var paint = function () { header.classList.toggle('solid', window.scrollY > 40); };
    window.addEventListener('scroll', paint, { passive: true }); paint();

    var input = $('#site-search'), list = $('[data-results]'), none = $('[data-none]');
    var search = function () {
      var q = input.value.trim().toLowerCase();
      var hits = q ? INDEX.filter(function (r) { return (r[0] + ' ' + r[1]).toLowerCase().indexOf(q) > -1; }).slice(0, 8) : INDEX.filter(function (r) { return r[1] === 'Products'; });
      list.textContent = '';
      hits.forEach(function (r) {
        var li = document.createElement('li'), a = document.createElement('a'), n = document.createElement('span'), g = document.createElement('span');
        a.href = root + r[2]; n.textContent = r[0]; g.textContent = r[1]; a.appendChild(n); a.appendChild(g); li.appendChild(a); list.appendChild(li);
      });
      none.hidden = hits.length > 0;
    };
    input.addEventListener('input', search);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = $('a', list); if (a) location.href = a.href; } });
    searchBtn.addEventListener('click', function () { if (isOpen(searchBtn)) { show(null); } else { show(searchBtn); search(); input.focus(); } });
  }

  var fadeText = function (p, text) {
    if (p.textContent === text) return;
    p.textContent = text;
    if (!calm.matches && p.animate) p.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'ease' });
  };
  var stack = function (imgs, n, off) { imgs.forEach(function (im, i) { im.style.opacity = i === n ? 1 : 0; im.style.transform = i === n ? 'scale(1)' : off; }); };

  /* Industries on the home page */
  var ind = $('[data-industries]');
  if (ind) {
    var links = $$('a.ind', ind), pics = $$('img.fade', ind), cap = pics[0].parentElement.querySelector('p');
    pics.forEach(function (im) { im.loading = 'eager'; });
    links.forEach(function (a, n) {
      var pick = function () { links.forEach(function (l, i) { l.style.color = i === n ? '#0076A8' : '#081B2C'; l.style.borderTopColor = i === n ? '#0076A8' : '#CBD3DA'; }); stack(pics, n, 'scale(1.05)'); fadeText(cap, a.dataset.text); };
      a.addEventListener('mouseenter', pick); a.addEventListener('focus', pick);
    });
  }

  /* Manufacturing stages */
  var stg = $('[data-stages]');
  if (stg) {
    var tabs = $$('button[aria-pressed]', stg), views = $$('img.fade', stg), text = $('[aria-live] p', stg), play = $('[data-act-click="toggleAuto"]', stg);
    var live = $('[aria-live]', stg), cur = 0, auto = !calm.matches, seen = false, timer = null;
    views.forEach(function (im) { im.loading = 'eager'; });
    var bar = document.createElement('span'); bar.className = 'bar'; bar.setAttribute('aria-hidden', 'true');
    bar.style.cssText = 'position:absolute;left:0;right:0;top:-3px;height:3px;background:#0095D3;transform-origin:0 50%';
    $$('.bar', stg).forEach(function (b) { b.remove(); });
    var draw = function () {
      tabs.forEach(function (b, i) { var on = i === cur; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.style.color = on ? '#FFFFFF' : '#A8B3BE'; b.style.borderTopColor = on ? '#FFFFFF' : 'rgba(168,179,190,.4)'; });
      stack(views, cur, 'scale(1.03)'); fadeText(text, tabs[cur].dataset.text);
      live.setAttribute('aria-live', auto ? 'off' : 'polite'); play.textContent = auto ? 'Pause' : 'Play stages';
      bar.remove(); clearTimeout(timer);
      if (auto && seen) { tabs[cur].appendChild(bar); timer = setTimeout(function () { if (!document.hidden) cur = (cur + 1) % tabs.length; draw(); }, 4000); }
    };
    tabs.forEach(function (b, i) { b.addEventListener('click', function () { cur = i; auto = false; draw(); }); });
    play.addEventListener('click', function () { auto = !auto; seen = true; draw(); });
    onCalm(function () { if (calm.matches) { auto = false; draw(); } });
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; draw(); }, { threshold: 0.2 }).observe(stg); else { seen = true; }
    draw();
  }

  /* Moving photo strip */
  var strip = $('.strip'), stripBtn = $('[data-act-click="toggleStrip"]');
  if (strip && stripBtn) {
    if (calm.matches) { stripBtn.hidden = true; strip.parentElement.style.overflowX = 'auto'; }
    stripBtn.addEventListener('click', function () { var off = strip.classList.toggle('off'); stripBtn.textContent = off ? 'Play photos' : 'Pause photos'; });
  }

  /* Count up */
  var stats = $('[data-stats]');
  if (stats && window.IntersectionObserver && !calm.matches) {
    var nums = $$('.stat [data-num]', stats).map(function (el) { var v = +el.textContent; return { el: el, to: v, from: v > 1000 ? 1900 : 0 }; });
    var io = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return; io.disconnect(); var t0 = null;
      requestAnimationFrame(function step(t) { if (t0 === null) t0 = t; var p = Math.min(1, (t - t0) / 1800), k = 1 - Math.pow(1 - p, 3); nums.forEach(function (n) { n.el.textContent = Math.round(n.from + (n.to - n.from) * k); }); if (p < 1) requestAnimationFrame(step); });
    }, { threshold: 0.5 });
    io.observe(stats);
  }

  /* Scroll reveals for browsers without scroll-driven animations */
  if (!calm.matches && window.IntersectionObserver && !(window.CSS && CSS.supports('animation-timeline: view()'))) {
    var rev = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; rev.unobserve(e.target); if (e.target.animate) e.target.animate([{ opacity: 0, transform: 'translateY(48px)' }, { opacity: 1, transform: 'none' }], { duration: 800, easing: 'cubic-bezier(.2,.7,.2,1)' }); }); });
    $$('section h2, .zoom, .ph, dl > div, .stat, .up').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight && !el.closest('.strip')) rev.observe(el); });
  }

  /* Product gallery */
  var big = $('img.gz');
  if (big) {
    var frame = big.parentElement, thumbs = $$('[data-act-click="v0"],[data-act-click="v1"],[data-act-click="v2"]'), zoomed = false;
    var zoom = function (on) { zoomed = on; big.style.transform = on ? 'scale(2)' : 'none'; frame.style.cursor = on ? 'zoom-out' : 'zoom-in'; frame.setAttribute('aria-pressed', on ? 'true' : 'false'); };
    thumbs.forEach(function (b, n) {
      b.setAttribute('aria-current', n === 0 ? 'true' : 'false');
      b.addEventListener('click', function () {
        zoom(false); big.src = $('img', b).src; thumbs.forEach(function (t) { t.style.borderColor = t === b ? '#0076A8' : 'transparent'; t.setAttribute('aria-current', t === b ? 'true' : 'false'); });
        if (!calm.matches && big.animate) big.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'ease' });
      });
    });
    var aim = function (e) { var r = frame.getBoundingClientRect(); big.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%'; };
    frame.addEventListener('click', function (e) { if (e.detail) aim(e); zoom(!zoomed); });
    frame.addEventListener('mousemove', function (e) { if (zoomed) aim(e); });
  }

  /* Enquiry form */
  $$('form').forEach(function (form) {
    var hp = document.createElement('div'); hp.className = 'hp'; hp.setAttribute('aria-hidden', 'true'); hp.innerHTML = '<label>Website<input name="website" tabindex="-1" autocomplete="off"></label>'; form.appendChild(hp);
    var btn = $('button[type=submit]', form), err = document.createElement('p'); err.className = 'form-error'; err.setAttribute('role', 'alert'); btn.after(err);
    var done = function (title, body) {
      var d = document.createElement('div'); d.setAttribute('role', 'status'); d.tabIndex = -1; d.style.cssText = 'border-top:3px solid #0076A8;padding:28px 0;outline:0';
      var h = document.createElement('p'), p = document.createElement('p'); h.textContent = title; p.textContent = body;
      h.style.cssText = 'margin:0 0 10px;font:500 34px/1.2 Manrope,sans-serif;letter-spacing:-.02em;color:#081B2C'; p.style.cssText = 'margin:0;max-width:52ch';
      d.appendChild(h); d.appendChild(p); return d;
    };
    var viaEmail = function () {
      var skip = { website: 1, file: 1 }, lines = [];
      $$('input,select,textarea', form).forEach(function (f) { if (skip[f.name] || !f.value) return; var l = form.querySelector('label[for="' + f.id + '"]'); lines.push((l ? l.textContent : f.name) + ': ' + f.value); });
      location.href = 'mailto:' + ENQUIRY_EMAIL + '?subject=' + encodeURIComponent('Website enquiry: ' + form.elements.product.value + ', ' + form.elements.company.value) + '&body=' + encodeURIComponent(lines.join('\r\n'));
      if (!$('[role=status]', form)) form.appendChild(done('Finish in your email app', 'Your enquiry is ready in a new email to ' + ENQUIRY_EMAIL + '. Attach any drawings, then press send. If no email opened, write to that address.'));
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault(); err.textContent = '';
      if (!ENQUIRY_ENDPOINT || !window.fetch || location.protocol === 'file:') { viaEmail(); return; }
      var label = btn.textContent; btn.disabled = true; btn.textContent = 'Sending';
      var url = /^https?:/.test(ENQUIRY_ENDPOINT) ? ENQUIRY_ENDPOINT : root + ENQUIRY_ENDPOINT;
      fetch(url, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }, function () { return null; }); }, function () { return null; })
        .then(function (r) {
          btn.disabled = false; btn.textContent = label;
          if (!r) { viaEmail(); return; }
          if (r.ok) { var d = done('Thank you. Your enquiry is with us.', 'We will reply to the email address you gave.'); form.replaceWith(d); d.focus(); return; }
          err.textContent = r.j.error || 'Your enquiry was not sent. Please email ' + ENQUIRY_EMAIL + '.';
        });
    });
  });
})();
