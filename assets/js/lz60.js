(function(){
  var LZ = window.LZ || {}, reduce = !!LZ.reduce, gsap = window.gsap, K = window.THREEKIT;
  function $(id){ return document.getElementById(id); }
  var story = $('story'), steps = [].slice.call(document.querySelectorAll('.in-st')), dots = [].slice.call(document.querySelectorAll('.in-prog i'));
  var N = steps.length, prog = 0, active = -1;
  function measure(){ var r = story.getBoundingClientRect(), tot = story.offsetHeight - innerHeight; prog = Math.max(0, Math.min(1, -r.top / Math.max(1, tot))); var a = Math.min(N - 1, Math.floor(prog * N + 0.0001)); if (a !== active) { active = a; steps.forEach(function(s, i){ s.classList.toggle('on', i === a); }); dots.forEach(function(d, i){ d.classList.toggle('on', i === a); }); } }
  addEventListener('scroll', measure, { passive: true }); addEventListener('resize', measure); measure();
  if (gsap && !reduce) gsap.from('.in-t span, .in-t em, .in-sub', { y: 50, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1, delay: 0.2 });

  if (!K) { document.body.classList.add('in-nogl'); return; }
  var T = K.THREE, cv = $('inC'), ren;
  try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { document.body.classList.add('in-nogl'); return; }
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); ren.outputColorSpace = T.SRGBColorSpace; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 0.95;
  var sc = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 0.1, 80);
  var pm = new T.PMREMGenerator(ren); sc.environment = pm.fromScene(new K.RoomEnvironment(), 0.04).texture;
  var img = new Image(); img.src = 'assets/env/studio-rgbe.png';
  img.onload = function(){
    try {
      var W = img.width / 2, H = img.height, c = document.createElement('canvas'); c.width = img.width; c.height = H;
      var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); var px = x.getImageData(0, 0, img.width, H).data, data = new Float32Array(W * H * 4);
      for (var y = 0; y < H; y++) for (var i = 0; i < W; i++) { var a = (y * img.width + i) * 4, b = (y * img.width + W + i) * 4, e = px[b], o = ((H - 1 - y) * W + i) * 4, m = e ? Math.pow(2, e - 136) : 0; data[o] = px[a] * m; data[o + 1] = px[a + 1] * m; data[o + 2] = px[a + 2] * m; data[o + 3] = 1; }
      var tex = new T.DataTexture(data, W, H, T.RGBAFormat, T.FloatType); tex.mapping = T.EquirectangularReflectionMapping; tex.minFilter = tex.magFilter = T.LinearFilter; tex.needsUpdate = true;
      sc.environment = pm.fromEquirectangular(tex).texture; if (sc.environmentRotation) sc.environmentRotation.set(0, 2.4, 0); tex.dispose();
    } catch (err) {}
  };

  function rrect(w, d, r){ var s = new T.Shape(), x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
  function rpath(w, d, r){ var s = new T.Path(), x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
  function slab(w, d, h, r, mat, bev){ var g = new T.ExtrudeGeometry(rrect(w, d, r), { depth: h, bevelEnabled: !!bev, bevelThickness: bev || 0, bevelSize: bev || 0, bevelSegments: 5, curveSegments: 14 }); g.rotateX(-Math.PI / 2); return new T.Mesh(g, mat); }
  function ring(w, d, r, t, h, mat, bev){ var sh = rrect(w, d, r); sh.holes.push(rpath(w - 2 * t, d - 2 * t, Math.max(0.02, r - t))); var g = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: !!bev, bevelThickness: bev || 0, bevelSize: bev || 0, bevelSegments: 4, curveSegments: 14 }); g.rotateX(-Math.PI / 2); return new T.Mesh(g, mat); }
  var steelB = new T.MeshPhysicalMaterial({ color: 0xc9ccd2, metalness: 1, roughness: 0.26, clearcoat: 0.3, clearcoatRoughness: 0.4, anisotropy: 0.6 });
  var steelT = new T.MeshPhysicalMaterial({ color: 0xb6bac1, metalness: 1, roughness: 0.18, side: T.DoubleSide });
  var black = new T.MeshPhysicalMaterial({ color: 0x141217, roughness: 0.4, clearcoat: 0.5 });
  var alu = new T.MeshStandardMaterial({ color: 0xaeb2b8, metalness: 1, roughness: 0.32 });
  var copper = new T.MeshStandardMaterial({ color: 0xc8733d, metalness: 1, roughness: 0.3 });
  var ceramicD = new T.MeshStandardMaterial({ color: 0x2b2a2e, metalness: 0.2, roughness: 0.5 });
  var pcbM = new T.MeshStandardMaterial({ color: 0x17261f, roughness: 0.6, metalness: 0.2 });
  var W = 3.4, Dp = 2.4, H = 1.9;
  var root = new T.Group(); sc.add(root);
  var parts = [];
  function part(g, name, ex, ty){ g.userData = { y0: g.position.y, ex: ex, name: name, ty: ty || 0 }; root.add(g); parts.push(g); return g; }

  var housing = new T.Group();
  var walls = ring(W, Dp, 0.22, 0.2, H - 0.12, steelB, 0.03); walls.position.y = 0.1; housing.add(walls);
  var base = slab(W, Dp, 0.1, 0.22, black, 0.02); housing.add(base);
  [[-1.4, -0.95], [1.4, -0.95], [-1.4, 0.95], [1.4, 0.95]].forEach(function(p){ var f = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, 0.08, 20), black); f.position.set(p[0], -0.04, p[1]); housing.add(f); });
  var pc = document.createElement('canvas'); pc.width = 1024; pc.height = 300; var px2 = pc.getContext('2d');
  var ptex = new T.CanvasTexture(pc); ptex.colorSpace = T.SRGBColorSpace; ptex.anisotropy = 4;
  function panel(t){
    px2.fillStyle = '#0b1014'; px2.fillRect(0, 0, 1024, 300);
    var g = px2.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); px2.fillStyle = g; px2.fillRect(0, 0, 1024, 300);
    px2.fillStyle = '#081c22'; px2.fillRect(60, 50, 904, 140);
    px2.textBaseline = 'middle'; px2.font = '500 96px "Geist Mono", ui-monospace, monospace';
    px2.fillStyle = '#7fe0ff'; px2.fillText(t.time, 100, 122); px2.font = '500 26px "Geist Mono", monospace'; px2.fillText('TIME', 100, 72);
    px2.font = '500 96px "Geist Mono", ui-monospace, monospace'; px2.fillStyle = '#ff6a3a'; px2.fillText(String(Math.round(t.temp)).padStart(2, '0'), 470, 122); px2.font = '500 26px "Geist Mono", monospace'; px2.fillText('°C', 610, 86);
    px2.fillStyle = t.on ? '#5fe08a' : 'rgba(255,255,255,.25)'; px2.font = '500 44px "Geist Mono", monospace'; px2.fillText('40 kHz', 720, 122); px2.font = '500 22px "Geist Mono", monospace'; px2.fillText(t.on ? '● SONIC ON' : '○ STANDBY', 720, 72);
    ['TIME', 'TEMP', 'START'].forEach(function(s, i){ var cx = 300 + i * 220; px2.strokeStyle = 'rgba(255,255,255,.35)'; px2.lineWidth = 3; px2.beginPath(); px2.arc(cx, 250, 26, 0, 6.28); px2.stroke(); px2.fillStyle = 'rgba(255,255,255,.7)'; px2.font = '500 17px Inter, sans-serif'; px2.textAlign = 'center'; px2.fillText(s, cx, 251); px2.textAlign = 'left'; });
    ptex.needsUpdate = true;
  }
  panel({ time: '10:00', temp: 25, on: false });
  var face = new T.Mesh(new T.PlaneGeometry(2.4, 0.7), new T.MeshPhysicalMaterial({ map: ptex, emissiveMap: ptex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.15, clearcoat: 1 }));
  face.position.set(0, 0.62, Dp / 2 + 0.034); housing.add(face);
  part(housing, 'Stainless housing', 0, 1);

  var gen = new T.Group();
  var board = slab(2.4, 1.5, 0.05, 0.06, pcbM, 0.005); gen.add(board);
  var trf = new T.Mesh(new T.TorusGeometry(0.22, 0.1, 16, 40), copper); trf.rotation.x = Math.PI / 2; trf.position.set(-0.6, 0.15, 0); gen.add(trf);
  for (var k = 0; k < 7; k++) { var fin = new T.Mesh(new T.BoxGeometry(0.04, 0.34, 0.9), alu); fin.position.set(0.35 + k * 0.1, 0.2, 0); gen.add(fin); }
  for (k = 0; k < 6; k++) { var ch = new T.Mesh(new T.BoxGeometry(0.16 + (k % 2) * 0.1, 0.05, 0.14), black); ch.position.set(-0.95 + (k % 3) * 0.32, 0.06, 0.45 + Math.floor(k / 3) * -0.9); gen.add(ch); }
  var capG = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.3, 24), new T.MeshStandardMaterial({ color: 0x2b3a8f, roughness: 0.4, metalness: 0.4 })); capG.position.set(-0.05, 0.18, 0.45); gen.add(capG);
  gen.position.y = 0.16; part(gen, 'Generator', 2.0, 0.3);

  var trans = new T.Group(), tmods = [];
  [[-0.75, -0.42], [0.75, -0.42], [-0.75, 0.42], [0.75, 0.42]].forEach(function(p){
    var t = new T.Group();
    var horn = new T.Mesh(new T.CylinderGeometry(0.2, 0.26, 0.14, 32), steelT); horn.position.y = 0.3; t.add(horn);
    var c1 = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 0.07, 32), ceramicD); c1.position.y = 0.19; t.add(c1);
    var el = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.015, 32), copper); el.position.y = 0.145; t.add(el);
    var c2 = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 0.07, 32), ceramicD); c2.position.y = 0.1; t.add(c2);
    var back = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.12, 32), steelT); back.position.y = 0.01; t.add(back);
    var bolt = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.06, 6), alu); bolt.position.y = -0.07; t.add(bolt);
    t.position.set(p[0], 0, p[1]); trans.add(t); tmods.push(t);
  });
  trans.position.y = 0.3; part(trans, 'Piezo transducers', 2.9, 0.35);

  var heat = new T.Group();
  var padMat = new T.MeshStandardMaterial({ color: 0x8a3b20, roughness: 0.6, emissive: 0xff4a10, emissiveIntensity: 0 });
  var pad1 = slab(0.7, 1.5, 0.025, 0.06, padMat); pad1.position.x = -1.2; heat.add(pad1);
  var pad2 = slab(0.7, 1.5, 0.025, 0.06, padMat); pad2.position.x = 1.2; heat.add(pad2);
  heat.position.y = 0.62; part(heat, 'Heater pads', 3.6, 0.05);

  var tank = new T.Group();
  var tw = W - 0.42, td = Dp - 0.42;
  var twall = ring(tw, td, 0.12, 0.035, 1.24, steelT); twall.position.y = 0.04; tank.add(twall);
  var tbot = slab(tw, td, 0.04, 0.12, steelT); tank.add(tbot);
  var lip = ring(tw + 0.16, td + 0.16, 0.18, 0.1, 0.03, steelB); lip.position.y = 1.27; tank.add(lip);
  var water = new T.Mesh(new T.BoxGeometry(tw - 0.09, 0.92, td - 0.09), new T.MeshPhysicalMaterial({ color: 0x9fd4ff, roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide }));
  water.position.y = 0.5; tank.add(water);
  var surfG = new T.PlaneGeometry(tw - 0.09, td - 0.09, 48, 32); surfG.rotateX(-Math.PI / 2);
  var surf = new T.Mesh(surfG, new T.MeshPhysicalMaterial({ color: 0xc8e8ff, roughness: 0.02, transparent: true, opacity: 0.42, clearcoat: 1, depthWrite: false }));
  surf.position.y = 0.96; tank.add(surf);
  var sPos = surfG.attributes.position, sBase = Float32Array.from(sPos.array);
  var NB = 420, bub = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshPhysicalMaterial({ color: 0xe8f6ff, roughness: 0.02, metalness: 0, transparent: true, opacity: 0.5, clearcoat: 1, emissive: 0x9fd8ff, emissiveIntensity: 0.15, depthWrite: false }), NB);
  var BD = []; for (var q = 0; q < NB; q++) BD.push({ x: (Math.random() - 0.5) * (tw - 0.25), y: 0.08 + Math.random() * 0.82, z: (Math.random() - 0.5) * (td - 0.25), t: Math.random(), sp: 0.6 + Math.random() * 1.4 });
  bub.instanceMatrix.setUsage(T.DynamicDrawUsage); bub.frustumCulled = false; bub.renderOrder = 2; tank.add(bub);
  var mtx = new T.Matrix4(), qv = new T.Quaternion(), sv = new T.Vector3(), pv = new T.Vector3();
  var pt = new T.Mesh(new T.CylinderGeometry(0.22, 0.24, 0.46, 32), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, transmission: 1, thickness: 0.05, ior: 1.47, transparent: true }));
  tank.position.y = 0.62; part(tank, 'Tank and cavitation', 4.3, 1.0);

  var basket = new T.Group(), bw = tw - 0.22, bd = td - 0.22, bh = 0.8, pts = [];
  function L(a, b){ pts.push(a[0], a[1], a[2], b[0], b[1], b[2]); }
  for (var gx = -bw / 2; gx <= bw / 2 + 1e-6; gx += bw / 12) { L([gx, 0, -bd / 2], [gx, 0, bd / 2]); L([gx, 0, -bd / 2], [gx, bh, -bd / 2]); L([gx, 0, bd / 2], [gx, bh, bd / 2]); }
  for (var gz = -bd / 2; gz <= bd / 2 + 1e-6; gz += bd / 8) { L([-bw / 2, 0, gz], [bw / 2, 0, gz]); L([-bw / 2, 0, gz], [-bw / 2, bh, gz]); L([bw / 2, 0, gz], [bw / 2, bh, gz]); }
  for (var gy = 0; gy <= bh + 1e-6; gy += bh / 5) { L([-bw / 2, gy, -bd / 2], [bw / 2, gy, -bd / 2]); L([-bw / 2, gy, bd / 2], [bw / 2, gy, bd / 2]); L([-bw / 2, gy, -bd / 2], [-bw / 2, gy, bd / 2]); L([bw / 2, gy, -bd / 2], [bw / 2, gy, bd / 2]); }
  var lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  basket.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0xd9dde3, transparent: true, opacity: 0.85 })));
  var hdl = new T.Mesh(new T.TorusGeometry(0.32, 0.025, 10, 40, Math.PI), alu); hdl.position.set(-bw / 2 + 0.05, bh, 0); hdl.rotation.y = Math.PI / 2; basket.add(hdl);
  var hdl2 = hdl.clone(); hdl2.position.x = bw / 2 - 0.05; basket.add(hdl2);
  var part1 = new T.Mesh(new T.TorusKnotGeometry(0.13, 0.04, 80, 10), alu); part1.position.set(-0.5, 0.2, 0); basket.add(part1);
  pt.position.set(0.5, 0.24, 0.1); basket.add(pt);
  basket.position.y = 0.78; part(basket, 'Basket', 5.7, 0.9);

  var lid = new T.Group();
  var lidS = slab(W - 0.06, Dp - 0.06, 0.06, 0.2, steelB, 0.02); lid.add(lidS);
  var knob = new T.Mesh(new T.CylinderGeometry(0.22, 0.26, 0.12, 32), black); knob.position.y = 0.14; lid.add(knob);
  lid.position.y = H + 0.02; part(lid, 'Lid', 6.9, 0.25);

  var key = new T.DirectionalLight(0xfff0e6, 1.2); key.position.set(4, 8, 6); sc.add(key);
  var rim = new T.PointLight(0x9a4dff, 30, 18, 2); rim.position.set(-5, 4, -4); sc.add(rim);
  var warm = new T.PointLight(0xff6a2a, 0, 6, 2); warm.position.set(0, 3, 0); sc.add(warm);
  var cool = new T.PointLight(0x7fd8ff, 0, 4, 2); cool.position.set(0, 2.4, 1.6); tank.add(cool);
  var shC = document.createElement('canvas'); shC.width = shC.height = 256; var sx = shC.getContext('2d'), sg = sx.createRadialGradient(128, 128, 0, 128, 128, 128); sg.addColorStop(0, 'rgba(0,0,0,.65)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 256, 256);
  var shadow = new T.Mesh(new T.PlaneGeometry(7.5, 6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(shC), transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.09; root.add(shadow);
  var tag = $('inTag'), tagOn = null, v3 = new T.Vector3();
  function ease(t){ return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function seg(p, a, b){ return Math.max(0, Math.min(1, (p - a) / (b - a))); }
  function size(){ var w = cv.clientWidth, h = cv.clientHeight; ren.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 900 ? 42 : 30; cam.updateProjectionMatrix(); }
  addEventListener('resize', size); size();
  var vis = true; new IntersectionObserver(function(es){ vis = es[0].isIntersecting; }).observe(cv);
  var clk = new T.Clock(), tt = 0, sp = 0, temp = 25, lastPanel = 0, mx = 0, my = 0, smx = 0, smy = 0, secs = 600;
  addEventListener('pointermove', function(e){ mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  function frame(){
    requestAnimationFrame(frame); if (!vis || document.hidden) return;
    var dt = Math.min(clk.getDelta(), 0.05); tt += dt;
    sp += (prog - sp) * (reduce ? 1 : Math.min(1, dt * 6));
    var p = sp * N;
    var ex = ease(seg(p, 0.55, 1.6)) * (1 - ease(seg(p, 6.05, 6.85)));
    parts.forEach(function(g){ g.position.y = g.userData.y0 + g.userData.ex * ex; });
    var hGen = seg(p, 2, 2.35) * (1 - seg(p, 2.8, 3.1)), hTr = seg(p, 3, 3.35) * (1 - seg(p, 3.8, 4.1)), hCav = seg(p, 4, 4.35) * (1 - seg(p, 4.8, 5.1)), hHeat = seg(p, 5, 5.35) * (1 - seg(p, 5.8, 6.1)), fin = seg(p, 6.2, 7);
    var on = Math.max(hTr * 0.6, hCav, fin * 0.8, hGen * 0.3);
    var vib = reduce ? 0 : on * 0.012;
    tmods.forEach(function(t, i){ t.position.y = Math.sin(tt * 90 + i) * vib * 1.5; t.scale.setScalar(1 + hTr * 0.06); });
    trf.rotation.z += dt * hGen * 2; gen.scale.setScalar(1 + hGen * 0.04);
    padMat.emissiveIntensity = hHeat * 2.2 + fin * 0.3; warm.intensity = hHeat * 18;
    cool.intensity = hCav * 5;
    temp += ((25 + 30 * Math.max(hHeat, fin * 0.6)) - temp) * Math.min(1, dt * 1.2);
    if (on > 0.4 && !reduce) secs = Math.max(0, secs - dt * 4); else if (on < 0.05) secs = 600;
    if (tt - lastPanel > 0.15) { lastPanel = tt; panel({ time: String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(Math.floor(secs % 60)).padStart(2, '0'), temp: temp, on: on > 0.3 }); }
    var amp = on * (reduce ? 0.003 : 0.012), arr = sPos.array;
    for (var i = 0; i < arr.length; i += 3) { var x0 = sBase[i], z0 = sBase[i + 2]; arr[i + 1] = Math.sin(x0 * 9 + tt * 14) * Math.cos(z0 * 11 - tt * 11) * amp; }
    sPos.needsUpdate = true;
    var cnt = Math.floor(NB * 0.7 * Math.min(1, on * 1.1));
    for (var b = 0; b < NB; b++) {
      var d = BD[b];
      if (b < cnt) { d.t += dt * d.sp * (reduce ? 0.2 : 1.2); if (d.t > 1) { d.t = 0; d.x = (Math.random() - 0.5) * (tw - 0.25); d.y = 0.08 + Math.random() * 0.82; d.z = (Math.random() - 0.5) * (td - 0.25); } var r = d.t < 0.85 ? (0.006 + d.t * 0.022) * d.sp : Math.max(0.0001, 0.026 * d.sp * (1 - (d.t - 0.85) / 0.15)); pv.set(d.x, d.y + d.t * 0.03, d.z); sv.setScalar(r); }
      else { pv.set(0, -10, 0); sv.setScalar(0.0001); }
      mtx.compose(pv, qv, sv); bub.setMatrixAt(b, mtx);
    }
    bub.instanceMatrix.needsUpdate = true;
    [gen, trans, heat, tank].forEach(function(g){ if (g === gen || g === trans) return; var hl = (g === heat && hHeat) || (g === tank && hCav) || 0; g.scale.setScalar(1 + hl * 0.03); });
    var focus = hGen > 0.5 ? gen : hTr > 0.5 ? trans : hCav > 0.5 ? tank : hHeat > 0.5 ? heat : null;
    if (!focus && p > 1.2 && p < 2) focus = basket;
    if (focus !== tagOn) { tagOn = focus; tag.classList.toggle('on', !!focus); if (focus) tag.textContent = focus.userData.name; }
    smx += (mx - smx) * 0.05; smy += (my - smy) * 0.05;
    var mob = cv.clientWidth < 900, a = -0.62 + p * 0.12 + smx * 0.25, dist = (mob ? 17 : 14.5) + ex * (mob ? 7.5 : 6.2), ty = 1.0 + ex * 3.5, cx = mob ? 0 : -3.2;
    var fy = hGen * -2.4 + hTr * -1.3 + hCav * 0.8 + hHeat * -0.6; ty += fy; dist -= Math.max(hGen, hTr, hCav, hHeat) * (mob ? 6 : 7.5);
    cam.position.set(Math.sin(a) * dist + cx, ty + 3.6 - ex * 0.4 + smy * 0.6 + hCav * 6.5, Math.cos(a) * dist * (1 - hCav * 0.25));
    cam.lookAt(cx, ty - (mob ? 1.4 : 0.2), 0);
    if (tagOn) { v3.set(0, tagOn.userData.ty, 0); tagOn.localToWorld(v3); v3.x += 2; v3.project(cam); tag.style.left = Math.min(cv.clientWidth - 230, (v3.x + 1) / 2 * cv.clientWidth) + 'px'; tag.style.top = ((1 - v3.y) / 2 * cv.clientHeight) + 'px'; }
    root.rotation.y = mob ? 0.1 : -0.12;
    ren.render(sc, cam);
  }
  frame();
})();
