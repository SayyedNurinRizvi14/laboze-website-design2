(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('adToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  var F = $('qsF'); if (!F) return;
  var P = JSON.parse($('prodData').textContent), byCode = {}; P.forEach(function(p){ byCode[p.code] = p; });
  var KEY = 'lz-enquiry', QKEY = 'lz-enquiry-qty', DK = 'lz-checkout-draft';
  function codeOf(e){ var m = String(e).match(/([A-Z]{2,}-\d{3})\s*$/); return m ? m[1] : null; }
  var list = get(KEY, []), qty = get(QKEY, {}), D = get(DK, {});
  D.purpose = D.purpose || {}; D.cc = D.cc || []; D.extra = D.extra || [];
  if (!D.ref) D.ref = 'LBZ-' + Date.now().toString(36).toUpperCase().slice(-6);

  var HSH = location.hash; if (!HSH) { try { HSH = sessionStorage.getItem('lz-hash') || ''; if (HSH.indexOf('#d=') === 0) sessionStorage.removeItem('lz-hash'); } catch (e) { HSH = ''; } }
  var shared = HSH.indexOf('#d=') === 0;
  if (shared) {
    try {
      var o = JSON.parse(decodeURIComponent(escape(atob(HSH.slice(3)))));
      D = Object.assign(D, o.d || {}); D.purpose = D.purpose || {}; D.cc = D.cc || []; D.extra = D.extra || [];
      (o.l || []).forEach(function(e){ if (list.indexOf(e) < 0) list.push(e); });
      Object.assign(qty, o.q || {});
      history.replaceState(null, '', location.pathname + location.search);
      setTimeout(function(){ toast('Opened a request shared by your team'); }, 900);
    } catch (e) {}
  }
  function saveAll(){ put(KEY, list); put(QKEY, qty); put(DK, D); var b = $('enqCount'); if (b) b.textContent = list.length || ''; $('qsSaved').textContent = 'Draft saved on this device ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }

  var E = F.elements;
  ['name', 'org', 'email', 'phone', 'city', 'notes'].forEach(function(n){ if (D[n]) E[n].value = D[n]; });
  $$('input[name="lab"]').forEach(function(i){ i.checked = D.lab === i.value; });
  $$('input[name="when"]').forEach(function(i){ i.checked = D.when === i.value; });
  $$('input[name="extra"]').forEach(function(i){ i.checked = D.extra.indexOf(i.value) > -1; });
  var tmr;
  F.addEventListener('input', function(e){
    var n = e.target.name; if (!n || n === 'consent') return;
    if (n === 'extra') D.extra = $$('input[name="extra"]:checked').map(function(i){ return i.value; });
    else if (n === 'lab' || n === 'when') D[n] = e.target.value;
    else if (E[n] && n !== 'purpose') D[n] = e.target.value;
    clearTimeout(tmr); tmr = setTimeout(saveAll, 300); pass();
  });
  F.addEventListener('change', function(e){ if (e.target.name === 'lab' || e.target.name === 'when' || e.target.name === 'extra') { var sc = S(); if (sc) sc.pulse(); } });

  var PURP = ['New setup', 'Replacement', 'Additional unit'];
  function renderItems(){
    $('qsItems').innerHTML = list.map(function(e){
      var p = byCode[codeOf(e)] || { name: e, code: '', img: '' }, q = qty[e] || 1, pu = D.purpose[e] || PURP[0];
      return '<li class="qs-it" data-k="' + esc(e) + '">' + (p.img ? '<img src="' + esc(p.img) + '" alt="">' : '<span></span>') +
        '<div><h3>' + esc(p.name) + '</h3><span class="mono">' + esc(p.code) + '</span> <select aria-label="Purpose for ' + esc(p.name) + '">' + PURP.map(function(x){ return '<option' + (x === pu ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>' +
        '<div class="qty" role="group" aria-label="Quantity"><button type="button" data-a="-" aria-label="Decrease">&minus;</button><output>' + q + '</output><button type="button" data-a="+" aria-label="Increase">+</button></div>' +
        '<button type="button" class="qs-rm" data-a="x" aria-label="Remove ' + esc(p.name) + '"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 6l12 12M18 6L6 18"/></svg></button></li>';
    }).join('');
    $('qsEmpty').hidden = list.length > 0;
    $('qsAdd').innerHTML = P.filter(function(p){ return list.indexOf(p.name + ' ' + p.code) < 0; }).map(function(p){ return '<button type="button" data-c="' + p.code + '"><img src="' + esc(p.img) + '" alt="">' + esc(p.name) + '</button>'; }).join('');
    pass();
  }
  $('qsItems').addEventListener('click', function(e){
    var b = e.target.closest('button[data-a]'); if (!b) return;
    var li = b.closest('.qs-it'), k = li.dataset.k;
    if (b.dataset.a === 'x') {
      var go = function(){ list = list.filter(function(x){ return x !== k; }); delete qty[k]; delete D.purpose[k]; saveAll(); renderItems(); };
      if (gsap && !reduce) gsap.to(li, { x: 40, opacity: 0, duration: 0.35, ease: 'power2.in', onComplete: go }); else go();
      return;
    }
    qty[k] = Math.max(1, Math.min(99, (qty[k] || 1) + (b.dataset.a === '+' ? 1 : -1)));
    li.querySelector('output').textContent = qty[k]; saveAll(); pass();
  });
  $('qsItems').addEventListener('change', function(e){ if (e.target.tagName === 'SELECT') { D.purpose[e.target.closest('.qs-it').dataset.k] = e.target.value; saveAll(); } });
  $('qsAdd').addEventListener('click', function(e){
    var b = e.target.closest('button[data-c]'); if (!b) return;
    var p = byCode[b.dataset.c]; list.push(p.name + ' ' + p.code); saveAll(); renderItems();
    var sc = S(); if (sc) sc.pulse(); toast(p.name + ' added');
    var nl = $('qsItems').lastElementChild; if (nl && gsap && !reduce) gsap.from(nl, { y: 20, opacity: 0, duration: 0.6, ease: 'expo.out' });
  });

  function addCc(v){
    v = v.trim().replace(/,$/, ''); if (!v) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { toast('That email does not look right'); return; }
    if (D.cc.indexOf(v) < 0 && D.cc.length < 6) D.cc.push(v);
    $('qsCcIn').value = ''; renderCc(); saveAll();
  }
  function renderCc(){
    $$('#qsCc span').forEach(function(s){ s.remove(); });
    D.cc.forEach(function(c, i){ var s = document.createElement('span'); s.innerHTML = esc(c) + '<button type="button" aria-label="Remove ' + esc(c) + '" data-i="' + i + '">&times;</button>'; $('qsCc').insertBefore(s, $('qsCcIn')); });
    pass();
  }
  $('qsCcIn').addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addCc(this.value); } if (e.key === 'Backspace' && !this.value && D.cc.length) { D.cc.pop(); renderCc(); saveAll(); } });
  $('qsCcIn').addEventListener('blur', function(){ if (this.value) addCc(this.value); });
  $('qsCc').addEventListener('click', function(e){ var b = e.target.closest('button[data-i]'); if (b) { D.cc.splice(+b.dataset.i, 1); renderCc(); saveAll(); } else $('qsCcIn').focus(); });

  var ST_ = $$('.qs-st'), cur = 0, reached = 0, units = function(){ return list.reduce(function(s, e){ return s + (qty[e] || 1); }, 0); };
  function valid(i){
    var bad = [];
    if (i === 0 && !list.length) return [null, 'Add at least one instrument.'];
    if (i === 1) {
      [E.name, E.email].forEach(function(x){ x.removeAttribute('aria-invalid'); });
      if (!E.name.value.trim()) bad.push(E.name);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(E.email.value.trim())) bad.push(E.email);
      if (bad.length) { bad.forEach(function(x){ x.setAttribute('aria-invalid', 'true'); }); return [bad[0], 'Please add your name and a valid work email.']; }
    }
    if (i === 2 && !D.when) return [F.querySelector('input[name="when"]'), 'Choose when you need the instruments.'];
    if (i === 3 && !E.consent.checked) return [E.consent, 'Please tick the box so we can reply to you.'];
    return null;
  }
  function summary(i){
    if (i === 0) return list.length + ' instrument' + (list.length === 1 ? '' : 's') + ', ' + units() + ' unit' + (units() === 1 ? '' : 's');
    if (i === 1) return [E.name.value, E.org.value, E.email.value, D.lab].filter(Boolean).join(' · ');
    if (i === 2) return [D.when].concat(D.extra).concat(D.cc.length ? [D.cc.length + ' colleague' + (D.cc.length > 1 ? 's' : '') + ' copied'] : []).filter(Boolean).join(' · ');
    return '';
  }
  function review(){
    var rows = [
      ['Instruments', list.map(function(e){ var p = byCode[codeOf(e)] || { name: e }; return esc(p.name) + ' &times; ' + (qty[e] || 1) + ' <span class="mono">(' + esc(D.purpose[e] || PURP[0]) + ')</span>'; }).join('<br>'), 0],
      ['Contact', esc([E.name.value, E.org.value].filter(Boolean).join(', ')) + '<br>' + esc(E.email.value) + (E.phone.value ? '<br>' + esc(E.phone.value) : ''), 1],
      ['Location', esc(E.city.value || 'Not given') + (D.lab ? ' · ' + esc(D.lab) + ' lab' : ''), 1],
      ['Timeline', esc(D.when || ''), 2],
      ['Also quote', esc(D.extra.join(', ') || 'Nothing extra'), 2],
      ['Notes', esc(E.notes.value || 'None'), 2],
      ['Copy to', esc(D.cc.join(', ') || 'No one'), 2]
    ];
    $('qsRv').innerHTML = rows.map(function(r){ return '<div><span class="k">' + r[0] + '</span><span>' + r[1] + '</span><button type="button" data-go="' + r[2] + '">Edit</button></div>'; }).join('');
  }
  function open(i, focus){
    cur = i; reached = Math.max(reached, i);
    ST_.forEach(function(s, j){ s.classList.toggle('on', j === i); s.classList.toggle('ok', j < reached || (j < i)); var sm = s.querySelector('.qs-sum'); if (sm) sm.textContent = summary(j); });
    $$('#qsPath li').forEach(function(li, j){ li.classList.toggle('on', j === i); li.classList.toggle('ok', j < reached); var b = li.querySelector('button'); if (b) b.disabled = j > reached; if (b) b.setAttribute('aria-current', j === i ? 'step' : 'false'); });
    if (i === 3) review();
    pass();
    var bd = ST_[i].querySelector('.qs-bd');
    if (gsap && !reduce) gsap.fromTo(bd, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out', clearProps: 'all' });
    if (focus) {
      var t = ST_[i]; setTimeout(function(){ if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -110, duration: 1 }); else t.scrollIntoView({ behavior: 'smooth' }); var f = t.querySelector('.qs-bd input:not([type=hidden]), .qs-bd select, .qs-bd button'); if (f && i > 0) f.focus({ preventScroll: true }); }, 60);
    }
    if (ST) ST.refresh();
  }
  F.addEventListener('click', function(e){
    var n = e.target.closest('[data-next]'), b = e.target.closest('[data-back]'), g = e.target.closest('[data-go]');
    if (n) { var i = +n.dataset.next, v = valid(i); F.querySelector('[data-err="' + i + '"]').textContent = v ? v[1] : ''; if (v) { if (v[0]) v[0].focus(); return; } reached = Math.max(reached, i + 1); open(i + 1, true); var sc = S(); if (sc) sc.pulse(); }
    if (b) open(+b.dataset.back - 1, true);
    if (g && !g.closest('#qsPath')) { e.preventDefault(); open(+g.dataset.go, true); }
  });
  $$('#qsPath button').forEach(function(b){ b.addEventListener('click', function(){ if (!b.disabled) open(+b.dataset.go, true); }); });

  var bar = $('lpBar'), bx = bar.getContext('2d');
  function barcode(t){
    var h = 0, W = bar.width, x = 0; bx.clearRect(0, 0, W, bar.height); bx.fillStyle = '#fff';
    for (var i = 0; x < W; i++) { h = (h * 31 + t.charCodeAt(i % t.length) + i * 7) >>> 0; var w = 1 + (h % 3), gap = 1 + ((h >> 3) % 3); if (x + w > W) break; bx.fillRect(x, 0, w, bar.height); x += w + gap; }
  }
  function pass(){
    var u = units();
    $('lpRef').textContent = D.ref;
    var n = $('lpN'), from = +n.textContent || 0;
    if (gsap && !reduce && from !== u) gsap.to({ v: from }, { v: u, duration: 0.6, ease: 'power2.out', onUpdate: function(){ n.textContent = Math.round(this.targets()[0].v); } }); else n.textContent = u;
    $('lpU').textContent = u === 1 ? 'unit' : 'units';
    $('lpList').innerHTML = list.map(function(e){ var p = byCode[codeOf(e)] || { name: e }; return '<li><span>' + esc(p.name) + '</span><em>&times;' + (qty[e] || 1) + '</em></li>'; }).join('') || '<li><span style="color:var(--tx3)">No instruments yet</span></li>';
    $('lpLab').textContent = (E.org.value || D.lab || '—');
    $('lpWhen').textContent = D.when || '—';
    $('lpTags').innerHTML = D.extra.map(function(x){ return '<span>' + esc(x) + '</span>'; }).join('') + (D.cc.length ? '<span>+' + D.cc.length + ' team</span>' : '');
    $('lpStep').textContent = $('qsDone').hidden ? 'Step ' + (cur + 1) + ' of 4' : 'Sent';
    barcode(D.ref + u + list.length);
  }
  var lp = $('lp'), li = lp.querySelector('.lp-in');
  if (!reduce && matchMedia('(hover: hover)').matches) {
    lp.addEventListener('pointermove', function(e){ var r = lp.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; li.style.setProperty('--ry', ((x - 0.5) * 16).toFixed(2) + 'deg'); li.style.setProperty('--rx', ((0.5 - y) * 12).toFixed(2) + 'deg'); li.style.setProperty('--hx', (x * 100) + '%'); li.style.setProperty('--hy', (y * 100) + '%'); li.style.setProperty('--ha', (x * 360) + 'deg'); });
    lp.addEventListener('pointerleave', function(){ li.style.setProperty('--rx', '0deg'); li.style.setProperty('--ry', '0deg'); });
  }

  $('qsShare').addEventListener('click', function(){
    var d = Object.assign({}, D); ['name', 'org', 'email', 'phone', 'city', 'notes'].forEach(function(k){ d[k] = E[k].value; });
    var url = location.href.split('#')[0] + '#d=' + btoa(unescape(encodeURIComponent(JSON.stringify({ d: d, l: list, q: qty }))));
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function(){ toast('Team link copied. It opens this request filled in.'); }, function(){ toast('Could not copy the link'); });
    else toast('Copy is not available in this browser');
  });

  F.addEventListener('submit', function(e){
    e.preventDefault();
    for (var i = 0; i < 4; i++) { var v = valid(i); if (v) { open(i, true); F.querySelector('[data-err="' + i + '"]').textContent = v[1]; if (v[0]) v[0].focus(); return; } }
    var rec = { ref: D.ref, items: list.slice(), qty: Object.assign({}, qty), purpose: D.purpose, name: E.name.value.trim(), org: E.org.value.trim(), email: E.email.value.trim(), phone: E.phone.value.trim(), city: E.city.value.trim(), lab: D.lab || '', when: D.when, extra: D.extra, cc: D.cc, notes: E.notes.value.trim(), date: new Date().toISOString() };
    var h = get('lz-enquiry-history', []); h.unshift(rec); put('lz-enquiry-history', h.slice(0, 20)); put('lz-last-enquiry', rec);
    $('qsDoneP').innerHTML = 'Thank you, ' + esc(rec.name.split(' ')[0]) + '. Your request <b>' + esc(rec.ref) + '</b> for ' + units() + ' unit' + (units() === 1 ? '' : 's') + ' has been prepared for our team' + (rec.cc.length ? ', with ' + rec.cc.length + ' colleague' + (rec.cc.length > 1 ? 's' : '') + ' copied' : '') + '. A copy is saved on this device.';
    var hb = document.querySelector('#qsDone .hf-b'); if (hb && !hb.querySelector('.qs-ty')) hb.insertAdjacentHTML('afterbegin', '<a class="btn neon qs-ty" href="thankyou.html?ref=' + encodeURIComponent(rec.ref) + '">See confirmation</a>');
    ST_.forEach(function(s){ s.hidden = true; });
    $('qsDone').hidden = false;
    $$('#qsPath li').forEach(function(l){ l.classList.remove('on'); l.classList.add('ok'); });
    $('qsPath').querySelector('.qs-path-end').classList.add('on');
    pass();
    var st = $('lpStamp'), sc = S(); if (sc) { sc.pulse(); if (sc.gather) sc.gather(); }
    if (gsap && !reduce) { gsap.to(st, { opacity: 1, scale: 1, rotate: -14, duration: 0.5, ease: 'back.out(2)' }); gsap.fromTo(li, { y: 0 }, { y: -10, yoyo: true, repeat: 1, duration: 0.25, ease: 'power2.out' }); gsap.from('#qsDone > *', { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08 }); }
    else st.style.opacity = 1;
    $('qsDone').focus({ preventScroll: true });
    document.querySelector('.qs-team').hidden = true;
    var t = $('flow'); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -100, duration: 1 }); else t.scrollIntoView();
    list = []; qty = {}; put(KEY, []); put(QKEY, {}); localStorage.removeItem(DK);
    var b = $('enqCount'); if (b) b.textContent = '';
  });
  $('qsPrint').addEventListener('click', function(){ window.print(); });

  renderItems(); renderCc();
  var start = shared ? 0 : (list.length ? (D.when ? 3 : (D.name && D.email ? 2 : 1)) : 0);
  if (start > 0) { reached = start; }
  open(start === 3 ? 3 : start, false);
  if (gsap && ST && !reduce) {
    gsap.fromTo('.qs-st, .qs-side > *', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.07, clearProps: 'transform,opacity', scrollTrigger: { trigger: '#flow', start: 'top 80%', once: true } });
    gsap.fromTo('.qs-cap', { clipPath: 'inset(30% 20% 0% 20% round 999px 999px 40px 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 40px 40px)', duration: 1.6, ease: 'expo.out', delay: 0.4 });
  }
})();
