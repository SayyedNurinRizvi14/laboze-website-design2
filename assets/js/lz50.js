(function(){
  var LZ = window.LZ || {}, K = window.THREEKIT, reduce = !!LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('vsToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  var ALL = []; try { ALL = JSON.parse($('prodData').textContent); } catch (e) {}
  var FAM = { shake: /^BZ(DS|SS|DTS|SK)-/, stir: /^BZ(HMS|LM|HS|MS)-/, sonic: /^BZ(UC|UM|MU|MTU)-/ };
  ALL.forEach(function(p, i){ p.i = i; p.f = Object.keys(FAM).filter(function(k){ return FAM[k].test(p.code); })[0] || 'all'; });
  var list = ALL.slice(), cur = 0, view = 0, target = 0;
  var q = new URLSearchParams(location.search).get('c');
  if (q) { var qi = ALL.findIndex(function(p){ return p.code === q.toUpperCase(); }); if (qi >= 0) cur = target = view = qi; }

  function info(){
    var p = list[cur]; if (!p) return;
    var box = document.querySelector('.vs-info'); box.classList.remove('vs-sw'); void box.offsetWidth; box.classList.add('vs-sw');
    $('vsCode').textContent = p.code; $('vsName').textContent = p.name;
    $('vsSpec').innerHTML = p.spec.map(function(s){ return '<div><dt>' + s[0] + '</dt><dd>' + s[1] + '</dd></div>'; }).join('');
    $('vsMore').href = 'description.html?c=' + p.code;
    $('vsIdx').textContent = String(cur + 1).padStart(2, '0'); $('vsTot').textContent = String(list.length).padStart(2, '0');
    $('vsBar').style.width = ((cur + 1) / list.length * 100) + '%';
    var inE = get('lz-enquiry', []).indexOf(p.code) >= 0; $('vsAdd').textContent = inE ? 'In your enquiry ✓' : 'Add to enquiry';
    $('vsFlat').src = p.img; $('vsFlat').alt = p.name;
    [].forEach.call(document.querySelectorAll('.vs-g'), function(g){ g.classList.toggle('on', g.dataset.c === p.code); });
    try { history.replaceState(null, '', '?c=' + p.code); } catch (e) {}
  }
  function go(i){ cur = (i + list.length) % list.length; target = cur; info(); }
  $('vsPrev').addEventListener('click', function(){ go(cur - 1); });
  $('vsNext').addEventListener('click', function(){ go(cur + 1); });
  document.addEventListener('keydown', function(e){
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    var r = $('top').getBoundingClientRect(); if (r.bottom < 120) return;
    if (e.key === 'ArrowRight') { go(cur + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(cur - 1); e.preventDefault(); }
  });
  $('vsAdd').addEventListener('click', function(){
    var p = list[cur], l = get('lz-enquiry', []);
    if (l.indexOf(p.code) < 0) { l.push(p.code); put('lz-enquiry', l); toast(p.name + ' added to your enquiry'); } else toast('Already in your enquiry');
    var c = $('enqCount'); if (c) { c.textContent = l.length; c.hidden = false; } info();
  });
  $('vsCmp').addEventListener('click', function(){
    var p = list[cur], l = get('lz-compare', []);
    if (l.indexOf(p.code) < 0) { l.push(p.code); if (l.length > 3) l.shift(); put('lz-compare', l); }
    toast(l.length + ' of 3 in compare');
  });

  $('vsGrid').innerHTML = ALL.map(function(p){ return '<button type="button" class="vs-g" data-c="' + p.code + '"><span><img src="' + p.img + '" alt="" loading="lazy"></span><b>' + p.name + '</b><small>' + p.code + '</small></button>'; }).join('');
  $('vsGrid').addEventListener('click', function(e){
    var g = e.target.closest('.vs-g'); if (!g) return;
    var i = list.findIndex(function(p){ return p.code === g.dataset.c; });
    if (i < 0) { setF('all'); i = list.findIndex(function(p){ return p.code === g.dataset.c; }); }
    go(i);
    if (LZ.lenis) LZ.lenis.scrollTo(0, { duration: reduce ? 0 : 1.4 }); else scrollTo(0, 0);
  });

  var S = null;
  function setF(f){
    [].forEach.call(document.querySelectorAll('.vs-f button'), function(b){ b.setAttribute('aria-selected', b.dataset.f === f ? 'true' : 'false'); });
    var was = list[cur] && list[cur].code;
    list = ALL.filter(function(p){ return f === 'all' || p.f === f; });
    var k = list.findIndex(function(p){ return p.code === was; }); cur = k < 0 ? 0 : k; target = cur; view = cur + (k < 0 ? 1.5 : 0);
    if (S) S.layout();
    info();
  }
  document.querySelector('.vs-f').addEventListener('click', function(e){ var b = e.target.closest('button'); if (b) setF(b.dataset.f); });

  function flat(){ $('vsC').style.display = 'none'; $('vsFlat').hidden = false; }
  function scene(){
    if (!K) return flat();
    var T = K.THREE, cv = $('vsC'), ren;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return flat(); }
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); ren.outputColorSpace = T.SRGBColorSpace; ren.toneMapping = T.ACESFilmicToneMapping;
    var sc = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 0.1, 100);
    sc.fog = new T.Fog(0x0b0710, 9, 19);
    var W = 1.9, H = 2.375, R = 7.2, STEP = 0.27;
    var root = new T.Group(); sc.add(root);
    var floorC = document.createElement('canvas'); floorC.width = floorC.height = 512; var fx = floorC.getContext('2d');
    var g = fx.createRadialGradient(256, 256, 0, 256, 256, 256); g.addColorStop(0, 'rgba(112,24,160,.55)'); g.addColorStop(.45, 'rgba(60,18,80,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); fx.fillStyle = g; fx.fillRect(0, 0, 512, 512);
    var floorT = new T.CanvasTexture(floorC); floorT.colorSpace = T.SRGBColorSpace;
    var floor = new T.Mesh(new T.PlaneGeometry(16, 10), new T.MeshBasicMaterial({ map: floorT, transparent: true, depthWrite: false, toneMapped: false }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -H / 2 - 0.02; sc.add(floor);
    var ringG = new T.RingGeometry(1.55, 1.565, 128);
    var ring = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: 0xff7a3d, transparent: true, opacity: .55, toneMapped: false, side: T.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = -H / 2 - 0.01; sc.add(ring);
    var ring2 = ring.clone(); ring2.material = ring.material.clone(); ring2.material.color.set(0xc48bff); ring2.material.opacity = .25; ring2.scale.setScalar(1.35); sc.add(ring2);

    var fadeC = document.createElement('canvas'); fadeC.width = 4; fadeC.height = 256; var fc = fadeC.getContext('2d');
    var fg = fc.createLinearGradient(0, 0, 0, 256); fg.addColorStop(0, '#000'); fg.addColorStop(.55, '#000'); fg.addColorStop(1, '#fff'); fc.fillStyle = fg; fc.fillRect(0, 0, 4, 256);
    var fadeT = new T.CanvasTexture(fadeC);
    var loader = new T.ImageLoader();
    function card(p){
      var c = document.createElement('canvas'); c.width = 608; c.height = 760; var x = c.getContext('2d');
      function draw(img){
        x.clearRect(0, 0, 608, 760);
        x.save(); x.beginPath(); if (x.roundRect) x.roundRect(4, 4, 600, 752, 44); else x.rect(4, 4, 600, 752); x.clip();
        var bg = x.createLinearGradient(0, 0, 0, 760); bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#efedf2'); x.fillStyle = bg; x.fillRect(0, 0, 608, 760);
        if (img) { var s = Math.min(520 / img.width, 560 / img.height); x.drawImage(img, 304 - img.width * s / 2, 70, img.width * s, img.height * s); }
        x.fillStyle = 'rgba(23,13,32,.08)'; x.fillRect(44, 664, 520, 1);
        x.fillStyle = '#7018a0'; x.font = '500 22px "Geist Mono", ui-monospace, monospace'; x.fillText(p.code, 44, 708);
        x.fillStyle = 'rgba(23,13,32,.45)'; x.textAlign = 'right'; x.fillText(String(p.i + 1).padStart(2, '0') + ' / 12', 564, 708); x.textAlign = 'left';
        x.restore();
        t.needsUpdate = true;
      }
      var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; draw(null);
      if (location.protocol !== 'file:') loader.load(p.img, draw); else { x.save(); x.fillStyle = '#170d20'; x.font = '600 44px Inter, system-ui, sans-serif'; String(p.name).split(' ').reduce(function(a, w){ var l = a[a.length - 1]; if (l && (l + ' ' + w).length < 16) a[a.length - 1] = l + ' ' + w; else a.push(w); return a; }, []).forEach(function(l, k){ x.fillText(l, 44, 300 + k * 54); }); x.restore(); t.needsUpdate = true; }
      var gp = new T.Group();
      var m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
      var rf = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: t, alphaMap: fadeT, transparent: true, opacity: .2, depthWrite: false, toneMapped: false }));
      rf.scale.y = -1; rf.position.y = -H - 0.04;
      var glow = new T.Mesh(new T.PlaneGeometry(W * 1.9, H * 1.6), new T.MeshBasicMaterial({ map: floorT, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending }));
      glow.position.z = -0.25;
      gp.add(glow, m, rf); m.userData.p = p; gp.userData = { m: m, rf: rf, glow: glow, p: p };
      return gp;
    }
    var cards = ALL.map(function(p){ var c = card(p); root.add(c); return c; });
    function layout(){ cards.forEach(function(c){ c.userData.k = list.indexOf(c.userData.p); c.visible = c.userData.k >= 0; }); }
    layout();

    var mx = 0, my = 0, smx = 0, smy = 0, drag = null, moved = 0;
    cv.addEventListener('pointerdown', function(e){ drag = { x: e.clientX, v: view }; moved = 0; cv.classList.add('drag'); });
    addEventListener('pointermove', function(e){
      mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1;
      if (drag) { var dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); target = drag.v - dx / (cv.clientWidth * 0.22); }
    });
    addEventListener('pointerup', function(e){
      if (!drag) return; cv.classList.remove('drag'); drag = null;
      if (moved < 6) { pick(e); return; }
      var n = Math.round(target); n = Math.max(0, Math.min(list.length - 1, n)); go(n);
    });
    var ray = new T.Raycaster(), v2 = new T.Vector2();
    function pick(e){
      var r = cv.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(v2, cam);
      var hit = ray.intersectObjects(cards.filter(function(c){ return c.visible; }).map(function(c){ return c.userData.m; }))[0];
      if (hit) { var k = list.indexOf(hit.object.userData.p); if (k === cur) location.href = 'description.html?c=' + hit.object.userData.p.code; else go(k); }
    }
    function size(){
      var w = cv.clientWidth, h = cv.clientHeight; ren.setSize(w, h, false); cam.aspect = w / h;
      var mob = w < 900; cam.position.set(0, mob ? 0.25 : 0.55, mob ? 8.6 : 9.4); cam.fov = mob ? 36 : 34;
      root.position.x = mob ? 0 : -1.9; floor.position.x = ring.position.x = ring2.position.x = root.position.x;
      cam.updateProjectionMatrix();
    }
    addEventListener('resize', size); size();
    var vis = true; new IntersectionObserver(function(es){ vis = es[0].isIntersecting; }).observe(cv);
    var clk = new T.Clock(), tt = 0;
    function frame(){
      requestAnimationFrame(frame); if (!vis || document.hidden) return;
      var dt = Math.min(clk.getDelta(), 0.05); tt += dt;
      view += (target - view) * (reduce ? 1 : 1 - Math.pow(0.0015, dt));
      smx += (mx - smx) * 0.05; smy += (my - smy) * 0.05;
      cards.forEach(function(c){
        if (!c.visible) return;
        var d = c.userData.k - view, a = d * STEP, ad = Math.abs(d);
        c.position.set(R * Math.sin(a), 0, R * Math.cos(a) - R - Math.min(ad, 4) * 0.35);
        c.rotation.y = -a * 1.35;
        var f = Math.max(0, 1 - ad);
        c.position.y = f * (0.12 + (reduce ? 0 : Math.sin(tt * 1.3) * 0.04));
        var b = Math.max(0.16, 1 - ad * 0.38); c.userData.m.material.color.setScalar(b); c.userData.rf.material.color.setScalar(b);
        var o = ad > 5 ? 0 : 1; c.userData.m.material.opacity = o; c.userData.rf.material.opacity = 0.2 * o * b;
        c.userData.glow.material.opacity = f * 0.9;
        c.userData.rf.position.y = -H - 0.04 - c.position.y * 2;
      });
      ring.scale.setScalar(1 + Math.sin(tt * 1.6) * 0.02); ring2.rotation.z = tt * 0.1;
      cam.position.x += (smx * 0.35 - cam.position.x) * 0.06;
      cam.lookAt(smx * 0.1, 0.05 - smy * 0.08, -1);
      ren.render(sc, cam);
    }
    frame();
    return { layout: layout };
  }
  S = scene() || null;
  info();
})();
