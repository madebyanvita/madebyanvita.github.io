/* Small progressive enhancements. The site works fully without this file. */
(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');

  // ?preview shows draft content (hidden on the live site)
  if (/[?&]preview\b/.test(location.search)) root.classList.add('preview');

  // header hairline once the page scrolls
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // reveal-on-scroll, once
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
})();

/* case study: highlight the current act in the table of contents */
(function () {
  var links = document.querySelectorAll('.cs-toc a');
  if (!links.length || !('IntersectionObserver' in window)) return;
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      var a = map[e.target.id]; if (a) a.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
})();

/* theme: light by default, the visitor's choice remembered */
(function () {
  var root = document.documentElement;
  var btn = document.querySelector('.theme-toggle');
  var meta = document.querySelector('meta[name="theme-color"]');
  var label = null;
  if (btn) {   /* a styled label instead of the slow native tooltip */
    btn.removeAttribute('title');
    label = document.createElement('span'); label.className = 'tt-label'; label.setAttribute('aria-hidden', 'true');
    btn.appendChild(label);
  }
  function stored() { try { return localStorage.getItem('theme'); } catch (e) { return null; } }
  function apply(theme, fromToggle) {
    var was = root.getAttribute('data-theme');
    root.setAttribute('data-theme', theme);
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#1B1A18' : '#F4F1EB');
    if (btn) {
      btn.setAttribute('aria-pressed', String(theme === 'dark'));
      if (label) label.textContent = theme === 'dark' ? 'Lights on?' : 'Lights off?';
    }
    if (was === 'dark' && theme === 'light' && fromToggle) {   // sunglasses back on
      root.classList.add('glasses-return');
      setTimeout(function () { root.classList.remove('glasses-return'); }, 900);
    }
  }
  apply(root.getAttribute('data-theme') || 'light');
  /* first visit: a glint across the lenses and a lilac halo, hinting the glasses do something.
     On the homepage, plays once per visit, at ~4.5s, after the headline has drawn in.
     Add ?glint to the address to replay it every few seconds while reviewing. */
  (function () {
    if (!btn) return;
    var demo = /[?&]glint\b/.test(location.search);
    var seen; try { seen = sessionStorage.getItem('tt-hinted'); } catch (e) { seen = '1'; }
    if (!demo && (!document.querySelector('.hero-portrait') || seen || stored() || window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var clicked = false;
    btn.addEventListener('click', function () { clicked = true; });
    function play() {
      if (btn.classList.contains('tt-hint')) return;
      var svg = btn.querySelector('svg'), ns = 'http://www.w3.org/2000/svg';
      var defs = document.createElementNS(ns, 'defs'), clip = document.createElementNS(ns, 'clipPath');
      clip.setAttribute('id', 'tt-clip');
      [1, 15].forEach(function (x) {
        var r = document.createElementNS(ns, 'rect');
        r.setAttribute('x', x); r.setAttribute('y', 1.5); r.setAttribute('width', 10); r.setAttribute('height', 8.5); r.setAttribute('rx', 3.6);
        clip.appendChild(r);
      });
      defs.appendChild(clip); svg.insertBefore(defs, svg.firstChild);
      var g = document.createElementNS(ns, 'g'); g.setAttribute('clip-path', 'url(#tt-clip)');
      [['tt-glint', -9, 6], ['tt-glint tt-glint--thin', -14, 2]].forEach(function (b) {
        var bar = document.createElementNS(ns, 'rect');
        bar.setAttribute('class', b[0]); bar.setAttribute('x', b[1]); bar.setAttribute('y', -3); bar.setAttribute('width', b[2]); bar.setAttribute('height', 18);
        g.appendChild(bar);
      });
      svg.appendChild(g);
      btn.classList.add('tt-hint');
      setTimeout(function () { g.remove(); defs.remove(); }, 1700); setTimeout(function () { btn.classList.remove('tt-hint'); }, 2600);
    }
    if (demo) { setTimeout(play, 1200); setInterval(play, 4500); return; }
    setTimeout(function () {
      if (clicked || stored() || window.scrollY > 200) return;
      try { sessionStorage.setItem('tt-hinted', '1'); } catch (e) {}
      play();
    }, 4500);
  })();
  /* the portrait is a second switch: click it to push the glasses up or bring them back */
  var portrait = document.querySelector('.hero-portrait');
  if (portrait && btn) portrait.addEventListener('click', function () { btn.click(); });
  if (btn) btn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch (e) {}
    apply(next, true);
  });
})();

/* click-to-load embeds (e.g. Figma prototypes): nothing loads until asked */
(function () {
  document.querySelectorAll('[data-embed]').forEach(function (box) {
    var btn = box.querySelector('button');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = box.getAttribute('data-embed');
      f.title = box.getAttribute('data-embed-title') || 'Embedded content';
      f.setAttribute('allowfullscreen', '');
      box.classList.add('is-loaded');
      box.replaceChildren(f);
      f.focus();
    });
  });
})();

