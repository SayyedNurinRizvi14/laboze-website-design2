(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('adToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  if (!$('sxQ')) return;

  var RAW = JSON.parse($('prodData').textContent);
  var FAM = { shaker: 'Shaker', stirrer: 'Stirrer', ultrasonic: 'Ultrasonic' };
  var SYN = {
    shaker: 'shaker shakers shake shaking orbital linear rocker rocking oscillator oscillating agitator agitation culture cultures incubator platform flask flasks gel gels',
    stirrer: 'stirrer stirrers stir stirring magnetic magnet hotplate hot plate heating heat heater mixer mixing beaker stirbar bar',
    ultrasonic: 'ultrasonic ultrasound sonicator sonication sonic cleaner cleaners cleaning clean bath cavitation degas degassing glassware washing wash tank'
  };
  var P = RAW.map(function(p, i){
    var f = i < 4 ? 'shaker' : i < 8 ? 'stirrer' : 'ultrasonic';
    var specTxt = p.spec.map(function(s){ return s[0] + ' ' + s[1]; }).join(' ').toLowerCase();
    var nums = p.spec.map(function(s){
      var v = s[1].toLowerCase().replace(/,/g, ''), u = (v.match(/(rpm|khz|kw|w|l|mm|°c|c\b|h)\s*$/) || [])[1] || '';
      var ns = (v.match(/\d+(\.\d+)?/g) || []).map(Number);
      if (u === 'c' || u === '°c') u = 'c';
      return { label: s[0], text: s[1], unit: u, min: Math.min.apply(null, ns), max: Math.max.apply(null, ns), n: ns.length };
    }).filter(function(x){ return x.unit && isFinite(x.min); });
    return { i: i, code: p.code, name: p.name, img: p.img, spec: p.spec, f: f, name_l: p.name.toLowerCase(), words: (p.name + ' ' + p.code).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean), syn: SYN[f].split(' '), specTxt: specTxt, nums: nums };
  });
  var VOCAB = {}; P.forEach(function(p){ p.words.concat(p.syn).concat(p.specTxt.split(/[^a-z]+/)).forEach(function(w){ if (w.length > 2) VOCAB[w] = 1; }); }); VOCAB = Object.keys(VOCAB);
  function lev(a, b){ if (Math.abs(a.length - b.length) > 2) return 9; var d = []; for (var i = 0; i <= a.length; i++) { d[i] = [i]; for (var j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; } return d[a.length][b.length]; }
  function fix(w){ if (w.length < 4 || VOCAB.indexOf(w) > -1) return w; var best = w, bd = w.length >= 7 ? 2 : 1; VOCAB.forEach(function(v){ var d = lev(w, v); if (d <= bd && (d < bd || best === w)) { bd = d; best = v; } }); return best; }
  var UNIT = { rpm: 'rpm', l: 'l', litre: 'l', liter: 'l', litres: 'l', liters: 'l', khz: 'khz', w: 'w', watt: 'w', watts: 'w', mm: 'mm', c: 'c', '°c': 'c', degrees: 'c' };
  var STOP = { a: 1, an: 1, the: 1, for: 1, with: 1, to: 1, of: 1, and: 1, in: 1, my: 1, i: 1, need: 1, want: 1, lab: 1, laboratory: 1, best: 1, good: 1, me: 1, show: 1 };
  function parse(q){
    q = q.toLowerCase().replace(/(\d)\s*(rpm|khz|l|litres?|liters?|w|watts?|mm|°c|c)\b/g, '$1 $2');
    var toks = q.split(/[^a-z0-9°.]+/).filter(Boolean), out = { words: [], nums: [], fixed: [] };
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (/^\d+(\.\d+)?$/.test(t)) { var u = UNIT[toks[i + 1]] || ''; out.nums.push({ v: +t, u: u }); if (u) i++; continue; }
      if (STOP[t] || UNIT[t]) continue;
      var f = fix(t); if (f !== t) out.fixed.push([t, f]); out.words.push(f);
    }
    return out;
  }
  function numMatch(p, n){
    for (var k = 0; k < p.nums.length; k++) { var s = p.nums[k]; if (n.u && s.unit !== n.u) continue;
      if (s.n > 1 ? (n.v >= s.min && n.v <= s.max) : (s.unit === 'khz' ? n.v === s.max : n.v <= s.max)) return s; }
    return null;
  }
  function score(p, Q){
    var sc = 0, hit = [], miss = 0;
    Q.words.forEach(function(w){
      var st = w.replace(/(ing|ers|er|es|s)$/, ''); if (st.length < 3) st = w;
      if (p.code.toLowerCase() === w) { sc += 10; return; }
      if (p.words.some(function(x){ return x.indexOf(st) === 0; })) { sc += 5; hit.push(w); return; }
      if (p.specTxt.indexOf(st) > -1) { sc += 4; return; }
      if (p.syn.some(function(x){ return x.indexOf(st) === 0; })) { sc += 3; return; }
      miss++;
    });
    var meets = [];
    Q.nums.forEach(function(n){ var m = numMatch(p, n); if (m) { sc += 4; meets.push(m.label + ' ' + m.text); } else miss++; });
    if (miss) sc = sc > 0 && miss < Q.words.length + Q.nums.length ? sc * 0.35 : 0;
    return { sc: sc, meets: meets, hit: hit };
  }
  function hl(t, words){ t = esc(t); words.forEach(function(w){ if (w.length < 3) return; t = t.replace(new RegExp('(' + w.replace(/[^a-z0-9]/g, '') + ')', 'ig'), '<mark>$1</mark>'); }); return t; }

  var inp = $('sxQ'), ac = $('sxAc'), combo = $('sxCombo'), fam = 'all', sort = 'rel', R = [];
  var params = new URLSearchParams(location.search); inp.value = params.get('q') || ''; if (FAM[params.get('f')]) fam = params.get('f');
  var cmp = get('lz-compare', []), enq = get('lz-enquiry', []);

  function run(push){
    var q = inp.value.trim(), Q = parse(q);
    if (!q) R = P.map(function(p){ return { p: p, sc: 1, meets: [], hit: [] }; });
    else R = P.map(function(p){ var s = score(p, Q); return { p: p, sc: s.sc, meets: s.meets, hit: s.hit }; }).filter(function(x){ return x.sc > 0; });
    var counts = { all: R.length, shaker: 0, stirrer: 0, ultrasonic: 0 }; R.forEach(function(x){ counts[x.p.f]++; });
    if (fam !== 'all' && !counts[fam]) fam = 'all';
    var V = R.filter(function(x){ return fam === 'all' || x.p.f === fam; });
    V.sort(sort === 'az' ? function(a, b){ return a.p.name.localeCompare(b.p.name); } : sort === 'za' ? function(a, b){ return b.p.name.localeCompare(a.p.name); } : function(a, b){ return b.sc - a.sc || a.p.i - b.p.i; });
    $('sxFam').innerHTML = [['all', 'All']].concat(Object.keys(FAM).map(function(k){ return [k, FAM[k] + (k === 'ultrasonic' ? '' : 's')]; })).map(function(f){ return '<button role="tab" data-f="' + f[0] + '" aria-selected="' + (fam === f[0]) + '"' + (counts[f[0]] ? '' : ' disabled') + '>' + f[1] + '<em>' + counts[f[0]] + '</em></button>'; }).join('');
    $('sxCount').innerHTML = q ? V.length + ' result' + (V.length === 1 ? '' : 's') + ' for <em>“' + esc(q) + '”</em>' : 'All ' + V.length + ' instruments';
    var corrected = Q.fixed.length ? Q.fixed.reduce(function(s, f){ return s.replace(new RegExp(f[0], 'i'), f[1]); }, q) : '';
    $('sxDym').hidden = !corrected; if (corrected) $('sxDym').innerHTML = 'Showing results for <button type="button" data-q="' + esc(corrected) + '">' + esc(corrected) + '</button>';
    var words = Q.words;
    $('sxG2').innerHTML = V.map(function(x){ var p = x.p, inC = cmp.indexOf(p.code) > -1, key = p.name + ' ' + p.code, inE = enq.indexOf(key) > -1;
      return '<article class="sx-c" data-code="' + p.code + '"><a class="sx-c-i" href="description.html?c=' + p.code + '" aria-label="' + esc(p.name) + '"><img src="' + esc(p.img) + '" alt="" loading="lazy"><span class="sx-c-f">' + FAM[p.f] + '</span>' + (x.meets.length ? '<span class="sx-c-m">Meets ' + esc(x.meets[0].split(' ').slice(-2).join(' ')) + '</span>' : '') + '</a>' +
        '<div class="sx-c-b"><h3><a href="description.html?c=' + p.code + '">' + hl(p.name, words) + '</a></h3><span class="mono">' + p.code + '</span><dl>' + p.spec.map(function(s){ return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl>' +
        '<div class="sx-c-a"><button type="button" data-a="enq" class="' + (inE ? 'on' : '') + '">' + (inE ? 'In enquiry' : 'Enquire') + '</button><button type="button" data-a="cmp" class="' + (inC ? 'on' : '') + '" aria-pressed="' + inC + '">' + (inC ? 'Comparing' : 'Compare') + '</button></div></div></article>';
    }).join('');
    $('sxNone').hidden = V.length > 0; $('sxG2').hidden = !V.length;
    if (!V.length) { $('sxNq').textContent = '“' + q + '”'; $('sxAsk').href = 'contactus.html?topic=product'; $$('.sx-fv video').forEach(function(v){ v.preload = 'metadata'; }); }
    if (gsap && !reduce && V.length) gsap.fromTo('#sxG2 > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out', stagger: 0.04 });
    if (galaxy) galaxy(V.map(function(x){ return x.p.code; }), !!q || fam !== 'all');
    if (push !== false) { var u = new URLSearchParams(); if (q) u.set('q', q); if (fam !== 'all') u.set('f', fam); history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : '')); }
    if (ST) ST.refresh();
  }

  var sel = -1, tmr;
  function suggest(){
    var q = inp.value.trim(); sel = -1;
    if (q.length < 2) { ac.hidden = true; combo.setAttribute('aria-expanded', 'false'); return; }
    var Q = parse(q), top = P.map(function(p){ return [p, score(p, Q).sc]; }).filter(function(x){ return x[1] > 0; }).sort(function(a, b){ return b[1] - a[1]; }).slice(0, 5);
    var lastW = q.toLowerCase().split(/\s+/).pop(), terms = lastW.length > 1 ? Object.keys(SYN).reduce(function(a, k){ return a.concat(SYN[k].split(' ')); }, []).filter(function(w, i, arr){ return w.indexOf(lastW) === 0 && w !== lastW && arr.indexOf(w) === i; }).slice(0, 3) : [];
    var html = terms.map(function(t){ var full = q.slice(0, q.length - lastW.length) + t; return '<li role="option" class="sg" data-q="' + esc(full) + '" aria-selected="false">' + esc(full) + '</li>'; }).join('') +
      top.map(function(x){ var p = x[0]; return '<li role="option" data-code="' + p.code + '" aria-selected="false"><img src="' + esc(p.img) + '" alt=""><span>' + hl(p.name, Q.words) + '<small>' + p.code + ' · ' + esc(p.spec[0][1]) + '</small></span><em>' + FAM[p.f] + '</em></li>'; }).join('');
    ac.innerHTML = html || '<li class="sg" aria-disabled="true">Press Enter to search</li>';
    ac.hidden = false; combo.setAttribute('aria-expanded', 'true');
    $$('li', ac).forEach(function(l, i){ l.id = 'sxo' + i; });
  }
  function pick(li){
    if (!li) return;
    if (li.dataset.code) { location.href = 'description.html?c=' + li.dataset.code; return; }
    if (li.dataset.q) { inp.value = li.dataset.q; submit(); }
  }
  function submit(){
    ac.hidden = true; combo.setAttribute('aria-expanded', 'false');
    var q = inp.value.trim();
    if (q) { var r = get('lz-searches', []).filter(function(x){ return x !== q; }); r.unshift(q); put('lz-searches', r.slice(0, 6)); recent(); }
    run(); var sc = S(); if (sc) sc.pulse();
    var t = $('results'); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -60, duration: 1.2 }); else t.scrollIntoView({ behavior: 'smooth' });
  }
  inp.addEventListener('input', function(){ clearTimeout(tmr); tmr = setTimeout(function(){ suggest(); run(); }, 120); });
  inp.addEventListener('keydown', function(e){
    var lis = $$('li[data-q], li[data-code]', ac);
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !ac.hidden && lis.length) { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + lis.length) % lis.length; lis.forEach(function(l, i){ l.setAttribute('aria-selected', i === sel); }); inp.setAttribute('aria-activedescendant', lis[sel].id); if (lis[sel].dataset.q) inp.value = lis[sel].dataset.q; }
    if (e.key === 'Enter' && sel > -1 && lis[sel] && lis[sel].dataset.code) { e.preventDefault(); pick(lis[sel]); }
    if (e.key === 'Escape') { ac.hidden = true; combo.setAttribute('aria-expanded', 'false'); }
  });
  inp.addEventListener('blur', function(){ setTimeout(function(){ ac.hidden = true; combo.setAttribute('aria-expanded', 'false'); }, 160); });
  ac.addEventListener('mousedown', function(e){ var li = e.target.closest('li[data-q], li[data-code]'); if (li) { e.preventDefault(); pick(li); } });
  $('sxF').addEventListener('submit', function(e){ e.preventDefault(); submit(); });
  $('sxDym').addEventListener('click', function(e){ var b = e.target.closest('button[data-q]'); if (b) { inp.value = b.dataset.q; submit(); } });
  $('sxFam').addEventListener('click', function(e){ var b = e.target.closest('button[data-f]'); if (b && !b.disabled) { fam = b.dataset.f; run(); } });
  $('sxSort').addEventListener('change', function(){ sort = this.value; run(); });
  $('sxShare').addEventListener('click', function(){ if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function(){ toast('Link to these results copied for your team'); }); });
  document.addEventListener('keydown', function(e){ if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); inp.focus(); } });

  $('sxG2').addEventListener('click', function(e){
    var b = e.target.closest('button[data-a]'); if (!b) return;
    var card = b.closest('.sx-c'), code = card.dataset.code, p = P.filter(function(x){ return x.code === code; })[0], key = p.name + ' ' + p.code;
    if (b.dataset.a === 'cmp') {
      var i = cmp.indexOf(code);
      if (i > -1) cmp.splice(i, 1); else { if (cmp.length >= 3) { toast('You can compare up to 3 models'); return; } cmp.push(code); }
      put('lz-compare', cmp); var on = cmp.indexOf(code) > -1; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Comparing' : 'Compare';
      toast(on ? (cmp.length > 1 ? 'Added. Open compare to see ' + cmp.length + ' models.' : 'Added to compare') : 'Removed from compare');
    } else {
      var j = enq.indexOf(key);
      if (j > -1) enq.splice(j, 1); else enq.push(key);
      put('lz-enquiry', enq); var on2 = j < 0; b.classList.toggle('on', on2); b.textContent = on2 ? 'In enquiry' : 'Enquire';
      var c = $('enqCount'); if (c) c.textContent = enq.length || '';
      toast(on2 ? p.name + ' added to your enquiry list' : 'Removed from your enquiry list');
      var sc = S(); if (sc) sc.pulse();
    }
  });
  if (matchMedia('(hover: hover)').matches && !reduce) {
    $('sxG2').addEventListener('pointermove', function(e){ var c = e.target.closest('.sx-c'); if (!c) return; var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = 'perspective(900px) rotateY(' + (x * 8).toFixed(2) + 'deg) rotateX(' + (-y * 8).toFixed(2) + 'deg) translateY(-4px)'; });
    $('sxG2').addEventListener('pointerout', function(e){ var c = e.target.closest('.sx-c'); if (c && !c.contains(e.relatedTarget)) c.style.transform = ''; });
  }

  function recent(){
    var r = get('lz-searches', []), pop = ['orbital shaker', 'hotplate stirrer', 'sonicator', 'clean glassware', '500 rpm', '10 L'];
    $('sxRecent').innerHTML = (r.length ? '<span class="mono">Recent</span>' + r.slice(0, 4).map(function(q){ return '<button type="button" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') : '<span class="mono">Try</span>' + pop.slice(0, 5).map(function(q){ return '<button type="button" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join(''));
    $('sxPop').innerHTML = pop.map(function(q){ return '<button type="button" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('');
  }
  [$('sxRecent'), $('sxPop')].forEach(function(el){ el.addEventListener('click', function(e){ var b = e.target.closest('button[data-q]'); if (b) { inp.value = b.dataset.q; submit(); } }); });
  $$('.sx-fv').forEach(function(a){ var v = a.querySelector('video'); a.addEventListener('pointerenter', function(){ if (!reduce) v.play().catch(function(){}); }); a.addEventListener('pointerleave', function(){ v.pause(); }); });

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = $('sxMic');
  if (SR) {
    mic.hidden = false; var rec = null;
    mic.addEventListener('click', function(){
      if (rec) { rec.stop(); return; }
      rec = new SR(); rec.lang = 'en-IN'; rec.interimResults = true;
      mic.setAttribute('aria-pressed', 'true'); toast('Listening. Say what you need.');
      rec.onresult = function(ev){ var t = ''; for (var i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript; inp.value = t; suggest(); run(false); };
      rec.onend = function(){ mic.setAttribute('aria-pressed', 'false'); rec = null; if (inp.value.trim()) submit(); };
      rec.onerror = function(){ toast('Voice search is not available right now'); };
      rec.start();
    });
  }

  var galaxy = null;
  (function(){
    var K = window.THREEKIT, cv = $('sxG'); if (!K || !cv) return;
    var T = K.THREE, ren;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); ren.outputColorSpace = T.SRGBColorSpace;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 2, 0.1, 100); cam.position.set(0, 0, 14);
    var root = new T.Group(); scene.add(root);
    var CEN = { shaker: [-7, 1.5, -3], stirrer: [7, 1.5, -3], ultrasonic: [0, -4.6, -4] };
    var COLS = { shaker: 0xc48bff, stirrer: 0xff7a3d, ultrasonic: 0xffd2bb };
    var cards = P.map(function(p, i){
      var c = document.createElement('canvas'); c.width = 256; c.height = 300; var x = c.getContext('2d');
      x.fillStyle = 'rgba(251,248,254,.96)'; x.beginPath(); x.roundRect ? x.roundRect(0, 0, 256, 300, 28) : x.rect(0, 0, 256, 300); x.fill();
      x.fillStyle = '#1b1224'; x.font = '600 18px Inter, system-ui, sans-serif'; x.fillText(p.name.length > 24 ? p.name.slice(0, 23) + '…' : p.name, 18, 270);
      var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
      if (location.protocol !== 'file:') { var im = new Image(); im.onload = function(){ var s = Math.min(200 / im.width, 200 / im.height); x.drawImage(im, (256 - im.width * s) / 2, 30 + (210 - im.height * s) / 2, im.width * s, im.height * s); tex.needsUpdate = true; }; im.src = p.img; }
      var m = new T.Mesh(new T.PlaneGeometry(1.5, 1.76), new T.MeshBasicMaterial({ map: tex, transparent: true }));
      var k = P.filter(function(q){ return q.f === p.f; }).indexOf(p), a = k / 4 * Math.PI * 2;
      m.userData = { p: p, a: a, r: 2.2, c: CEN[p.f], on: 1, tgtZ: 0, cur: 1 };
      root.add(m); return m;
    });
    var dots = new T.BufferGeometry(), N = 600, pos = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 40; pos[i * 3 + 1] = (Math.random() - 0.5) * 22; pos[i * 3 + 2] = -10 - Math.random() * 10; }
    dots.setAttribute('position', new T.BufferAttribute(pos, 3));
    scene.add(new T.Points(dots, new T.PointsMaterial({ color: 0xc48bff, size: 0.06, transparent: true, opacity: 0.7 })));
    Object.keys(CEN).forEach(function(f){ var r = new T.Mesh(new T.TorusGeometry(2.2, 0.01, 8, 120), new T.MeshBasicMaterial({ color: COLS[f], transparent: true, opacity: 0.35 })); r.position.set(CEN[f][0], CEN[f][1], CEN[f][2]); r.rotation.x = Math.PI / 2.3; root.add(r); });
    galaxy = function(codes, filtered){ cards.forEach(function(m){ var on = codes.indexOf(m.userData.p.code) > -1; m.userData.on = !filtered ? 0.55 : on ? 1 : 0.1; m.userData.tgtZ = filtered && on ? 3 : 0; }); };
    var host = cv.parentNode, vis = true, mx = 0, my = 0;
    addEventListener('pointermove', function(e){ mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; }).observe(host);
    function size(){ var w = host.clientWidth, h = host.clientHeight; ren.setSize(w, h, false); cam.aspect = w / h; cam.position.z = w < 700 ? 22 : 14; cam.updateProjectionMatrix(); }
    size(); addEventListener('resize', size);
    var ray = new T.Raycaster(), v2 = new T.Vector2();
    host.parentNode.addEventListener('click', function(e){ if (e.target.closest('form, a, button, nav')) return; var r = cv.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(v2, cam); var h = ray.intersectObjects(cards)[0]; if (h) location.href = 'description.html?c=' + h.object.userData.p.code; });
    (function loop(now){
      requestAnimationFrame(loop); if (!vis) return;
      var t = now / 1000 * (reduce ? 0 : 1);
      cards.forEach(function(m){ var u = m.userData, a = u.a + t * 0.25;
        var tx = u.c[0] + Math.cos(a) * u.r, ty = u.c[1] + Math.sin(a * 0.9) * 0.6, tz = u.c[2] + Math.sin(a) * u.r + u.tgtZ;
        m.position.x += (tx - m.position.x) * 0.06; m.position.y += (ty - m.position.y) * 0.06; m.position.z += (tz - m.position.z) * 0.06;
        u.cur += (u.on - u.cur) * 0.08; m.material.opacity = u.cur; var s = 0.8 + u.cur * 0.35; m.scale.set(s, s, s);
        m.lookAt(cam.position);
      });
      root.rotation.y += ((mx * 0.25) - root.rotation.y) * 0.04; root.rotation.x += ((my * 0.12) - root.rotation.x) * 0.04;
      ren.render(scene, cam);
    })(performance.now());
  })();

  recent(); run(false);
  if (inp.value) setTimeout(function(){ var t = $('results'); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -60, duration: 1.4 }); }, 900);
  else setTimeout(function(){ if (matchMedia('(pointer: fine)').matches) inp.focus({ preventScroll: true }); }, 900);
})();
