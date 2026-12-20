(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  var dataEl = $('galData'); if (!dataEl) return;
  var D = JSON.parse(dataEl.textContent);

  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){ var t = document.querySelector(a.getAttribute('href')); if (!t) return; e.preventDefault(); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -80, duration: 1.6 }); else t.scrollIntoView({ behavior: 'smooth' }); });
  });

  var rg = $('rg'), stage = $('rgStage'), r = 0, v = reduce ? 0 : 0.12, drag = null, visible = true;
  if (rg) {
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ visible = es[0].isIntersecting; }).observe(stage);
    stage.addEventListener('pointerdown', function(e){ drag = { x: e.clientX, t: performance.now() }; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', function(e){ if (!drag) return; var dx = e.clientX - drag.x; drag.x = e.clientX; r += dx * 0.25; v = dx * 0.25; });
    var up = function(){ drag = null; };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    (function loop(){
      if (visible) {
        if (!drag) { v += ((reduce ? 0 : 0.12) - v) * 0.02; r += v; }
        rg.style.setProperty('--r', r.toFixed(2) + 'deg');
      }
      requestAnimationFrame(loop);
    })();
    if (gsap && !reduce) gsap.from('.rg-c', { opacity: 0, scale: 0.6, duration: 1.6, ease: 'expo.out', stagger: 0.05, delay: 0.2 });
  }

  var M = $('glM'), tiles = [].slice.call(M.querySelectorAll('.gi')), filter = 'all';
  tiles.forEach(function(t){
    var vid = t.querySelector('video');
    if (vid) {
      t.addEventListener('pointerenter', function(){ if (!reduce) { var p = vid.play(); if (p && p.catch) p.catch(function(){}); } });
      t.addEventListener('pointerleave', function(){ vid.pause(); });
    }
    t.querySelector('.gi-b').addEventListener('click', function(){ open(+t.dataset.i); });
  });
  function visibleIdx(){ return tiles.filter(function(t){ return !t.classList.contains('out'); }).map(function(t){ return +t.dataset.i; }); }
  document.querySelectorAll('.gl-f button').forEach(function(b){
    b.addEventListener('click', function(){
      filter = b.dataset.f;
      document.querySelectorAll('.gl-f button').forEach(function(x){ x.setAttribute('aria-selected', x === b); });
      var show = tiles.filter(function(t){ return filter === 'all' || t.dataset.cat === filter; });
      var go = function(){
        tiles.forEach(function(t){ t.classList.toggle('out', show.indexOf(t) < 0); });
        if (gsap && !reduce) gsap.fromTo(show, { y: 40, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'expo.out', stagger: 0.03 });
        if (ST) ST.refresh();
      };
      if (gsap && !reduce) gsap.to(tiles.filter(function(t){ return !t.classList.contains('out'); }), { opacity: 0, y: 20, duration: 0.25, ease: 'power2.in', onComplete: go }); else go();
      var sc = S(); if (sc) sc.pulse();
    });
  });
  document.querySelectorAll('.gl-cols button').forEach(function(b){
    b.addEventListener('click', function(){
      document.querySelectorAll('.gl-cols button').forEach(function(x){ x.setAttribute('aria-pressed', x === b); });
      M.classList.toggle('c3', b.dataset.c === '3'); if (ST) ST.refresh();
    });
  });

  var lb = $('lb'), media = $('lbMedia'), cur = 0, list = [], last = null;
  function show(i){
    cur = i; var d = D[list[i]];
    media.innerHTML = d.k === 'vid' ? '<video src="' + d.src + '" poster="' + d.poster + '" controls autoplay loop playsinline></video>' : '<img src="' + d.src + '" alt="' + d.cap.replace(/"/g, '&quot;') + '"' + (d.k === 'prod' ? ' class="lb-p"' : '') + '>';
    $('lbCap').textContent = d.cap; $('lbN').textContent = (i + 1) + ' / ' + list.length;
    var pl = $('lbProd'); pl.hidden = d.k !== 'prod'; if (d.k === 'prod') pl.href = 'description.html?c=' + encodeURIComponent(d.code);
    if (gsap && !reduce) gsap.fromTo(media.firstChild, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'expo.out' });
  }
  function open(i){
    list = visibleIdx(); last = document.activeElement;
    if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
    if (LZ.lenis) LZ.lenis.stop();
    show(Math.max(0, list.indexOf(i)));
  }
  function close(){ if (lb.close) lb.close(); else lb.removeAttribute('open'); }
  lb.addEventListener('close', function(){ media.innerHTML = ''; if (LZ.lenis) LZ.lenis.start(); if (last) try { last.focus({ preventScroll: true }); } catch (e) {} });
  function step(d){ show((cur + d + list.length) % list.length); }
  $('lbPrev').addEventListener('click', function(){ step(-1); });
  $('lbNext').addEventListener('click', function(){ step(1); });
  $('lbX').addEventListener('click', close);
  lb.addEventListener('keydown', function(e){ if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  var sx = null;
  media.addEventListener('touchstart', function(e){ sx = e.touches[0].clientX; }, { passive: true });
  media.addEventListener('touchend', function(e){ if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); sx = null; });
  media.addEventListener('click', function(e){ if (e.target === media) close(); });

  var track = $('reelT');
  if (track && gsap && ST && !reduce) {
    gsap.to(track, { x: function(){ return -(track.scrollWidth - window.innerWidth + Math.max(24, (window.innerWidth - 1280) / 2) * 2); }, ease: 'none', scrollTrigger: { trigger: '.reel', start: 'top top', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true } });
  }
  var rv = [].slice.call(document.querySelectorAll('.fr video'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting && !reduce) { e.target.preload = 'auto'; var p = e.target.play(); if (p && p.catch) p.catch(function(){}); } else e.target.pause(); }); }, { threshold: 0.2 });
    rv.forEach(function(x){ io.observe(x); });
  }

  if (gsap && ST && !reduce) {
    gsap.fromTo(tiles, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.03, scrollTrigger: { trigger: M, start: 'top 88%', once: true } });
  }
})();