/* click-to-expand images in case studies; before/after pairs open together */
(function () {
  var imgs = document.querySelectorAll('.cs-figure img:not(.gm-proto-img):not(.tl-flow-img):not(.tl-bill-img)');
  if (!imgs.length || typeof HTMLDialogElement === 'undefined') return;
  var dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.setAttribute('aria-label', 'Expanded image');
  dlg.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close">×</button><div class="lightbox-stage"></div><p class="lightbox-hint"></p>';
  document.body.appendChild(dlg);
  var stage = dlg.querySelector('.lightbox-stage'), hint = dlg.querySelector('.lightbox-hint');
  function setHint() { hint.textContent = dlg.classList.contains('is-zoomed') ? 'Click to fit · Esc to close' : 'Click image for full size · Esc to close'; }
  function close() { dlg.close(); }
  dlg.querySelector('.lightbox-close').addEventListener('click', close);
  dlg.addEventListener('click', function (e) {
    if (e.target.tagName === 'IMG') { dlg.classList.toggle('is-zoomed'); setHint(); return; }
    if (e.target === dlg || e.target === stage || e.target.classList.contains('lightbox-pair')) close();
  });
  dlg.addEventListener('close', function () { document.documentElement.classList.remove('has-lightbox'); stage.replaceChildren(); if (dlg._from) dlg._from.focus(); });
  function shot(img, label) {
    var fig = document.createElement('figure');
    if (label) { var t = document.createElement('figcaption'); t.textContent = label; fig.appendChild(t); }
    var i = document.createElement('img'); i.src = img.currentSrc || img.src; i.alt = img.alt; fig.appendChild(i);
    return fig;
  }
  function wire(img) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'zoomable';
    var pair = img.closest('.ba-pair'), group = img.closest('.screens, .dirs');
    b.setAttribute('aria-label', pair ? 'Expand before and after' : group ? 'Expand screens together' : 'Expand image: ' + (img.alt || ''));
    img.parentNode.insertBefore(b, img); b.appendChild(img);
    b.addEventListener('click', function () {
      stage.replaceChildren();
      if (pair) {
        var wrap = document.createElement('div'); wrap.className = 'lightbox-pair';
        pair.querySelectorAll('figure').forEach(function (f) {
          var t = f.querySelector('.ba-tag'); wrap.appendChild(shot(f.querySelector('img'), t ? t.textContent : ''));
        });
        var cap = pair.querySelector('.ba-cap');
        if (cap) { var p = document.createElement('p'); p.className = 'lightbox-cap'; p.innerHTML = cap.innerHTML; wrap.appendChild(p); }
        stage.appendChild(wrap);
      } else if (group) {
        var items = group.querySelectorAll('.screen-item, .dir');
        var gw = document.createElement('div'); gw.className = 'lightbox-pair' + (items.length > 2 ? ' lightbox-pair--4' : '');
        items.forEach(function (it) {
          var l = it.querySelector('.screen-label, figcaption b'); gw.appendChild(shot(it.querySelector('img'), l ? l.textContent : ''));
        });
        var gc = group.closest('figure') && group.closest('figure').querySelector('figcaption');
        if (gc) { var gp = document.createElement('p'); gp.className = 'lightbox-cap'; gp.innerHTML = gc.innerHTML; gw.appendChild(gp); }
        stage.appendChild(gw);
      } else {
        stage.appendChild(shot(img, ''));
      }
      dlg.classList.remove('is-zoomed'); setHint(); dlg._from = b;
      document.documentElement.classList.add('has-lightbox');
      dlg.showModal(); stage.scrollTo(0, 0);
    });
  }
  imgs.forEach(wire);
  window.zoomWire = wire; /* lets content added later (e.g. unlocked screens) open in the lightbox */
})();

/* Card cover icons: play a short animation when the card scrolls into view, and again on hover or focus */
(function () {
  var covers = document.querySelectorAll('.cover--flat');
  if (!covers.length) return;
  function play(c) { c.classList.remove('play'); void c.offsetWidth; c.classList.add('play'); }
  covers.forEach(function (c) {
    var card = c.closest('.project') || c;
    card.addEventListener('mouseenter', function () { play(c); });
    card.addEventListener('focusin', function () { play(c); });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { play(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.5 });
    covers.forEach(function (c) { io.observe(c); });
  }
})();

/* Case study: subtle motion (count-up numbers, the "Closing the loop" line, reading progress) */
(function () {
  if (!document.body.classList.contains('case')) return;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seen = function (els, cb, threshold) {
    if (!('IntersectionObserver' in window)) { els.forEach(cb); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); } });
    }, { threshold: threshold || 0.4 });
    els.forEach(function (el) { io.observe(el); });
  };

  // 1. Top numbers count up once
  var dds = [].slice.call(document.querySelectorAll('.cs-impact .cs-stats dd'));
  if (!still) seen(dds, function (dd) {
    var node = dd.firstChild;
    if (!node || node.nodeType !== 3) return;
    if (!/^\d+$/.test(node.nodeValue.trim())) return;
    var end = parseInt(node.nodeValue, 10);
    if (!(end > 1)) return;
    var t0 = null, dur = 1100;
    dd.classList.add('is-counting');
    (function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      node.nodeValue = String(Math.round(end * e));
      if (p < 1) requestAnimationFrame(step); else dd.classList.remove('is-counting');
    })(performance.now());
    node.nodeValue = '0';
  }, 0.6);

  // 2. "Closing the loop" draws in when it scrolls into view
  seen([].slice.call(document.querySelectorAll('.loop')), function (el) { el.classList.add('is-drawn'); }, 0.6);

  // 3. Reading-progress line
  var article = document.querySelector('main') || document.body;
  var bar = document.createElement('div');
  bar.className = 'read-progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var ticking = false;
  function update() {
    ticking = false;
    var r = article.getBoundingClientRect(), total = r.height - innerHeight;
    var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
    bar.style.transform = 'scaleX(' + p + ')';
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
})();

