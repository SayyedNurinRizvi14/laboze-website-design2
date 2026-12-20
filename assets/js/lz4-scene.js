(function(){
  var K = window.THREEKIT;
  var canvas = document.getElementById('gl');
  window.LZ4 = window.LZ4 || {};
  if (!K || !K.THREE || !canvas) { document.documentElement.classList.add('no-gl'); return; }
  var THREE = K.THREE;
  var test = document.createElement('canvas');
  if (!(test.getContext('webgl2') || test.getContext('webgl'))) { document.documentElement.classList.add('no-gl'); return; }

  var mob = window.matchMedia('(max-width: 820px)').matches;
  var N = mob ? 14000 : 22000;
  var DPR = Math.min(window.devicePixelRatio || 1, mob ? 1.5 : 2);

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(DPR);
  renderer.setClearColor(0x000000, 0);
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 12);

  function rnd(a, b){ return a + Math.random() * (b - a); }
  function gauss(){ return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }

  function shapeDNA(){
    var a = new Float32Array(N * 3), g = new Float32Array(N), H = 8.4, turns = 2.6, R = 1.25;
    for (var i = 0; i < N; i++) {
      var k = Math.random(), x, y, z, grp;
      if (k < 0.66) {
        var s = Math.random() < 0.5 ? 0 : Math.PI, t = Math.random();
        var ang = t * turns * Math.PI * 2 + s, r = R + gauss() * 0.09;
        x = Math.cos(ang) * r; z = Math.sin(ang) * r; y = (t - 0.5) * H + gauss() * 0.05; grp = s ? 1 : 0;
      } else if (k < 0.92) {
        var rungs = 34, j = Math.floor(Math.random() * rungs), t2 = (j + 0.5) / rungs;
        var ang2 = t2 * turns * Math.PI * 2, u = Math.random() * 2 - 1;
        x = Math.cos(ang2) * R * u + gauss() * 0.03; z = Math.sin(ang2) * R * u + gauss() * 0.03; y = (t2 - 0.5) * H + gauss() * 0.03; grp = u > 0 ? 0.25 : 0.75;
      } else {
        var rr = rnd(2.2, 6.5), th = Math.random() * Math.PI * 2;
        x = Math.cos(th) * rr; z = Math.sin(th) * rr - 1; y = rnd(-5, 5); grp = Math.random();
      }
      a[i*3] = x; a[i*3+1] = y; a[i*3+2] = z; g[i] = grp;
    }
    return { p: a, g: g };
  }

  function flaskR(y){
    if (y > 1.35) return 0.42;
    if (y > -1.55) return 0.42 + (1.35 - y) / 2.9 * 1.28;
    return 1.7 * Math.sqrt(Math.max(0, 1 - Math.pow((y + 1.55) / 0.42, 2)));
  }
  function shapeFlask(){
    var a = new Float32Array(N * 3), g = new Float32Array(N);
    for (var i = 0; i < N; i++) {
      var k = Math.random(), x, y, z, grp, th = Math.random() * Math.PI * 2;
      if (k < 0.5) {
        y = rnd(-1.97, 2.7); var r = flaskR(y) + gauss() * 0.02;
        if (y > 2.55) r = 0.42 + (y - 2.55) * 0.9;
        x = Math.cos(th) * r; z = Math.sin(th) * r; grp = 0.15;
      } else if (k < 0.86) {
        y = rnd(-1.95, -0.35); var rl = flaskR(y) * Math.sqrt(Math.random()) * 0.96;
        x = Math.cos(th) * rl; z = Math.sin(th) * rl; grp = 0.9;
        if (Math.random() < 0.18) { y = -0.35 + gauss() * 0.02; var rs = flaskR(-0.35) * Math.sqrt(Math.random()); x = Math.cos(th) * rs; z = Math.sin(th) * rs; grp = 1; }
      } else if (k < 0.95) {
        y = rnd(-0.3, 3.6); var rb = Math.min(flaskR(Math.min(y, 1.3)), 0.4) * Math.random();
        x = Math.cos(th) * rb + gauss() * 0.05; z = Math.sin(th) * rb; grp = 0.7;
      } else {
        x = rnd(-6, 6); y = rnd(-4.5, 4.5); z = rnd(-5, 1); grp = Math.random();
      }
      a[i*3] = x; a[i*3+1] = y - 0.3; a[i*3+2] = z; g[i] = grp;
    }
    return { p: a, g: g };
  }

  function shapeMolecule(){
    var atoms = [[0,0,0,0.62],[1.35,0.75,0.2,0.5],[1.35,2.25,-0.1,0.42],[-1.35,0.75,-0.2,0.5],[-1.35,-0.75,0.3,0.55],[0,-1.5,-0.2,0.5],[1.35,-0.75,0.1,0.5],[2.65,-1.45,0.4,0.36],[-2.65,1.45,0.3,0.36],[0,-3,0.2,0.4],[-2.5,-1.7,-0.6,0.34],[2.6,0.1,-1.1,0.32],[0.2,1.6,1.3,0.3]];
    var bonds = [[0,1],[1,2],[0,3],[3,4],[4,5],[5,6],[6,0],[6,7],[3,8],[5,9],[4,10],[1,11],[0,12]];
    var a = new Float32Array(N * 3), g = new Float32Array(N);
    for (var i = 0; i < N; i++) {
      var k = Math.random(), x, y, z, grp;
      if (k < 0.62) {
        var at = atoms[Math.floor(Math.random() * atoms.length)], u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u), r = at[3] * (0.92 + Math.random() * 0.1);
        x = at[0] + Math.cos(th) * s * r; y = at[1] + u * r; z = at[2] + Math.sin(th) * s * r; grp = (atoms.indexOf(at) % 3) / 2;
      } else if (k < 0.92) {
        var b = bonds[Math.floor(Math.random() * bonds.length)], p = atoms[b[0]], q = atoms[b[1]], t = Math.random();
        x = p[0] + (q[0] - p[0]) * t + gauss() * 0.05; y = p[1] + (q[1] - p[1]) * t + gauss() * 0.05; z = p[2] + (q[2] - p[2]) * t + gauss() * 0.05; grp = 0.5;
      } else {
        var rr = rnd(3.5, 7), th2 = Math.random() * Math.PI * 2, ph = Math.acos(Math.random() * 2 - 1);
        x = rr * Math.sin(ph) * Math.cos(th2); y = rr * Math.cos(ph) * 0.7; z = rr * Math.sin(ph) * Math.sin(th2) - 1; grp = Math.random();
      }
      a[i*3] = x; a[i*3+1] = y + 0.3; a[i*3+2] = z; g[i] = grp;
    }
    return { p: a, g: g };
  }

  function shapeRings(){
    var a = new Float32Array(N * 3), g = new Float32Array(N), R = 1.75, rt = 0.14;
    var rings = [[0,0.95,0,0,0],[-0.85,-0.55,0,1.05,0.5],[0.85,-0.55,0,-1.05,1]];
    for (var i = 0; i < N; i++) {
      var x, y, z, grp;
      if (Math.random() < 0.9) {
        var rg = rings[Math.floor(Math.random() * 3)], u = Math.random() * Math.PI * 2, v = Math.random() * Math.PI * 2, rr = rt * Math.sqrt(Math.random());
        var lx = (R + rr * Math.cos(v)) * Math.cos(u), ly = (R + rr * Math.cos(v)) * Math.sin(u), lz = rr * Math.sin(v);
        var c = Math.cos(rg[3] + 0.6), s = Math.sin(rg[3] + 0.6);
        var x1 = lx, y1 = ly * Math.cos(0.9) - lz * Math.sin(0.9), z1 = ly * Math.sin(0.9) + lz * Math.cos(0.9);
        x = x1 * c + z1 * s + rg[0]; y = y1 + rg[1]; z = -x1 * s + z1 * c + rg[2]; grp = rg[4];
      } else {
        var r2 = rnd(3.5, 7), t2 = Math.random() * Math.PI * 2;
        x = Math.cos(t2) * r2; y = rnd(-4, 4); z = Math.sin(t2) * r2 - 1; grp = Math.random();
      }
      a[i*3] = x; a[i*3+1] = y; a[i*3+2] = z; g[i] = grp;
    }
    return { p: a, g: g };
  }

  function shapeLogo(img){
    var a = new Float32Array(N * 3), g = new Float32Array(N), pts = [];
    try {
      var c = document.createElement('canvas'), S = 128; c.width = c.height = S;
      var cx = c.getContext('2d'); cx.drawImage(img, 0, 0, S, S);
      var d = cx.getImageData(0, 0, S, S).data;
      for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
        var o = (y * S + x) * 4;
        if (d[o + 3] > 120) pts.push([x / S - 0.5, 0.5 - y / S, d[o] > d[o + 2] + 40 ? 1 : 0]);
      }
    } catch (e) { pts = []; }
    for (var i = 0; i < N; i++) {
      var X, Y, Z, grp;
      if (pts.length && Math.random() < 0.9) {
        var p = pts[Math.floor(Math.random() * pts.length)];
        X = (p[0] + (Math.random() - 0.5) / 128) * 5.4; Y = (p[1] + (Math.random() - 0.5) / 128) * 5.4; Z = gauss() * 0.16; grp = p[2];
      } else {
        var r = rnd(3.2, 7), t = Math.random() * Math.PI * 2;
        X = Math.cos(t) * r; Y = rnd(-4, 4); Z = Math.sin(t) * r - 2; grp = Math.random();
      }
      a[i*3] = X; a[i*3+1] = Y + 0.2; a[i*3+2] = Z; g[i] = grp;
    }
    return { p: a, g: g };
  }

  function shapeDust(){
    var a = new Float32Array(N * 3), g = new Float32Array(N);
    for (var i = 0; i < N; i++) {
      var u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      var r = Math.random() < 0.88 ? 1.55 + Math.pow(Math.random(), 2.2) * 0.85 : rnd(3, 9);
      var n = 1 + 0.06 * Math.sin(th * 7 + u * 5);
      a[i*3] = Math.cos(th) * s * r * n; a[i*3+1] = u * r * n; a[i*3+2] = Math.sin(th) * s * r * n;
      g[i] = 0.5 + 0.5 * Math.sin(th * 2 + u * 3);
    }
    return { p: a, g: g };
  }

  var geo = new THREE.BufferGeometry();
  var dna = shapeDNA(), flask = shapeFlask(), mol = shapeMolecule(), rings = shapeRings(), dust = shapeDust();
  geo.setAttribute('position', new THREE.BufferAttribute(dna.p.slice(), 3));
  geo.setAttribute('pA', new THREE.BufferAttribute(dna.p, 3));
  geo.setAttribute('pB', new THREE.BufferAttribute(flask.p, 3));
  geo.setAttribute('pC', new THREE.BufferAttribute(mol.p, 3));
  geo.setAttribute('pD', new THREE.BufferAttribute(rings.p, 3));
  geo.setAttribute('pE', new THREE.BufferAttribute(dna.p.slice(), 3));
  geo.setAttribute('pX', new THREE.BufferAttribute(dust.p, 3));
  geo.setAttribute('gA', new THREE.BufferAttribute(dna.g, 1));
  geo.setAttribute('gB', new THREE.BufferAttribute(flask.g, 1));
  geo.setAttribute('gC', new THREE.BufferAttribute(mol.g, 1));
  geo.setAttribute('gD', new THREE.BufferAttribute(rings.g, 1));
  geo.setAttribute('gE', new THREE.BufferAttribute(dna.g.slice(), 1));
  var rnds = new Float32Array(N * 4);
  for (var i = 0; i < N; i++) { rnds[i*4] = Math.random(); rnds[i*4+1] = Math.random(); rnds[i*4+2] = rnd(0.45, 1.7); rnds[i*4+3] = Math.random() < 0.06 ? 1 : 0; }
  geo.setAttribute('aR', new THREE.BufferAttribute(rnds, 4));

  var logoImg = new Image();
  logoImg.onload = function(){ var l = shapeLogo(logoImg); geo.attributes.pE.array.set(l.p); geo.attributes.pE.needsUpdate = true; geo.attributes.gE.array.set(l.g); geo.attributes.gE.needsUpdate = true; };
  logoImg.src = 'data:image/png;base64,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';

  var U = {
    uTime: { value: 0 }, uMorph: { value: 0 }, uGather: { value: 0 }, uSize: { value: (mob ? 44 : 34) * DPR },
    uDim: { value: 1 }, uPulse: { value: 0 }, uVel: { value: 0 }, uMouse: { value: new THREE.Vector2() },
    cA: { value: new THREE.Color('#8a2be2') }, cB: { value: new THREE.Color('#ff6a1f') }, cC: { value: new THREE.Color('#ffd9f2') }
  };
  var mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: [
      'attribute vec3 pA; attribute vec3 pB; attribute vec3 pC; attribute vec3 pD; attribute vec3 pE; attribute vec3 pX;',
      'attribute float gA; attribute float gB; attribute float gC; attribute float gD; attribute float gE; attribute vec4 aR;',
      'uniform float uTime; uniform float uMorph; uniform float uGather; uniform float uSize; uniform float uDim; uniform float uPulse; uniform float uVel; uniform vec2 uMouse;',
      'uniform vec3 cA; uniform vec3 cB; uniform vec3 cC;',
      'varying vec3 vC; varying float vA;',
      'vec3 P(float i){ if(i<0.5) return pA; if(i<1.5) return pB; if(i<2.5) return pC; if(i<3.5) return pD; return pE; }',
      'float G(float i){ if(i<0.5) return gA; if(i<1.5) return gB; if(i<2.5) return gC; if(i<3.5) return gD; return gE; }',
      'void main(){',
      '  float m = clamp(uMorph, 0.0, 4.0); float i0 = floor(m); float f = m - i0; float i1 = min(i0 + 1.0, 4.0);',
      '  float d = aR.x * 0.45; float t = smoothstep(d, d + 0.55, f);',
      '  vec3 a = P(i0); vec3 b = P(i1);',
      '  vec3 p = mix(a, b, t);',
      '  float burst = sin(t * 3.14159);',
      '  vec3 dir = normalize(vec3(sin(aR.y * 43.0), cos(aR.x * 31.0), sin(aR.y * 17.0 + aR.x * 5.0)) + 0.0001);',
      '  p += dir * burst * (1.2 + aR.y * 2.4);',
      '  p.y += burst * sin(uTime * 0.6 + aR.x * 6.28) * 0.6;',
      '  float ob = sin(uGather * 3.14159);',
      '  vec3 pxo = pX * (1.0 + 0.04 * sin(uTime * 1.3 + aR.x * 6.28));',
      '  p = mix(pxo, p, smoothstep(aR.x * 0.35, aR.x * 0.35 + 0.65, uGather));',
      '  p += normalize(pX + 0.0001) * ob * (2.2 + aR.y * 3.0);',
      '  p += vec3(sin(uTime * 0.7 + aR.x * 40.0), cos(uTime * 0.6 + aR.y * 30.0), sin(uTime * 0.5 + aR.x * 20.0)) * 0.035;',
      '  p += normalize(p + 0.0001) * uPulse * (0.5 + aR.y * 1.8);',
      '  p.y += uVel * (aR.y - 0.5) * 1.6;',
      '  float g = mix(G(i0), G(i1), t);',
      '  vec3 col = mix(cA, cB, smoothstep(0.15, 0.85, g + (aR.y - 0.5) * 0.25));',
      '  col = mix(col, cC, aR.w * 0.85);',
      '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
      '  gl_Position = projectionMatrix * mv;',
      '  float sz = uSize * aR.z * (1.0 + aR.w * 1.4) * (1.0 + burst * 0.35 + uPulse * 0.6);',
      '  gl_PointSize = sz / -mv.z;',
      '  vC = col; vA = (0.55 + 0.45 * aR.y) * uDim * 1.0 * (1.0 - burst * 0.25);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'varying vec3 vC; varying float vA;',
      'void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c); if (d > 0.5) discard; float a = pow(1.0 - d * 2.0, 1.8); gl_FragColor = vec4(vC * a * vA, a * vA); }'
    ].join('\n')
  });
  var pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  var group = new THREE.Group(); group.add(pts); scene.add(group);

  var stars = new THREE.BufferGeometry(), SN = mob ? 600 : 1500, sp = new Float32Array(SN * 3);
  for (var s = 0; s < SN; s++) { sp[s*3] = rnd(-30, 30); sp[s*3+1] = rnd(-18, 18); sp[s*3+2] = rnd(-30, -8); }
  stars.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  var starM = new THREE.PointsMaterial({ color: 0xbfa6ff, size: 0.05, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
  var starP = new THREE.Points(stars, starM); scene.add(starP);

  var composer = null, bloom = null;
  if (K.EffectComposer && K.UnrealBloomPass && !mob) {
    try {
      composer = new K.EffectComposer(renderer);
      composer.addPass(new K.RenderPass(scene, camera));
      bloom = new K.UnrealBloomPass(new THREE.Vector2(512, 512), 0.85, 0.55, 0.0);
      composer.addPass(bloom);
      if (K.OutputPass) composer.addPass(new K.OutputPass());
    } catch (e) { composer = null; }
  }

  var W = 1, H = 1;
  function resize(){
    W = window.innerWidth; H = window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    if (composer) { composer.setSize(W, H); composer.setPixelRatio && composer.setPixelRatio(DPR); }
  }
  window.addEventListener('resize', resize); resize();

  var st = { shift: 0, shiftT: 0, dragV: 0, pulse: 0, vel: 0, velT: 0, lastY: 0, morph: 0, target: 0, offX: 0, offY: 0, rotY: 0, scale: 1, dim: 1, dimT: 1, mx: 0, my: 0, smx: 0, smy: 0, spin: 0 };
  var poses = mob
    ? [[0, 0.9, 0.82], [0, 1.2, 0.8], [0, 0.8, 0.78], [0, 0.8, 0.85], [0, 0.6, 0.85]]
    : [[2.3, 0, 1], [-2.6, 0, 1.02], [2.4, 0, 0.92], [0, 0, 1.08], [0, 1.3, 0.62]];
  window.addEventListener('pointermove', function(e){ st.mx = e.clientX / W - 0.5; st.my = e.clientY / H - 0.5; }, { passive: true });

  var visible = true;
  document.addEventListener('visibilitychange', function(){ visible = !document.hidden; });
  var clock = new THREE.Clock(), fc = 0, ft = 0, tuned = false;
  function frame(){
    requestAnimationFrame(frame);
    if (!visible) return;
    var dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    st.morph += (st.target - st.morph) * Math.min(1, dt * 3.2);
    st.dim += (st.dimT - st.dim) * Math.min(1, dt * 3);
    st.smx += (st.mx - st.smx) * 0.05; st.smy += (st.my - st.smy) * 0.05;
    var m = Math.max(0, Math.min(4, st.morph)), i0 = Math.floor(m), f = m - i0, i1 = Math.min(4, i0 + 1);
    var e = f * f * (3 - 2 * f), a = poses[i0], b = poses[i1];
    var ox = a[0] + (b[0] - a[0]) * e, oy = a[1] + (b[1] - a[1]) * e, sc = a[2] + (b[2] - a[2]) * e;
    st.shift += (st.shiftT - st.shift) * Math.min(1, dt * 3); ox += st.shift;
    var gg = U.uGather.value; ox *= gg; oy *= gg; sc = 1 + (sc - 1) * gg;
    U.uTime.value = t; U.uMorph.value = m; U.uDim.value = st.dim;
    st.spin += dt * (m > 3.5 ? 0.06 : 0.16) + st.dragV; st.dragV *= 0.94;
    st.pulse *= 0.93; U.uPulse.value = st.pulse;
    var sy = window.scrollY; st.velT = Math.max(-1, Math.min(1, (sy - st.lastY) / 60)); st.lastY = sy; st.vel += (st.velT - st.vel) * 0.12; U.uVel.value = st.vel;
    group.position.set(ox + st.smx * 0.5, oy - st.smy * 0.4, 0);
    group.scale.setScalar(sc);
    group.rotation.y = st.spin + st.smx * 0.6;
    group.rotation.x = -st.smy * 0.25 + (m > 3.5 ? 0 : 0.08);
    if (m > 3.5) group.rotation.y = Math.sin(t * 0.4) * 0.35 * (m - 3.5) * 2 + st.spin * (1 - (m - 3.5) * 2) + st.smx * 0.6;
    starP.rotation.y = t * 0.01 + st.smx * 0.08; starP.position.y = -window.scrollY * 0.0015;
    camera.position.x = st.smx * 0.6; camera.position.y = -st.smy * 0.4; camera.lookAt(0, 0, 0);
    fc++; ft += dt;
    if (!tuned && ft > 2.5) {
      tuned = true; var fps = fc / ft;
      if (fps < 38 && composer) { composer = null; }
      if (fps < 28) { renderer.setPixelRatio(1); U.uSize.value = U.uSize.value / DPR; DPR = 1; resize(); }
    }
    if (composer) composer.render(); else renderer.render(scene, camera);
  }
  frame();

  window.LZ4.scene = {
    U: U, st: st,
    setTarget: function(v){ if (isFinite(v)) st.target = v; },
    setDim: function(v){ st.dimT = v; },
    gather: function(v){ U.uGather.value = v; },
    spinBy: function(v){ st.dragV += v; },
    setShift: function(v){ st.shiftT = v; },
    pulse: function(){ st.pulse = Math.min(1.4, st.pulse + 1); }
  };
  document.documentElement.classList.add('has-gl');
})();
