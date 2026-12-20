(function(){
  var LZ = window.LZ || {}, reduce = !!LZ.reduce, gsap = window.gsap;
  function $(id){ return document.getElementById(id); }
  var DPR = Math.min(devicePixelRatio || 1, 2);
  function fit(cv){ var w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * DPR)) { cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR); } var x = cv.getContext('2d'); x.setTransform(DPR, 0, 0, DPR, 0, 0); return { x: x, w: w, h: h }; }
  function rr(x, a, b, w, h, r){ x.beginPath(); if (x.roundRect) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); }
  var vis = {};
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ vis[e.target.id] = e.isIntersecting; }); });
    ['agShake', 'agStir', 'agSon'].forEach(function(id){ io.observe($(id)); });
  }
  function pr(code, name, note){ return '<a class="ag-pr" href="showroom.html?c=' + code + '"><img src="assets/img/products/' + code.toLowerCase() + '.webp" alt=""><span><b>' + name + '</b><small>' + code + ' · ' + note + '</small></span></a>'; }

  var SH = {
    orbital: { t: 'Orbital', d: 'The platform travels in a small circle, so liquid swirls smoothly around the flask wall. It keeps a culture or solution evenly mixed without splashing.', l: ['Cell and microbial cultures in flasks', 'Dissolving powders and general mixing', 'Larger amplitude for bigger flasks, smaller for plates and tubes'], p: pr('BZSS-501', 'Circular Shaker', '20 mm, 40 – 200 rpm') + pr('BZSK-501', 'Digital Shaker', 'orbital or linear, to 500 rpm') + pr('BZDTS-501', 'Desktop Shaker', 'with temperature, 5 – 60 °C') },
    linear: { t: 'Linear', d: 'The platform moves straight back and forth. Liquid washes from end to end, which suits extraction and washing steps where phases need to meet.', l: ['Extractions and liquid–liquid mixing', 'Washing membranes and filters', 'Tubes laid flat along the stroke direction'], p: pr('BZSK-501', 'Digital Shaker', 'orbital or linear, to 500 rpm') },
    rock: { t: '3D rocking', d: 'The platform tilts gently in every direction, like a slow wave. Liquid rolls across the surface instead of swirling, so it is kind to delicate samples.', l: ['Staining and de-staining gels', 'Washing blots', 'Gentle mixing where foam or shear must be avoided'], p: pr('BZDS-502', '3D Oscillator Shaker', '10° tilt, 10 – 80 rpm') }
  };
  var mode = 'orbital', rpm = 120;
  function shSet(m){
    mode = m; var o = SH[m];
    [].forEach.call(document.querySelectorAll('#shake .ag-seg button'), function(b){ b.setAttribute('aria-pressed', b.dataset.m === m ? 'true' : 'false'); });
    $('agShT').textContent = o.t; $('agShD').textContent = o.d; $('agShL').innerHTML = o.l.map(function(s){ return '<li>' + s + '</li>'; }).join(''); $('agShP').innerHTML = o.p;
    if (m === 'rock' && rpm > 80) { rpm = 60; $('agShS').value = 60; }
    $('agShS').max = m === 'rock' ? 80 : 300; $('agShV').textContent = rpm + ' rpm';
  }
  document.querySelector('#shake .ag-seg').addEventListener('click', function(e){ var b = e.target.closest('button'); if (b) shSet(b.dataset.m); });
  $('agShS').addEventListener('input', function(){ rpm = +this.value; $('agShV').textContent = rpm + ' rpm'; });
  shSet('orbital');
  var ph = 0, drops = [];
  for (var i = 0; i < 3; i++) { var a = []; for (var j = 0; j < 46; j++) a.push({ a: Math.random() * 6.28, r: Math.sqrt(Math.random()) * 0.82, s: 0.6 + Math.random() * 0.8 }); drops.push(a); }
  function drawShake(dt){
    var c = fit($('agShake')), x = c.x, w = c.w, h = c.h, cx = w / 2, cy = h / 2;
    ph += dt * rpm / 60 * Math.PI * 2;
    var ox = 0, oy = 0, tx = 0, ty = 0, amp = Math.min(w, h) * 0.028;
    if (mode === 'orbital') { ox = Math.cos(ph) * amp; oy = Math.sin(ph) * amp; }
    else if (mode === 'linear') { ox = Math.sin(ph) * amp * 1.5; }
    else { tx = Math.cos(ph); ty = Math.sin(ph); }
    x.clearRect(0, 0, w, h);
    var g = x.createRadialGradient(cx, cy + h * 0.1, 10, cx, cy + h * 0.1, w * 0.5); g.addColorStop(0, 'rgba(112,24,160,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    var PW = w * 0.72, PH = h * 0.6;
    x.save(); x.translate(cx + ox, cy + oy);
    if (mode === 'rock') x.transform(1 + tx * 0.04, ty * 0.03, tx * 0.03, 1 + ty * 0.04, 0, 0);
    x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 40; x.shadowOffsetY = 18;
    rr(x, -PW / 2, -PH / 2, PW, PH, 22); var pg = x.createLinearGradient(0, -PH / 2, 0, PH / 2); pg.addColorStop(0, '#2b2532'); pg.addColorStop(1, '#17121d'); x.fillStyle = pg; x.fill();
    x.shadowColor = 'transparent'; x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1; x.stroke();
    x.fillStyle = 'rgba(255,255,255,.035)';
    for (var gx = -PW / 2 + 18; gx < PW / 2 - 10; gx += 18) for (var gy = -PH / 2 + 18; gy < PH / 2 - 10; gy += 18) { x.beginPath(); x.arc(gx, gy, 1.2, 0, 6.28); x.fill(); }
    var R = Math.min(PW / 3, PH) * 0.36;
    [-1, 0, 1].forEach(function(k, fi){
      var fx = k * PW * 0.3, fy = 0;
      x.save(); x.translate(fx, fy);
      x.beginPath(); x.arc(0, 0, R + 6, 0, 6.28); x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 6; x.stroke();
      var lg = x.createRadialGradient(-R * 0.3, -R * 0.3, 2, 0, 0, R); lg.addColorStop(0, 'rgba(255,255,255,.14)'); lg.addColorStop(1, 'rgba(255,255,255,.03)');
      x.beginPath(); x.arc(0, 0, R, 0, 6.28); x.fillStyle = lg; x.fill(); x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 1.4; x.stroke();
      var sh = Math.min(1, rpm / 220), lx = 0, ly = 0;
      if (mode === 'orbital') { lx = -Math.cos(ph - 0.9) * R * 0.32 * sh; ly = -Math.sin(ph - 0.9) * R * 0.32 * sh; }
      else if (mode === 'linear') { lx = -Math.sin(ph - 0.8) * R * 0.4 * sh; }
      else { lx = tx * R * 0.25; ly = ty * R * 0.25; }
      x.save(); x.beginPath(); x.arc(0, 0, R - 2, 0, 6.28); x.clip();
      var liq = x.createRadialGradient(lx, ly, 2, lx, ly, R * 1.1); liq.addColorStop(0, fi === 1 ? 'rgba(255,140,80,.85)' : 'rgba(196,139,255,.85)'); liq.addColorStop(1, fi === 1 ? 'rgba(248,96,24,.15)' : 'rgba(112,24,160,.2)');
      x.beginPath(); x.ellipse(lx * 0.5, ly * 0.5, R * (0.82 + sh * 0.12), R * (0.82 - (mode === 'linear' ? sh * 0.12 : 0)), mode === 'orbital' ? ph : 0, 0, 6.28); x.fillStyle = liq; x.fill();
      x.fillStyle = 'rgba(255,255,255,.75)';
      drops[fi].forEach(function(d){
        if (mode === 'orbital') d.a += dt * rpm / 60 * 1.3 * d.s * (1 - d.r * 0.4);
        else if (mode === 'linear') d.a += dt * Math.sin(ph) * 0.6 * d.s;
        else d.a += dt * 0.25 * d.s;
        var px = Math.cos(d.a) * d.r * R * 0.8 + lx * 0.4, py = Math.sin(d.a) * d.r * R * 0.8 + ly * 0.4;
        x.globalAlpha = 0.25 + d.s * 0.4; x.beginPath(); x.arc(px, py, 1.3, 0, 6.28); x.fill();
      });
      x.globalAlpha = 1; x.restore();
      x.beginPath(); x.arc(-R * 0.35, -R * 0.4, R * 0.28, 3.6, 4.6); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; x.stroke();
      x.restore();
    });
    x.restore();
    x.fillStyle = 'rgba(255,255,255,.4)'; x.font = '500 11px "Geist Mono", monospace'; x.fillText('TOP VIEW · ' + SH[mode].t.toUpperCase(), 20, 28);
    x.strokeStyle = 'rgba(255,180,140,.7)'; x.lineWidth = 1.2; x.beginPath();
    var ix = w - 46, iy = 26;
    if (mode === 'orbital') { x.arc(ix, iy, 9, 0, 6.28); x.stroke(); x.beginPath(); x.arc(ix + Math.cos(ph) * 9, iy + Math.sin(ph) * 9, 2.5, 0, 6.28); x.fillStyle = '#ff7a3d'; x.fill(); }
    else if (mode === 'linear') { x.moveTo(ix - 14, iy); x.lineTo(ix + 14, iy); x.stroke(); x.beginPath(); x.arc(ix + Math.sin(ph) * 13, iy, 2.5, 0, 6.28); x.fillStyle = '#ff7a3d'; x.fill(); }
    else { x.ellipse(ix, iy, 13, 6, 0, 0, 6.28); x.stroke(); x.beginPath(); x.arc(ix + tx * 13, iy + ty * 6, 2.5, 0, 6.28); x.fillStyle = '#ff7a3d'; x.fill(); }
  }

  var VIS = [{ n: 'Water-like', k: 1 }, { n: 'Oil-like', k: 0.55 }, { n: 'Syrup-like', k: 0.28 }];
  var st = { rpm: 600, v: 0, bar: 40, ang: 0, cur: 0, dec: false };
  function stState(){
    var lim = 1600 * VIS[st.v].k * (0.65 + (st.bar - 10) / 70 * 0.55);
    var big = st.bar > 70, small = st.bar < 20;
    st.dec = st.rpm > lim; var box = $('agStState'), t, s, cl;
    if (st.rpm === 0) { t = 'Stopped'; s = 'Raise the speed slowly to start the vortex.'; cl = ''; }
    else if (st.dec) { t = 'Bar has decoupled'; s = 'It is rattling and no longer following the magnet. Turn the speed down, then raise it more slowly.'; cl = 'bad'; }
    else if (big) { t = 'Bar is close to the wall'; s = 'A very long bar in this beaker can knock the glass. Try a shorter bar.'; cl = 'bad'; }
    else if (small && st.rpm < 400) { t = 'Weak mixing'; s = 'A short bar at low speed barely moves the liquid at the edges.'; cl = ''; }
    else if (st.rpm > lim * 0.85) { t = 'Near the limit'; s = 'Deep vortex. Any more speed and the bar may decouple.'; cl = ''; }
    else { t = 'Good, stable vortex'; s = 'The bar follows the magnet and the whole volume is moving.'; cl = 'ok'; }
    box.className = 'ag-state ' + cl; box.querySelector('b').textContent = t; box.querySelector('span').textContent = s;
  }
  $('agStS').addEventListener('input', function(){ st.rpm = +this.value; $('agStV').textContent = st.rpm + ' rpm'; stState(); });
  $('agStVi').addEventListener('input', function(){ st.v = +this.value; $('agStVv').textContent = VIS[st.v].n; stState(); });
  $('agStB').addEventListener('input', function(){ st.bar = +this.value; $('agStBv').textContent = st.bar + ' mm'; stState(); });
  stState();
  var bub = []; for (var b = 0; b < 30; b++) bub.push({ x: Math.random(), y: Math.random(), s: Math.random() });
  function drawStir(dt){
    var c = fit($('agStir')), x = c.x, w = c.w, h = c.h;
    x.clearRect(0, 0, w, h);
    var bw = w * 0.42, bh = h * 0.5, bx = w / 2 - bw / 2, by = h * 0.2, base = by + bh;
    var eff = st.dec ? st.rpm * 0.15 : st.rpm; st.cur += (eff - st.cur) * Math.min(1, dt * 3);
    st.ang += dt * st.cur / 60 * Math.PI * 2 * (st.dec ? 1 : 1);
    var px = w / 2 - w * 0.3, py = base + 6;
    rr(x, px, py, w * 0.6, h * 0.08, 10); var hp = x.createLinearGradient(0, py, 0, py + h * 0.08); hp.addColorStop(0, '#d9d4de'); hp.addColorStop(1, '#8d8794'); x.fillStyle = hp; x.fill();
    rr(x, px - w * 0.02, py + h * 0.08, w * 0.64, h * 0.12, 14); var bd = x.createLinearGradient(0, py + h * 0.08, 0, py + h * 0.2); bd.addColorStop(0, '#2a2430'); bd.addColorStop(1, '#141017'); x.fillStyle = bd; x.fill();
    x.fillStyle = '#ff7a3d'; x.beginPath(); x.arc(px + w * 0.06, py + h * 0.14, 4, 0, 6.28); x.fill();
    x.fillStyle = 'rgba(255,255,255,.5)'; x.font = '500 10px "Geist Mono", monospace'; x.fillText(Math.round(st.cur) + ' RPM', px + w * 0.47, py + h * 0.15);
    var fill = by + bh * 0.3, depth = Math.min(bh * 0.6, (st.cur / 1600) * bh * 0.75 * VIS[st.v].k + st.cur / 1600 * bh * 0.1);
    var col = st.v === 0 ? ['rgba(196,139,255,.55)', 'rgba(112,24,160,.65)'] : st.v === 1 ? ['rgba(255,190,110,.6)', 'rgba(200,110,30,.7)'] : ['rgba(255,140,80,.75)', 'rgba(160,50,10,.85)'];
    x.save(); rr(x, bx, by, bw, bh, 10); x.clip();
    var lq = x.createLinearGradient(0, fill, 0, base); lq.addColorStop(0, col[0]); lq.addColorStop(1, col[1]);
    x.beginPath(); x.moveTo(bx, fill - depth * 0.12);
    var N = 40; for (var i = 0; i <= N; i++) { var u = i / N, xx = bx + u * bw, d = (u - 0.5) * 2, yy = fill - depth * 0.12 + depth * Math.exp(-d * d * 5) + Math.sin(u * 14 + st.ang * 0.4) * Math.min(2, st.cur / 400); x.lineTo(xx, yy); }
    x.lineTo(bx + bw, base); x.lineTo(bx, base); x.closePath(); x.fillStyle = lq; x.fill();
    x.fillStyle = 'rgba(255,255,255,.55)';
    bub.forEach(function(p){ p.x += dt * (st.cur / 1600) * (p.y < 0.5 ? 0.6 : -0.6) * (0.4 + p.s) * VIS[st.v].k; if (p.x > 1) p.x -= 1; if (p.x < 0) p.x += 1; var yy = fill + 12 + p.y * (base - fill - 30); var xx = bx + 10 + p.x * (bw - 20); if (yy > fill + depth * Math.exp(-Math.pow((p.x - 0.5) * 2, 2) * 5)) { x.globalAlpha = 0.2 + p.s * 0.35; x.beginPath(); x.arc(xx, yy, 1.2 + p.s, 0, 6.28); x.fill(); } });
    x.globalAlpha = 1;
    var bl = Math.min(bw * 0.96, bw * st.bar / 80 * 0.9), wob = st.dec ? Math.sin(st.ang * 3.1) * 6 : 0;
    var vis2 = Math.abs(Math.cos(st.ang)) * bl;
    rr(x, w / 2 - vis2 / 2 + wob, base - 11 + (st.dec ? Math.abs(Math.sin(st.ang * 2)) * -4 : 0), Math.max(8, vis2), 8, 4); x.fillStyle = '#f4f2f6'; x.fill();
    x.restore();
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(bx, by - 4); x.lineTo(bx, base - 10); x.quadraticCurveTo(bx, base, bx + 10, base); x.lineTo(bx + bw - 10, base); x.quadraticCurveTo(bx + bw, base, bx + bw, base - 10); x.lineTo(bx + bw, by - 4); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(bx + 8, by + 6, 6, bh * 0.7);
    for (var m = 1; m < 5; m++) { x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(bx + bw - 22, by + bh * m / 5, 12, 1); }
    x.fillStyle = 'rgba(255,255,255,.4)'; x.font = '500 11px "Geist Mono", monospace'; x.fillText('SIDE VIEW · ' + VIS[st.v].n.toUpperCase(), 20, 28);
  }

  var SO = { 25: { d: 'Lower frequency makes fewer, larger cavitation bubbles that collapse with more force. It suits robust parts with heavy, stubborn deposits.', n: 14, r: [3, 7] }, 40: { d: 'The everyday middle ground and the frequency of the Laboze Mini and Industrial cleaners. Strong enough for most lab glassware and tools, gentle enough for general use.', n: 34, r: [2, 4.2] }, 80: { d: 'Higher frequency makes many small bubbles with gentler collapse, reaching into fine detail. It suits delicate and polished parts.', n: 70, r: [1, 2.2] } };
  var fq = 40, deg = false, cav = [];
  function soSet(f){
    fq = f; [].forEach.call(document.querySelectorAll('#sonic .ag-seg button'), function(b){ b.setAttribute('aria-pressed', +b.dataset.f === f ? 'true' : 'false'); });
    $('agSoT').textContent = f + ' kHz'; $('agSoD').textContent = SO[f].d;
  }
  document.querySelector('#sonic .ag-seg').addEventListener('click', function(e){ var b = e.target.closest('button'); if (b) soSet(+b.dataset.f); });
  $('agDeg').addEventListener('change', function(){ deg = this.checked; });
  soSet(40);
  var tS = 0;
  function drawSon(dt){
    var c = fit($('agSon')), x = c.x, w = c.w, h = c.h; tS += dt;
    x.clearRect(0, 0, w, h);
    var tw = w * 0.7, th = h * 0.52, tx = w / 2 - tw / 2, ty = h * 0.24;
    rr(x, tx - 14, ty - 10, tw + 28, th + 52, 20); var sg = x.createLinearGradient(tx, 0, tx + tw, 0); sg.addColorStop(0, '#5d5a63'); sg.addColorStop(0.5, '#cfcbd4'); sg.addColorStop(1, '#5d5a63'); x.fillStyle = sg; x.fill();
    rr(x, tx, ty, tw, th, 10); x.fillStyle = '#121016'; x.fill();
    x.save(); rr(x, tx, ty, tw, th, 10); x.clip();
    var wl = ty + th * 0.14;
    var lq = x.createLinearGradient(0, wl, 0, ty + th); lq.addColorStop(0, 'rgba(150,200,255,.28)'); lq.addColorStop(1, 'rgba(112,24,160,.45)'); x.fillStyle = lq; x.fillRect(tx, wl, tw, th);
    var bk = { x: tx + tw * 0.22, y: wl + th * 0.12, w: tw * 0.56, h: th * 0.6 };
    x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 1;
    for (var gx = bk.x; gx <= bk.x + bk.w + 0.5; gx += bk.w / 10) { x.beginPath(); x.moveTo(gx, bk.y); x.lineTo(gx, bk.y + bk.h); x.stroke(); }
    x.beginPath(); x.moveTo(bk.x, bk.y + bk.h); x.lineTo(bk.x + bk.w, bk.y + bk.h); x.stroke();
    rr(x, bk.x + bk.w * 0.3, bk.y + bk.h * 0.3, bk.w * 0.4, bk.h * 0.5, 6); x.fillStyle = 'rgba(230,228,236,.85)'; x.fill();
    var S = SO[fq], k = deg ? 1 : 0.55, n = Math.round(S.n * k);
    while (cav.length < n) cav.push({ x: Math.random(), y: Math.random(), t: Math.random(), l: 0.4 + Math.random() * 0.6 });
    cav.length = n;
    cav.forEach(function(p){
      p.t += dt / p.l * (fq / 40) * 1.4; if (p.t > 1) { p.t = 0; p.x = Math.random(); p.y = Math.random(); }
      var r = S.r[0] + (S.r[1] - S.r[0]) * Math.sin(p.t * Math.PI), xx = tx + 8 + p.x * (tw - 16), yy = wl + 6 + p.y * (th * 0.86 - 10);
      if (p.t > 0.92) { x.strokeStyle = 'rgba(255,180,140,' + (1 - (p.t - 0.92) / 0.08) + ')'; x.lineWidth = 1; x.beginPath(); x.arc(xx, yy, r * 2.4, 0, 6.28); x.stroke(); }
      else { x.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.5 * Math.sin(p.t * Math.PI)) * (deg ? 1 : 0.7) + ')'; x.beginPath(); x.arc(xx, yy, r, 0, 6.28); x.fill(); }
    });
    if (!deg) { x.fillStyle = 'rgba(255,255,255,.35)'; for (var a = 0; a < 18; a++) { var ay = wl + th * 0.8 - ((tS * 30 + a * 37) % (th * 0.8)); x.beginPath(); x.arc(tx + 20 + (a * 53) % (tw - 40), ay, 1.6, 0, 6.28); x.fill(); } }
    for (var wv = 0; wv < 6; wv++) { var yy2 = ty + th - ((tS * 60 * fq / 40 + wv * th / 6) % th); if (yy2 > wl) { x.strokeStyle = 'rgba(196,139,255,.12)'; x.beginPath(); x.moveTo(tx, yy2); x.lineTo(tx + tw, yy2); x.stroke(); } }
    x.restore();
    for (var tr = 0; tr < 4; tr++) { rr(x, tx + tw * (0.14 + tr * 0.22), ty + th + 8, tw * 0.12, 10, 4); x.fillStyle = 'rgba(255,122,61,' + (0.4 + 0.4 * Math.abs(Math.sin(tS * 8 + tr))) + ')'; x.fill(); }
    rr(x, tx + tw - 90, ty + th + 24, 80, 16, 4); x.fillStyle = '#0e0c11'; x.fill(); x.fillStyle = '#ff9a66'; x.font = '500 10px "Geist Mono", monospace'; x.fillText(fq + ' kHz', tx + tw - 80, ty + th + 36);
    x.fillStyle = 'rgba(255,255,255,.4)'; x.font = '500 11px "Geist Mono", monospace'; x.fillText('CROSS SECTION · ' + (deg ? 'DEGASSED' : 'FRESH LIQUID, AIR BUBBLES'), 20, 28);
  }

  var last = performance.now();
  function loop(now){
    requestAnimationFrame(loop); var dt = Math.min(0.05, (now - last) / 1000); last = now; if (reduce) dt *= 0.25; if (document.hidden) return;
    if (vis.agShake !== false) drawShake(dt); if (vis.agStir !== false) drawStir(dt); if (vis.agSon !== false) drawSon(dt);
  }
  requestAnimationFrame(loop);

  var rv = document.querySelectorAll('.ag-vis, .ag-txt, .ag-eg');
  [].forEach.call(rv, function(e){ e.classList.add('ag-rv'); });
  if ('IntersectionObserver' in window && !reduce) { var ro = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }); }, { rootMargin: '0px 0px -10% 0px' }); [].forEach.call(rv, function(e){ ro.observe(e); }); }
  else [].forEach.call(rv, function(e){ e.classList.add('in'); });
  if (gsap && !reduce) { gsap.from('.ag-t span, .ag-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.2 }); }
})();
