(function(){
  var PF = {}; try { PF = JSON.parse(localStorage.getItem('lz-prefs')) || {}; } catch (e) {}
  var reduce = PF.motion === 'reduce' || (PF.motion !== 'full' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var dc = document.documentElement.classList;
  if (reduce) dc.add('pf-reduce'); if (PF.calm) dc.add('pf-calm'); if (PF.contrast) dc.add('pf-contrast'); if (PF.particles === false) dc.add('pf-noparticles'); if (PF.links) dc.add('pf-links');
  var gsap = window.gsap, ST = window.ScrollTrigger;
  if (gsap && ST) gsap.registerPlugin(ST);

  var lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new window.Lenis({ duration: 1.15, easing: function(t){ return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
    if (gsap && ST) {
      lenis.on('scroll', ST.update);
      gsap.ticker.add(function(time){ lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }
  if (window.gsap && !gsap.__lzp) {
    gsap.__lzp = 1;
    ['from', 'fromTo'].forEach(function(m){
      var orig = gsap[m];
      gsap[m] = function(t){
        var a = [].slice.call(arguments), v = a[a.length - 1], els;
        try { els = gsap.utils.toArray(t).filter(function(e){ return e && e.style; }); } catch (e) { els = []; }
        if (els.length && v && typeof v === 'object') {
          els.forEach(function(e){ if (!e.dataset.lzTr) { e.dataset.lzTr = '1'; e.style.transition = 'none'; } });
          var oc = v.onComplete;
          v.onComplete = function(){ els.forEach(function(e){ if (e.dataset.lzTr) { delete e.dataset.lzTr; e.style.transition = ''; } }); if (oc) return oc.apply(this, arguments); };
        }
        return orig.apply(gsap, a);
      };
    });
  }
  window.LZ = { lenis: lenis, reduce: reduce };
  window.LZ.reveal = function(sel, trig, from, opt){
    var els = typeof sel === 'string' ? document.querySelectorAll(sel) : sel, box = typeof trig === 'string' ? document.querySelector(trig) : trig;
    if (!els.length || !box || !window.gsap || reduce || !('IntersectionObserver' in window)) return;
    opt = opt || {}; var to = { duration: opt.duration || 0.9, ease: opt.ease || 'expo.out', stagger: opt.stagger || 0.06, clearProps: 'transform,opacity,transition' };
    Object.keys(from).forEach(function(k){ to[k] = k === 'opacity' ? 1 : k === 'scale' || k === 'scaleX' || k === 'scaleY' ? 1 : 0; });
    gsap.set(els, Object.assign({ transition: 'none' }, from));
    var io = new IntersectionObserver(function(es){ if (!es.some(function(e){ return e.isIntersecting; })) return; io.disconnect(); gsap.to(els, to); }, { rootMargin: '0px 0px -10% 0px' });
    io.observe(box);
  };

  var hdr = document.getElementById('hdr');
  var zones = [].slice.call(document.querySelectorAll('[data-hdr]'));
  var lastY = 0;
  function onScroll(){
    var y = window.scrollY || window.pageYOffset;
    if (hdr) {
      hdr.classList.toggle('scrolled', y > 30);
      var probe = 40, theme = 'dark';
      for (var i = 0; i < zones.length; i++) {
        var r = zones[i].getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) { theme = zones[i].getAttribute('data-hdr'); break; }
      }
      hdr.classList.toggle('light', theme === 'light');
      var menuOpen = document.body.classList.contains('menu-open');
      hdr.classList.toggle('hide', !menuOpen && y > 700 && y > lastY + 4);
      if (y < lastY - 4 || y < 700) hdr.classList.remove('hide');
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var burger = document.getElementById('burger'), mnav = document.getElementById('mnav');
  if (burger && mnav) {
    burger.addEventListener('click', function(){
      var open = !mnav.classList.contains('open');
      mnav.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open);
      mnav.setAttribute('aria-hidden', !open);
      hdr.classList.remove('light');
      if (lenis) open ? lenis.stop() : lenis.start();
    });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && mnav.classList.contains('open')) burger.click(); });
  }

  function splitWords(el){
    if (el.dataset.split) return;
    el.dataset.split = '1';
    var walk = function(node){
      [].slice.call(node.childNodes).forEach(function(n){
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function(part){
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var s = document.createElement('span'); s.textContent = part;
            w.appendChild(s); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
  }
  window.LZ.splitWords = splitWords;

  var splits = [].slice.call(document.querySelectorAll('.split'));
  splits.forEach(splitWords);
  var revealEls = [].slice.call(document.querySelectorAll('[data-rv]'));
  function show(el){
    if (el.classList.contains('split')) {
      if (gsap) gsap.to(el.querySelectorAll('.w>span'), { y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.06 });
      else el.querySelectorAll('.w>span').forEach(function(s){ s.style.transform = 'none'; });
    } else {
      el.classList.add('rv-in');
    }
  }
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (!e.isIntersecting) return;
        var el = e.target, sib = el.parentElement ? [].slice.call(el.parentElement.querySelectorAll(':scope > [data-rv]')) : [];
        var idx = Math.max(0, sib.indexOf(el));
        setTimeout(function(){ show(el); }, Math.min(idx, 6) * 90);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    revealEls.concat(splits.filter(function(s){ return !s.closest('.hero'); })).forEach(function(el){ io.observe(el); });
  } else {
    revealEls.concat(splits).forEach(show);
  }

  [].slice.call(document.querySelectorAll('video[data-hover]')).forEach(function(v){
    var host = v.closest('a,article,div') || v;
    var play = function(){ v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function(){}); };
    if (window.matchMedia('(hover: hover)').matches) {
      host.addEventListener('mouseenter', play);
      host.addEventListener('mouseleave', function(){ v.pause(); });
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function(es){ es.forEach(function(e){ e.isIntersecting ? play() : v.pause(); }); }, { threshold: 0.5 }).observe(v);
    }
  });

  try {
    var list = JSON.parse(localStorage.getItem('lz-enquiry') || '[]');
    var dot = document.getElementById('enqCount');
    if (dot && list.length) { dot.textContent = list.length; dot.style.display = 'block'; }
  } catch (e) {}

  var yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
