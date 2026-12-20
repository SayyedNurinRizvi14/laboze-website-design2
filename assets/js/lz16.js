(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var dataEl = $('blData'); if (!dataEl) return;
  var A = JSON.parse(dataEl.textContent), cat = 'all', q = '', view = 'grid';
  var G = $('blG'), fl = $('blFloat');

  function hl(t){ t = String(t); if (!q) return esc(t); var i = t.toLowerCase().indexOf(q); if (i < 0) return esc(t); return esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); }
  function list(){
    return A.filter(function(a, i){
      if (i === 0 && cat === 'all' && !q && view === 'grid') return false;
      if (cat !== 'all' && a.c !== cat) return false;
      if (q && (a.t + ' ' + a.x + ' ' + a.c).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
  }
  function render(anim){
    var L = list();
    $('blCount').textContent = L.length + (L.length === 1 ? ' article' : ' articles') + (cat !== 'all' ? ' in ' + cat : '') + (q ? ' matching “' + q + '”' : '');
    G.classList.toggle('is-index', view === 'index');
    G.innerHTML = L.map(function(a){
      var href = 'blogdetails.html?a=' + encodeURIComponent(a.s);
      if (view === 'index') return '<a class="bi2" href="' + href + '" data-img="' + esc(a.img) + '"><span class="mono">' + esc(a.c) + '</span><h3>' + hl(a.t) + '</h3><p>' + hl(a.x) + '</p><span class="bc-m"><b>' + a.r + ' min</b></span></a>';
      return '<a class="bc" href="' + href + '"><span class="bc-img"><img src="' + esc(a.img) + '" alt="" loading="lazy"><span class="bc-c">' + esc(a.c) + '</span></span><span class="bc-b"><h3>' + hl(a.t) + '</h3><p>' + hl(a.x) + '</p><span class="bc-m"><span>Laboze team</span><b>' + a.r + ' min read</b></span></span></a>';
    }).join('');
    $('blEmpty').hidden = L.length > 0;
    if (anim && gsap && !reduce) gsap.fromTo(G.children, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.05 });
    if (view === 'index') bindFloat();
    if (ST) ST.refresh();
  }
  function setCat(c, scroll){
    cat = c;
    document.querySelectorAll('.bl-bar .tabs button').forEach(function(b){ b.setAttribute('aria-selected', b.dataset.c === c); });
    document.querySelectorAll('.cst-n').forEach(function(n){ n.classList.toggle('on', n.dataset.c === c); });
    render(true);
    if (scroll) { var t = $('articles'); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -60, duration: 1.4 }); else t.scrollIntoView({ behavior: 'smooth' }); }
  }
  document.querySelectorAll('.bl-bar .tabs button').forEach(function(b){ b.addEventListener('click', function(){ setCat(b.dataset.c); }); });
  document.querySelectorAll('.cst-n').forEach(function(n){ n.addEventListener('click', function(){ var sc = S(); if (sc) sc.pulse(); setCat(cat === n.dataset.c ? 'all' : n.dataset.c, true); }); });
  document.querySelectorAll('.bl-bar .ap-view button').forEach(function(b){
    b.addEventListener('click', function(){ view = b.dataset.v; document.querySelectorAll('.bl-bar .ap-view button').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); render(true); });
  });
  var tmr, Q = $('blQ');
  Q.addEventListener('input', function(){ clearTimeout(tmr); tmr = setTimeout(function(){ q = Q.value.trim().toLowerCase(); render(true); }, 150); });
  Q.addEventListener('keydown', function(e){ if (e.key === 'Enter') { var t = $('articles'); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -60, duration: 1.2 }); } });
  document.addEventListener('keydown', function(e){ if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') { e.preventDefault(); Q.focus(); } });

  var fx = 0, fy = 0, cx = 0, cy = 0, fOn = false, fineP = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function bindFloat(){
    if (!fineP || reduce) return;
    G.querySelectorAll('.bi2').forEach(function(r){
      r.addEventListener('pointerenter', function(){ fl.querySelector('img').src = r.dataset.img; fl.classList.add('on'); fOn = true; });
      r.addEventListener('pointerleave', function(){ fl.classList.remove('on'); fOn = false; });
    });
  }
  if (fineP && !reduce) {
    window.addEventListener('pointermove', function(e){ fx = e.clientX; fy = e.clientY; }, { passive: true });
    (function loop(){ var px = cx; cx += (fx - cx) * 0.14; cy += (fy - cy) * 0.14; fl.style.transform = 'translate(' + (cx + 40).toFixed(1) + 'px,' + (cy - 100).toFixed(1) + 'px) rotate(' + Math.max(-10, Math.min(10, (cx - px) * 0.5)).toFixed(2) + 'deg) scale(' + (fOn ? 1 : 0.7) + ')'; requestAnimationFrame(loop); })();
  }

  var cv = $('cst'), box = cv && cv.parentNode;
  if (cv) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), t0 = performance.now(), hover = null, vis = true;
    function size(){ var r = box.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; }
    size(); window.addEventListener('resize', size);
    var nodes = [].slice.call(box.querySelectorAll('.cst-n'));
    nodes.forEach(function(n){ n.addEventListener('pointerenter', function(){ hover = n; }); n.addEventListener('pointerleave', function(){ hover = null; }); });
    var dust = []; for (var i = 0; i < 70; i++) dust.push({ a: Math.random() * Math.PI * 2, r: 0.18 + Math.random() * 0.34, s: (Math.random() - 0.5) * 0.002, z: Math.random() });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; }).observe(box);
    function pt(n){ return [parseFloat(n.style.getPropertyValue('--x')) / 100 * W, parseFloat(n.style.getPropertyValue('--y')) / 100 * H]; }
    (function draw(){
      requestAnimationFrame(draw);
      if (!vis) return;
      var t = (performance.now() - t0) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      var c = [W / 2, H / 2], P = nodes.map(pt);
      ctx.lineWidth = 1;
      for (var i = 0; i < P.length; i++) for (var j = i + 1; j < P.length; j++) { ctx.strokeStyle = 'rgba(196,139,255,0.10)'; ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); ctx.stroke(); }
      P.forEach(function(p, i){
        var on = hover === nodes[i] || nodes[i].classList.contains('on');
        var g = ctx.createLinearGradient(c[0], c[1], p[0], p[1]); g.addColorStop(0, 'rgba(163,58,214,' + (on ? 0.9 : 0.45) + ')'); g.addColorStop(1, 'rgba(255,122,61,' + (on ? 0.9 : 0.35) + ')');
        ctx.strokeStyle = g; ctx.lineWidth = on ? 2 : 1.2; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
        for (var k = 0; k < 3; k++) {
          var f = ((reduce ? 0.5 : t * (on ? 0.55 : 0.25)) + k / 3 + i * 0.13) % 1, x = c[0] + (p[0] - c[0]) * f, y = c[1] + (p[1] - c[1]) * f;
          ctx.fillStyle = 'rgba(255,220,200,' + (0.35 + 0.65 * Math.sin(f * Math.PI)) + ')'; ctx.beginPath(); ctx.arc(x, y, on ? 2.6 : 1.8, 0, Math.PI * 2); ctx.fill();
        }
      });
      var R = Math.min(W, H) / 2;
      dust.forEach(function(d){ if (!reduce) d.a += d.s; var x = c[0] + Math.cos(d.a) * d.r * 2 * R, y = c[1] + Math.sin(d.a) * d.r * 2 * R * 0.85; ctx.fillStyle = 'rgba(196,139,255,' + (0.15 + d.z * 0.45) + ')'; ctx.beginPath(); ctx.arc(x, y, 0.6 + d.z * 1.4, 0, Math.PI * 2); ctx.fill(); });
      ctx.strokeStyle = 'rgba(255,255,255,0.06)'; [0.36, 0.48].forEach(function(k){ ctx.beginPath(); ctx.ellipse(c[0], c[1], R * k * 2 * 0.95, R * k * 2 * 0.8, 0, 0, Math.PI * 2); ctx.stroke(); });
    })();
  }

  var nf = $('nlF');
  if (nf) nf.addEventListener('submit', function(e){
    e.preventDefault();
    var em = $('nlE').value.trim(), ts = [].map.call(nf.querySelectorAll('input[name="t"]:checked'), function(i){ return i.value; });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { $('nlOk').textContent = 'Please enter a valid email address.'; $('nlE').setAttribute('aria-invalid', 'true'); $('nlE').focus(); return; }
    if (!ts.length) { $('nlOk').textContent = 'Choose at least one topic.'; return; }
    $('nlE').removeAttribute('aria-invalid');
    put('lz-newsletter', { email: em, topics: ts, date: new Date().toISOString() });
    $('nlOk').textContent = 'You are on the list for ' + ts.join(', ') + '.';
    var sc = S(); if (sc) sc.pulse();
  });

  render(false);
  if (gsap && ST && !reduce) {
    gsap.fromTo('.ft-img img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.ft', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.ft-tx', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.ft', start: 'top 75%', once: true } });
    gsap.fromTo('#blG > *', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: '#blG', start: 'top 88%', once: true } });
    gsap.fromTo('.cst-n', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.2, ease: 'back.out(1.6)', stagger: 0.12, delay: 0.8, clearProps: 'transform' });
    gsap.fromTo('.nl', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.nl', start: 'top 88%', once: true } });
  }
})();
