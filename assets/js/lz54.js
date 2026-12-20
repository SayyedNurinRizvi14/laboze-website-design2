(function(){
  var LZ = window.LZ || {}, reduce = !!LZ.reduce, gsap = window.gsap, K = window.THREEKIT;
  function $(id){ return document.getElementById(id); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('lsToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2300); }

  var PH = [
    { t: 'Space & layout', w: 2, s: ['Measure the room, doors and lift so large instruments can get in', 'Separate wet bench, instrument and write-up areas', 'Keep clear walkways and a free route to every exit', 'Mark where heavy or vibrating instruments will stand'] },
    { t: 'Utilities', w: 3, s: ['List voltage and power for every instrument you plan to buy', 'Plan enough sockets at each bench, without extension chains', 'Bring water and drains to sinks and ultrasonic cleaners', 'Add fume extraction wherever volatile chemicals are used', 'Run network points to instruments that log data'] },
    { t: 'Benches & storage', w: 4, s: ['Choose chemical-resistant bench tops', 'Check benches are level and stable for shakers', 'Store chemicals by compatibility, away from heat sources', 'Place eyewash and safety shower near hazardous work'] },
    { t: 'Instruments', w: 4, s: ['Shortlist with the <a href="finder.html">product finder</a>', 'Check bench space and power for each instrument', 'Request a combined quote with the <a href="bulk.html">bulk builder</a>', 'Plan a clear space for delivery and unpacking'] },
    { t: 'Safety', w: 2, s: ['Complete a risk assessment for each activity', 'Fit fire extinguishers, first aid and spill kits', 'Put up signage and set out PPE storage', 'Agree a waste segregation and disposal plan'] },
    { t: 'Commissioning', w: 2, s: ['Install and check each instrument against its manual', '<a href="register.html">Register</a> instruments and warranties', 'Print <a href="tags.html">asset tags</a> for every instrument', 'Train staff with the <a href="safety.html">safety checklists</a>', 'Set the <a href="service.html">service schedule</a>'] }
  ];
  var TIPS = ["Large instruments need a clear path from the loading bay to the bench. Measuring first avoids a costly surprise on delivery day.", "Most delays in new labs come from late electrical or plumbing work. Knowing each instrument\u2019s needs early lets contractors plan once.", "Shakers and stirrers run best on a level, rigid surface. Bench choice also decides what chemicals you can safely spill.", "Buying after the space is ready means you only order what fits, and deliveries land in a room that can take them.", "Safety items are cheaper and easier to fit before benches and instruments fill the room.", "A short commissioning phase catches setup errors while installers and suppliers are still close at hand."];
  var BULK = { qc: 'qc', research: 'research', micro: 'micro', pharma: 'qc', food: 'qc', teaching: 'teaching' };
  function today(){ var d = new Date(); d.setDate(d.getDate() + 14); return d.toISOString().slice(0, 10); }
  var D = get('lz-labplan', null) || {};
  D.type = D.type || 'qc'; D.people = D.people || 6; D.start = D.start || today(); D.w = D.w && D.w.length === 6 ? D.w : PH.map(function(p){ return p.w; }); D.c = D.c || {};
  function save(){ put('lz-labplan', D); }

  $('lsType').value = D.type; $('lsPeople').value = D.people; $('lsStart').value = D.start;
  $('lsType').addEventListener('change', function(){ D.type = this.value; save(); bulk(); });
  $('lsPeople').addEventListener('input', function(){ D.people = Math.max(1, +this.value || 1); save(); });
  $('lsStart').addEventListener('change', function(){ if (this.value) { D.start = this.value; save(); gantt(); } });
  function bulk(){ $('lsBulk').href = 'bulk.html?lab=' + BULK[D.type]; }

  $('lsPh').innerHTML = PH.map(function(p, i){
    return '<article class="ls-c" data-i="' + i + '"><div class="ls-ch"><div><span class="ls-n">PHASE 0' + (i + 1) + '</span><h3>' + p.t + ' <button type="button" class="ls-q" popovertarget="lsTip' + i + '" style="anchor-name:--lsq' + i + '" aria-label="Why ' + p.t + ' matters">?</button></h3><div popover id="lsTip' + i + '" class="ls-tip" style="position-anchor:--lsq' + i + '"><b>Why it matters</b>' + TIPS[i] + '</div></div><span class="ls-cp" id="lsCp' + i + '">0/' + p.s.length + '</span></div><div class="ls-bar"><i id="lsB' + i + '"></i></div><ul>' +
      p.s.map(function(s, j){ return '<li><label><input type="checkbox" data-k="' + i + '-' + j + '"><i></i><span>' + s + '</span></label></li>'; }).join('') +
      '</ul><div class="ls-cf"><span>Duration</span><div class="ls-wk"><button type="button" data-d="-1" aria-label="Fewer weeks for ' + p.t + '">−</button><b id="lsW' + i + '"></b><button type="button" data-d="1" aria-label="More weeks for ' + p.t + '">+</button></div></div></article>';
  }).join('');
  [].forEach.call(document.querySelectorAll('#lsPh input'), function(c){ c.checked = !!D.c[c.dataset.k]; });
  $('lsPh').addEventListener('change', function(e){ var c = e.target; if (!c.dataset.k) return; if (c.checked) D.c[c.dataset.k] = 1; else delete D.c[c.dataset.k]; save(); prog(); });
  $('lsPh').addEventListener('click', function(e){ var b = e.target.closest('button[data-d]'); if (!b) return; var i = +b.closest('.ls-c').dataset.i; D.w[i] = Math.max(1, Math.min(26, D.w[i] + +b.dataset.d)); save(); prog(); gantt(); });

  function cnt(i){ var n = 0; PH[i].s.forEach(function(_, j){ if (D.c[i + '-' + j]) n++; }); return n; }
  function prog(){
    var all = 0, done = 0;
    PH.forEach(function(p, i){
      var n = cnt(i); all += p.s.length; done += n;
      $('lsCp' + i).textContent = n + '/' + p.s.length; $('lsB' + i).style.width = (n / p.s.length * 100) + '%';
      document.querySelector('.ls-c[data-i="' + i + '"]').classList.toggle('done', n === p.s.length);
      $('lsW' + i).textContent = D.w[i] + (D.w[i] === 1 ? ' week' : ' weeks');
    });
    var pct = Math.round(done / all * 100);
    $('lsPct').textContent = pct + '%'; $('lsDone').textContent = done + ' of ' + all + ' steps';
    $('lsRing').style.strokeDashoffset = 326.7 * (1 - done / all);
    gantt();
  }
  function addD(d, n){ var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function f(d, o){ return d.toLocaleDateString('en-GB', o || { day: '2-digit', month: 'short' }); }
  function spans(){ var s = new Date(D.start + 'T00:00:00'), out = []; D.w.forEach(function(w, i){ var e = addD(s, w * 7); out.push({ i: i, s: s, e: e }); s = e; }); return out; }
  function gantt(){
    var sp = spans(), tot = D.w.reduce(function(a, b){ return a + b; }, 0), t0 = sp[0].s, t1 = sp[sp.length - 1].e, span = t1 - t0;
    $('lsWeeks').textContent = tot;
    $('lsRange').textContent = f(t0, { day: 'numeric', month: 'long', year: 'numeric' }) + ' → ' + f(t1, { day: 'numeric', month: 'long', year: 'numeric' });
    var ticks = '', m = new Date(t0.getFullYear(), t0.getMonth() + 1, 1);
    while (m < t1) { ticks += '<span style="left:' + ((m - t0) / span * 100) + '%">' + f(m, { month: 'short' }).toUpperCase() + '</span>'; m = new Date(m.getFullYear(), m.getMonth() + 1, 1); }
    $('lsGh').innerHTML = ticks;
    $('lsG').innerHTML = sp.map(function(x){
      var n = cnt(x.i), p = n / PH[x.i].s.length * 100;
      return '<div class="ls-gr"><div class="ls-gl">' + PH[x.i].t + '<small>' + f(x.s) + ' – ' + f(addD(x.e, -1)) + '</small></div><div class="ls-gt"><div class="ls-gb" style="left:' + ((x.s - t0) / span * 100) + '%;width:' + ((x.e - x.s) / span * 100) + '%;--p:' + p + '%"><i></i><span>' + D.w[x.i] + ' wk</span></div></div></div>';
    }).join('');
  }
  $('lsIcs').addEventListener('click', function(){
    function d8(d){ return d.toISOString().slice(0, 10).replace(/-/g, ''); }
    var now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var ev = spans().map(function(x){ return ['BEGIN:VEVENT', 'UID:lzlab-' + x.i + '-' + d8(x.s) + '@laboze', 'DTSTAMP:' + now, 'DTSTART;VALUE=DATE:' + d8(x.s), 'DTEND;VALUE=DATE:' + d8(x.e), 'SUMMARY:Lab setup · Phase ' + (x.i + 1) + ': ' + PH[x.i].t, 'DESCRIPTION:' + PH[x.i].s.map(function(s){ return '- ' + s.replace(/<[^>]+>/g, ''); }).join('\\n'), 'END:VEVENT'].join('\r\n'); });
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Laboze//Lab setup planner//EN', 'CALSCALE:GREGORIAN'].concat(ev, ['END:VCALENDAR']).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'laboze-lab-setup-plan.ics'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('6 phases ready for your calendar');
  });
  $('lsPrint').addEventListener('click', function(){ window.print(); });
  $('lsReset').addEventListener('click', function(){ D.c = {}; D.w = PH.map(function(p){ return p.w; }); save(); [].forEach.call(document.querySelectorAll('#lsPh input'), function(c){ c.checked = false; }); prog(); toast('Plan reset'); });
  bulk(); prog();

  var vid = $('lsV');
  if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting && !reduce) { vid.preload = 'auto'; var p = vid.play(); if (p && p.catch) p.catch(function(){}); } else vid.pause(); }); }, { threshold: 0.2 }).observe(vid);

  var rv = document.querySelectorAll('.ls-pf, .ls-c, .ls-vc, .ls-th, .ls-gantt');
  if ('IntersectionObserver' in window && !reduce) {
    [].forEach.call(rv, function(e, i){ e.classList.add('ls-rv'); if (e.classList.contains('ls-c')) e.style.transitionDelay = ((i % 3) * 0.08) + 's'; });
    var ro = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    [].forEach.call(rv, function(e){ ro.observe(e); });
  }
  if (gsap && !reduce) gsap.from('.ls-t span, .ls-t em, .ls-sub, .ls-hb', { y: 40, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1, delay: 0.25 });

  (function scene(){
    if (!K) return;
    var T = K.THREE, cv = $('lsC'), ren;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return; }
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); ren.outputColorSpace = T.SRGBColorSpace; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 0.9;
    var sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 60);
    var pm = new T.PMREMGenerator(ren);
    sc.environment = pm.fromScene(new K.RoomEnvironment(), 0.04).texture;
    var img = new Image(); img.src = 'assets/env/studio-rgbe.png';
    img.onload = function(){
      try {
        var W = img.width / 2, H = img.height, c = document.createElement('canvas'); c.width = img.width; c.height = H;
        var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); var px = x.getImageData(0, 0, img.width, H).data;
        var data = new Float32Array(W * H * 4);
        for (var y = 0; y < H; y++) for (var i = 0; i < W; i++) {
          var a = (y * img.width + i) * 4, b = (y * img.width + W + i) * 4, e = px[b], o = ((H - 1 - y) * W + i) * 4, m = e ? Math.pow(2, e - 136) : 0;
          data[o] = px[a] * m; data[o + 1] = px[a + 1] * m; data[o + 2] = px[a + 2] * m; data[o + 3] = 1;
        }
        var tex = new T.DataTexture(data, W, H, T.RGBAFormat, T.FloatType); tex.mapping = T.EquirectangularReflectionMapping; tex.colorSpace = T.LinearSRGBColorSpace; tex.minFilter = tex.magFilter = T.LinearFilter; tex.needsUpdate = true;
        var env = pm.fromEquirectangular(tex).texture; sc.environment = env; sc.environmentRotation && sc.environmentRotation.set(0, 1.9, 0); tex.dispose();
      } catch (err) {}
    };

    var bench = new T.Mesh(new T.BoxGeometry(14, 0.24, 5.2), new T.MeshPhysicalMaterial({ color: 0x0d0b10, roughness: 0.42, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 0.25 }));
    bench.position.set(0, -0.12, 0); sc.add(bench);
    var lip = new T.Mesh(new T.BoxGeometry(14, 0.03, 0.03), new T.MeshStandardMaterial({ color: 0x3a3340, metalness: 0.8, roughness: 0.3 })); lip.position.set(0, 0.0, 2.6); sc.add(lip);

    var glass = new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, transmission: 1, thickness: 0.06, ior: 1.47, transparent: true, side: T.DoubleSide, envMapIntensity: 1.3, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.02 });
    function liq(col, att){ return new T.MeshPhysicalMaterial({ color: col, roughness: 0.1, transmission: 0.92, thickness: 0.9, ior: 1.33, attenuationColor: new T.Color(att), attenuationDistance: 0.55, envMapIntensity: 1.1 }); }
    function lathe(pts, mat, seg){ var g = new T.LatheGeometry(pts.map(function(p){ return new T.Vector2(p[0], p[1]); }), seg || 72); return new T.Mesh(g, mat); }
    function shell(profile, th){ var o = profile.slice(), inn = profile.slice().reverse().map(function(p){ return [Math.max(0.001, p[0] - th), p[1] + (p[1] < 0.02 ? th : 0)]; }); return o.concat(inn); }

    var objs = [];
    function flask(x, z, s, col, att, lv){
      var g = new T.Group();
      var prof = [[0.001, 0], [0.42, 0], [0.46, 0.03], [0.47, 0.08], [0.3, 0.52], [0.12, 0.86], [0.11, 0.9], [0.11, 1.28], [0.13, 1.3]];
      g.add(lathe(shell(prof, 0.012), glass));
      var rr = 0.455 - (0.455 - 0.29) * Math.max(0, lv - 0.08) / 0.44, lp = [[0.001, 0.015], [0.448, 0.015], [0.455, 0.07], [rr, lv], [0.001, lv]];
      var L = lathe(lp, liq(col, att)); g.add(L); g.userData.liq = L;
      g.position.set(x, 0, z); g.scale.setScalar(s); sc.add(g); objs.push(g); return g;
    }
    function beaker(x, z, s, col, att, lv){
      var g = new T.Group();
      var prof = [[0.001, 0], [0.36, 0], [0.38, 0.03], [0.38, 1.02], [0.41, 1.06]];
      g.add(lathe(shell(prof, 0.01), glass));
      var L = lathe([[0.001, 0.012], [0.368, 0.012], [0.368, lv], [0.001, lv]], liq(col, att)); g.add(L); g.userData.liq = L;
      var gm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });
      for (var k = 1; k < 9; k++) { var tk = new T.Mesh(new T.TorusGeometry(0.382, 0.0018, 4, 48, k % 2 ? 0.28 : 0.5), gm); tk.rotation.x = Math.PI / 2; tk.rotation.z = 1.1; tk.position.y = 0.1 * k + 0.08; g.add(tk); }
      g.position.set(x, 0, z); g.scale.setScalar(s); sc.add(g); objs.push(g); return g;
    }
    function tube(x, z, col, att, lv, rot){
      var g = new T.Group();
      var prof = [[0.001, 0], [0.04, 0.008], [0.068, 0.05], [0.07, 0.1], [0.07, 1.1], [0.078, 1.12]];
      g.add(lathe(shell(prof, 0.006), glass, 36));
      var L = lathe([[0.001, 0.02], [0.05, 0.03], [0.063, 0.08], [0.063, lv], [0.001, lv]], liq(col, att), 36); g.add(L);
      g.position.set(x, 0.16, z); g.rotation.z = rot || 0; sc.add(g); return g;
    }
    flask(-0.25, 0.15, 1.05, 0xb46ef0, 0x7018a0, 0.36);
    beaker(1.25, -0.35, 0.95, 0xff9a5c, 0xf86018, 0.62);
    flask(2.6, 0.55, 0.62, 0xffffff, 0xbfe6ff, 0.22);
    beaker(-1.75, -0.6, 0.7, 0xffffff, 0xcfd8ff, 0.4);
    var rack = new T.Group(), rm = new T.MeshPhysicalMaterial({ color: 0x1f1b24, roughness: 0.35, metalness: 0.6, clearcoat: 0.4 });
    var top = new T.Mesh(new T.BoxGeometry(1.3, 0.04, 0.32), rm); top.position.y = 0.62; rack.add(top);
    var mid = new T.Mesh(new T.BoxGeometry(1.3, 0.04, 0.32), rm); mid.position.y = 0.16; rack.add(mid);
    [-0.63, 0.63].forEach(function(xx){ var lg = new T.Mesh(new T.BoxGeometry(0.04, 0.66, 0.32), rm); lg.position.set(xx, 0.32, 0); rack.add(lg); });
    rack.position.set(3.6, 0, -0.9); rack.rotation.y = -0.35; sc.add(rack);
    var cols = [[0xb46ef0, 0x7018a0, 0.8], [0xff9a5c, 0xf86018, 0.62], [0xffffff, 0xbfe6ff, 0.5], [0xc48bff, 0x9c3ad0, 0.7], [0xff8a4a, 0xe24a10, 0.45]];
    cols.forEach(function(c, i){ var t = tube(-0.48 + i * 0.24, 0, c[0], c[1], c[2]); rack.add(t); t.position.set(-0.48 + i * 0.24, 0.0, 0); });
    var rod = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1.25, 12), new T.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0.05, thickness: 0.02 }));
    rod.position.set(1.32, 0.78, -0.3); rod.rotation.z = -0.32; sc.add(rod);

    var key = new T.DirectionalLight(0xffe2cc, 1.4); key.position.set(4, 6, 3); sc.add(key);
    var rim = new T.PointLight(0x9a4dff, 18, 12, 2); rim.position.set(-3, 2.2, -2.5); sc.add(rim);
    var warm = new T.PointLight(0xff6a2a, 10, 10, 2); warm.position.set(4.5, 1.2, -2); sc.add(warm);
    var glowC = document.createElement('canvas'); glowC.width = glowC.height = 256; var gx = glowC.getContext('2d'), gr = gx.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(112,24,160,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 256, 256);
    var glow = new T.Mesh(new T.PlaneGeometry(9, 4.5), new T.MeshBasicMaterial({ map: new T.CanvasTexture(glowC), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); glow.position.set(0.6, 1.4, -3.2); sc.add(glow);

    var base = new T.Vector3(1.2, 0.55, 0), mx = 0, my = 0, sx = 0, sy = 0, sy0 = 0;
    addEventListener('pointermove', function(e){ mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
    function size(){
      var w = cv.clientWidth, h = cv.clientHeight; ren.setSize(w, h, false); cam.aspect = w / h;
      var mob = w < 700; cam.fov = mob ? 42 : 30; base.set(mob ? 0.4 : -2.4, mob ? 1.1 : 0.55, 0); cam.updateProjectionMatrix();
    }
    addEventListener('resize', size); size();
    var vis = true; new IntersectionObserver(function(es){ vis = es[0].isIntersecting; }).observe(cv);
    var clk = new T.Clock(), tt = 0;
    function frame(){
      requestAnimationFrame(frame); if (!vis || document.hidden) return;
      var dt = Math.min(clk.getDelta(), 0.05); if (!reduce) tt += dt;
      sx += (mx - sx) * 0.04; sy += (my - sy) * 0.04;
      var a = 0.35 + Math.sin(tt * 0.12) * 0.18 + sx * 0.3, r = cv.clientWidth < 700 ? 8.6 : 7.2;
      var sc0 = (window.scrollY || 0) / innerHeight; sy0 += (sc0 - sy0) * 0.1;
      cam.position.set(base.x + Math.sin(a) * r, 2.1 + sy * 0.4 + sy0 * 1.2, Math.cos(a) * r);
      cam.lookAt(base.x + 0.6, base.y - sy0 * 0.4, 0);
      objs.forEach(function(o, i){ var L = o.userData.liq; if (L) { L.rotation.x = Math.sin(tt * 1.3 + i) * 0.012; L.rotation.z = Math.cos(tt * 1.1 + i) * 0.012; } });
      glow.material.opacity = 0.75 + Math.sin(tt * 0.8) * 0.15;
      ren.render(sc, cam);
    }
    frame();
  })();
})();
