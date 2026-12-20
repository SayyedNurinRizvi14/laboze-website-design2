(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  var gate = document.getElementById('gate'), openBtn = document.getElementById('gateOpen');
  var body = document.body, opened = false;
  if (LZ.lenis) LZ.lenis.stop();

  function heroIn(){
    if (!gsap || reduce) { document.querySelectorAll('.rv-h,.rv-w').forEach(function(e){ e.style.opacity = 1; e.style.transform = 'none'; }); return; }
    var tl = gsap.timeline();
    tl.to('#hero .hero-t .rv-w', { y: 0, duration: 1.6, ease: 'expo.out', stagger: 0.12 }, 0)
      .to('#hero .rv-h', { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 }, 0.35);
  }
  function toTop(){ window.scrollTo(0, 0); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; if (LZ.lenis) { try { LZ.lenis.resize && LZ.lenis.resize(); LZ.lenis.scrollTo(0, { immediate: true, force: true }); } catch (e) {} } }
  window.addEventListener('load', function(){ if (!opened) toTop(); });
  window.addEventListener('pageshow', function(e){ if (!opened || e.persisted) { toTop(); requestAnimationFrame(toTop); } });
  window.addEventListener('scroll', function(){ if (body.classList.contains('is-gated') && window.scrollY > 0) window.scrollTo(0, 0); }, { passive: true });
  function finish(){
    toTop();
    body.classList.remove('is-gated');
    if (gate && gate.parentNode) gate.parentNode.removeChild(gate);
    if (LZ.lenis) LZ.lenis.start();
    toTop(); requestAnimationFrame(toTop);
    if (ST) ST.refresh();
    var hs = null; try { hs = sessionStorage.getItem('lz-hash'); if (hs && /^#[A-Za-z][\w-]*$/.test(hs)) sessionStorage.removeItem('lz-hash'); else hs = null; } catch (e) {}
    var tg = null; try { tg = hs && document.querySelector(hs); } catch (e) {}
    if (tg) setTimeout(function(){ if (LZ.lenis) LZ.lenis.scrollTo(tg, { offset: -80, duration: 2 }); else tg.scrollIntoView({ behavior: 'smooth' }); }, 400);
  }
  function openLab(){
    if (opened || (gate && gate.classList.contains('is-loading') && !reduce)) return; opened = true; toTop();
    var sc = S();
    if (!gsap || reduce) { if (sc) sc.gather(1); heroIn(); finish(); return; }
    if (!gate) { var g0 = { v: 0 }; gsap.to(g0, { v: 1, duration: 2.4, ease: 'power2.out', onUpdate: function(){ var s = S(); if (s) s.gather(g0.v); } }); heroIn(); finish(); return; }
    gate.classList.add('is-open');
    var g = { v: 0 };
    var tl = gsap.timeline({ onComplete: finish });
    tl.to(openBtn, { scale: 0.6, opacity: 0, duration: 0.6, ease: 'power3.in' }, 0)
      .to('.g-tl,.g-l', { x: -80, opacity: 0, duration: 0.9, ease: 'power3.in', stagger: 0.05 }, 0)
      .to('.g-tr,.g-r,.g-br', { x: 80, opacity: 0, duration: 0.9, ease: 'power3.in', stagger: 0.05 }, 0)
      .to('.g-bl', { y: 30, opacity: 0, duration: 0.6 }, 0)
      .to('.gate-frame', { scale: 1.08, opacity: 0, duration: 1.4, ease: 'power2.inOut' }, 0.2)
      .to(g, { v: 1, duration: 2.8, ease: 'power2.inOut', onUpdate: function(){ var s = S(); if (s) s.gather(g.v); } }, 0.15)
      .to(gate, { backgroundColor: 'rgba(6,3,11,0)', duration: 1 }, 0.4)
      .add(function(){ toTop(); body.classList.remove('is-gated'); heroIn(); }, 1.6);
  }
  if (openBtn) {
    openBtn.addEventListener('click', openLab);
    gate.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLab(); } });
    setTimeout(function(){ try { openBtn.focus({ preventScroll: true }); } catch (e) {} }, 300);
  }
  if (reduce || !gate) { if (gate) gate.classList.remove('is-loading'); openLab(); }
  window.LZ4 = window.LZ4 || {}; window.LZ4.openLab = openLab;
  var skip = document.querySelector('.skip');
  if (skip) skip.addEventListener('click', openLab);

  var secs = [].slice.call(document.querySelectorAll('.sc[data-s], section[data-s]')), holds = [];
  function measure(){
    var vh = window.innerHeight, y0 = window.scrollY;
    holds = secs.map(function(el){
      var r = el.getBoundingClientRect(), top = r.top + y0, bot = r.bottom + y0;
      var a = top - vh * 0.35, b = Math.max(a, bot - vh * 0.75);
      return { a: a, b: b, s: +el.dataset.s, d: +(el.dataset.dim || 1), x: +(el.dataset.dx || 0), el: el };
    });
  }
  function mapScroll(){
    if (!holds.length) return;
    var y = window.scrollY, v = holds[0].s, d = holds[0].d, dx = holds[0].x, idx = 0;
    for (var i = 0; i < holds.length; i++) {
      var h = holds[i];
      if (y >= h.a && y <= h.b) { v = h.s; d = h.d; dx = h.x; idx = i; break; }
      var n = holds[i + 1];
      if (n && y > h.b && y < n.a) {
        var t = (y - h.b) / (n.a - h.b); t = t * t * (3 - 2 * t);
        v = h.s + (n.s - h.s) * t; d = h.d + (n.d - h.d) * t; dx = h.x + (n.x - h.x) * t; idx = t < 0.5 ? i : i + 1; break;
      }
      if (!n && y > h.b) { v = h.s; d = h.d; dx = h.x; idx = i; }
    }
    var sc = S(); if (sc) { sc.setTarget(v); sc.setDim(d); if (sc.setShift) sc.setShift(window.innerWidth > 820 ? dx : 0); }
    var ch = document.getElementById('hudCh'), nn = document.getElementById('hudN'), bar = document.getElementById('hudBar');
    var lbl = holds[idx].el.dataset.ch, num = String(idx + 1).padStart(2, '0');
    if (ch && ch.textContent !== lbl) ch.textContent = lbl;
    if (nn && nn.textContent !== num) nn.textContent = num;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ')';
  }
  window.addEventListener('resize', function(){ measure(); mapScroll(); });
  window.addEventListener('load', function(){ measure(); mapScroll(); });
  window.addEventListener('scroll', mapScroll, { passive: true });
  measure(); mapScroll();
  if (ST) ST.addEventListener('refresh', function(){ measure(); mapScroll(); });

  var mt = document.getElementById('maniT');
  if (mt) {
    var words = mt.textContent.trim().split(/\s+/);
    mt.innerHTML = words.map(function(w){ return '<span class="w">' + w + '</span>'; }).join(' ');
    var ws = [].slice.call(mt.querySelectorAll('.w'));
    if (gsap && ST && !reduce) {
      ST.create({ trigger: mt, start: 'top 80%', end: 'bottom 40%', scrub: true, onUpdate: function(self){
        var k = Math.round(self.progress * ws.length);
        ws.forEach(function(w, i){ w.classList.toggle('on', i < k); });
      } });
    } else ws.forEach(function(w){ w.classList.add('on'); });
  }

  if (gsap && ST && !reduce) {
    if (document.querySelector('.hero-in')) gsap.to('.hero-in', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.utils.toArray('.big, .lead, .sec-h .tabs, .bench-txt .mono, .cta-in > *').forEach(function(el){
      gsap.from(el, { y: 60, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    if (document.querySelector('.fcard')) gsap.from('.fcard', { x: window.innerWidth > 820 ? 120 : 0, y: window.innerWidth > 820 ? 0 : 60, rotateY: window.innerWidth > 820 ? -25 : 0, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.bench-cards', start: 'top 80%' } });
    if (document.querySelector('.ppanels')) gsap.from('.ppanel.on .pc', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.ppanels', start: 'top 82%' } });

    if (document.querySelector('.scan')) {
    var stl = gsap.timeline({ scrollTrigger: { trigger: '.scan', start: 'top top', end: 'bottom bottom', scrub: 0.8 } });
    stl.fromTo('.scan-img', { scale: 0.86, rotate: -4 }, { scale: 1, rotate: 0, duration: 1 }, 0)
       .fromTo('.scan-line', { top: '10%', opacity: 0 }, { top: '88%', opacity: 1, duration: 2.4, ease: 'none' }, 0.2)
       .to('.scan-line', { opacity: 0, duration: 0.3 }, 2.6)
       .fromTo('.co0', { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.5 }, 0.7)
       .fromTo('.co1', { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.5 }, 1.4)
       .fromTo('.co2', { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.5 }, 2.1)
       .to({}, { duration: 0.6 });
    }

    var track = document.getElementById('procTrack');
    if (track) {
      gsap.to(track, { x: function(){ return -(track.scrollWidth - window.innerWidth + Math.max(24, (window.innerWidth - 1280) / 2) * 2); }, ease: 'none', scrollTrigger: { trigger: '.proc', start: 'top top', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true } });
      if (document.querySelector('.proc')) gsap.from('.pcard', { rotateY: -40, z: -200, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.proc', start: 'top 60%' } });
    }
  }

  var ring = document.getElementById('ring3d');
  if (ring) {
    var inner = document.createElement('div'); inner.className = 'ring-in';
    inner.style.cssText = 'position:absolute;inset:0;transform-style:preserve-3d';
    var tiles = [].slice.call(ring.querySelectorAll('.rt'));
    tiles.forEach(function(t){ inner.appendChild(t); });
    ring.appendChild(inner);
    function place(){
      var w = ring.offsetWidth, R = Math.round(w / (2 * Math.tan(Math.PI / tiles.length)) + 40);
      tiles.forEach(function(t, i){ t.style.transform = 'rotateY(' + (i * 360 / tiles.length) + 'deg) translateZ(' + R + 'px)'; });
      inner.style.transformOrigin = '50% 50% 0';
    }
    place(); window.addEventListener('resize', place);
    if (gsap && ST && !reduce) {
      gsap.fromTo(inner, { rotateY: 20, rotateX: -6 }, { rotateY: -320, rotateX: 4, ease: 'none', scrollTrigger: { trigger: '.team', start: 'top bottom', end: 'bottom top', scrub: 1 } });
    }
    var vids = tiles.map(function(t){ return t.querySelector('video'); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){
      es.forEach(function(e){ vids.forEach(function(v){ if (e.isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function(){}); } else v.pause(); }); });
    }, { threshold: 0.05 }).observe(document.getElementById('team'));
  }

  var tabs = [].slice.call(document.querySelectorAll('.tabs button')), panels = [].slice.call(document.querySelectorAll('.ppanel'));
  tabs.forEach(function(b){
    b.addEventListener('click', function(){
      var i = +b.dataset.t;
      tabs.forEach(function(x){ x.setAttribute('aria-selected', x === b); });
      panels.forEach(function(p){
        var on = +p.dataset.p === i; p.classList.toggle('on', on);
        if (on && gsap && !reduce) gsap.fromTo(p.children, { y: 50, opacity: 0, rotateX: -12 }, { y: 0, opacity: 1, rotateX: 0, duration: 1, ease: 'expo.out', stagger: 0.07 });
      });
      if (ST) ST.refresh();
    });
  });

  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduce) {
    document.querySelectorAll('[data-tilt]').forEach(function(c){
      c.addEventListener('pointermove', function(e){
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = 'perspective(900px) rotateY(' + (x * 10).toFixed(2) + 'deg) rotateX(' + (-y * 10).toFixed(2) + 'deg) translateY(-6px)';
        c.style.setProperty('--mx', ((x + 0.5) * 100).toFixed(1) + '%'); c.style.setProperty('--my', ((y + 0.5) * 100).toFixed(1) + '%');
      });
      c.addEventListener('pointerleave', function(){ c.style.transform = ''; });
    });
    var fcs = [].slice.call(document.querySelectorAll('.fcard'));
    window.addEventListener('pointermove', function(e){
      var x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      fcs.forEach(function(c){ var d = +c.dataset.depth; c.style.transform = 'translate3d(' + (x * d * 10).toFixed(1) + 'px,' + (y * d * 8).toFixed(1) + 'px,0) rotateY(' + (x * 8).toFixed(1) + 'deg)'; });
    }, { passive: true });

    var cur = document.querySelector('.cur'), cd = cur && cur.querySelector('.cur-d'), cr = cur && cur.querySelector('.cur-r');
    if (cur) {
      var px = -100, py = -100, rx = -100, ry = -100;
      window.addEventListener('pointermove', function(e){ px = e.clientX; py = e.clientY; }, { passive: true });
      (function loop(){ rx += (px - rx) * 0.16; ry += (py - ry) * 0.16; cd.style.transform = 'translate(' + px + 'px,' + py + 'px) translate(-50%,-50%)'; cr.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)'; requestAnimationFrame(loop); })();
      document.addEventListener('pointerover', function(e){ cur.classList.toggle('hov', !!e.target.closest('a,button,[data-tilt]')); });
    }
  }

  var key = 'lz-enquiry';
  document.querySelectorAll('[data-quote]').forEach(function(a){
    a.addEventListener('click', function(){
      try { var l = JSON.parse(localStorage.getItem(key) || '[]'); if (l.indexOf(a.dataset.quote) < 0) l.push(a.dataset.quote); localStorage.setItem(key, JSON.stringify(l)); } catch (e) {}
    });
  });
})();
