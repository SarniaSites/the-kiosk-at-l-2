/* The Kiosk at L'Ancresse — site behaviour (vanilla JS, no libraries) */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var SVGNS = 'http://www.w3.org/2000/svg';

  /* ===== Header: shrink on scroll, active section, mobile menu ===== */
  var header = $('[data-header]');
  var bar = $('[data-mobile-bar]');
  var hero = $('.hero');
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    if (bar && hero) bar.classList.toggle('is-visible', y > hero.offsetHeight * 0.6);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var toggle = $('[data-menu-toggle]');
  var mnav = $('[data-mobile-nav]');
  function closeMenu() { mnav.hidden = true; toggle.setAttribute('aria-expanded', 'false'); }
  toggle.addEventListener('click', function () {
    var open = mnav.hidden;
    mnav.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) header.classList.add('is-scrolled'); else onScroll();
  });
  $$('a', mnav).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mnav.hidden) { closeMenu(); toggle.focus(); } });

  var navLinks = $$('.nav-link');
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['menu', 'kiosk', 'parties', 'find'].forEach(function (id) { var el = document.getElementById(id); if (el) secIO.observe(el); });
  }

  /* ===== Hero: the sun travels the day's arc from 11:00 to 16:30, once ===== */
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  $$('[data-arc-sun]').forEach(function (sun) {
    var path = document.getElementById(sun.getAttribute('data-arc-sun'));
    if (!path || !path.getTotalLength) return;
    var len = path.getTotalLength();
    // stop at the 16:30 tick (the second tick in the same svg)
    var tick = sun.parentNode.querySelectorAll('.arc-tick circle')[1];
    var tx = +tick.getAttribute('cx'), ty = +tick.getAttribute('cy'), best = 0, bestD = Infinity;
    for (var i = 0; i <= 200; i++) {
      var pt = path.getPointAtLength(len * i / 200), d = (pt.x - tx) * (pt.x - tx) + (pt.y - ty) * (pt.y - ty);
      if (d < bestD) { bestD = d; best = i / 200; }
    }
    function place(f) { var p = path.getPointAtLength(len * f); sun.setAttribute('cx', p.x); sun.setAttribute('cy', p.y); }
    path.style.strokeDashoffset = '0';
    if (reduce) { place(best); return; }
    var start = null, dur = 2200, delay = 350;
    function frame(ts) {
      if (start === null) start = ts;
      var t = Math.min(Math.max((ts - start - delay) / dur, 0), 1);
      place(best * ease(t));
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });

  // a touch of depth on desktop: the photo drifts against the cursor
  var heroImg = $('[data-parallax]');
  if (finePointer && !reduce && heroImg && hero) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      heroImg.style.transform = 'scale(1.04) translate(' + (-x * 10).toFixed(1) + 'px,' + (-y * 6).toFixed(1) + 'px)';
    });
    heroImg.style.transition = 'transform .6s cubic-bezier(.2,.7,.2,1)';
  }

  /* ===== Menu: drag the sun along the day to change what's shown ===== */
  var dial = $('[data-sundial]');
  if (dial) {
    var svg = $('svg', dial), sunEl = $('[data-sundial-sun]', dial), fill = $('[data-sundial-fill]', dial), stopsG = $('[data-sundial-stops]', dial);
    var tabs = $$('[role="tab"]', dial), panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var STOPS = [0.12, 0.38, 0.62, 0.88];
    var CX = 200, CY = 200, R = 170;
    var skies = [[238, 246, 242], [230, 243, 245], [246, 242, 224], [253, 240, 204]]; // morning mint → clear blue → warm → afternoon sun
    fill.setAttribute('pathLength', '1');
    fill.style.strokeDasharray = '1 1';
    var stopEls = STOPS.map(function (p, i) {
      var a = Math.PI * (1 - p), c = document.createElementNS(SVGNS, 'circle');
      c.setAttribute('cx', CX + R * Math.cos(a)); c.setAttribute('cy', CY - R * Math.sin(a)); c.setAttribute('r', 7);
      c.setAttribute('class', 'sundial-stop');
      c.addEventListener('click', function () { select(i, true); });
      stopsG.appendChild(c);
      return c;
    });
    var current = 0, pos = STOPS[0], anim = null;
    function mix(p) {
      var seg = Math.min(Math.floor(p * 3), 2), t = p * 3 - seg, a = skies[seg], b = skies[seg + 1];
      return 'rgb(' + a.map(function (v, k) { return Math.round(v + (b[k] - v) * t); }).join(',') + ')';
    }
    function setPos(p) {
      pos = Math.min(Math.max(p, 0), 1);
      var a = Math.PI * (1 - pos);
      sunEl.setAttribute('cx', CX + R * Math.cos(a)); sunEl.setAttribute('cy', CY - R * Math.sin(a));
      fill.style.strokeDashoffset = String(1 - pos);
      doc.style.setProperty('--sky', mix(pos));
      var near = 0, nd = 2;
      STOPS.forEach(function (s, i) { var d = Math.abs(s - pos); if (d < nd) { nd = d; near = i; } });
      stopEls.forEach(function (c, i) { c.classList.toggle('is-on', STOPS[i] <= pos + 0.001); });
      if (near !== current) show(near);
    }
    function show(i) {
      current = i;
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on; panels[k].classList.toggle('is-active', on);
      });
    }
    function animateTo(p) {
      if (anim) cancelAnimationFrame(anim);
      if (reduce) { setPos(p); return; }
      var from = pos, st = null;
      function f(ts) { if (st === null) st = ts; var t = Math.min((ts - st) / 550, 1); setPos(from + (p - from) * ease(t)); if (t < 1) anim = requestAnimationFrame(f); }
      anim = requestAnimationFrame(f);
    }
    function select(i, focusTab) { show(i); animateTo(STOPS[i]); if (focusTab) tabs[i].focus({ preventScroll: true }); }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = (i + 1) % tabs.length;
        if (k === 'ArrowLeft' || k === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length;
        if (k === 'Home') n = 0; if (k === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); select(n, true); }
      });
    });
    // dragging the sun
    function pFromEvent(e) {
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var loc = pt.matrixTransform(svg.getScreenCTM().inverse());
      var ang = Math.atan2(CY - Math.min(loc.y, CY), loc.x - CX);
      return 1 - ang / Math.PI;
    }
    var dragging = false;
    svg.addEventListener('pointerdown', function (e) {
      dragging = true; svg.setPointerCapture(e.pointerId);
      if (anim) cancelAnimationFrame(anim);
      setPos(pFromEvent(e));
    });
    svg.addEventListener('pointermove', function (e) { if (dragging) setPos(pFromEvent(e)); });
    function end() { if (!dragging) return; dragging = false; animateTo(STOPS[current]); }
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    setPos(STOPS[0]);
  }

  /* ===== Bunting along the parties section ===== */
  var bG = $('[data-bunting]'), bLine = $('.bunting-line');
  function drawBunting() {
    if (!bG || !bLine || !bLine.getTotalLength) return;
    var svgB = bLine.ownerSVGElement, W = Math.max(svgB.clientWidth, 320);
    svgB.setAttribute('viewBox', '0 0 ' + W + ' 120');
    svgB.setAttribute('preserveAspectRatio', 'xMidYMin meet');
    bLine.setAttribute('d', 'M-10 18 Q ' + (W * 0.25) + ' 92 ' + (W * 0.5) + ' 30 T ' + (W + 10) + ' 26');
    while (bG.firstChild) bG.removeChild(bG.firstChild);
    var colours = ['#12343d', '#8dc5b7', '#ffffff', '#058caf', '#b3203a', '#5c9e8e'];
    var L = bLine.getTotalLength(), n = Math.round(L / 56);
    for (var k = 1; k < n; k++) {
      var p1 = bLine.getPointAtLength(L * k / n - 14), p2 = bLine.getPointAtLength(L * k / n + 14);
      var mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2 + 30;
      var tri = document.createElementNS(SVGNS, 'path');
      tri.setAttribute('d', 'M' + p1.x + ' ' + p1.y + 'L' + p2.x + ' ' + p2.y + 'L' + mx + ' ' + my + 'Z');
      tri.setAttribute('fill', colours[k % colours.length]);
      tri.setAttribute('class', 'flag');
      tri.style.setProperty('--t', (2.6 + Math.random() * 1.8).toFixed(2) + 's');
      tri.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's';
      bG.appendChild(tri);
    }
  }
  drawBunting();
  var bw = window.innerWidth;
  window.addEventListener('resize', function () { if (Math.abs(window.innerWidth - bw) > 40) { bw = window.innerWidth; drawBunting(); } });

  /* ===== Ambient loops pause offscreen; reveals; the sun sets at the end ===== */
  if ('IntersectionObserver' in window) {
    var pauseIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('paused', !en.isIntersecting); });
    });
    $$('.board-marquee, .parties-section').forEach(function (el) { pauseIO.observe(el); });

    var revIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); revIO.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('[data-reveal]').forEach(function (el) { revIO.observe(el); });

    var setSun = $('[data-setting-sun]');
    if (setSun) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var h = en.target.offsetHeight;
          setSun.style.setProperty('--set', en.isIntersecting ? Math.round(h * 0.3) + 'px' : '0px');
        });
      }, { threshold: 0.6 }).observe(setSun.parentNode);
    }
  } else {
    $$('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ===== Lightbox for the photo wall ===== */
  var lb = $('[data-lb]');
  var pins = $$('[data-lightbox]');
  if (lb && pins.length) {
    var lbImg = $('[data-lb-img]', lb), lbCap = $('[data-lb-cap]', lb), idx = 0, lastFocus = null;
    var items = pins.map(function (b) {
      var img = $('img', b);
      return { src: img.getAttribute('src').replace('-sm.webp', '.webp'), alt: img.alt, cap: $('.pin-cap', b).textContent };
    });
    function render() { var it = items[idx]; lbImg.src = it.src; lbImg.alt = it.alt; lbCap.textContent = it.cap; lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = ''; }
    function openLb(i) { idx = i; lastFocus = document.activeElement; render(); lb.hidden = false; document.body.style.overflow = 'hidden'; $('[data-lb-close]', lb).focus(); }
    function closeLb() { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
    function step(d) { idx = (idx + d + items.length) % items.length; render(); }
    pins.forEach(function (b, i) { b.addEventListener('click', function () { openLb(i); }); });
    $('[data-lb-close]', lb).addEventListener('click', closeLb);
    $('[data-lb-prev]', lb).addEventListener('click', function () { step(-1); });
    $('[data-lb-next]', lb).addEventListener('click', function () { step(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'Tab') { // keep focus inside
        var f = $$('button', lb), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1); sx = null; });
  }

  /* ===== Enquiry form: inline validation and a sending state ===== */
  var form = $('[data-form]');
  if (form) {
    var fields = $$('.field', form);
    function check(field) {
      var input = $('input, select, textarea', field);
      var ok = input.checkValidity() && input.value.trim() !== '';
      field.classList.toggle('is-invalid', !ok);
      field.classList.toggle('is-valid', ok);
      input.setAttribute('aria-invalid', String(!ok));
      return ok;
    }
    fields.forEach(function (field) {
      var input = $('input, select, textarea', field), err = $('[data-error]', field);
      err.id = input.id + '-err'; input.setAttribute('aria-describedby', err.id);
      input.addEventListener('blur', function () { if (input.value) check(field); });
      input.addEventListener('input', function () { if (field.classList.contains('is-invalid')) check(field); });
      input.addEventListener('change', function () { if (field.classList.contains('is-invalid')) check(field); });
    });
    form.addEventListener('submit', function (e) {
      var bad = fields.filter(function (f) { return !check(f); });
      if (bad.length) { e.preventDefault(); $('input, select, textarea', bad[0]).focus(); return; }
      var btn = $('[data-submit]', form);
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>Sending</span>';
    });
  }
})();
