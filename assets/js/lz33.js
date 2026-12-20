(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  if (!$('smData')) return;
  var D = JSON.parse($('smData').textContent), N = D.nodes, byId = {};
  var COL = { Shop: '#c48bff', Catalogs: '#5ee7ff', Request: '#ff7a3d', Company: '#ffd2bb', Account: '#9be7b5', Legal: '#a39bb0' };
  N.forEach(function(n, i){ n.i = i; n.deg = 0; n.nb = []; byId[n.id] = n; });
  var E = D.edges.map(function(e){ var a = byId[e[0]], b = byId[e[1]]; if (!a || !b) return null; a.deg++; b.deg++; a.nb.push(b); b.nb.push(a); return [a, b]; }).filter(Boolean);
  $('smStats').innerHTML = '<div><b>' + N.length + '</b><span>Pages</span></div><div><b>' + E.length + '</b><span>Links</span></div><div><b>' + D.groups.length + '</b><span>Areas</span></div>';
  var on = {}; D.groups.forEach(function(g){ on[g] = true; });
  $('smLeg').innerHTML = D.groups.map(function(g){ return '<button type="button" data-g="' + g + '" aria-pressed="true"><i style="background:' + COL[g] + '"></i>' + g + '</button>'; }).join('');
  $('smLeg').addEventListener('click', function(e){ var b = e.target.closest('button[data-g]'); if (!b) return; on[b.dataset.g] = !on[b.dataset.g]; b.setAttribute('aria-pressed', on[b.dataset.g]); });

  $('smCols').innerHTML = D.groups.map(function(g){ var L = N.filter(function(n){ return n.g === g; }); return '<div class="sm-g"><h3><i style="background:' + COL[g] + '"></i>' + g + '<em>' + L.length + '</em></h3><ul>' + L.map(function(n){ return '<li><a href="' + n.id + '.html" data-id="' + n.id + '"><b>' + esc(n.t) + '</b>' + (n.d ? '<span>' + esc(n.d) + '</span>' : '') + '<small>' + n.id + '.html · ' + n.deg + ' link' + (n.deg === 1 ? '' : 's') + '</small></a></li>'; }).join('') + '</ul></div>'; }).join('');

  var cv = $('smC'), map = $('smMap'), x = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2);
  function size(){ W = map.clientWidth; H = map.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }
  size(); addEventListener('resize', size);
  var GI = {}; D.groups.forEach(function(g, i){ var a = i / D.groups.length * Math.PI * 2 - Math.PI / 2; GI[g] = [Math.cos(a), Math.sin(a)]; });
  N.forEach(function(n, i){ var c = GI[n.g]; n.x = c[0] * 200 + (Math.random() - 0.5) * 80; n.y = c[1] * 160 + (Math.random() - 0.5) * 80; n.vx = 0; n.vy = 0; n.r = 5 + Math.sqrt(n.deg) * 2.6; if (n.id === 'index') n.r += 6; });
  var cam = { x: 0, y: 0, z: 1 }, hov = null, drag = null, pan = null, q = '', t0 = performance.now(), alpha = 1;
  function step(){
    var k = Math.min(W, H) / 900;
    for (var i = 0; i < N.length; i++) { var a = N[i];
      for (var j = i + 1; j < N.length; j++) { var b = N[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy + 1, f = 2600 / d2; a.vx -= dx * f * 0.01; a.vy -= dy * f * 0.01; b.vx += dx * f * 0.01; b.vy += dy * f * 0.01; }
      var c = GI[a.g]; a.vx += (c[0] * 250 * (k + 0.4) - a.x) * 0.004; a.vy += (c[1] * 190 * (k + 0.4) - a.y) * 0.004; }
    E.forEach(function(e){ var a = e[0], b = e[1], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1, f = (d - 120) * 0.0016; a.vx += dx / d * f * 12; a.vy += dy / d * f * 12; b.vx -= dx / d * f * 12; b.vy -= dy / d * f * 12; });
    N.forEach(function(n){ if (n === drag) return; n.vx *= 0.82; n.vy *= 0.82; n.x += n.vx * alpha; n.y += n.vy * alpha; });
    alpha = Math.max(reduce ? 0 : 0.04, alpha * 0.995);
  }
  if (reduce) for (var s = 0; s < 400; s++) { alpha = 1; step(); }
  function toScreen(n){ return [W / 2 + (n.x - cam.x) * cam.z, H / 2 + (n.y - cam.y) * cam.z]; }
  function toWorld(px, py){ return [(px - W / 2) / cam.z + cam.x, (py - H / 2) / cam.z + cam.y]; }
  function pick(px, py){ var best = null, bd = 1e9; N.forEach(function(n){ if (!on[n.g]) return; var p = toScreen(n), d = Math.hypot(p[0] - px, p[1] - py); if (d < n.r * cam.z + 10 && d < bd) { bd = d; best = n; } }); return best; }
  function match(n){ return q && (n.t.toLowerCase().indexOf(q) > -1 || n.id.indexOf(q) > -1); }
  function draw(now){
    var t = (now - t0) / 1000;
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    var focus = hov || null, fset = focus ? [focus].concat(focus.nb) : null;
    E.forEach(function(e){ var a = e[0], b = e[1]; if (!on[a.g] || !on[b.g]) return;
      var A = toScreen(a), B = toScreen(b), hl = focus && (a === focus || b === focus);
      x.strokeStyle = hl ? COL[focus.g] : 'rgba(196,139,255,' + (focus ? 0.04 : 0.12) + ')'; x.lineWidth = hl ? 1.6 : 1;
      x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); x.stroke();
      if (hl && !reduce) { var f = (t * 0.6 + a.i * 0.13) % 1, o = a === focus ? [A, B] : [B, A]; x.fillStyle = '#fff'; x.beginPath(); x.arc(o[0][0] + (o[1][0] - o[0][0]) * f, o[0][1] + (o[1][1] - o[0][1]) * f, 2.2, 0, 7); x.fill(); }
    });
    N.forEach(function(n){ if (!on[n.g]) return; var p = toScreen(n), r = n.r * cam.z, dim = fset && fset.indexOf(n) < 0, m = match(n);
      var g = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 3.2); g.addColorStop(0, COL[n.g] + (dim ? '22' : '66')); g.addColorStop(1, COL[n.g] + '00');
      x.fillStyle = g; x.beginPath(); x.arc(p[0], p[1], r * 3.2, 0, 7); x.fill();
      x.fillStyle = dim ? 'rgba(255,255,255,.25)' : COL[n.g]; x.beginPath(); x.arc(p[0], p[1], r * (n === hov ? 1.3 : 1), 0, 7); x.fill();
      if (m) { x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.arc(p[0], p[1], r + 6 + Math.sin(t * 5) * 2, 0, 7); x.stroke(); }
      if (!dim && (cam.z > 0.75 || n === hov || n.deg > 7 || m)) { x.fillStyle = n === hov || m ? '#fff' : 'rgba(255,255,255,.72)'; x.font = (n === hov ? '600 13px ' : '500 11.5px ') + 'Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.fillText(n.t.length > 26 ? n.t.slice(0, 24) + '…' : n.t, p[0], p[1] + r + 15); }
    });
  }
  var vis = true; if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; }).observe(map);
  (function loop(now){ requestAnimationFrame(loop); if (!vis) return; step(); draw(now); })(performance.now());

  function pos(e){ var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  var down = null;
  cv.addEventListener('pointerdown', function(e){ var p = pos(e), n = pick(p[0], p[1]); down = { p: p, n: n, moved: 0 }; if (n) { drag = n; alpha = Math.max(alpha, 0.5); } else pan = { p: p, c: [cam.x, cam.y] }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', function(e){
    var p = pos(e);
    if (down) down.moved = Math.max(down.moved, Math.hypot(p[0] - down.p[0], p[1] - down.p[1]));
    if (drag) { var w = toWorld(p[0], p[1]); drag.x = w[0]; drag.y = w[1]; drag.vx = drag.vy = 0; }
    else if (pan) { cam.x = pan.c[0] - (p[0] - pan.p[0]) / cam.z; cam.y = pan.c[1] - (p[1] - pan.p[1]) / cam.z; }
    var n = drag || pick(p[0], p[1]); hov = n; var tip = $('smTip');
    if (n) { tip.hidden = false; tip.innerHTML = '<b>' + esc(n.t) + '</b>' + (n.d ? '<span>' + esc(n.d) + '</span>' : '') + '<em>' + n.g + ' · ' + n.deg + ' link' + (n.deg === 1 ? '' : 's') + ' · click to open</em>'; var tx = Math.min(p[0], W - 300); tip.style.left = tx + 'px'; tip.style.top = Math.min(p[1], H - 120) + 'px'; cv.style.cursor = 'pointer'; } else { tip.hidden = true; cv.style.cursor = ''; }
  });
  function up(){ if (down && down.n && down.moved < 5) location.href = down.n.id + '.html'; down = null; drag = null; pan = null; }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', function(){ if (!drag) { hov = null; $('smTip').hidden = true; } });
  cv.addEventListener('wheel', function(e){ if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); var p = pos(e), w = toWorld(p[0], p[1]); cam.z = Math.max(0.5, Math.min(2.6, cam.z * (e.deltaY < 0 ? 1.12 : 0.89))); var w2 = toWorld(p[0], p[1]); cam.x += w[0] - w2[0]; cam.y += w[1] - w2[1]; }, { passive: false });
  $('smReset').addEventListener('click', function(){ cam = { x: 0, y: 0, z: W < 600 ? 0.62 : 1 }; alpha = 1; q = ''; $('smQ').value = ''; });
  cam.z = W < 600 ? 0.62 : 1;
  $('smQ').addEventListener('input', function(){ q = this.value.trim().toLowerCase(); var m = N.filter(match);
    document.querySelectorAll('.sm-g a').forEach(function(a){ a.classList.toggle('hl', !!q && m.some(function(n){ return n.id === a.dataset.id; })); });
    if (m.length === 1) { var n = m[0]; if (gsap) gsap.to(cam, { x: n.x, y: n.y, z: 1.4, duration: 1, ease: 'expo.out' }); else { cam.x = n.x; cam.y = n.y; } hov = n; } });
  $('smQ').addEventListener('keydown', function(e){ if (e.key === 'Enter') { var m = N.filter(match); if (m[0]) location.href = m[0].id + '.html'; } });
  if (gsap && !reduce) { gsap.from('.sm-t, .sm-p, .sm-stats', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: 0.2 }); gsap.from('.sm-map', { y: 60, opacity: 0, duration: 1.4, ease: 'expo.out', delay: 0.4 }); }
})();
