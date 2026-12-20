(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(t){ var e = $('nfToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2800); }
  function parse(id){ try { return JSON.parse($(id).textContent); } catch (e) { return []; } }

  var PAGES = parse('nfPages').map(function(p){ return { id: p[0], t: p[1], g: p[2], k: (p[0] + ' ' + p[1] + ' ' + p[3]).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean) }; });
  var PRODS = parse('nfProds').map(function(p){ return { code: p[0], name: p[1] }; });

  function lev(a, b){
    if (a === b) return 0;
    var m = a.length, n = b.length, prev = [], cur, i, j;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) { cur = [i]; for (j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
    return prev[n];
  }
  function sim(a, b){
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (b.indexOf(a) === 0 || a.indexOf(b) === 0) return 0.75 + 0.2 * Math.min(a.length, b.length) / Math.max(a.length, b.length);
    return Math.max(0, 1 - lev(a, b) / Math.max(a.length, b.length));
  }
  function rank(tokens){
    return PAGES.map(function(p){
      var sc = 0;
      tokens.forEach(function(t){ var best = 0; p.k.forEach(function(k){ var v = sim(t, k); if (v > best) best = v; }); sc += best; });
      return { p: p, s: tokens.length ? sc / tokens.length : 0 };
    }).sort(function(a, b){ return b.s - a.s; });
  }

  var raw = new URLSearchParams(location.search).get('from') || location.pathname;
  var seg = decodeURIComponent(String(raw).split('/').filter(Boolean).pop() || '').replace(/\.(html?|php|aspx?)$/i, '');
  var isSelf = !seg || /^404$/.test(seg);
  $('nfPath').textContent = isSelf ? 'this page' : '/' + seg;
  if (!isSelf) {
    var toks = seg.toLowerCase().replace(/([a-z])([0-9])/g, '$1 $2').split(/[^a-z0-9]+/).filter(function(t){ return t.length > 1; });
    var long = toks.filter(function(t){ return t.length > 2; }); if (long.length) toks = long;
    var rk = rank(toks), top = rk.length ? rk[0].s : 0;
    var r = rk.filter(function(x){ return x.s >= 0.55 && x.s >= top - 0.12; }).slice(0, 3);
    if (r.length) {
      $('nfSugL').innerHTML = r.map(function(x){ return '<a href="' + x.p.id + '.html"><i>' + esc(x.p.g) + '</i>' + esc(x.p.t) + '</a>'; }).join('');
      $('nfSug').hidden = false;
    }
    if (!$('nfQ').value) $('nfQ').value = toks.join(' ');
  }

  var q = $('nfQ'), ac = $('nfAc'), sel = -1, opts = [];
  function hi(text, term){ var i = text.toLowerCase().indexOf(term); return i < 0 ? esc(text) : esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + term.length)) + '</mark>' + esc(text.slice(i + term.length)); }
  function suggest(){
    var v = q.value.trim().toLowerCase(); sel = -1;
    if (v.length < 2) { ac.hidden = true; return; }
    var toks = v.split(/[^a-z0-9-]+/).filter(Boolean);
    var pg = rank(toks).filter(function(x){ return x.s >= 0.6; }).slice(0, 4).map(function(x){ return { h: x.p.id + '.html', t: x.p.t, g: x.p.g }; });
    var pr = PRODS.filter(function(p){ var s = (p.code + ' ' + p.name).toLowerCase(); return toks.every(function(t){ return s.indexOf(t) > -1 || s.split(/\s+/).some(function(w){ return sim(t, w) >= 0.75; }); }); }).slice(0, 4).map(function(p){ return { h: 'description.html?c=' + encodeURIComponent(p.code), t: p.name, g: p.code }; });
    opts = pr.concat(pg).slice(0, 6);
    if (!opts.length) { ac.hidden = true; return; }
    ac.innerHTML = opts.map(function(o, i){ return '<li role="option"><a href="' + o.h + '" data-i="' + i + '">' + hi(o.t, toks[0]) + '<span>' + esc(o.g) + '</span></a></li>'; }).join('');
    ac.hidden = false;
  }
  function mark(){ [].forEach.call(ac.querySelectorAll('a'), function(a, i){ a.setAttribute('aria-selected', i === sel ? 'true' : 'false'); }); }
  q.addEventListener('input', suggest);
  q.addEventListener('focus', suggest);
  q.addEventListener('keydown', function(e){
    if (ac.hidden) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(opts.length - 1, sel + 1); mark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(-1, sel - 1); mark(); }
    else if (e.key === 'Escape') { ac.hidden = true; }
  });
  document.addEventListener('click', function(e){ if (!e.target.closest('.nf-search')) ac.hidden = true; });
  $('nfForm').addEventListener('submit', function(e){
    e.preventDefault();
    if (sel > -1 && opts[sel]) { location.href = opts[sel].h; return; }
    var v = q.value.trim(); if (!v) { q.focus(); return; }
    location.href = 'searchproduct.html?q=' + encodeURIComponent(v);
  });

  var back = $('nfBack');
  if (history.length < 2 && !document.referrer) back.disabled = true;
  back.addEventListener('click', function(){ history.back(); });
  $('nfReport').addEventListener('click', function(){
    var info = 'Broken link on Laboze: ' + location.href + (document.referrer ? ' (came from ' + document.referrer + ')' : '');
    try { var l = JSON.parse(localStorage.getItem('lz-broken-links') || '[]'); l.unshift({ url: location.href, from: document.referrer, at: new Date().toISOString() }); localStorage.setItem('lz-broken-links', JSON.stringify(l.slice(0, 20))); } catch (x) {}
    var done = function(){ toast('Link details copied. Paste them on the contact page.'); setTimeout(function(){ location.href = 'contactus.html'; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(info).then(done, function(){ window.prompt('Copy these details', info); });
    else window.prompt('Copy these details', info);
  });

  [].forEach.call(document.querySelectorAll('.nf-card'), function(c){
    c.addEventListener('pointermove', function(e){ var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });

  (function(){
    var K = window.THREEKIT, cv = $('nfC'), host = $('nfStage');
    if (!K) return;
    var T = K.THREE, ren;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); ren.outputColorSpace = T.SRGBColorSpace; ren.toneMapping = T.ACESFilmicToneMapping;
    var sc = new T.Scene(), cam = new T.PerspectiveCamera(34, 2, 0.1, 200);
    try { var pm = new T.PMREMGenerator(ren); sc.environment = pm.fromScene(new K.RoomEnvironment(), 0.04).texture; } catch (e) {}
    sc.add(new T.AmbientLight(0xffffff, 0.25));
    var l1 = new T.PointLight(0xc48bff, 90, 60); l1.position.set(-10, 8, 10); sc.add(l1);
    var l2 = new T.PointLight(0xff7a3d, 80, 60); l2.position.set(10, -4, 10); sc.add(l2);
    var grp = new T.Group(); sc.add(grp);

    function sample(){
      var W = 900, H = 360, c = document.createElement('canvas'); c.width = W; c.height = H;
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '800 330px Sora, Inter, system-ui, sans-serif'; x.fillText('404', W / 2, H / 2 + 14);
      var d = x.getImageData(0, 0, W, H).data, pts = [], step = innerWidth < 700 ? 9 : 7;
      for (var yy = 0; yy < H; yy += step) for (var xx = 0; xx < W; xx += step) if (d[(yy * W + xx) * 4 + 3] > 128) pts.push([(xx - W / 2) / 40, -(yy - H / 2) / 40, (Math.random() - 0.5) * 0.9]);
      return pts;
    }
    var mesh, N = 0, home, pos, vel, dummy = new T.Object3D(), spin = [];
    function build(){
      var pts = sample(); N = pts.length;
      var geo = new T.IcosahedronGeometry((innerWidth < 700 ? 9 : 7) / 40 * 0.55, 0);
      var mat = new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.35, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.15 });
      mesh = new T.InstancedMesh(geo, mat, N); mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      home = new Float32Array(N * 3); pos = new Float32Array(N * 3); vel = new Float32Array(N * 3);
      var ca = new T.Color(0x9b3dff), cb = new T.Color(0xff6a20), cc = new T.Color();
      for (var i = 0; i < N; i++) {
        var p = pts[i]; home[i * 3] = p[0]; home[i * 3 + 1] = p[1]; home[i * 3 + 2] = p[2];
        var a = Math.random() * Math.PI * 2, r = 14 + Math.random() * 10;
        pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.sin(a) * r * 0.6; pos[i * 3 + 2] = (Math.random() - 0.5) * 20;
        if (reduce) { pos[i * 3] = p[0]; pos[i * 3 + 1] = p[1]; pos[i * 3 + 2] = p[2]; }
        cc.copy(ca).lerp(cb, (p[0] + 11) / 22 + (Math.random() - 0.5) * 0.15); mesh.setColorAt(i, cc);
        spin.push(Math.random() * 6.28);
      }
      mesh.instanceColor.needsUpdate = true;
      grp.add(mesh);
    }
    var mouse = new T.Vector2(9, 9), ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 0, 1), 0), hit = new T.Vector3(), mp = new T.Vector3(99, 99, 0), tilt = { x: 0, y: 0 };
    function size(){ var w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; var D = Math.max(34, 25 / (0.611 * cam.aspect)), oy = -(cam.aspect < 0.8 ? 0.3 : 0.17) * 0.611 * D; cam.position.set(0, oy, D); cam.lookAt(0, oy, 0); cam.updateProjectionMatrix(); }
    function setM(e){ var r = cv.getBoundingClientRect(); mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1; mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1; tilt.x = mouse.x; tilt.y = mouse.y; }
    addEventListener('pointermove', setM, { passive: true });
    cv.addEventListener('pointerleave', function(){ mouse.set(9, 9); });
    cv.addEventListener('click', function(){
      if (!N) return;
      for (var i = 0; i < N; i++) { var dx = pos[i * 3] - mp.x, dy = pos[i * 3 + 1] - mp.y, d = Math.sqrt(dx * dx + dy * dy) + 0.3, f = 2.6 / d; vel[i * 3] += dx / d * f + (Math.random() - 0.5) * 0.6; vel[i * 3 + 1] += dy / d * f + (Math.random() - 0.5) * 0.6; vel[i * 3 + 2] += (Math.random() - 0.2) * 1.4; }
      var s = window.LZ4 && window.LZ4.scene; if (s && s.pulse) s.pulse();
    });
    var vis = true; if ('IntersectionObserver' in window) new IntersectionObserver(function(en){ vis = en[0].isIntersecting; }).observe(host);
    addEventListener('resize', size);
    var clk = new T.Clock();
    function frame(){
      requestAnimationFrame(frame);
      if (!vis || !N) return;
      var t = clk.getElapsedTime(), dt = Math.min(clk.getDelta ? 0.016 : 0.016, 0.033);
      if (mouse.x < 5) { ray.setFromCamera(mouse, cam); if (ray.ray.intersectPlane(plane, hit)) { grp.worldToLocal(hit); mp.lerp(hit, 0.35); } } else mp.set(99, 99, 0);
      for (var i = 0; i < N; i++) {
        var ix = i * 3, x = pos[ix], y = pos[ix + 1], z = pos[ix + 2];
        var hx = home[ix] + Math.sin(t * 0.8 + spin[i]) * 0.04, hy = home[ix + 1] + Math.cos(t * 0.7 + spin[i]) * 0.04, hz = home[ix + 2];
        vel[ix] += (hx - x) * 0.012; vel[ix + 1] += (hy - y) * 0.012; vel[ix + 2] += (hz - z) * 0.012;
        var dx = x - mp.x, dy = y - mp.y, d2 = dx * dx + dy * dy;
        if (d2 < 6.25) { var d = Math.sqrt(d2) + 0.05, f = (2.5 - d) * 0.05; vel[ix] += dx / d * f; vel[ix + 1] += dy / d * f; vel[ix + 2] += f * 1.2; }
        vel[ix] *= 0.9; vel[ix + 1] *= 0.9; vel[ix + 2] *= 0.9;
        pos[ix] = x + vel[ix]; pos[ix + 1] = y + vel[ix + 1]; pos[ix + 2] = z + vel[ix + 2];
        var sp = Math.min(1, Math.abs(vel[ix]) + Math.abs(vel[ix + 1]) + Math.abs(vel[ix + 2]));
        dummy.position.set(pos[ix], pos[ix + 1], pos[ix + 2]);
        dummy.rotation.set(t * 0.6 + spin[i], t * 0.4 + spin[i], 0);
        dummy.scale.setScalar(0.85 + sp * 1.6 + Math.sin(t * 2 + spin[i]) * 0.08);
        dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      grp.rotation.y += ((reduce ? 0 : tilt.x * 0.22) - grp.rotation.y) * 0.05;
      grp.rotation.x += ((reduce ? 0 : -tilt.y * 0.12) - grp.rotation.x) * 0.05;
      l1.position.x = -10 + Math.sin(t * 0.5) * 4; l2.position.y = -4 + Math.cos(t * 0.4) * 4;
      ren.render(sc, cam);
    }
    var go = function(){ size(); build(); frame(); };
    if (document.fonts && document.fonts.load) Promise.race([document.fonts.load('800 100px Sora'), new Promise(function(r){ setTimeout(r, 1500); })]).then(go, go); else go();
  })();

  if (gsap && !reduce) {
    gsap.from('.nf-wrap > *', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.5 });
    LZ.reveal('.nf-card', '.nf-cards', { y: 40, opacity: 0 }, { stagger: 0.07 });
  }
})();
