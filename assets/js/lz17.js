(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('adToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2200); }
  function go(el, off){ if (LZ.lenis) LZ.lenis.scrollTo(el, { offset: off || -100, duration: 1.2 }); else el.scrollIntoView({ behavior: 'smooth' }); }

  var LIST = JSON.parse($('blData').textContent), DATA = window.LZ_ARTICLES || {};
  var slug = new URLSearchParams(location.search).get('a');
  var idx = LIST.findIndex(function(a){ return a.s === slug; }); if (idx < 0) idx = 0;
  var A = LIST[idx], D = DATA[A.s]; slug = A.s;

  document.title = A.t + ' | Laboze Lab Notes';
  $('adCrumb').textContent = A.c;
  $('adCat').textContent = A.c;
  $('adMeta').textContent = 'Laboze team · ' + A.r + ' min read';
  $('adT').innerHTML = A.t.split(' ').map(function(w){ return '<span class="w"><span>' + esc(w) + '</span></span>'; }).join(' ');
  $('adDek').textContent = A.x;
  var cov = $('adCover').querySelector('.ad-cover-in');
  cov.innerHTML = D.vid && !reduce ? '<video src="' + D.vid + '" poster="' + A.img + '" muted loop playsinline autoplay preload="metadata"></video>' : '<img src="' + A.img + '" alt="">';
  $('adCap').hidden = true;

  var h = '<div class="tk"><p class="mono">Key takeaways</p><ol>' + D.take.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></div>';
  D.body.forEach(function(sec, i){
    h += '<h2 id="s' + i + '">' + esc(sec[0]) + '</h2>' + sec[1];
    if (i === 1 && D.fig) h += '<figure class="ad-fig"><div class="ad-fig-in"><img src="' + D.fig + '" alt="" loading="lazy"></div></figure>';
    if (sec[2] === 'sim' && D.sim) h += simHTML(D.sim);
    if (sec[2] === 'check') h += '<div class="cl" id="cl"><div class="cl-h"><p class="mono">Your checklist</p><span class="cl-p"><i id="clP"></i></span></div>' + D.check.map(function(c, j){ return '<label><input type="checkbox" data-i="' + j + '"><span>' + esc(c) + '</span></label>'; }).join('') + '<p class="cl-done" id="clDone" aria-live="polite"></p></div>';
  });
  var fam = D.fam ? '<a class="btn neon" href="category.html?f=' + D.fam + '">Explore ' + D.fam + ' models</a>' : '<a class="btn neon" href="allproduct.html">Browse products</a>';
  h += '<div class="ad-end"><div class="hf"><p>Was this guide helpful?</p><div class="hf-b" role="group" aria-label="Helpful"><button type="button" class="adb" data-v="yes" aria-pressed="false">Yes</button><button type="button" class="adb" data-v="no" aria-pressed="false">Not really</button></div></div>' +
       '<div class="ask glass"><p><strong>Have a question about your setup?</strong>Our team can help you compare options.</p><div class="hf-b">' + fam + '<a class="ck-a" href="contactus.html?topic=product">Ask the team</a></div></div></div>';
  var body = $('adBody'); body.innerHTML = h;
  var H2 = [].slice.call(body.querySelectorAll('h2'));

  $('adToc').innerHTML = H2.map(function(x){ return '<li><a href="#' + x.id + '"><i></i>' + esc(x.textContent) + '</a></li>'; }).join('');
  var tocA = [].slice.call($('adToc').querySelectorAll('a'));
  tocA.forEach(function(a, i){ a.addEventListener('click', function(e){ e.preventDefault(); go(H2[i]); }); });
  var ring = $('rdRing'), bar = $('rdBar');
  function prog(){
    var r = body.getBoundingClientRect(), vh = innerHeight, p = Math.min(1, Math.max(0, (vh * 0.5 - r.top) / r.height));
    bar.style.transform = 'scaleX(' + p + ')';
    ring.style.strokeDashoffset = 176 * (1 - p);
    $('rdPct').textContent = Math.round(p * 100) + '%';
    var left = Math.ceil(A.r * (1 - p));
    $('adLeft').textContent = p >= 0.99 ? 'Finished' : left + ' min left';
    var cur = 0;
    H2.forEach(function(x, i){
      var top = x.getBoundingClientRect().top, nx = H2[i + 1] ? H2[i + 1].getBoundingClientRect().top : r.bottom;
      var sp = Math.min(1, Math.max(0, (vh * 0.4 - top) / Math.max(1, nx - top)));
      tocA[i].style.setProperty('--p', sp.toFixed(3));
      if (top < vh * 0.4) cur = i;
    });
    tocA.forEach(function(a, i){ a.classList.toggle('on', i === cur); });
    if (document.body.classList.contains('focus')) {
      var best = null, bd = 1e9;
      body.querySelectorAll('p,h2').forEach(function(el){ var b = el.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - vh * 0.45); if (d < bd) { bd = d; best = el; } el.classList.remove('cur'); });
      if (best) best.classList.add('cur');
    }
    if (p > 0.9) { var hi = get('lz-read-history', []); if (hi.indexOf(slug) < 0) { hi.unshift(slug); put('lz-read-history', hi.slice(0, 20)); } }
  }
  if (LZ.lenis) LZ.lenis.on('scroll', prog); window.addEventListener('scroll', prog, { passive: true }); window.addEventListener('resize', prog);

  var fs = get('lz-read-fs', 19);
  function setFs(v){ fs = Math.max(16, Math.min(24, v)); body.style.setProperty('--fs', fs + 'px'); put('lz-read-fs', fs); if (ST) ST.refresh(); }
  if (fs !== 19) setFs(fs);
  $('tlMinus').addEventListener('click', function(){ setFs(fs - 1); toast('Text size ' + fs + 'px'); });
  $('tlPlus').addEventListener('click', function(){ setFs(fs + 1); toast('Text size ' + fs + 'px'); });
  function toggle(btn, cls, key){
    var on = !document.body.classList.contains(cls);
    document.body.classList.toggle(cls, on); btn.setAttribute('aria-pressed', on);
    if (key) put(key, on);
    prog(); return on;
  }
  if (get('lz-read-paper', false)) toggle($('tlPaper'), 'paper', 'lz-read-paper');
  $('tlPaper').addEventListener('click', function(){ toast(toggle(this, 'paper', 'lz-read-paper') ? 'Paper mode on' : 'Paper mode off'); });
  $('tlFocus').addEventListener('click', function(){ var on = toggle(this, 'focus'); toast(on ? 'Focus mode: the paragraph you are reading stays bright' : 'Focus mode off'); if (on) go($('read'), 0); });

  $('tlShare').addEventListener('click', function(){
    var url = location.href.split('#')[0];
    if (navigator.share) { navigator.share({ title: A.t, text: A.x, url: url }).catch(function(){}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function(){ toast('Link copied. Paste it to your team.'); }, function(){ toast(url); });
    else toast(url);
  });

  var synth = window.speechSynthesis, lb = $('tlListen'), speaking = false, queue = [], qi = 0;
  if (!synth || !window.SpeechSynthesisUtterance) lb.hidden = true;
  function speakNext(){
    body.querySelectorAll('.spk').forEach(function(e){ e.classList.remove('spk'); });
    if (!speaking || qi >= queue.length) { stopSpeak(); return; }
    var el = queue[qi++]; el.classList.add('spk');
    var rb = el.getBoundingClientRect(); if (rb.top < 80 || rb.bottom > innerHeight - 40) go(el, -innerHeight * 0.3);
    var u = new SpeechSynthesisUtterance(el.textContent); u.rate = 1; u.lang = 'en-GB';
    u.onend = speakNext; u.onerror = function(){ stopSpeak(); };
    synth.speak(u);
  }
  function stopSpeak(){ speaking = false; if (synth) synth.cancel(); lb.setAttribute('aria-pressed', 'false'); lb.querySelector('span').textContent = 'Listen'; body.querySelectorAll('.spk').forEach(function(e){ e.classList.remove('spk'); }); }
  lb.addEventListener('click', function(){
    if (speaking) { stopSpeak(); return; }
    queue = [].slice.call(body.querySelectorAll('h2, p:not(.mono):not(.cl-done)')).filter(function(e){ return !e.closest('.ad-end') && e.textContent.trim(); });
    qi = 0; speaking = true; synth.cancel();
    lb.setAttribute('aria-pressed', 'true'); lb.querySelector('span').textContent = 'Stop';
    speakNext();
  });
  window.addEventListener('pagehide', stopSpeak);

  var cl = $('cl');
  if (cl) {
    var ck = get('lz-checklists', {}), mine = ck[slug] || [], boxes = [].slice.call(cl.querySelectorAll('input'));
    function upd(){
      var n = boxes.filter(function(b){ return b.checked; }).length;
      $('clP').style.width = (n / boxes.length * 100) + '%';
      $('clDone').textContent = n === boxes.length ? 'All done. Your checklist is saved on this device.' : n + ' of ' + boxes.length + ' done';
    }
    boxes.forEach(function(b){ b.checked = mine.indexOf(+b.dataset.i) > -1; b.addEventListener('change', function(){
      ck[slug] = boxes.filter(function(x){ return x.checked; }).map(function(x){ return +x.dataset.i; }); put('lz-checklists', ck); upd();
      if (boxes.every(function(x){ return x.checked; })) { var sc = S(); if (sc) sc.pulse(); }
    }); });
    upd();
  }
  var votes = get('lz-helpful', {});
  body.querySelectorAll('.hf-b [data-v]').forEach(function(b){
    b.setAttribute('aria-pressed', votes[slug] === b.dataset.v);
    b.addEventListener('click', function(){ votes[slug] = b.dataset.v; put('lz-helpful', votes); body.querySelectorAll('.hf-b [data-v]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); toast(b.dataset.v === 'yes' ? 'Thanks for the feedback' : 'Thanks. Tell us what was missing on the contact page.'); });
  });

  var NK = 'lz-notes', notes = get(NK, {}), mineN = notes[slug] || [];
  var pop = $('hlPop'), selRange = null;
  function wrap(range, id){
    try { var m = document.createElement('mark'); m.className = 'hl'; m.dataset.id = id; range.surroundContents(m); return m; } catch (e) { return null; }
  }
  function findText(q){
    var w = document.createTreeWalker(body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { var i = n.nodeValue.indexOf(q); if (i > -1 && !n.parentNode.closest('mark')) { var r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + q.length); return r; } }
    return null;
  }
  function saveN(){ notes[slug] = mineN; put(NK, notes); renderN(); }
  function renderN(){
    $('ntN').textContent = mineN.length;
    $('ntHint').hidden = mineN.length > 0;
    $('ntSend').hidden = !mineN.length;
    $('ntL').innerHTML = mineN.map(function(n){ return '<li data-id="' + n.id + '"><q>' + esc(n.q) + '</q>' + (n.n ? '<span>' + esc(n.n) + '</span>' : '') + '<button type="button" aria-label="Remove note">&times;</button></li>'; }).join('');
  }
  mineN.forEach(function(n){ var r = findText(n.q); if (r) wrap(r, n.id); });
  renderN();
  $('ntL').addEventListener('click', function(e){
    var li = e.target.closest('li'); if (!li) return;
    var m = body.querySelector('mark[data-id="' + li.dataset.id + '"]');
    if (e.target.tagName === 'BUTTON') {
      mineN = mineN.filter(function(n){ return n.id !== li.dataset.id; });
      if (m) { m.replaceWith(document.createTextNode(m.textContent)); body.normalize(); }
      saveN(); return;
    }
    if (m) { go(m, -innerHeight * 0.35); if (gsap) gsap.fromTo(m, { backgroundColor: 'rgba(248,96,24,.9)' }, { backgroundColor: 'rgba(248,96,24,0)', duration: 1.4, clearProps: 'backgroundColor' }); }
  });
  $('ntSend').addEventListener('click', function(){
    var t = A.t + '\n' + location.href.split('#')[0] + '\n\n' + mineN.map(function(n){ return '"' + n.q + '"' + (n.n ? '\n  ' + n.n : ''); }).join('\n\n');
    location.href = 'mailto:?subject=' + encodeURIComponent('Notes: ' + A.t) + '&body=' + encodeURIComponent(t);
  });
  function hidePop(){ pop.hidden = true; }
  document.addEventListener('selectionchange', function(){
    var s = getSelection();
    if (!s.rangeCount || s.isCollapsed) { setTimeout(function(){ if (getSelection().isCollapsed) hidePop(); }, 150); return; }
    var r = s.getRangeAt(0);
    if (!body.contains(r.commonAncestorContainer) || r.toString().trim().length < 3) { hidePop(); return; }
    selRange = r.cloneRange();
    var b = r.getBoundingClientRect();
    pop.style.left = Math.max(120, Math.min(innerWidth - 120, b.left + b.width / 2)) + 'px';
    pop.style.top = Math.min(innerHeight - 10, Math.max(70, b.top - 10)) + 'px';
    pop.hidden = false;
  });
  function addNote(n){
    var q = selRange.toString().trim(), id = 'n' + Date.now().toString(36);
    var m = wrap(selRange, id);
    if (!m) { toast('Select text inside one paragraph'); return; }
    mineN.push({ id: id, q: q.slice(0, 400), n: n || '', t: Date.now() }); saveN();
    getSelection().removeAllRanges(); hidePop();
    toast(n ? 'Note saved' : 'Highlighted');
    var sc = S(); if (sc) sc.pulse();
  }
  pop.addEventListener('mousedown', function(e){ e.preventDefault(); });
  pop.addEventListener('click', function(e){
    var a = e.target.dataset.a; if (!a || !selRange) return;
    if (a === 'hl') addNote('');
    if (a === 'copy') { var t = '"' + selRange.toString().trim() + '" (' + A.t + ', Laboze Lab Notes)'; if (navigator.clipboard) navigator.clipboard.writeText(t).then(function(){ toast('Quote copied'); }); hidePop(); }
    if (a === 'note') { var r = selRange; $('ntQ').textContent = r.toString().trim(); $('ntTx').value = ''; $('ntDlg').showModal(); $('ntTx').focus(); }
  });
  $('ntDlg').addEventListener('close', function(){ if ($('ntDlg').returnValue === 'ok' && selRange) addNote($('ntTx').value.trim()); hidePop(); });

  var nx = LIST[(idx + 1) % LIST.length];
  $('nx').href = 'blogdetails.html?a=' + nx.s; $('nxImg').src = nx.img; $('nxT').textContent = nx.t;
    var rel = LIST.filter(function(a){ return a.s !== slug && a.s !== nx.s && a.c === A.c; });
  LIST.forEach(function(a){ if (rel.length < 3 && a.s !== slug && a.s !== nx.s && rel.indexOf(a) < 0) rel.push(a); });
  var same = rel.length && rel[0].c === A.c; $('relCat').textContent = same ? A.c : 'Lab Notes';
  $('adRel').innerHTML = rel.slice(0, 3).map(function(a){ return '<a class="bc" href="blogdetails.html?a=' + a.s + '"><span class="bc-img"><img src="' + esc(a.img) + '" alt="" loading="lazy"><span class="bc-c">' + esc(a.c) + '</span></span><span class="bc-b"><h3>' + esc(a.t) + '</h3><p>' + esc(a.x) + '</p><span class="bc-m"><span>Laboze team</span><b>' + a.r + ' min read</b></span></span></a>'; }).join('');

  function simHTML(k){
    var t = { shaker: ['Try it: shaker motion', ['Orbital', 'Linear', '3D'], 'Speed', 30, 300, 150, ' rpm'], stirrer: ['Try it: magnetic stirring', ['Stir only', 'Stir + heat'], 'Speed', 0, 1500, 600, ' rpm'], ultra: ['Try it: cavitation', ['Cleaning', 'Degassing'], 'Power', 0, 100, 60, '%'] }[k];
    return '<figure class="sim" data-k="' + k + '"><div class="sim-h"><p class="mono">' + t[0] + '</p><div class="sim-m" role="group" aria-label="Mode">' + t[1].map(function(m, i){ return '<button type="button" data-m="' + i + '" aria-pressed="' + (i === 0) + '">' + m + '</button>'; }).join('') + '</div></div>' +
      '<canvas aria-label="Interactive illustration of ' + t[0].replace('Try it: ', '') + '" role="img"></canvas>' +
      '<div class="sim-c"><label for="simR">' + t[2] + '</label><input id="simR" type="range" min="' + t[3] + '" max="' + t[4] + '" value="' + t[5] + '" data-u="' + t[6] + '"><output for="simR">' + t[5] + t[6] + '</output></div>' +
      '<figcaption class="sim-n">Simplified illustration for learning, not to scale. Check the specification sheet for real speed and power ranges.</figcaption></figure>';
  }
  var fig = body.querySelector('.sim');
  if (fig) (function(){
    var k = fig.dataset.k, cv = fig.querySelector('canvas'), x = cv.getContext('2d'), R = fig.querySelector('input'), O = fig.querySelector('output');
    var mode = 0, val = +R.value, W, Hh, dpr = Math.min(devicePixelRatio || 1, 2), vis = false, t = 0, last = performance.now(), ph = 0;
    function size(){ var b = cv.getBoundingClientRect(); W = b.width; Hh = b.height; cv.width = W * dpr; cv.height = Hh * dpr; }
    size(); addEventListener('resize', size);
    R.addEventListener('input', function(){ val = +R.value; O.textContent = val + R.dataset.u; });
    fig.querySelectorAll('.sim-m button').forEach(function(b){ b.addEventListener('click', function(){ mode = +b.dataset.m; fig.querySelectorAll('.sim-m button').forEach(function(y){ y.setAttribute('aria-pressed', y === b); }); }); });
    if (D.simMode) fig.querySelector('.sim-m button[data-m="' + D.simMode + '"]').click();
    if ('IntersectionObserver' in window) new IntersectionObserver(function(e){ vis = e[0].isIntersecting; }).observe(cv); else vis = true;
    var P = []; for (var i = 0; i < 140; i++) P.push({ a: Math.random() * 6.283, r: Math.random(), y: Math.random(), s: Math.random(), life: Math.random() });
    var drag = null, tilt = 0;
    cv.addEventListener('pointerdown', function(e){ drag = e.clientX; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function(e){ if (drag != null) { tilt = Math.max(-0.5, Math.min(0.5, tilt + (e.clientX - drag) * 0.004)); drag = e.clientX; } });
    cv.addEventListener('pointerup', function(){ drag = null; });
    function liquid(cx, cy, r, dx, dy, hue){
      x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.clip();
      var g = x.createRadialGradient(cx - dx * 1.6, cy - dy * 1.6, 2, cx - dx, cy - dy, r * 1.3);
      g.addColorStop(0, hue[0]); g.addColorStop(1, hue[1]); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2; x.beginPath(); x.arc(cx - dx * 1.8, cy - dy * 1.8, r * 0.82, 0, 6.283); x.stroke();
      x.restore();
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.stroke();
    }
    function shaker(dt){
      var w = (val / 60) * 6.283; ph += w * dt * 0.35;
      var amp = 14, ox = 0, oy = 0, sk = 0;
      if (mode === 0) { ox = Math.cos(ph) * amp; oy = Math.sin(ph) * amp * 0.6; }
      else if (mode === 1) { ox = Math.sin(ph) * amp * 1.4; }
      else { sk = Math.sin(ph) * 0.12; oy = Math.cos(ph) * 4; }
      var pw = Math.min(W * 0.7, 520), phh = 200, cx = W / 2 + ox, cy = Hh / 2 + oy;
      x.save(); x.translate(cx, cy); x.transform(1, sk, -sk * 0.6, 1 - Math.abs(sk) * 0.6, 0, 0); x.rotate(tilt * 0.3);
      var g = x.createLinearGradient(-pw / 2, -phh / 2, pw / 2, phh / 2); g.addColorStop(0, '#2a1640'); g.addColorStop(1, '#1a0d29');
      x.fillStyle = g; x.strokeStyle = 'rgba(196,139,255,.45)'; x.lineWidth = 1.5;
      x.beginPath(); x.roundRect(-pw / 2, -phh / 2, pw, phh, 26); x.fill(); x.stroke();
      var lag = mode === 0 ? [Math.cos(ph - 0.9) * 9, Math.sin(ph - 0.9) * 6] : mode === 1 ? [Math.sin(ph - 0.9) * 12, 0] : [sk * 50, 0];
      for (var c = 0; c < 4; c++) for (var r = 0; r < 2; r++) liquid(-pw / 2 + pw * (c + 0.5) / 4, -phh / 2 + phh * (r + 0.5) / 2, Math.min(38, pw / 10), lag[0], lag[1], ['#ffb48c', 'rgba(162,77,255,.7)']);
      x.restore();
      x.fillStyle = 'rgba(255,255,255,.5)'; x.font = '500 11px ui-monospace,monospace';
      x.fillText(['ORBITAL: circular path, general mixing', 'LINEAR: back and forth, extractions', '3D: gentle tilting, gels and membranes'][mode], 22, Hh - 18);
    }
    function stirrer(dt){
      var spd = val / 1500, heat = mode === 1, cx = W / 2, top = 40, bw = Math.min(220, W * 0.45), bh = Hh - 120, base = top + bh;
      ph += spd * dt * 14;
      x.fillStyle = heat ? 'rgba(248,96,24,.85)' : '#2a1640'; x.beginPath(); x.roundRect(cx - bw * 0.75, base + 8, bw * 1.5, 34, 10); x.fill();
      if (heat) { var hg = x.createRadialGradient(cx, base + 8, 4, cx, base + 8, bw); hg.addColorStop(0, 'rgba(255,122,61,.55)'); hg.addColorStop(1, 'rgba(255,122,61,0)'); x.fillStyle = hg; x.fillRect(cx - bw, base - bw * 0.6, bw * 2, bw); }
      var dip = spd * bh * 0.32;
      x.save(); x.beginPath(); x.moveTo(cx - bw / 2, top + 30); x.lineTo(cx - bw / 2, base); x.lineTo(cx + bw / 2, base); x.lineTo(cx + bw / 2, top + 30); x.closePath(); x.clip();
      var lg = x.createLinearGradient(0, top, 0, base); lg.addColorStop(0, heat ? 'rgba(255,150,100,.45)' : 'rgba(162,77,255,.35)'); lg.addColorStop(1, heat ? 'rgba(248,96,24,.6)' : 'rgba(112,24,160,.6)');
      x.fillStyle = lg; x.beginPath(); x.moveTo(cx - bw / 2, top + 60);
      for (var i = 0; i <= 40; i++) { var u = i / 40, xx = cx - bw / 2 + bw * u, d = Math.exp(-Math.pow((u - 0.5) * 4.2, 2)) * dip; x.lineTo(xx, top + 60 + d); }
      x.lineTo(cx + bw / 2, base); x.lineTo(cx - bw / 2, base); x.fill();
      P.forEach(function(p){ p.a += dt * spd * (6 + p.r * 6); var rr = p.r * bw * 0.45, px = cx + Math.cos(p.a + ph * 0.2) * rr, z = Math.sin(p.a); var py = top + 70 + p.y * (bh - 80); x.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.4 * (z + 1) / 2) + ')'; x.beginPath(); x.arc(px, py, 1.2 + z * 0.8 + 0.8, 0, 6.283); x.fill(); });
      x.restore();
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - bw / 2, top + 20); x.lineTo(cx - bw / 2, base); x.lineTo(cx + bw / 2, base); x.lineTo(cx + bw / 2, top + 20); x.stroke();
      x.save(); x.translate(cx, base - 10); x.scale(Math.cos(ph * 3), 1); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-bw * 0.16, -5, bw * 0.32, 10, 5); x.fill(); x.restore();
      if (heat) for (var s = 0; s < 3; s++) { var sy = (t * 30 + s * 30) % 60; x.strokeStyle = 'rgba(255,255,255,' + (0.35 * (1 - sy / 60)) + ')'; x.beginPath(); x.moveTo(cx - 30 + s * 30, top + 10 - sy); x.bezierCurveTo(cx - 40 + s * 30, top - 5 - sy, cx - 20 + s * 30, top - 15 - sy, cx - 30 + s * 30, top - 30 - sy); x.stroke(); }
      x.fillStyle = 'rgba(255,255,255,.5)'; x.font = '500 11px ui-monospace,monospace';
      x.fillText(val === 0 ? 'Stopped' : heat ? 'Hot plate on: the plate stays hot after switching off' : 'Faster speed, deeper vortex', 22, Hh - 18);
    }
    function ultra(dt){
      var pw = val / 100, tw = Math.min(W * 0.75, 540), th = Hh - 110, tx = W / 2 - tw / 2, ty = 40;
      x.fillStyle = 'rgba(162,77,255,.16)'; x.fillRect(tx, ty + 30, tw, th - 30);
      x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(tx, ty); x.lineTo(tx, ty + th); x.lineTo(tx + tw, ty + th); x.lineTo(tx + tw, ty); x.stroke();
      for (var i = 0; i < 4; i++) { x.fillStyle = 'rgba(248,96,24,' + (0.3 + pw * 0.6 * (0.6 + 0.4 * Math.sin(t * 40 + i))) + ')'; x.fillRect(tx + tw * (0.12 + i * 0.22), ty + th + 4, tw * 0.14, 6); }
      if (mode === 0) { x.strokeStyle = 'rgba(255,255,255,.3)'; x.setLineDash([4, 5]); x.strokeRect(tx + 30, ty + 60, tw - 60, th - 110); x.setLineDash([]); x.fillStyle = 'rgba(255,255,255,.12)'; for (var j = 0; j < 4; j++) { x.beginPath(); x.roundRect(tx + 60 + j * (tw - 140) / 3, ty + 90, 30, th - 170, 8); x.fill(); } }
      else { x.strokeStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.roundRect(W / 2 - 50, ty + 10, 100, th - 40, 14); x.stroke(); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(W / 2 - 48, ty + 50, 96, th - 82); }
      P.forEach(function(p){
        p.life += dt * (0.4 + pw * 2.4) * (0.5 + p.s);
        if (p.life > 1) { p.life = 0; p.x = mode === 0 ? tx + 10 + Math.random() * (tw - 20) : W / 2 - 40 + Math.random() * 80; p.yy = ty + th - 10 - Math.random() * (th - 60); }
        if (p.x == null || pw === 0) return;
        if (mode === 0) {
          var rr = 1 + p.life * 5 * p.s;
          if (p.life > 0.92) { x.fillStyle = 'rgba(255,200,160,' + (1 - p.life) * 8 + ')'; x.beginPath(); x.arc(p.x, p.yy, 8, 0, 6.283); x.fill(); }
          else { x.strokeStyle = 'rgba(255,255,255,' + (0.2 + 0.5 * p.life) + ')'; x.lineWidth = 1; x.beginPath(); x.arc(p.x, p.yy, rr, 0, 6.283); x.stroke(); }
        } else {
          var y = ty + th - 20 - p.life * (th - 60); x.strokeStyle = 'rgba(255,255,255,' + (0.6 - p.life * 0.5) + ')'; x.lineWidth = 1; x.beginPath(); x.arc(p.x, y, 1 + p.life * 3, 0, 6.283); x.stroke();
        }
      });
      x.fillStyle = 'rgba(255,255,255,.5)'; x.font = '500 11px ui-monospace,monospace';
      x.fillText(pw === 0 ? 'Off' : mode === 0 ? 'Tiny bubbles form and collapse: cavitation' : 'Dissolved gas gathers into bubbles and rises out', 22, Hh - 18);
    }
    (function loop(now){
      requestAnimationFrame(loop);
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!vis) return; t += dt;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, Hh);
      if (reduce) dt = 0;
      (k === 'shaker' ? shaker : k === 'stirrer' ? stirrer : ultra)(dt);
    })(performance.now());
  })();

  if (gsap && !reduce) {
    gsap.fromTo('#adT .w>span', { yPercent: 110 }, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.04, delay: 0.3 });
    if (ST) {
      gsap.fromTo(cov, { clipPath: 'inset(0% 14% 0% 14% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 40px)', ease: 'none', scrollTrigger: { trigger: '#adCover', start: 'top 85%', end: 'top 15%', scrub: true } });
      gsap.fromTo(cov.firstChild, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#adCover', start: 'top bottom', end: 'bottom top', scrub: true } });
      body.querySelectorAll('.ad-fig').forEach(function(f){ var im = f.querySelector('img'); gsap.fromTo(f.firstChild, { clipPath: 'inset(12% 8% 12% 8% round 30px)' }, { clipPath: 'inset(0% 0% 0% 0% round 30px)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 95%', end: 'top 40%', scrub: true } }); gsap.fromTo(im, { yPercent: -8, scale: 1.2 }, { yPercent: 8, scale: 1.05, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } }); });
      body.querySelectorAll('h2,.tk,.sim,.cl,.ad-end').forEach(function(el){ gsap.fromTo(el, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }); });
      gsap.fromTo('.nx', { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.nx', start: 'top 88%', once: true } });
      gsap.fromTo('#adRel > *', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '#adRel', start: 'top 90%', once: true } });
    }
  } else { cov.style.clipPath = 'none'; }
  prog();
  if (ST) ST.refresh();
})();
