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
  var white = new T.MeshPhysicalMaterial({ color: 0xeeedf1, roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  var graphite = new T.MeshPhysicalMaterial({ color: 0x2a2730, roughness: 0.45, clearcoat: 0.4 });
  var black = new T.MeshPhysicalMaterial({ color: 0x141217, roughness: 0.5, clearcoat: 0.3 });
  var alu = new T.MeshPhysicalMaterial({ color: 0xc3c7cd, metalness: 1, roughness: 0.3, clearcoat: 0.2 });
  var steel = new T.MeshStandardMaterial({ color: 0x8d9198, metalness: 1, roughness: 0.38 });
  var copper = new T.MeshStandardMaterial({ color: 0xc8733d, metalness: 1, roughness: 0.3 });
  var brass = new T.MeshStandardMaterial({ color: 0xb08a3e, metalness: 1, roughness: 0.35 });
  var rubber = new T.MeshStandardMaterial({ color: 0x1b1a1e, roughness: 0.85 });
  var pcbM = new T.MeshStandardMaterial({ color: 0x17261f, roughness: 0.6, metalness: 0.2 });
  var W = 3.6, Dp = 3.0;
  var root = new T.Group(); sc.add(root);
  var parts = [];
  function part(g, name, ex, ty){ g.userData = { y0: g.position.y, ex: ex, name: name, ty: ty || 0 }; root.add(g); parts.push(g); return g; }

  var housing = new T.Group();
  var body = slab(W, Dp, 0.62, 0.36, white, 0.08); housing.add(body);
  var skirt = slab(W - 0.1, Dp - 0.1, 0.06, 0.34, black); skirt.position.y = -0.06; housing.add(skirt);
  var well = slab(W - 0.6, Dp - 0.7, 0.02, 0.24, graphite); well.position.y = 0.7; housing.add(well);
  var pc = document.createElement('canvas'); pc.width = 1024; pc.height = 260; var px2 = pc.getContext('2d');
  var ptex = new T.CanvasTexture(pc); ptex.colorSpace = T.SRGBColorSpace; ptex.anisotropy = 4;
  function panel(t){
    px2.fillStyle = '#0b1014'; px2.fillRect(0, 0, 1024, 260);
    px2.fillStyle = '#081c22'; px2.fillRect(60, 40, 904, 130);
    px2.textBaseline = 'middle'; px2.font = '500 92px "Geist Mono", ui-monospace, monospace';
    px2.fillStyle = '#7fe0ff'; px2.fillText(String(Math.round(t.rpm)).padStart(3, ' '), 110, 108); px2.font = '500 24px "Geist Mono", monospace'; px2.fillText('RPM', 110, 60);
    px2.font = '500 92px "Geist Mono", ui-monospace, monospace'; px2.fillStyle = '#ff6a3a'; px2.fillText(t.time, 520, 108); px2.font = '500 24px "Geist Mono", monospace'; px2.fillText('TIMER', 520, 60);
    ['▲', '▼', 'RUN'].forEach(function(s, i){ var cx = 330 + i * 180; px2.strokeStyle = 'rgba(255,255,255,.35)'; px2.lineWidth = 3; px2.beginPath(); px2.arc(cx, 214, 24, 0, 6.28); px2.stroke(); px2.fillStyle = 'rgba(255,255,255,.7)'; px2.font = '500 17px Inter, sans-serif'; px2.textAlign = 'center'; px2.fillText(s, cx, 215); px2.textAlign = 'left'; });
    ptex.needsUpdate = true;
  }
  panel({ rpm: 0, time: '30:00' });
  var face = new T.Mesh(new T.PlaneGeometry(2.4, 0.6), new T.MeshPhysicalMaterial({ map: ptex, emissiveMap: ptex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.15, clearcoat: 1 }));
  face.position.set(0, 0.36, Dp / 2 + 0.085); face.rotation.x = -0.05; housing.add(face);
  part(housing, 'Base', 0, 0.4);

  var ctrl = new T.Group();
  var board = slab(1.8, 1.1, 0.04, 0.06, pcbM, 0.005); ctrl.add(board);
  for (var k = 0; k < 7; k++) { var ch = new T.Mesh(new T.BoxGeometry(0.16 + (k % 2) * 0.1, 0.05, 0.14), black); ch.position.set(-0.7 + (k % 4) * 0.42, 0.06, -0.3 + Math.floor(k / 4) * 0.55); ctrl.add(ch); }
  var cap = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.26, 24), new T.MeshStandardMaterial({ color: 0x2b3a8f, roughness: 0.4, metalness: 0.4 })); cap.position.set(0.6, 0.15, 0.3); ctrl.add(cap);
  ctrl.position.set(0, 0.12, 0.7); part(ctrl, 'Controller', 1.0, 0.2);

  var motor = new T.Group();
  var can = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.5, 48), alu); can.position.y = 0.25; motor.add(can);
  var wind = new T.Mesh(new T.TorusGeometry(0.26, 0.07, 14, 40), copper); wind.rotation.x = Math.PI / 2; wind.position.y = 0.45; motor.add(wind);
  var mp = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.1, 32), steel); mp.position.y = 0.58; motor.add(mp);
  motor.position.set(-1.05, 0.12, -0.5); part(motor, 'Motor', 1.0, 0.4);

  var drive = new T.Group(), ecc = [];
  var DP = [[0.9, -0.55], [0.9, 0.55], [-0.2, 0]];
  DP.forEach(function(p){
    var g = new T.Group();
    var hs = new T.Mesh(new T.CylinderGeometry(0.22, 0.26, 0.22, 40), alu); hs.position.y = 0.11; g.add(hs);
    var sh = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.36, 16), steel); sh.position.y = 0.36; g.add(sh);
    var cam2 = new T.Group(); var disc = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.08, 40), brass); disc.position.x = 0.1; cam2.add(disc); var br = new T.Mesh(new T.TorusGeometry(0.16, 0.035, 12, 40), steel); br.rotation.x = Math.PI / 2; br.position.x = 0.1; cam2.add(br); cam2.position.y = 0.5; g.add(cam2);
    var pul = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.06, 40), black); pul.position.y = 0.26; g.add(pul);
    g.position.set(p[0], 0, p[1]); drive.add(g); ecc.push(cam2);
  });
  var beltPts = [[-1.05, -0.5], [0.9, -0.55], [0.9, 0.55], [-0.2, 0]].map(function(p){ return new T.Vector3(p[0], 0.26, p[1]); });
  var belt = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(beltPts, true), 120, 0.025, 6, true), rubber); drive.add(belt);
  var orbitC = new T.Mesh(new T.TorusGeometry(0.1, 0.008, 8, 64), new T.MeshBasicMaterial({ color: 0xff7a3d, transparent: true, opacity: 0, toneMapped: false })); orbitC.rotation.x = Math.PI / 2; orbitC.position.set(0.9, 0.62, -0.55); drive.add(orbitC);
  drive.position.y = 0.12; part(drive, 'Eccentric drive', 2.1, 0.45);

  var cw = new T.Group();
  var cwb = new T.Mesh(new T.BoxGeometry(0.9, 0.22, 0.5), steel); cw.add(cwb);
  var cwa = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.3, 16), steel); cwa.position.set(0.45, 0.14, 0); cw.add(cwa);
  cw.position.set(-0.2, 0.36, 0); part(cw, 'Counterweight', 2.9, 0.15);

  var plat = new T.Group();
  var pl = slab(W - 0.3, Dp - 0.5, 0.08, 0.16, alu, 0.02); plat.add(pl);
  var mc = document.createElement('canvas'); mc.width = mc.height = 256; var mx2 = mc.getContext('2d'); mx2.fillStyle = '#1c1b20'; mx2.fillRect(0, 0, 256, 256); mx2.fillStyle = '#2b2a31'; for (var yy = 8; yy < 256; yy += 16) for (var xx = (yy / 16 % 2) * 8 + 8; xx < 256; xx += 16) { mx2.beginPath(); mx2.arc(xx, yy, 4, 0, 6.28); mx2.fill(); }
  var mt = new T.CanvasTexture(mc); mt.wrapS = mt.wrapT = T.RepeatWrapping; mt.repeat.set(4, 3); mt.colorSpace = T.SRGBColorSpace;
  var mat = slab(W - 0.55, Dp - 0.75, 0.02, 0.12, new T.MeshStandardMaterial({ map: mt, roughness: 0.9 })); mat.position.y = 0.1; plat.add(mat);
  var glass = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, transmission: 1, thickness: 0.05, ior: 1.47, transparent: true, side: T.DoubleSide, clearcoat: 1, depthWrite: false });
  function lathe(p, m, sg){ return new T.Mesh(new T.LatheGeometry(p.map(function(q){ return new T.Vector2(q[0], q[1]); }), sg || 64), m); }
  var liqs = [];
  [[-0.8, 0], [0.8, 0], [0, -0.1]].slice(0, 2).forEach(function(p, i){
    var f = new T.Group(), s2 = 0.95;
    var prof = [[0.001, 0], [0.42, 0], [0.46, 0.03], [0.47, 0.08], [0.3, 0.52], [0.12, 0.86], [0.11, 0.9], [0.11, 1.28], [0.13, 1.3]];
    var inn = prof.slice().reverse().map(function(q){ return [Math.max(0.001, q[0] - 0.012), q[1] + (q[1] < 0.02 ? 0.012 : 0)]; });
    var gm = lathe(prof.concat(inn), glass); gm.renderOrder = 2; f.add(gm);
    var lm = new T.MeshPhysicalMaterial({ color: i ? 0xff9a5c : 0xa868e8, roughness: 0.06, transparent: true, opacity: 0.75, clearcoat: 1, depthWrite: false });
    var lq = new T.Group(); lq.renderOrder = 1; var cone = lathe([[0.001, 0.015], [0.448, 0.015], [0.455, 0.07], [0.36, 0.3], [0.001, 0.3]], lm); lq.add(cone); f.add(lq); liqs.push(lq);
    var clampM = new T.MeshPhysicalMaterial({ color: 0xd8dbe0, metalness: 1, roughness: 0.25 });
    var cr = new T.Mesh(new T.TorusGeometry(0.5, 0.025, 10, 64), clampM); cr.rotation.x = Math.PI / 2; cr.position.y = 0.05; f.add(cr);
    for (var j = 0; j < 4; j++) { var arm = new T.Mesh(new T.BoxGeometry(0.03, 0.42, 0.06), clampM); var a2 = j * Math.PI / 2 + 0.4; arm.position.set(Math.cos(a2) * 0.44, 0.24, Math.sin(a2) * 0.44); arm.rotation.z = Math.cos(a2) * -0.35; arm.rotation.x = Math.sin(a2) * 0.35; f.add(arm); }
    f.position.set(p[0], 0.12, p[1]); f.scale.setScalar(s2); plat.add(f);
  });
  plat.position.y = 1.0; part(plat, 'Platform and clamps', 4.0, 1.2);

  var key = new T.DirectionalLight(0xfff0e6, 1.2); key.position.set(4, 8, 6); sc.add(key);
  var rim = new T.PointLight(0x9a4dff, 30, 18, 2); rim.position.set(-5, 4, -4); sc.add(rim);
  var shC = document.createElement('canvas'); shC.width = shC.height = 256; var sx = shC.getContext('2d'), sg = sx.createRadialGradient(128, 128, 0, 128, 128, 128); sg.addColorStop(0, 'rgba(0,0,0,.65)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 256, 256);
  var shadow = new T.Mesh(new T.PlaneGeometry(8, 7), new T.MeshBasicMaterial({ map: new T.CanvasTexture(shC), transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.1; root.add(shadow);
  var trail = new T.Mesh(new T.TorusGeometry(0.2, 0.012, 8, 96), new T.MeshBasicMaterial({ color: 0xff7a3d, transparent: true, opacity: 0, toneMapped: false })); trail.rotation.x = Math.PI / 2; root.add(trail);
  var tag = $('inTag'), tagOn = null, v3 = new T.Vector3();
  function ease(t){ return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function seg(p, a, b){ return Math.max(0, Math.min(1, (p - a) / (b - a))); }
  function size(){ var w = cv.clientWidth, h = cv.clientHeight; ren.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 900 ? 42 : 30; cam.updateProjectionMatrix(); }
  addEventListener('resize', size); size();
  var vis = true; new IntersectionObserver(function(es){ vis = es[0].isIntersecting; }).observe(cv);
  var clk = new T.Clock(), tt = 0, sp = 0, lastPanel = 0, mx = 0, my = 0, smx = 0, smy = 0, ang = 0, rpm = 0, secs = 1800;
  addEventListener('pointermove', function(e){ mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  function frame(){
    requestAnimationFrame(frame); if (!vis || document.hidden) return;
    var dt = Math.min(clk.getDelta(), 0.05); tt += dt;
    sp += (prog - sp) * (reduce ? 1 : Math.min(1, dt * 6));
    var p = sp * N;
    var ex = ease(seg(p, 0.55, 1.6)) * (1 - ease(seg(p, 5.05, 5.85)));
    parts.forEach(function(g){ g.position.y = g.userData.y0 + g.userData.ex * ex; });
    var hPl = seg(p, 2, 2.35) * (1 - seg(p, 2.8, 3.1)), hDr = seg(p, 3, 3.35) * (1 - seg(p, 3.8, 4.1)), hCw = seg(p, 4, 4.35) * (1 - seg(p, 4.8, 5.1)), hMo = seg(p, 5, 5.35) * (1 - seg(p, 5.8, 6.1)), run = seg(p, 6, 6.5);
    var target = Math.max(hDr * 60, hCw * 60, hMo * 120, run * 160, hPl * 20);
    rpm += (target - rpm) * Math.min(1, dt * 2); var vis2 = reduce ? 0.15 : 1;
    ang += dt * rpm / 60 * Math.PI * 2 * vis2 * (rpm > 100 ? 0.35 : 1);
    var R0 = 0.1 * Math.min(1, rpm / 40);
    ecc.forEach(function(c){ c.rotation.y = ang; });
    var ox = Math.cos(ang) * R0, oz = Math.sin(ang) * R0;
    plat.position.x = ox; plat.position.z = oz;
    cw.position.x = -0.2 - ox * 0.9; cw.position.z = -oz * 0.9;
    liqs.forEach(function(l){ var k = Math.min(1, rpm / 120); l.rotation.x = -Math.sin(ang - 0.9) * 0.28 * k; l.rotation.z = Math.cos(ang - 0.9) * 0.28 * k; });
    orbitC.material.opacity = hDr * 0.9;
    trail.position.set(0, plat.position.y + 0.13, 0); trail.scale.setScalar(R0 / 0.2 * 10); trail.material.opacity = Math.max(hDr, run) * 0.55 * Math.min(1, R0 / 0.05);
    can.rotation.y += dt * rpm * 0.08; motor.children[2].rotation.y = can.rotation.y;
    if (rpm > 20 && !reduce) secs = Math.max(0, secs - dt * 6); else if (rpm < 5) secs = 1800;
    if (tt - lastPanel > 0.15) { lastPanel = tt; panel({ rpm: rpm, time: String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(Math.floor(secs % 60)).padStart(2, '0') }); }
    [plat, drive, cw, motor, ctrl].forEach(function(g){ var hl = (g === plat && hPl) || (g === drive && hDr) || (g === cw && hCw) || ((g === motor || g === ctrl) && hMo) || 0; g.scale.setScalar(1 + hl * 0.04); });
    var focus = hPl > 0.5 ? plat : hDr > 0.5 ? drive : hCw > 0.5 ? cw : hMo > 0.5 ? motor : null;
    if (!focus && p > 1.2 && p < 2) focus = plat;
    if (focus !== tagOn) { tagOn = focus; tag.classList.toggle('on', !!focus); if (focus) tag.textContent = focus.userData.name; }
    smx += (mx - smx) * 0.05; smy += (my - smy) * 0.05;
    var mob = cv.clientWidth < 900, a = -0.6 + p * 0.1 + smx * 0.25, dist = (mob ? 16 : 13.5) + ex * (mob ? 6 : 4.8), ty = 0.8 + ex * 2.2, cx = mob ? 0 : -3.0;
    var fy = hPl * 1.6 + hDr * -0.7 + hCw * 0.2 + hMo * -0.6; ty += fy * ex; dist -= (hPl + hDr + hCw) * (mob ? 4 : 5.5) + hMo * (mob ? 2 : 2.5);
    var up = run * 2.5 + hDr * 3;
    cam.position.set(Math.sin(a) * dist + cx, ty + 3.4 + up - ex * 0.3 + smy * 0.6, Math.cos(a) * dist);
    cam.lookAt(cx, ty - (mob ? 1.2 : 0.1), 0);
    if (tagOn) { v3.set(0, tagOn.userData.ty, 0); tagOn.localToWorld(v3); v3.x += 2; v3.project(cam); tag.style.left = Math.min(cv.clientWidth - 230, (v3.x + 1) / 2 * cv.clientWidth) + 'px'; tag.style.top = ((1 - v3.y) / 2 * cv.clientHeight) + 'px'; }
    root.rotation.y = mob ? 0.1 : -0.12;
    ren.render(sc, cam);
  }
  frame();
})();