/* Prototype version switcher: buttons swap the embedded prototype's ?variant= */
(function () {
  document.querySelectorAll('.proto-switch').forEach(function (sw) {
    var fig = sw.closest('figure'), box = fig && fig.querySelector('[data-embed-base]');
    if (!box) return;
    var link = fig.querySelector('figcaption a');
    sw.querySelectorAll('button[data-variant]').forEach(function (b) {
      b.addEventListener('click', function () {
        var url = box.getAttribute('data-embed-base') + b.getAttribute('data-variant');
        sw.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        box.setAttribute('data-embed', url);
        if (link) link.href = url;
        var f = box.querySelector('iframe');
        if (f) f.src = url; else { var load = box.querySelector('.proto-load'); if (load) load.click(); }
      });
    });
  });
})();

/* Screen bands: rise in when they scroll into view; rails scroll with arrow buttons */
(function () {
  var bands = document.querySelectorAll('.band');
  if (bands.length) {
    if (!('IntersectionObserver' in window)) bands.forEach(function (b) { b.classList.add('is-in'); });
    else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
      }, { threshold: 0.15 });
      bands.forEach(function (b) { io.observe(b); });
    }
  }
  document.querySelectorAll('.band--rail').forEach(function (fig) {
    var rail = fig.querySelector('.rail'), btns = fig.querySelectorAll('.rail-btn');
    if (!rail) return;
    function sync() {
      var max = rail.scrollWidth - rail.clientWidth - 2;
      btns.forEach(function (b) { b.disabled = b.dataset.dir < 0 ? rail.scrollLeft <= 2 : rail.scrollLeft >= max; });
      fig.classList.toggle('rail-static', max <= 0);
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () { rail.scrollBy({ left: b.dataset.dir * rail.clientWidth * 0.8, behavior: 'smooth' }); });
    });
    rail.addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    sync();
  });
})();

/* homepage: underline the menu item for the section in view */
(function () {
  if (!document.querySelector('.hero-portrait') || !('IntersectionObserver' in window)) return;
  var links = {}, order = [];
  document.querySelectorAll('.site-nav a[href^="#"]').forEach(function (a) {
    var id = a.getAttribute('href').slice(1), el = document.getElementById(id);
    if (el) { links[id] = a; order.push(el); }
  });
  var visible = {};
  function mark() {
    var current = null;
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = 'contact';
    else order.forEach(function (el) { if (visible[el.id]) current = el.id; });
    Object.keys(links).forEach(function (id) {
      if (id === current) links[id].setAttribute('aria-current', 'location'); else links[id].removeAttribute('aria-current');
    });
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
    mark();
  }, { rootMargin: '-40% 0px -55% 0px' });
  order.forEach(function (el) { io.observe(el); });
  window.addEventListener('scroll', mark, { passive: true });
})();

/* light, optional feedback: one tap, sent to Google Analytics as an anonymous event, never a pop-up */
(function () {
  function track(name, params) { if (typeof window.gtag === 'function') window.gtag('event', name, params); }
  var page = location.pathname.split('/').pop().replace('.html', '') || 'home';
  document.querySelectorAll('[data-react]').forEach(function (box) {
    var thanks = box.querySelector('.react-thanks');
    var note = box.querySelector('.react-note'), title = document.title.split(' · ')[0];
    if (note) {
      note.href = 'mailto:anvita.sodhi@gmail.com?subject=' + encodeURIComponent('A note about ' + title);
      note.addEventListener('click', function () { track('note_click', { case_study: page }); });
    }
    box.querySelectorAll('[data-r]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (box.classList.contains('is-done')) return;
        box.querySelectorAll('[data-r]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); o.disabled = true; });
        box.classList.add('is-done');
        thanks.textContent = 'Thank you! That helps.';
        track('case_reaction', { case_study: page, reaction: b.dataset.r });
      });
    });
  });
  document.querySelectorAll('[data-stuck]').forEach(function (box) {
    var thanks = box.querySelector('.stuck-thanks');
    box.querySelectorAll('[data-s]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-pressed') === 'true') return;
        b.setAttribute('aria-pressed', 'true');
        thanks.textContent = 'Noted, thank you!';
        track('stuck_with', { item: b.dataset.s });
      });
    });
    var note = box.querySelector('.stuck-note');
    if (note) note.addEventListener('click', function () { track('note_click', {}); });
  });
})();
