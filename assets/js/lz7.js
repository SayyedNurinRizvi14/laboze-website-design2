(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  var KEY = 'lz-enquiry', QKEY = 'lz-enquiry-qty';
  var dataEl = document.getElementById('prodData'); if (!dataEl) return;
  var P = JSON.parse(dataEl.textContent);
  var byCode = {}; P.forEach(function(p){ byCode[p.code] = p; });
  var list = document.getElementById('eqList'), empty = document.getElementById('eqEmpty'), count = document.getElementById('eqCount');
  var clearBtn = document.getElementById('eqClear'), sug = document.getElementById('sugG');
  var S = function(){ return window.LZ4 && window.LZ4.scene; };

  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load(){ try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function loadQ(){ try { return JSON.parse(localStorage.getItem(QKEY) || '{}'); } catch (e) { return {}; } }
  function save(l, q){ try { localStorage.setItem(KEY, JSON.stringify(l)); if (q) localStorage.setItem(QKEY, JSON.stringify(q)); } catch (e) {} }
  function codeOf(entry){ var m = String(entry).match(/([A-Z]{2,}-\d{3})\s*$/); return m ? m[1] : null; }
  function keyOf(p){ return p.name + ' ' + p.code; }

  function render(anim){
    var l = load(), q = loadQ();
    count.textContent = l.length + (l.length === 1 ? ' item' : ' items');
    var badge = document.getElementById('enqCount'); if (badge) badge.textContent = l.length || '';
    empty.hidden = l.length > 0; clearBtn.hidden = !l.length;
    list.innerHTML = l.map(function(entry, i){
      var p = byCode[codeOf(entry)] || { name: entry, code: '', img: '', spec: [] };
      var qty = q[entry] || 1;
      return '<li class="eq-it glass" data-k="' + esc(entry) + '">' +
        '<span class="eq-img">' + (p.img ? '<img src="' + esc(p.img) + '" alt="">' : '') + '</span>' +
        '<div class="eq-tx"><span class="mono">' + esc(p.code || 'Item ' + (i + 1)) + '</span><h3>' + esc(p.name) + '</h3>' +
        (p.spec[0] ? '<p>' + esc(p.spec[0][0]) + ': ' + esc(p.spec[0][1]) + '</p>' : '') + '</div>' +
        '<div class="qty" role="group" aria-label="Quantity for ' + esc(p.name) + '"><button type="button" data-a="-" aria-label="Decrease">&minus;</button><output>' + qty + '</output><button type="button" data-a="+" aria-label="Increase">+</button></div>' +
        '<button type="button" class="eq-rm" data-a="x" aria-label="Remove ' + esc(p.name) + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button></li>';
    }).join('');
    if (anim && gsap && !reduce) gsap.fromTo(list.children, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.06 });
    renderSug();
  }

  list.addEventListener('click', function(e){
    var b = e.target.closest('button[data-a]'); if (!b) return;
    var li = b.closest('.eq-it'), k = li.dataset.k, l = load(), q = loadQ();
    if (b.dataset.a === 'x') {
      var go = function(){ l = l.filter(function(x){ return x !== k; }); delete q[k]; save(l, q); render(false); };
      if (gsap && !reduce) gsap.to(li, { x: 60, opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0, marginBottom: 0, duration: 0.5, ease: 'power3.in', onComplete: go }); else go();
      return;
    }
    var v = (q[k] || 1) + (b.dataset.a === '+' ? 1 : -1); v = Math.max(1, Math.min(99, v));
    q[k] = v; save(l, q); li.querySelector('output').textContent = v;
  });
  clearBtn.addEventListener('click', function(){ save([], {}); render(false); });

  var filter = 'all';
  function renderSug(){
    var l = load();
    var items = P.filter(function(p){ return filter === 'all' || p.name.indexOf(filter) >= 0; });
    sug.innerHTML = items.map(function(p){
      var inL = l.indexOf(keyOf(p)) >= 0;
      return '<article class="sg glass" data-tilt><span class="sg-img"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy"></span>' +
        '<span class="mono">' + esc(p.code) + '</span><h3>' + esc(p.name) + '</h3>' +
        '<button type="button" class="sg-add' + (inL ? ' on' : '') + '" data-c="' + esc(p.code) + '" aria-pressed="' + inL + '">' + (inL ? 'Added' : 'Add to list') + '</button></article>';
    }).join('');
  }
  sug.addEventListener('click', function(e){
    var b = e.target.closest('.sg-add'); if (!b) return;
    var p = byCode[b.dataset.c], k = keyOf(p), l = load(), q = loadQ();
    if (l.indexOf(k) >= 0) { l = l.filter(function(x){ return x !== k; }); delete q[k]; }
    else { l.push(k); var sc = S(); if (sc) sc.pulse(); }
    save(l, q); render(true);
  });
  document.querySelectorAll('.eq-sug .tabs button').forEach(function(t){
    t.addEventListener('click', function(){
      filter = t.dataset.f;
      document.querySelectorAll('.eq-sug .tabs button').forEach(function(x){ x.setAttribute('aria-selected', x === t); });
      renderSug();
      if (gsap && !reduce) gsap.fromTo(sug.children, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.04 });
    });
  });

  var form = document.getElementById('eqForm'), err = document.getElementById('eqErr');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var l = load(), f = form.elements, bad = [];
    [f.name, f.email].forEach(function(i){ i.removeAttribute('aria-invalid'); });
    if (!f.name.value.trim()) bad.push(f.name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) bad.push(f.email);
    if (!l.length) { err.textContent = 'Add at least one instrument to your list first.'; return; }
    if (bad.length) { bad.forEach(function(i){ i.setAttribute('aria-invalid', 'true'); }); err.textContent = 'Please enter your name and a valid email address.'; bad[0].focus(); return; }
    err.textContent = '';
    var ref = 'LBZ-' + Date.now().toString(36).toUpperCase().slice(-6);
    var rec = { ref: ref, items: l, qty: loadQ(), name: f.name.value.trim(), org: f.org.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(), lab: f.lab.value, notes: f.notes.value.trim(), date: new Date().toISOString() };
    try { var h = JSON.parse(localStorage.getItem('lz-enquiry-history') || '[]'); h.unshift(rec); localStorage.setItem('lz-enquiry-history', JSON.stringify(h.slice(0, 20))); localStorage.setItem('lz-last-enquiry', JSON.stringify(rec)); } catch (x) {}
    save([], {});
    var box = form.parentNode;
    box.innerHTML = '<div class="eq-done"><span class="eq-tick"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><p class="mono">Reference ' + esc(ref) + '</p><h2>Enquiry ready</h2><p>Thank you, ' + esc(rec.name) + '. Your list of ' + l.length + ' instrument' + (l.length === 1 ? '' : 's') + ' has been prepared for our team.</p><a class="btn ghost" href="index.html">Back to home</a></div>';
    var sc = S(); if (sc) sc.pulse();
    render(false);
    if (gsap && !reduce) gsap.from(box.querySelector('.eq-done'), { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out' });
  });

  render(false);
})();
