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
  function slab(w, d, h, r, mat, bev){ var g = new T.ExtrudeGeometry(rrect(w, d, r), { depth: h, bevelEnabled: true, bevelThickness: bev || 0.04, bevelSize: bev || 0.04, bevelSegments: 6, curveSegments: 16 }); g.rotateX(-Math.PI / 2); g.translate(0, -(bev || 0.04), 0); return new T.Mesh(g, mat); }
  var white = new T.MeshPhysicalMaterial({ color: 0xf1eff3, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.18, sheen: 0.2 });
  var ceramic = new T.MeshPhysicalMaterial({ color: 0xf7f6f4, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 });
  var black = new T.MeshPhysicalMaterial({ color: 0x141217, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.3 });
  var alu = new T.MeshStandardMaterial({ color: 0xb9bcc2, metalness: 1, roughness: 0.28 });
  var steel = new T.MeshStandardMaterial({ color: 0x8b8f96, metalness: 1, roughness: 0.4 });
  var copper = new T.MeshStandardMaterial({ color: 0xc8733d, metalness: 1, roughness: 0.32 });
  var mica = new T.MeshStandardMaterial({ color: 0x3b3238, roughness: 0.75, metalness: 0.1 });

  var root = new T.Group(); sc.add(root);
  var parts = [];
  function part(g, name, ex, tagY){ g.userData = { y0: g.position.y, ex: ex, name: name, ty: tagY || 0 }; root.add(g); parts.push(g); return g; }

  var housing = new T.Group();
  var body = slab(3.2, 3.9, 0.9, 0.42, white, 0.08); housing.add(body);
  var skirt = slab(3.1, 3.8, 0.06, 0.4, black, 0.02); skirt.position.y = -0.06; housing.add(skirt);
  var pc = document.createElement('canvas'); pc.width = 1024; pc.height = 256; var px2 = pc.getContext('2d');
  function panel(t){
    px2.fillStyle = '#0d1418'; px2.fillRect(0, 0, 1024, 256);
    var g = px2.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,.08)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); px2.fillStyle = g; px2.fillRect(0, 0, 1024, 256);
    px2.fillStyle = '#0a2228'; px2.fillRect(70, 40, 884, 120);
    px2.font = '500 84px "Geist Mono", ui-monospace, monospace'; px2.textBaseline = 'middle';
    px2.fillStyle = '#ff6a3a'; px2.fillText(String(Math.round(t.temp)).padStart(4, '0').replace(/^0/, ' '), 110, 102); px2.font = '500 26px "Geist Mono", monospace'; px2.fillText('°C', 360, 78);
    px2.font = '500 84px "Geist Mono", ui-monospace, monospace'; px2.fillStyle = '#7fe0ff'; px2.fillText(String(Math.round(t.rpm)).padStart(4, ' '), 600, 102); px2.font = '500 26px "Geist Mono", monospace'; px2.fillText('RPM', 840, 78);
    ['MENU', '▲', '▼', '■'].forEach(function(s, i){ var cx = 250 + i * 170; px2.strokeStyle = 'rgba(255,255,255,.35)'; px2.lineWidth = 3; px2.beginPath(); px2.arc(cx, 208, 26, 0, 6.28); px2.stroke(); px2.fillStyle = 'rgba(255,255,255,.7)'; px2.font = '500 18px Inter, sans-serif'; px2.textAlign = 'center'; px2.fillText(s, cx, 209); px2.textAlign = 'left'; });
    ptex.needsUpdate = true;
  }
  var ptex = new T.CanvasTexture(pc); ptex.colorSpace = T.SRGBColorSpace; ptex.anisotropy = 4;
  var face = new T.Mesh(new T.PlaneGeometry(2.7, 0.66), new T.MeshPhysicalMaterial({ map: ptex, emissiveMap: ptex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.15, clearcoat: 1 }));
  face.position.set(0, 0.45, 2.045); face.rotation.x = 0; housing.add(face);
  var tex0 = { temp: 25, rpm: 0 }; panel(tex0);
  var collar = new T.Mesh(new T.CylinderGeometry(1.42, 1.48, 0.16, 96), black); collar.position.set(0, 0.98, -0.25); housing.add(collar);
  part(housing, 'Sealed housing', 0, 0.5);

  var ctrl = new T.Group();
  var pcb = slab(2.2, 1.4, 0.05, 0.08, new T.MeshStandardMaterial({ color: 0x17261f, roughness: 0.6, metalness: 0.2 }), 0.01); ctrl.add(pcb);
  for (var k = 0; k < 9; k++) { var ch = new T.Mesh(new T.BoxGeometry(0.18 + (k % 3) * 0.08, 0.06, 0.18), k % 4 ? black : alu); ch.position.set(-0.85 + (k % 5) * 0.42, 0.08, -0.4 + Math.floor(k / 5) * 0.55); ctrl.add(ch); }
  var cap = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.26, 24), new T.MeshStandardMaterial({ color: 0x2b3a8f, roughness: 0.4, metalness: 0.4 })); cap.position.set(0.85, 0.16, 0.45); ctrl.add(cap);
  var probe = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.9, 16), steel); probe.rotation.z = Math.PI / 2; probe.position.set(0.15, 0.1, 0.55); ctrl.add(probe);
  ctrl.position.set(0, 0.45, 0.55); part(ctrl, 'Controller and sensor', 0.55, 0.2);

  var motor = new T.Group();
  var can = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.5, 64), alu); motor.add(can);
  var wind = new T.Mesh(new T.TorusGeometry(0.42, 0.11, 18, 48), copper); wind.rotation.x = Math.PI / 2; wind.position.y = 0.2; motor.add(wind);
  var shaft = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.5, 16), steel); shaft.position.y = 0.4; motor.add(shaft);
  motor.position.set(0, 0.82, -0.25); part(motor, 'Brushless motor', 1.35, 0.1);

  var mag = new T.Group();
  var hub = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, 0.1, 32), steel); mag.add(hub);
  var mN = new T.Mesh(new T.BoxGeometry(0.8, 0.12, 0.26), new T.MeshStandardMaterial({ color: 0x8e1f2a, metalness: 0.6, roughness: 0.35 })); mN.position.x = 0.45; mag.add(mN);
  var mS = new T.Mesh(new T.BoxGeometry(0.8, 0.12, 0.26), new T.MeshStandardMaterial({ color: 0x23397a, metalness: 0.6, roughness: 0.35 })); mS.position.x = -0.45; mag.add(mS);
  mag.position.set(0, 0.99, -0.25); part(mag, 'Drive magnet', 2.15, 0.05);

  var heat = new T.Group();
  var disc = new T.Mesh(new T.CylinderGeometry(1.32, 1.32, 0.05, 96), mica); heat.add(disc);
  var pts = []; for (var a = 0; a < Math.PI * 2 * 5.2; a += 0.08) { var r = 0.25 + a * 0.032; pts.push(new T.Vector3(Math.cos(a) * r, 0.05, Math.sin(a) * r)); }
  var coilMat = new T.MeshStandardMaterial({ color: 0x6b3b2a, metalness: 0.8, roughness: 0.4, emissive: 0xff4a10, emissiveIntensity: 0 });
  var coil = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 600, 0.028, 8, false), coilMat); heat.add(coil);
  heat.position.set(0, 1.07, -0.25); part(heat, 'Heating element', 2.95, 0.1);

  var top = new T.Group();
  var plate = new T.Mesh(new T.CylinderGeometry(1.36, 1.36, 0.1, 128), ceramic); top.add(plate);
  var edge = new T.Mesh(new T.TorusGeometry(1.36, 0.05, 16, 128), ceramic); edge.rotation.x = Math.PI / 2; top.add(edge);
  top.position.set(0, 1.15, -0.25); part(top, 'Coated top plate', 3.75, 0.15);

  var glass = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, transmission: 1, thickness: 0.05, ior: 1.47, transparent: true, side: T.DoubleSide, clearcoat: 1 });
  function lathe(p, m){ return new T.Mesh(new T.LatheGeometry(p.map(function(q){ return new T.Vector2(q[0], q[1]); }), 72), m); }
  var bk = new T.Group();
  var pro = [[0.001, 0], [0.62, 0], [0.64, 0.03], [0.64, 1.45], [0.69, 1.5]]; var inn = pro.slice().reverse().map(function(q){ return [Math.max(0.001, q[0] - 0.015), q[1] + (q[1] < 0.02 ? 0.015 : 0)]; });
  bk.add(lathe(pro.concat(inn), glass));
  var liqTop = 0.95, lq = new T.MeshPhysicalMaterial({ color: 0x9b4fe0, roughness: 0.06, transparent: true, opacity: 0.72, clearcoat: 1, side: T.DoubleSide, depthWrite: false });
  var liquidGeo = new T.LatheGeometry([[0.001, 0.02], [0.62, 0.02], [0.62, liqTop], [0.001, liqTop]].map(function(q){ return new T.Vector2(q[0], q[1]); }), 72, 0, Math.PI * 2);
  var liquid = new T.Mesh(liquidGeo, lq); bk.add(liquid);
  var pos = liquidGeo.attributes.position, base = Float32Array.from(pos.array);
  var bar = new T.Mesh(new T.CapsuleGeometry(0.05, 0.42, 8, 16), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, clearcoat: 0.6 })); bar.rotation.z = Math.PI / 2; var barG = new T.Group(); barG.add(bar); barG.position.y = 0.08; bk.add(barG);
  bk.position.set(0, 1.21, -0.25); part(bk, 'Stir bar in your vessel', 4.6, 1.2);

  var key = new T.DirectionalLight(0xfff0e6, 1.2); key.position.set(4, 8, 6); sc.add(key);
  var rim = new T.PointLight(0x9a4dff, 30, 18, 2); rim.position.set(-5, 4, -4); sc.add(rim);
  var warm = new T.PointLight(0xff6a2a, 0, 6, 2); warm.position.set(0, 4, -0.25); sc.add(warm);
  var shC = document.createElement('canvas'); shC.width = shC.height = 256; var sx = shC.getContext('2d'), sg = sx.createRadialGradient(128, 128, 0, 128, 128, 128); sg.addColorStop(0, 'rgba(0,0,0,.65)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 256, 256);
  var shadow = new T.Mesh(new T.PlaneGeometry(6.5, 6.5), new T.MeshBasicMaterial({ map: new T.CanvasTexture(shC), transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.12; root.add(shadow);

  var tag = $('inTag'), tagOn = null, v3 = new T.Vector3();
  function ease(t){ return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function seg(p, a, b){ return Math.max(0, Math.min(1, (p - a) / (b - a))); }
  function size(){ var w = cv.clientWidth, h = cv.clientHeight; ren.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 900 ? 40 : 28; cam.updateProjectionMatrix(); }
  addEventListener('resize', size); size();
  var vis = true; new IntersectionObserver(function(es){ vis = es[0].isIntersecting; }).observe(cv);
  var clk = new T.Clock(), tt = 0, spin = 0, sp = 0, rpm = 0, temp = 25, lastPanel = 0, mx = 0, my = 0, smx = 0, smy = 0;
  addEventListener('pointermove', function(e){ mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  function frame(){
    requestAnimationFrame(frame); if (!vis || document.hidden) return;
    var dt = Math.min(clk.getDelta(), 0.05); tt += dt;
    sp += (prog - sp) * (reduce ? 1 : Math.min(1, dt * 6));
    var p = sp * N;
    var ex = ease(seg(p, 0.55, 1.6)) * (1 - ease(seg(p, 5.05, 5.85)));
    parts.forEach(function(g){ g.position.y = g.userData.y0 + g.userData.ex * ex; });
    var hHeat = seg(p, 2, 2.4) * (1 - seg(p, 2.8, 3.1)), hMag = seg(p, 3, 3.4) * (1 - seg(p, 3.8, 4.1)), hCtl = seg(p, 4, 4.4) * (1 - seg(p, 4.8, 5.1));
    coilMat.emissiveIntensity = hHeat * 2.6 + seg(p, 5.2, 6) * 0.4; warm.intensity = hHeat * 25;
    var stir = Math.max(hMag, seg(p, 5.3, 6));
    rpm += ((stir > 0.05 ? 900 * stir : 0) - rpm) * Math.min(1, dt * 2.5); spin += dt * rpm / 60 * Math.PI * 2;
    mag.rotation.y = spin; barG.rotation.y = spin; motor.children[1].rotation.z = spin * 0.2;
    temp += ((25 + 150 * Math.max(hHeat, seg(p, 5.2, 6) * 0.4)) - temp) * Math.min(1, dt * 1.5);
    if (tt - lastPanel > 0.12) { lastPanel = tt; panel({ temp: temp, rpm: rpm }); }
    var depth = Math.min(0.45, rpm / 900 * 0.42), arr = pos.array;
    for (var i = 0; i < arr.length; i += 3) { var x0 = base[i], y0 = base[i + 1], z0 = base[i + 2]; if (y0 > liqTop - 0.01) { var r = Math.sqrt(x0 * x0 + z0 * z0) / 0.62; arr[i + 1] = liqTop - depth * Math.exp(-r * r * 4) + depth * 0.25 * r * r; } }
    pos.needsUpdate = true; liquidGeo.computeVertexNormals();
    [ctrl, motor, mag, heat, top, bk, housing].forEach(function(g){ var hl = (g === heat && hHeat) || ((g === mag || g === motor || g === bk) && hMag) || (g === ctrl && hCtl) || 0; g.scale.setScalar(1 + hl * 0.04); });
    var focus = hHeat > 0.5 ? heat : hMag > 0.5 ? mag : hCtl > 0.5 ? ctrl : null;
    if (!focus && p > 1.2 && p < 2) focus = top;
    if (focus !== tagOn) { tagOn = focus; tag.classList.toggle('on', !!focus); if (focus) tag.textContent = focus.userData.name; }
    smx += (mx - smx) * 0.05; smy += (my - smy) * 0.05;
    var mob = cv.clientWidth < 900, a = -0.65 + p * 0.16 + smx * 0.25, dist = (mob ? 15.5 : 13.5) + ex * (mob ? 4 : 3), ty = 1.2 + ex * 2.1;
    cam.position.set(Math.sin(a) * dist + (mob ? 0 : -2.4), ty + 3.4 - ex * 0.6 + smy * 0.6, Math.cos(a) * dist);
    cam.lookAt(mob ? 0 : -2.4, ty - (mob ? 1.1 : 0), -0.25);
    if (tagOn) { v3.set(0, tagOn.userData.ty, 0); tagOn.localToWorld(v3); v3.x += 1.5; v3.project(cam); tag.style.left = Math.min((v3.x + 1) / 2 * cv.clientWidth, cv.clientWidth - (tag.offsetWidth || 120) - 12) + 'px'; tag.style.top = ((1 - v3.y) / 2 * cv.clientHeight) + 'px'; }
    root.rotation.y = mob ? 0 : -0.15;
    ren.render(sc, cam);
  }
  frame();
})();
