(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('adToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  if (!$('seData')) return;
  var Z = JSON.parse($('seData').textContent), P = JSON.parse($('prodData').textContent), byCode = {}; P.forEach(function(p){ byCode[p.code] = p; });
  var enq = get('lz-enquiry', []), cur = null;
  var q = new URLSearchParams(location.search).get('s');

  function select(id, from3d, scroll){
    var z = Z.filter(function(x){ return x.id === id; })[0]; if (!z) return; cur = z;
    $$('#seNav button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.z === id); });
    var panel = $('zone'); panel.style.setProperty('--zc', z.c);
    $('seK').textContent = 'Section ' + (Z.indexOf(z) + 1) + ' of ' + Z.length; $('seH').textContent = z.n; $('seD').textContent = z.d;
    $('seGuide').href = 'blogdetails.html?a=' + z.g;
    $('seP').innerHTML = z.p.map(function(c){ var p = byCode[c]; if (!p) return ''; var key = p.name + ' ' + p.code, on = enq.indexOf(key) > -1;
      return '<article class="se-pc"><a href="description.html?c=' + p.code + '"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '"></a><div><h3>' + esc(p.name) + '</h3><span class="mono">' + p.code + '</span><dl>' + p.spec.slice(0, 2).map(function(s){ return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl><div class="se-b"><a href="description.html?c=' + p.code + '">View</a><button type="button" data-k="' + esc(key) + '" class="' + (on ? 'on' : '') + '">' + (on ? 'In enquiry' : 'Enquire') + '</button></div></div></article>'; }).join('');
    if (gsap && !reduce) gsap.fromTo('#seP > *, .se-ph > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.06 });
    if (lab && !from3d) lab.focus(id);
    history.replaceState(null, '', location.pathname + '?s=' + id);
    if (scroll) { var t = $('zone'); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -60, duration: 1.3 }); else t.scrollIntoView({ behavior: 'smooth' }); }
    var sc = S(); if (sc) sc.pulse();
  }
  $$('#seNav button').forEach(function(b){ b.addEventListener('click', function(){ select(b.dataset.z, false, matchMedia('(max-width:1060px)').matches); }); b.addEventListener('pointerenter', function(){ if (lab) lab.hover(b.dataset.z); }); b.addEventListener('pointerleave', function(){ if (lab) lab.hover(null); }); });
  $('seP').addEventListener('click', function(e){
    var b = e.target.closest('button[data-k]'); if (!b) return; var k = b.dataset.k, i = enq.indexOf(k);
    if (i > -1) enq.splice(i, 1); else enq.push(k); put('lz-enquiry', enq);
    var on = i < 0; b.classList.toggle('on', on); b.textContent = on ? 'In enquiry' : 'Enquire';
    var c = $('enqCount'); if (c) c.textContent = enq.length || ''; toast(on ? 'Added to your enquiry list' : 'Removed from your enquiry list');
  });
  $('seAll').addEventListener('click', function(){
    if (!cur) return; var n = 0;
    cur.p.forEach(function(c){ var p = byCode[c]; if (!p) return; var k = p.name + ' ' + p.code; if (enq.indexOf(k) < 0) { enq.push(k); n++; } });
    put('lz-enquiry', enq); var c = $('enqCount'); if (c) c.textContent = enq.length || '';
    select(cur.id, true); toast(n ? n + ' instrument' + (n === 1 ? '' : 's') + ' added from ' + cur.n : 'All of these are already in your list');
  });

  var lab = null;
  (function(){
    var K = window.THREEKIT, cv = $('seC'), host = $('se3d'); if (!K || !cv) return;
    var T = K.THREE, ren;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); ren.outputColorSpace = T.SRGBColorSpace; ren.toneMapping = T.ACESFilmicToneMapping; ren.shadowMap.enabled = true;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 0.1, 200);
    var pm = new T.PMREMGenerator(ren); scene.environment = pm.fromScene(new K.RoomEnvironment(), 0.04).texture;
    scene.add(new T.AmbientLight(0xffffff, 0.3));
    var sun = new T.DirectionalLight(0xffffff, 1.4); sun.position.set(6, 12, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); var sc_ = sun.shadow.camera; sc_.left = sc_.bottom = -12; sc_.right = sc_.top = 12; scene.add(sun);
    var pl = new T.PointLight(0xc48bff, 30, 30); pl.position.set(-6, 5, -4); scene.add(pl);
    var root = new T.Group(); scene.add(root);
    var floor = new T.Mesh(new T.BoxGeometry(15.4, 0.3, 10.6), new T.MeshPhysicalMaterial({ color: 0x07040c, roughness: 0.35, metalness: 0.6, clearcoat: 1 }));
    floor.position.y = -0.15; floor.receiveShadow = true; root.add(floor);
    var grid = new T.GridHelper(15, 30, 0x2a1a3a, 0x1a1026); grid.position.y = 0.01; grid.material.transparent = true; grid.material.opacity = 0.35; root.add(grid);
    function label(text, col){ var c = document.createElement('canvas'); c.width = 512; c.height = 96; var x = c.getContext('2d'); x.fillStyle = 'rgba(10,6,18,.72)'; x.beginPath(); (x.roundRect || x.rect).call(x, 0, 0, 512, 96, 48); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(46, 48, 14, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '500 32px Inter, system-ui, sans-serif'; x.fillText(text, 78, 60); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; var s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.scale.set(3.1, 0.58, 1); return s; }
    var zones = Z.map(function(z, i){
      var g = new T.Group(), col = new T.Color(z.c), cx = (i % 3 - 1) * 5, cz = (Math.floor(i / 3) - 0.5) * 5;
      g.position.set(cx, 0, cz);
      var pad = new T.Mesh(new T.BoxGeometry(4.5, 0.18, 4.5), new T.MeshPhysicalMaterial({ color: 0x110a1a, metalness: 0.55, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, emissive: col, emissiveIntensity: 0.02 }));
      pad.position.y = 0.09; pad.receiveShadow = true; g.add(pad);
      var edge = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(4.5, 0.18, 4.5)), new T.LineBasicMaterial({ color: col, transparent: true, opacity: 0.55 })); edge.position.y = 0.09; g.add(edge);
      var bench = new T.Mesh(new T.BoxGeometry(3.8, 0.08, 1.3), new T.MeshPhysicalMaterial({ color: 0x2a2233, metalness: 0.8, roughness: 0.28, clearcoat: 0.6 })); bench.position.set(0, 0.95, -1); bench.castShadow = true; g.add(bench);
      var lip = new T.Mesh(new T.BoxGeometry(3.8, 0.02, 0.02), new T.MeshBasicMaterial({ color: col })); lip.position.set(0, 0.99, -0.35); g.add(lip);
      [-1.75, 1.75].forEach(function(lx){ var leg = new T.Mesh(new T.BoxGeometry(0.05, 0.86, 1.1), new T.MeshStandardMaterial({ color: 0x3a3045, metalness: 0.9, roughness: 0.3 })); leg.position.set(lx, 0.52, -1); g.add(leg); });
      z.p.forEach(function(c, k){ var n = z.p.length, x = (k - (n - 1) / 2) * 1.2, p = byCode[c];
        var cnv = document.createElement('canvas'); cnv.width = 256; cnv.height = 256; var cx2 = cnv.getContext('2d');
        var tex = new T.CanvasTexture(cnv); tex.colorSpace = T.SRGBColorSpace;
        if (p && location.protocol !== 'file:') { var im = new Image(); im.onload = function(){ cx2.clearRect(0, 0, 256, 256); var sc2 = Math.min(240 / im.width, 240 / im.height); cx2.drawImage(im, (256 - im.width * sc2) / 2, 256 - im.height * sc2 - 4, im.width * sc2, im.height * sc2);
          var d = cx2.getImageData(0, 0, 256, 256), a = d.data; for (var j = 0; j < a.length; j += 4) { var m = Math.min(a[j], a[j + 1], a[j + 2]); if (m > 238) a[j + 3] = 0; else if (m > 220) a[j + 3] = (238 - m) * 14; } cx2.putImageData(d, 0, 0); tex.needsUpdate = true; }; im.src = p.img; }
        var bb = new T.Mesh(new T.PlaneGeometry(1.55, 1.55), new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05, side: T.DoubleSide }));
        bb.position.set(x, 1.74, -1); bb.userData.bill = true; g.add(bb); g.userData.inst = (g.userData.inst || []).concat(bb);
        var sh = new T.Mesh(new T.CircleGeometry(0.42, 32), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45 })); sh.rotation.x = -Math.PI / 2; sh.position.set(x, 1.0, -1); g.add(sh);
      });
      var ring = new T.Mesh(new T.RingGeometry(2.45, 2.55, 64), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.26; g.add(ring);
      var lb = label(z.n.length > 22 ? z.n.slice(0, 21) + '…' : z.n, z.c); lb.position.set(0, 0.55, 1.6); g.add(lb);
      g.userData.z = z; g.userData.pad = pad; g.userData.ring = ring; g.userData.lift = 0; g.userData.tgt = 0;
      root.add(g); return g;
    });
    var yaw = -0.5, pitch = 0.9, dist = 34, tgtYaw = yaw, tgtPitch = pitch, tgtDist = dist, look = new T.Vector3(), tgtLook = new T.Vector3(), top = false, hov = null, sel = null;
    function size(){ var w = host.clientWidth, h = host.clientHeight; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); tgtDist = (w < 600 ? 40 : 31) * (sel ? 0.86 : 1); }
    size(); addEventListener('resize', size);
    var ray = new T.Raycaster(), v2 = new T.Vector2(), drag = null, moved = 0;
    function pick(e){ var r = cv.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(v2, cam); var h = ray.intersectObjects(zones.map(function(g){ return g; }), true)[0]; if (!h) return null; var o = h.object; while (o && !o.userData.z) o = o.parent; return o; }
    cv.addEventListener('pointerdown', function(e){ drag = [e.clientX, e.clientY]; moved = 0; });
    addEventListener('pointermove', function(e){
      if (drag) { var dx = e.clientX - drag[0], dy = e.clientY - drag[1]; moved += Math.abs(dx) + Math.abs(dy); tgtYaw -= dx * 0.006; tgtPitch = Math.max(0.35, Math.min(1.45, tgtPitch + dy * 0.004)); drag = [e.clientX, e.clientY]; return; }
      if (e.target !== cv) return;
      var g = pick(e); setHover(g ? g.userData.z.id : null);
      var tip = $('seTip'); if (g) { var r = host.getBoundingClientRect(); tip.hidden = false; tip.textContent = g.userData.z.n + ' · ' + g.userData.z.p.length + ' instrument' + (g.userData.z.p.length === 1 ? '' : 's'); tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px'; cv.style.cursor = 'pointer'; } else { tip.hidden = true; cv.style.cursor = ''; }
    });
    addEventListener('pointerup', function(e){ if (drag && moved < 6 && e.target === cv) { var g = pick(e); if (g) select(g.userData.z.id, true, matchMedia('(max-width:1060px)').matches) , focus(g.userData.z.id); } drag = null; });
    cv.addEventListener('pointerleave', function(){ $('seTip').hidden = true; setHover(null); });
    function setHover(id){ hov = id; zones.forEach(function(g){ g.userData.tgt = (g.userData.z.id === id ? 0.35 : 0) + (sel === g.userData.z.id ? 0.55 : 0); }); }
    function focus(id){ sel = id; var g = zones.filter(function(x){ return x.userData.z.id === id; })[0]; if (g) tgtLook.set(g.position.x * 0.6, 0, g.position.z * 0.6); tgtDist = (host.clientWidth < 600 ? 40 : 31) * 0.86; setHover(hov); }
    $('seView').addEventListener('click', function(){ top = !top; this.setAttribute('aria-pressed', top); tgtPitch = top ? 1.5 : 0.9; });
    var vis = true; if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; }).observe(host);
    var t0 = performance.now();
    (function loop(now){
      requestAnimationFrame(loop); if (!vis) return;
      var t = (now - t0) / 1000;
      if (!drag && !sel && !reduce) tgtYaw += 0.0012;
      yaw += (tgtYaw - yaw) * 0.08; pitch += (tgtPitch - pitch) * 0.08; dist += (tgtDist - dist) * 0.06; look.lerp(tgtLook, 0.06);
      cam.position.set(look.x + Math.sin(yaw) * Math.cos(pitch) * dist, look.y + Math.sin(pitch) * dist, look.z + Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(look);
      zones.forEach(function(g, i){ var u = g.userData; u.lift += (u.tgt - u.lift) * 0.12; g.position.y = u.lift;
        var on = sel === u.z.id; u.ring.material.opacity += ((on ? 0.6 + 0.3 * Math.sin(t * 3) : hov === u.z.id ? 0.4 : 0) - u.ring.material.opacity) * 0.15;
        u.pad.material.emissiveIntensity += ((on ? 0.07 : hov === u.z.id ? 0.04 : 0.02) - u.pad.material.emissiveIntensity) * 0.1;
        (u.inst || []).forEach(function(m){ if (m.userData.bill) { m.quaternion.copy(cam.quaternion); } });
      });
      ren.render(scene, cam);
    })(performance.now());
    lab = { focus: focus, hover: setHover };
  })();

  select(Z.some(function(z){ return z.id === q; }) ? q : Z[0].id, false, false);
  if (q && gsap) setTimeout(function(){ var t = $('zone'); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -60, duration: 1.4 }); }, 1000);
  if (gsap && !reduce) gsap.from('.se-3d', { scale: 0.92, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.3 });
})();
