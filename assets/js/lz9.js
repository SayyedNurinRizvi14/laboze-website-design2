(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  var dataEl = document.getElementById('prodData'); if (!dataEl) return;
  var P = JSON.parse(dataEl.textContent).map(function(p, i){
    var txt = (p.name + ' ' + p.spec.map(function(s){ return s.join(' '); }).join(' '));
    p.order = i;
    p.fam = /Shaker/.test(p.name) ? 'Shaker' : /Stirrer/.test(p.name) ? 'Stirrer' : 'Ultrasonic';
    p.famName = { Shaker: 'Laboratory Shaker', Stirrer: 'Stirrer', Ultrasonic: 'Ultrasonic Cleaner' }[p.fam];
    p.fn = { heat: /hotplate|heating|heater/i.test(txt), temp: /temperature/i.test(txt), digital: /digital|lcd|led/i.test(txt) };
    p.hay = (txt + ' ' + p.code).toLowerCase();
    return p;
  });
  var EKEY = 'lz-enquiry', CKEY = 'lz-compare';
  var listEl = document.getElementById('apList'), countEl = document.getElementById('apCount'), chips = document.getElementById('apChips'), empty = document.getElementById('apEmpty');
  var q = document.getElementById('apQ'), sortEl = document.getElementById('apSort');
  var st = { q: '', fam: [], fn: [], sort: 'feat', view: 'grid' };
  var FNL = { heat: 'Heating', temp: 'Temperature control', digital: 'Digital control' };

  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k){ try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function keyOf(p){ return p.name + ' ' + p.code; }
  function byCode(c){ return P.filter(function(p){ return p.code === c; })[0]; }

  function results(){
    var r = P.filter(function(p){
      if (st.q && p.hay.indexOf(st.q) < 0) return false;
      if (st.fam.length && st.fam.indexOf(p.fam) < 0) return false;
      for (var i = 0; i < st.fn.length; i++) if (!p.fn[st.fn[i]]) return false;
      return true;
    });
    r.sort(function(a, b){
      if (st.sort === 'az') return a.name.localeCompare(b.name);
      if (st.sort === 'za') return b.name.localeCompare(a.name);
      if (st.sort === 'code') return a.code.localeCompare(b.code);
      return a.order - b.order;
    });
    return r;
  }

  function card(p, enq, cmp){
    var inE = enq.indexOf(keyOf(p)) >= 0, inC = cmp.indexOf(p.code) >= 0;
    return '<article class="pc ap-c" data-c="' + esc(p.code) + '">' +
      '<div class="pc-img ap-img"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy" width="600" height="600">' +
      '<span class="ap-tag mono">' + esc(p.famName) + '</span>' +
      '<button type="button" class="ap-qv" data-a="qv" aria-label="Quick view ' + esc(p.name) + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><span>Quick view</span></button></div>' +
      '<div class="pc-b"><p class="mono">' + esc(p.code) + '</p><h3><a href="description.html?c=' + encodeURIComponent(p.code) + '">' + esc(p.name) + '</a></h3>' +
      '<ul>' + p.spec.map(function(s){ return '<li><span>' + esc(s[0]) + '</span><b>' + esc(s[1]) + '</b></li>'; }).join('') + '</ul>' +
      '<label class="ap-cmp"><input type="checkbox" data-a="cmp"' + (inC ? ' checked' : '') + '><span class="ck-b"></span>Compare</label>' +
      '<div class="pc-a"><button type="button" class="pc-q' + (inE ? ' on' : '') + '" data-a="enq" aria-pressed="' + inE + '">' + (inE ? 'In enquiry' : 'Add to enquiry') + '</button><a class="pc-c" href="description.html?c=' + encodeURIComponent(p.code) + '">Details</a></div></div></article>';
  }

  function render(anim){
    var r = results(), enq = get(EKEY), cmp = get(CKEY);
    countEl.textContent = r.length + (r.length === 1 ? ' product' : ' products');
    listEl.classList.toggle('is-list', st.view === 'list');
    listEl.innerHTML = r.map(function(p){ return card(p, enq, cmp); }).join('');
    empty.hidden = r.length > 0;
    var c = [];
    if (st.q) c.push(['q', '', '“' + st.q + '”']);
    st.fam.forEach(function(f){ c.push(['fam', f, P.filter(function(p){ return p.fam === f; })[0].famName + 's']); });
    st.fn.forEach(function(f){ c.push(['fn', f, FNL[f]]); });
    chips.innerHTML = c.map(function(x){ return '<button type="button" class="chip" data-t="' + x[0] + '" data-v="' + esc(x[1]) + '">' + esc(x[2]) + '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'; }).join('');
    if (anim && gsap && !reduce) gsap.fromTo(listEl.children, { y: 50, opacity: 0, rotateX: -10 }, { y: 0, opacity: 1, rotateX: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05 });
    tilt(); tray();
  }

  function tilt(){
    if (reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    listEl.querySelectorAll('.ap-c').forEach(function(c){
      c.addEventListener('pointermove', function(e){
        if (listEl.classList.contains('is-list')) return;
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = 'perspective(900px) rotateY(' + (x * 8).toFixed(2) + 'deg) rotateX(' + (-y * 8).toFixed(2) + 'deg) translateY(-6px)';
        c.style.setProperty('--mx', ((x + 0.5) * 100).toFixed(1) + '%'); c.style.setProperty('--my', ((y + 0.5) * 100).toFixed(1) + '%');
      });
      c.addEventListener('pointerleave', function(){ c.style.transform = ''; });
    });
  }

  function badge(n){ var b = document.getElementById('enqCount'); if (b) b.textContent = n || ''; }
  function toggleEnq(p){
    var l = get(EKEY), k = keyOf(p), added = l.indexOf(k) < 0;
    if (added) l.push(k); else l = l.filter(function(x){ return x !== k; });
    put(EKEY, l); badge(l.length);
    if (added) { var sc = S(); if (sc) sc.pulse(); }
    return added;
  }

  function tray(){
    var t = document.getElementById('cmpTray'), items = document.getElementById('cmpItems'), cmp = get(CKEY).filter(byCode);
    t.hidden = !cmp.length;
    items.innerHTML = cmp.map(function(c){ var p = byCode(c); return '<span class="cmp-it"><img src="' + esc(p.img) + '" alt=""><b>' + esc(p.code) + '</b><button type="button" data-rm="' + esc(c) + '" aria-label="Remove ' + esc(p.name) + ' from comparison">&times;</button></span>'; }).join('') +
      (cmp.length < 3 ? '<span class="cmp-slot">' + (3 - cmp.length) + ' more</span>' : '');
    var go = document.getElementById('cmpGo');
    go.classList.toggle('dis', cmp.length < 2);
    go.setAttribute('aria-disabled', cmp.length < 2 ? 'true' : 'false');
  }
  document.getElementById('cmpItems').addEventListener('click', function(e){
    var b = e.target.closest('[data-rm]'); if (!b) return;
    put(CKEY, get(CKEY).filter(function(x){ return x !== b.dataset.rm; })); render(false);
  });
  document.getElementById('cmpClear').addEventListener('click', function(){ put(CKEY, []); render(false); });
  document.getElementById('cmpGo').addEventListener('click', function(e){ if (get(CKEY).length < 2) { e.preventDefault(); e.stopPropagation(); } }, true);

  var qv = document.getElementById('qv'), qvAdd = document.getElementById('qvAdd'), qvP = null, lastFocus = null;
  function openQV(p){
    qvP = p; lastFocus = document.activeElement;
    document.getElementById('qvImg').src = p.img; document.getElementById('qvImg').alt = p.name;
    document.getElementById('qvC').textContent = p.code;
    document.getElementById('qvT').textContent = p.name;
    document.getElementById('qvF').textContent = p.famName;
    var qm = document.getElementById('qvMore'); if (qm) qm.href = 'description.html?c=' + encodeURIComponent(p.code);
    document.getElementById('qvS').innerHTML = p.spec.map(function(s){ return '<li><span>' + esc(s[0]) + '</span><b>' + esc(s[1]) + '</b></li>'; }).join('');
    var inE = get(EKEY).indexOf(keyOf(p)) >= 0; qvAdd.textContent = inE ? 'In enquiry' : 'Add to enquiry';
    if (qv.showModal) qv.showModal(); else qv.setAttribute('open', '');
    if (LZ.lenis) LZ.lenis.stop();
    if (gsap && !reduce) gsap.fromTo('.qv-in', { y: 40, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: 'expo.out' });
  }
  function closeQV(){ if (qv.close) qv.close(); else qv.removeAttribute('open'); }
  qv.addEventListener('close', function(){ if (LZ.lenis) LZ.lenis.start(); if (lastFocus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {} });
  document.getElementById('qvX').addEventListener('click', closeQV);
  qv.addEventListener('click', function(e){ if (e.target === qv) closeQV(); });
  qvAdd.addEventListener('click', function(){ if (!qvP) return; var a = toggleEnq(qvP); qvAdd.textContent = a ? 'In enquiry' : 'Add to enquiry'; render(false); });

  listEl.addEventListener('click', function(e){
    var el = e.target.closest('[data-a]'); if (!el) return;
    var p = byCode(el.closest('.ap-c').dataset.c);
    if (el.dataset.a === 'qv') openQV(p);
    if (el.dataset.a === 'enq') { var a = toggleEnq(p); el.classList.toggle('on', a); el.setAttribute('aria-pressed', a); el.textContent = a ? 'In enquiry' : 'Add to enquiry'; }
  });
  listEl.addEventListener('change', function(e){
    if (!e.target.matches('[data-a="cmp"]')) return;
    var c = e.target.closest('.ap-c').dataset.c, l = get(CKEY);
    if (e.target.checked) { if (l.length >= 3) { e.target.checked = false; var t = document.getElementById('cmpTray'); if (gsap && !reduce) gsap.fromTo(t, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1,.3)' }); return; } l.push(c); }
    else l = l.filter(function(x){ return x !== c; });
    put(CKEY, l); tray();
  });

  var tmr;
  q.addEventListener('input', function(){ clearTimeout(tmr); tmr = setTimeout(function(){ st.q = q.value.trim().toLowerCase(); render(true); }, 160); });
  sortEl.addEventListener('change', function(){ st.sort = sortEl.value; render(true); });
  document.querySelectorAll('.ap-fs input').forEach(function(i){
    i.addEventListener('change', function(){
      st.fam = [].map.call(document.querySelectorAll('input[name="fam"]:checked'), function(x){ return x.value; });
      st.fn = [].map.call(document.querySelectorAll('input[name="fn"]:checked'), function(x){ return x.value; });
      render(true);
    });
  });
  function reset(){
    st.q = ''; st.fam = []; st.fn = []; q.value = '';
    document.querySelectorAll('.ap-fs input').forEach(function(i){ i.checked = false; });
    render(true);
  }
  document.getElementById('apReset').addEventListener('click', reset);
  document.getElementById('apEmptyReset').addEventListener('click', reset);
  chips.addEventListener('click', function(e){
    var b = e.target.closest('.chip'); if (!b) return;
    if (b.dataset.t === 'q') { st.q = ''; q.value = ''; }
    else { var inp = document.querySelector('input[name="' + b.dataset.t + '"][value="' + b.dataset.v + '"]'); if (inp) inp.checked = false; st[b.dataset.t] = st[b.dataset.t].filter(function(x){ return x !== b.dataset.v; }); }
    render(true);
  });
  document.querySelectorAll('.ap-view button').forEach(function(b){
    b.addEventListener('click', function(){
      st.view = b.dataset.v;
      document.querySelectorAll('.ap-view button').forEach(function(x){ x.setAttribute('aria-pressed', x === b); });
      render(true);
    });
  });
  var side = document.querySelector('.ap-side');
  document.getElementById('apFbtn').addEventListener('click', function(){ side.classList.toggle('open'); });
  document.getElementById('apDone').addEventListener('click', function(){ side.classList.remove('open'); });
  document.querySelectorAll('[data-jf]').forEach(function(a){
    a.addEventListener('click', function(e){
      e.preventDefault();
      document.querySelectorAll('input[name="fam"]').forEach(function(i){ i.checked = i.value === a.dataset.jf; });
      st.fam = [a.dataset.jf]; render(true);
      var t = document.getElementById('catalogue');
      if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -20, duration: 1.6 }); else t.scrollIntoView({ behavior: 'smooth' });
    });
  });

  badge(get(EKEY).length);
  render(false);
  if (gsap && ST && !reduce) {
    if (window.innerWidth > 960) gsap.from('.ap-side', { x: -60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.ap-grid', start: 'top 80%' } });
    gsap.from('#apList > *', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: '#apList', start: 'top 85%' } });
  }
})();
