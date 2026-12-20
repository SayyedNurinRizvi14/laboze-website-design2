(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var gate = document.getElementById('gate'), cnt = document.getElementById('gCnt'), gbar = document.getElementById('gBar'), btn = document.getElementById('gateOpen');
  if (gate && gate.classList.contains('is-loading')) {
    var t0 = performance.now(), ready = false, shown = 0, MIN = reduce ? 0 : 1900;
    Promise.all([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      new Promise(function(r){ if (document.readyState === 'complete') r(); else window.addEventListener('load', r); })
    ]).then(function(){ ready = true; });
    setTimeout(function(){ ready = true; }, 6000);
    (function tick(){
      var el = performance.now() - t0, cap = ready ? 100 : 88, target = Math.min(cap, (el / Math.max(MIN, 1)) * 100);
      shown += (target - shown) * 0.12;
      if (ready && el >= MIN && shown > 99.4) shown = 100;
      var v = Math.floor(shown);
      cnt.textContent = String(v).padStart(3, '0');
      gbar.style.transform = 'scaleX(' + (shown / 100).toFixed(3) + ')';
      if (v >= 100) {
        gate.classList.remove('is-loading'); gate.classList.add('is-ready');
        try { btn.focus({ preventScroll: true }); } catch (e) {}
        return;
      }
      requestAnimationFrame(tick);
    })();
  }

  if (fine && !reduce) {
    var drag = null;
    var blocked = 'a,button,input,label,select,textarea,.pc,.fcard,.glass,.tabs,.seg,.bl,.ring3d,.scan-stage,.gate';
    window.addEventListener('pointerdown', function(e){
      if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest(blocked)) return;
      drag = { x: e.clientX, y: e.clientY, moved: 0, lx: e.clientX };
      document.body.classList.add('is-drag');
    });
    window.addEventListener('pointermove', function(e){
      if (!drag) return;
      var dx = e.clientX - drag.lx; drag.lx = e.clientX; drag.moved += Math.abs(dx);
      var sc = S(); if (sc) sc.spinBy(dx * 0.0016);
    }, { passive: true });
    window.addEventListener('pointerup', function(){
      if (!drag) return;
      if (drag.moved < 6) { var sc = S(); if (sc) sc.pulse(); snd.pulse(); }
      drag = null; document.body.classList.remove('is-drag');
    });
  } else {
    document.addEventListener('click', function(e){
      if (e.target.closest('a,button,input,label,.pc,.fcard,.glass,.seg,.bl,.gate')) return;
      var sc = S(); if (sc) sc.pulse();
    });
  }

  if (fine && !reduce) {
    document.querySelectorAll('.btn, .g-open, .snd').forEach(function(el){
      var str = el.classList.contains('g-open') ? 0.35 : 0.25;
      el.addEventListener('pointermove', function(e){
        var r = el.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
        el.style.transform = 'translate(' + (x * str).toFixed(1) + 'px,' + (y * str).toFixed(1) + 'px)';
        var ic = el.querySelector('.ic'); if (ic) ic.style.transform = 'translate(' + (x * 0.15).toFixed(1) + 'px,' + (y * 0.15).toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', function(){ el.style.transform = ''; var ic = el.querySelector('.ic'); if (ic) ic.style.transform = ''; });
    });
  }

  var kins = [].slice.call(document.querySelectorAll('[data-kin]'));
  kins.forEach(function(k){
    var txt = k.textContent; k.setAttribute('aria-label', txt); k.textContent = '';
    txt.split('').forEach(function(c){ var s = document.createElement('span'); s.className = 'kc'; s.setAttribute('aria-hidden', 'true'); s.textContent = c === ' ' ? ' ' : c; k.appendChild(s); });
  });
  if (fine && !reduce && kins.length) {
    var chars = [].slice.call(document.querySelectorAll('.kc')), mx = -9999, my = -9999, dirty = true;
    window.addEventListener('pointermove', function(e){ mx = e.clientX; my = e.clientY; dirty = true; }, { passive: true });
    window.addEventListener('scroll', function(){ dirty = true; }, { passive: true });
    (function loop(){
      if (dirty) {
        dirty = false;
        chars.forEach(function(c){
          var r = c.getBoundingClientRect();
          if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
          var dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2), d = Math.sqrt(dx * dx + dy * dy);
          var k = Math.max(0, 1 - d / 320), w = Math.round(500 - 380 * k);
          c.style.fontVariationSettings = '"wght" ' + w;
          c.style.transform = 'translateY(' + (-k * 10).toFixed(1) + 'px) scaleY(' + (1 + k * 0.12).toFixed(3) + ')';
          c.style.color = k > 0.05 ? 'rgba(' + Math.round(255 - 60 * k) + ',' + Math.round(255 - 140 * k) + ',255,1)' : '';
        });
      }
      requestAnimationFrame(loop);
    })();
  }

  var snd = (function(){
    var ctx = null, master = null, on = false, nodes = [];
    function build(){
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = 0.7; lp.connect(master);
      [[55, 'sine', 0.5], [82.41, 'triangle', 0.16], [110.6, 'sine', 0.22], [164.8, 'sine', 0.07]].forEach(function(o){
        var osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = o[1]; osc.frequency.value = o[0]; g.gain.value = o[2];
        osc.connect(g); g.connect(lp); osc.start(); nodes.push(osc);
      });
      var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.06; lg.gain.value = 380; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
      return true;
    }
    function blip(f, dur, vol){
      if (!on || !ctx) return;
      var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.5, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
    }
    return {
      toggle: function(){
        if (!ctx && !build()) return false;
        if (ctx.state === 'suspended') ctx.resume();
        on = !on;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(on ? 0.07 : 0, ctx.currentTime, 0.6);
        return on;
      },
      tick: function(){ blip(1320, 0.05, 0.02); },
      pulse: function(){ blip(220, 0.5, 0.06); },
      chord: function(){ blip(660, 0.3, 0.03); setTimeout(function(){ blip(990, 0.4, 0.025); }, 90); }
    };
  })();
  var sb = document.getElementById('snd');
  if (sb) sb.addEventListener('click', function(){
    var on = snd.toggle();
    sb.setAttribute('aria-pressed', on ? 'true' : 'false');
    sb.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
    sb.classList.toggle('on', !!on);
    sb.querySelector('.snd-t').textContent = on ? 'Sound on' : 'Sound off';
  });
  if (fine) document.addEventListener('pointerover', function(e){ var t = e.target.closest('a,button'); if (t && t !== snd.last) { snd.last = t; snd.tick(); } });
  var openBtn = document.getElementById('gateOpen'); if (openBtn) openBtn.addEventListener('click', function(){ snd.chord(); });

  var kd = document.getElementById('kitData'), grid = document.getElementById('blGrid');
  if (kd && grid) {
    var KIT = JSON.parse(kd.textContent), cur = 'research', sel = {};
    var list = document.getElementById('blList'), nEl = document.getElementById('blN'), go = document.getElementById('blGo'), ok = document.getElementById('blOk');
    var segs = [].slice.call(document.querySelectorAll('.seg button'));
    function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function render(anim){
      var items = KIT[cur];
      grid.innerHTML = items.map(function(it, i){
        var on = sel[cur][i];
        return '<button type="button" class="bi' + (on ? ' on' : '') + '" data-i="' + i + '" aria-pressed="' + on + '">' +
          '<span class="bi-img"><img src="' + esc(it.img) + '" alt="" loading="lazy"></span>' +
          '<span class="bi-t"><span class="mono">' + esc(it.code) + '</span><b>' + esc(it.name) + '</b><small>' + esc(it.spec) + '</small></span>' +
          '<span class="bi-ck" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button>';
      }).join('');
      if (anim && gsap && !reduce) gsap.fromTo(grid.children, { y: 40, opacity: 0, rotateX: -20 }, { y: 0, opacity: 1, rotateX: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06 });
      summary();
    }
    function summary(){
      var items = KIT[cur], picked = items.filter(function(it, i){ return sel[cur][i]; });
      nEl.textContent = picked.length;
      list.innerHTML = picked.map(function(it){ return '<li><span>' + esc(it.name) + '</span><em class="mono">' + esc(it.code) + '</em></li>'; }).join('') || '<li class="empty">Select at least one instrument</li>';
      go.disabled = !picked.length; ok.textContent = '';
    }
    Object.keys(KIT).forEach(function(k){ sel[k] = KIT[k].map(function(){ return true; }); });
    grid.addEventListener('click', function(e){
      var b = e.target.closest('.bi'); if (!b) return;
      var i = +b.dataset.i; sel[cur][i] = !sel[cur][i];
      b.classList.toggle('on', sel[cur][i]); b.setAttribute('aria-pressed', sel[cur][i]);
      snd.tick(); summary();
    });
    segs.forEach(function(s){
      s.addEventListener('click', function(){
        cur = s.dataset.k;
        segs.forEach(function(x){ x.setAttribute('aria-selected', x === s); });
        render(true); var sc = S(); if (sc) sc.pulse();
      });
    });
    go.addEventListener('click', function(){
      var picked = KIT[cur].filter(function(it, i){ return sel[cur][i]; });
      try {
        var l = JSON.parse(localStorage.getItem('lz-enquiry') || '[]');
        picked.forEach(function(it){ var n = it.name + ' ' + it.code; if (l.indexOf(n) < 0) l.push(n); });
        localStorage.setItem('lz-enquiry', JSON.stringify(l));
      } catch (e) {}
      ok.innerHTML = picked.length + ' instruments added. <a href="addtocart.html">View enquiry list</a>';
      snd.chord(); var sc = S(); if (sc) sc.pulse();
      if (gsap && !reduce) gsap.fromTo(ok, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out' });
    });
    render(false);
  }

  var ftr = document.querySelector('.ftr');
  if (ftr && 'IntersectionObserver' in window) new IntersectionObserver(function(es){ document.body.classList.toggle('at-end', es[0].isIntersecting); }, { threshold: 0.05 }).observe(ftr);

  if (gate) gate.addEventListener('keydown', function(e){
    if (e.key !== 'Tab' || !document.body.classList.contains('is-gated')) return;
    e.preventDefault(); try { btn.focus(); } catch (x) {}
  });

  var pt = document.getElementById('pt');
  if (pt) {
    document.addEventListener('click', function(e){
      var a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || /^(mailto|tel|https?):/i.test(href) || !/\.html(\?|#|$)/.test(href)) return;
      if (reduce || !gsap) return;
      e.preventDefault();
      pt.classList.add('on');
      gsap.fromTo(pt, { clipPath: 'circle(0% at ' + e.clientX + 'px ' + e.clientY + 'px)' }, { clipPath: 'circle(150% at ' + e.clientX + 'px ' + e.clientY + 'px)', duration: 0.8, ease: 'expo.inOut', onComplete: function(){ window.location.href = href; } });
    });
    window.addEventListener('pageshow', function(){ if (pt.classList.contains('on') && gsap) gsap.to(pt, { opacity: 0, duration: 0.5, onComplete: function(){ pt.classList.remove('on'); pt.style.opacity = ''; } }); });
  }
})();
