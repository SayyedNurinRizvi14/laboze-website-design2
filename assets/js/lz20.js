(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('adToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  function go(el, off){ if (LZ.lenis) LZ.lenis.scrollTo(el, { offset: off == null ? -110 : off, duration: 1.2 }); else el.scrollIntoView({ behavior: 'smooth' }); }
  var dataEl = $('faData'); if (!dataEl) return;
  var Q = JSON.parse(dataEl.textContent), byId = {}; Q.forEach(function(q){ byId[q.id] = q; });
  var items = $$('.fa-i');

  var STOP = { a: 1, an: 1, the: 1, i: 1, do: 1, does: 1, is: 1, are: 1, to: 1, of: 1, for: 1, my: 1, can: 1, how: 1, what: 1, you: 1, your: 1, in: 1, on: 1, and: 1, or: 1, me: 1, it: 1, with: 1, we: 1, be: 1 };
  function words(t){ return String(t).toLowerCase().split(/[^a-z0-9]+/).filter(function(w){ return w.length > 1 && !STOP[w]; }); }
  function stem(w){ var st = w.replace(/(ing|ed|es|s)$/, ''); return st.length < 3 ? w : st; }
  function idf(st){ var df = Q.filter(function(q){ return (q.q + ' ' + q.k + ' ' + q.a).toLowerCase().indexOf(st) > -1; }).length; return Math.log((Q.length + 1) / (df + 0.5)); }
  function score(q, ws){
    var title = q.q.toLowerCase(), kw = q.k.toLowerCase(), body = q.a.toLowerCase(), s = 0;
    ws.forEach(function(w){ var st = stem(w), wt = idf(st); if (title.indexOf(st) > -1) s += 3 * wt; else if (kw.indexOf(st) > -1) s += 2.5 * wt; else if (body.indexOf(st) > -1) s += wt; });
    return s;
  }
  function find(t, n){ var ws = words(t); if (!ws.length) return []; return Q.map(function(q){ return [q, score(q, ws)]; }).filter(function(x){ return x[1] > 0; }).sort(function(a, b){ return b[1] - a[1]; }).slice(0, n || 6).map(function(x){ return x[0]; }); }
  function hl(t, ws){ t = esc(t); ws.forEach(function(w){ if (w.length < 3) return; t = t.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return t; }

  var views = get('lz-faq-views', {});
  function openQ(id, flash){
    var d = $(id); if (!d) return;
    d.hidden = false; d.closest('.fa-grp').hidden = false; d.open = true;
    views[id] = (views[id] || 0) + 1; put('lz-faq-views', views);
    go(d);
    if (flash) { d.classList.remove('flash'); void d.offsetWidth; d.classList.add('flash'); }
    history.replaceState(null, '', '#' + id);
  }
  items.forEach(function(d){ d.addEventListener('toggle', function(){ if (d.open) { views[d.id] = (views[d.id] || 0) + 1; put('lz-faq-views', views); } if (ST) ST.refresh(); }); });

  var inp = $('faQ'), res = $('faRes'), combo = $('faCombo'), sel = -1, cur = [];
  function renderRes(){
    var t = inp.value.trim(), ws = words(t);
    cur = find(t, 6); sel = -1;
    if (!t) { res.hidden = true; combo.setAttribute('aria-expanded', 'false'); filterList(''); return; }
    res.innerHTML = cur.length ? cur.map(function(q, i){ return '<li role="option" id="fr' + i + '" data-id="' + q.id + '" aria-selected="false">' + hl(q.q, ws) + '<small>' + esc(q.a) + '</small></li>'; }).join('') : '<li class="empty" role="option" aria-disabled="true">No match yet. Try another word, or ask the team below.</li>';
    res.hidden = false; combo.setAttribute('aria-expanded', 'true');
    filterList(t);
  }
  function filterList(t){
    var ws = words(t), any = false;
    items.forEach(function(d){
      var q = byId[d.id], show = !ws.length || score(q, ws) > 0;
      d.hidden = !show; if (show) any = true;
      d.querySelector('.fa-q').innerHTML = ws.length && show ? hl(q.q, ws) : esc(q.q);
    });
    $$('.fa-grp').forEach(function(g){ g.hidden = !$$('.fa-i', g).some(function(d){ return !d.hidden; }); });
    $('faNone').hidden = any;
    if (ST) ST.refresh();
  }
  var tmr;
  inp.addEventListener('input', function(){ clearTimeout(tmr); tmr = setTimeout(renderRes, 120); });
  inp.addEventListener('keydown', function(e){
    var lis = $$('li[data-id]', res);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!lis.length) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + lis.length) % lis.length; lis.forEach(function(l, i){ l.setAttribute('aria-selected', i === sel); }); inp.setAttribute('aria-activedescendant', 'fr' + sel); }
    if (e.key === 'Enter') { e.preventDefault(); var id = sel > -1 ? lis[sel].dataset.id : (lis[0] && lis[0].dataset.id); if (id) { res.hidden = true; openQ(id, true); } else go($('answers')); }
    if (e.key === 'Escape') { res.hidden = true; combo.setAttribute('aria-expanded', 'false'); }
  });
  res.addEventListener('mousedown', function(e){ var li = e.target.closest('li[data-id]'); if (li) { e.preventDefault(); res.hidden = true; openQ(li.dataset.id, true); } });
  inp.addEventListener('blur', function(){ setTimeout(function(){ res.hidden = true; combo.setAttribute('aria-expanded', 'false'); }, 150); });
  inp.addEventListener('focus', function(){ if (inp.value.trim()) renderRes(); });
  document.addEventListener('keydown', function(e){ if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); inp.focus(); } });

  var popIds = Object.keys(views).sort(function(a, b){ return views[b] - views[a]; }).filter(function(id){ return byId[id]; });
  ['how-to-get-price', 'delivery', 'warranty', 'which-shaker', 'share-with-team'].forEach(function(id){ if (popIds.indexOf(id) < 0) popIds.push(id); });
  $('faPop').insertAdjacentHTML('beforeend', popIds.slice(0, 4).map(function(id){ var t = byId[id].q.replace(/\?$/, ''); return '<button type="button" data-id="' + id + '">' + esc(t.length > 34 ? t.slice(0, 32) + '…' : t) + '</button>'; }).join(''));
  $('faPop').addEventListener('click', function(e){ var b = e.target.closest('button[data-id]'); if (b) openQ(b.dataset.id, true); });

  var rail = $$('#faRail a');
  rail.forEach(function(a){ a.addEventListener('click', function(e){ e.preventDefault(); go($('g-' + a.dataset.c)); }); });
  function spy(){ var on = null; $$('.fa-grp').forEach(function(g){ if (!g.hidden && g.getBoundingClientRect().top < innerHeight * 0.4) on = g.dataset.c; }); rail.forEach(function(a){ a.classList.toggle('on', a.dataset.c === on); }); }
  if (LZ.lenis) LZ.lenis.on('scroll', spy); addEventListener('scroll', spy, { passive: true });
  $('faAll').addEventListener('click', function(){ var open = this.textContent === 'Expand all'; items.forEach(function(d){ if (!d.hidden) d.open = open; }); this.textContent = open ? 'Collapse all' : 'Expand all'; if (ST) ST.refresh(); });

  var votes = get('lz-faq-votes', {});
  items.forEach(function(d){
    var v = votes[d.id];
    $$('[data-v]', d).forEach(function(b){ b.setAttribute('aria-pressed', v === b.dataset.v); });
    d.querySelector('.fa-tools').addEventListener('click', function(e){
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.v) { votes[d.id] = b.dataset.v; put('lz-faq-votes', votes); $$('[data-v]', d).forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); toast(b.dataset.v === 'y' ? 'Glad it helped' : 'Thanks. Ask the team below for more detail.'); if (b.dataset.v === 'n') { $('faAq').value = byId[d.id].q + ' '; } }
      var url = location.href.split('#')[0] + '#' + d.id;
      if (b.dataset.a === 'link') { if (navigator.clipboard) navigator.clipboard.writeText(url).then(function(){ toast('Link to this answer copied'); }); }
      if (b.dataset.a === 'mail') location.href = 'mailto:?subject=' + encodeURIComponent(byId[d.id].q) + '&body=' + encodeURIComponent(byId[d.id].a + '\n\n' + url);
    });
  });

  var orb = $('faOrb'), oc = $('faOrbC');
  if (orb) {
    var N = Q.length, pts = [], tags = [];
    Q.forEach(function(q, i){
      var y = 1 - (i + 0.5) / N * 2, r = Math.sqrt(1 - y * y), th = Math.PI * (3 - Math.sqrt(5)) * i;
      pts.push([Math.cos(th) * r, y, Math.sin(th) * r]);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'fa-tag'; b.textContent = q.q.replace(/\?$/, '');
      b.addEventListener('click', function(){ if (!moved) openQ(q.id, true); });
      oc.appendChild(b); tags.push(b);
    });
    var ax = 0.3, ay = 0, vx = 0, vy = reduce ? 0 : 0.0035, drag = null, moved = false, vis = true, hover = false;
    orb.addEventListener('pointerdown', function(e){ drag = [e.clientX, e.clientY]; moved = false; });
    addEventListener('pointermove', function(e){ if (!drag) return; var dx = e.clientX - drag[0], dy = e.clientY - drag[1]; if (Math.abs(dx) + Math.abs(dy) > 4) moved = true; vy = dx * 0.0009; vx = -dy * 0.0009; drag = [e.clientX, e.clientY]; });
    addEventListener('pointerup', function(){ drag = null; setTimeout(function(){ moved = false; }, 50); });
    orb.addEventListener('pointerenter', function(){ hover = true; }); orb.addEventListener('pointerleave', function(){ hover = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; }).observe(orb);
    (function loop(){
      requestAnimationFrame(loop); if (!vis) return;
      var R = orb.clientWidth * 0.44;
      if (!drag) { vy += ((hover ? 0.0008 : 0.0035) * (reduce ? 0 : 1) - vy) * 0.03; vx *= 0.95; }
      ay += vy; ax += vx; ax = Math.max(-1, Math.min(1, ax));
      var ca = Math.cos(ay), sa = Math.sin(ay), cb = Math.cos(ax), sb = Math.sin(ax);
      pts.forEach(function(p, i){
        var x = p[0] * ca + p[2] * sa, z = -p[0] * sa + p[2] * ca, y = p[1] * cb - z * sb; z = p[1] * sb + z * cb;
        var sc = 0.62 + (z + 1) * 0.26, t = tags[i];
        t.style.transform = 'translate(-50%,-50%) translate(' + (x * R).toFixed(1) + 'px,' + (y * R).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
        t.style.opacity = (0.18 + (z + 1) * 0.41).toFixed(3); t.style.zIndex = Math.round((z + 1) * 50);
        t.tabIndex = z > -0.2 ? 0 : -1; t.style.pointerEvents = z > -0.3 ? 'auto' : 'none';
      });
    })();
  }

  var F = $('faF'), aq = $('faAq'), sug = $('faSug'), t2;
  aq.addEventListener('input', function(){ clearTimeout(t2); t2 = setTimeout(function(){
    var m = find(aq.value, 3); sug.hidden = !m.length || aq.value.trim().length < 6;
    sug.querySelector('ul').innerHTML = m.map(function(q){ return '<li><a href="#' + q.id + '" data-id="' + q.id + '">' + esc(q.q) + '</a></li>'; }).join('');
  }, 200); });
  sug.addEventListener('click', function(e){ var a = e.target.closest('a[data-id]'); if (a) { e.preventDefault(); openQ(a.dataset.id, true); } });
  F.addEventListener('submit', function(e){
    e.preventDefault();
    var f = F.elements, bad = [];
    [f.q, f.name, f.email].forEach(function(i){ i.removeAttribute('aria-invalid'); });
    if (f.q.value.trim().length < 8) bad.push(f.q);
    if (!f.name.value.trim()) bad.push(f.name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) bad.push(f.email);
    if (bad.length) { bad.forEach(function(i){ i.setAttribute('aria-invalid', 'true'); }); $('faErr').textContent = bad[0] === f.q ? 'Please write your question in a few words.' : 'Please add your name and a valid email so we can reply.'; bad[0].focus(); return; }
    var ref = 'LBZ-' + Date.now().toString(36).toUpperCase().slice(-6);
    var h = get('lz-messages', []); h.unshift({ ref: ref, topic: 'FAQ question', name: f.name.value.trim(), email: f.email.value.trim(), msg: f.q.value.trim(), date: new Date().toISOString() }); put('lz-messages', h.slice(0, 20));
    F.hidden = true; $('faOk').hidden = false;
    $('faOkP').textContent = 'Thank you, ' + f.name.value.trim().split(' ')[0] + '. Reference ' + ref + '. Your question has been prepared for our team, and a copy is saved on this device.';
    $('faOk').focus({ preventScroll: true });
    var sc = S(); if (sc) sc.pulse();
    if (gsap && !reduce) gsap.from('#faOk > *', { y: 24, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08 });
  });

  if (location.hash && byId[location.hash.slice(1)]) setTimeout(function(){ openQ(location.hash.slice(1), true); }, 900);
  if (gsap && ST && !reduce) {
    gsap.from('.fa-orb', { scale: 0.7, opacity: 0, duration: 1.8, ease: 'expo.out', delay: 0.4 });
    $$('.fa-grp').forEach(function(g){ gsap.fromTo($$('h2, .fa-i', g), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.05, clearProps: 'transform,opacity', scrollTrigger: { trigger: g, start: 'top 88%', once: true } }); });
    gsap.fromTo('.fa-ph figure', { y: 80, opacity: 0, rotate: function(i){ return [-6, 5, -3][i]; } }, { y: 0, opacity: 1, rotate: 0, duration: 1.4, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.fa-ph', start: 'top 85%', once: true } });
    $$('.fa-ph figure').forEach(function(f, i){ gsap.to(f, { yPercent: [-8, 10, -14][i], ease: 'none', scrollTrigger: { trigger: '.fa-ask', start: 'top bottom', end: 'bottom top', scrub: true } }); });
  }
  spy();
})();
