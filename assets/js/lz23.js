(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('adToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  if (!$('odMain')) return;
  var P = JSON.parse($('prodData').textContent), byCode = {}; P.forEach(function(p){ byCode[p.code] = p; });
  function codeOf(e){ var m = String(e).match(/([A-Z]{2,}-\d{3})\s*$/); return m ? m[1] : null; }
  function prod(e){ return byCode[codeOf(e)] || { name: String(e), code: '', img: '' }; }

  var hist = get('lz-enquiry-history', []), last = get('lz-last-enquiry', null);
  if (last && !hist.some(function(h){ return h.ref === last.ref; })) hist.unshift(last);
  var ref = new URLSearchParams(location.search).get('ref');
  var R = ref ? hist.filter(function(h){ return h.ref === ref; })[0] : hist[0];

  var vid = document.querySelector('.od-film video'), pb = $('odPlay');
  if (reduce && vid) { vid.pause(); vid.removeAttribute('autoplay'); pb.setAttribute('aria-pressed', 'false'); pb.setAttribute('aria-label', 'Play animation'); }
  pb.addEventListener('click', function(){ if (vid.paused) { vid.play(); pb.setAttribute('aria-pressed', 'true'); pb.setAttribute('aria-label', 'Pause animation'); } else { vid.pause(); pb.setAttribute('aria-pressed', 'false'); pb.setAttribute('aria-label', 'Play animation'); } });

  var demo = !R;
  if (demo) {
    var dt = new Date(); dt.setHours(10, 30, 0, 0);
    R = { ref: 'LZ-SAMPLE', date: dt.toISOString(), items: ['Magnetic Hotplate Stirrer BZHS-601', 'Industrial Ultrasonic Cleaner BZUC-603', 'Digital Shaker BZSK-501'], qty: { 'Magnetic Hotplate Stirrer BZHS-601': 2, 'Industrial Ultrasonic Cleaner BZUC-603': 1, 'Digital Shaker BZSK-501': 1 }, purpose: { 'Magnetic Hotplate Stirrer BZHS-601': 'Media preparation', 'Industrial Ultrasonic Cleaner BZUC-603': 'Glassware cleaning' }, name: 'Your name', org: 'Your organisation', email: 'you@example.com', city: 'Your city', lab: 'QC lab', when: 'Within a month', notes: 'Example notes appear here.' };
    var pv = $('odPv'); pv.hidden = false;
    $('odPvT').innerHTML = ref ? '<b>' + esc(ref) + ' is not saved in this browser.</b> Below is a sample request so you can see the page.' : '<b>Sample request.</b> Nothing has been sent from this browser yet. Your own requests will show here.';
    if (hist.length) $('odPvL').innerHTML = '<span>Saved here:</span>' + hist.slice(0, 6).map(function(h){ return '<a href="orderdetails.html?ref=' + encodeURIComponent(h.ref) + '">' + esc(h.ref) + '</a>'; }).join('');
    ['odShare', 'odPrint', 'odTrack2'].forEach(function(i){ $(i).hidden = true; });
  }

  var items = R.items || [], qty = R.qty || {}, units = items.reduce(function(s, e){ return s + (qty[e] || 1); }, 0);
  document.title = R.ref + ' | Laboze';
  $('odCrumb').textContent = R.ref; $('odRef').textContent = R.ref;
  var d = new Date(R.date);
  $('odDate').textContent = 'Prepared ' + d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) + ' · ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  $('odSub').textContent = items.length + ' instrument' + (items.length === 1 ? '' : 's') + ', ' + units + ' unit' + (units === 1 ? '' : 's') + (R.org ? ' for ' + R.org : '');

  var ST_ = [['Prepared', 'Saved on this device', true], ['Reviewed', 'By your team and ours', false], ['Quoted', 'Price and availability by email', false], ['Delivered', 'Arranged with you', false]];
  $('odTrack').innerHTML = ST_.map(function(s){ return '<li class="' + (s[2] ? 'ok' : '') + '"><b>' + s[0] + '</b><span>' + s[1] + '</span></li>'; }).join('');

  $('odItems').innerHTML = items.map(function(e){ var p = prod(e), q = qty[e] || 1, pu = (R.purpose || {})[e]; return '<li><img src="' + esc(p.img) + '" alt=""><div><strong>' + esc(p.name) + '</strong><span class="mono">' + esc(p.code) + '</span>' + (pu ? '<br><em>' + esc(pu) + '</em>' : '') + (p.code ? ' <a href="description.html?c=' + esc(p.code) + '">View product</a>' : '') + '</div><div class="q"><b>' + q + '</b><span>unit' + (q === 1 ? '' : 's') + '</span></div></li>'; }).join('');
  function dl(rows){ return rows.filter(function(r){ return r[1]; }).map(function(r){ return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join(''); }
  $('odSum').innerHTML = dl([['Reference', R.ref], ['Instruments', String(items.length)], ['Units', String(units)], ['Needed', R.when], ['Also quote', (R.extra || []).join(', ')], ['Copied', (R.cc || []).join(', ')], ['Notes', R.notes]]);
  $('odCon').innerHTML = dl([['Name', R.name], ['Organisation', R.org], ['Email', R.email], ['Phone', R.phone], ['Location', R.city], ['Lab', R.lab]]);

  if ($('odTrack2')) $('odTrack2').href = 'track.html?ref=' + encodeURIComponent(R.ref);
  $('odAgain').addEventListener('click', function(){
    var cur = get('lz-enquiry', []), q = get('lz-enquiry-qty', {});
    items.forEach(function(e){ if (cur.indexOf(e) < 0) cur.push(e); q[e] = qty[e] || 1; });
    put('lz-enquiry', cur); put('lz-enquiry-qty', q);
    var b = $('enqCount'); if (b) b.textContent = cur.length;
    toast('Added to your enquiry list. Opening the quote request.'); var sc = S(); if (sc) sc.pulse();
    setTimeout(function(){ location.href = 'checkout.html'; }, 1100);
  });
  $('odPrint').addEventListener('click', function(){ window.print(); });
  $('odShare').addEventListener('click', function(){
    var t = 'Laboze request ' + R.ref + '\n' + items.map(function(e){ return '- ' + prod(e).name + ' x' + (qty[e] || 1); }).join('\n') + (R.when ? '\nNeeded: ' + R.when : '') + '\n' + location.href;
    if (navigator.share) { navigator.share({ title: 'Laboze request ' + R.ref, text: t }).catch(function(){}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function(){ toast('Summary copied. Paste it to your team.'); });
  });

  (function prep(){
    var box = $('odPrep'); if (!box) return;
    var fam = function(c){ return /^BZ(UC|UM|MU|MTU)/.test(c) ? 'u' : /^BZ(DS|SS|DTS|SK)/.test(c) ? 's' : /^BZ(HS|HMS)/.test(c) ? 'h' : 'm'; };
    var has = {}; items.forEach(function(e){ has[fam(prod(e).code)] = 1; });
    var L = [['g1', 'Delivery', 'Name one person to receive the delivery and sign for it'], ['g2', 'Delivery', 'Clear a route from the loading point to the lab'], ['g3', 'Paperwork', 'Keep your purchase order or approval reference ready'], ['g4', 'Power', 'An earthed socket within reach of each instrument cord']];
    if (has.h || has.m) L.push(['m1', 'Stirrers', 'Level bench space with room around the plate']);
    if (has.h) L.push(['h1', 'Stirrers', 'Nothing flammable near the heating plate']);
    if (has.u) { L.push(['u1', 'Ultrasonic', 'A sink or drain close to the cleaner']); L.push(['u2', 'Ultrasonic', 'Socket placed away from water splashes']); }
    if (has.s) { L.push(['s1', 'Shakers', 'A sturdy, level bench that does not pass on vibration']); L.push(['s2', 'Shakers', 'Clear space around the platform while it moves']); }
    var all = get('lz-odprep', {}), key = demo ? '_sample' : R.ref, done = all[key] || {};
    function draw(){
      var n = L.filter(function(r){ return done[r[0]]; }).length, pc = Math.round(n / L.length * 100);
      $('odPrepN').textContent = n + ' of ' + L.length; $('odPrepP').textContent = pc + '%';
      $('odPrepRing').style.setProperty('--p', pc);
      box.innerHTML = L.map(function(r){ return '<li><label class="' + (done[r[0]] ? 'on' : '') + '"><input type="checkbox" data-k="' + r[0] + '"' + (done[r[0]] ? ' checked' : '') + '><i aria-hidden="true"></i><span><em class="mono">' + r[1] + '</em>' + r[2] + '</span></label></li>'; }).join('');
    }
    box.addEventListener('change', function(e){ var k = e.target.getAttribute('data-k'); if (!k) return; if (e.target.checked) done[k] = 1; else delete done[k]; all[key] = done; put('lz-odprep', all); draw(); });
    draw();
  })();

  $('odCrateN').textContent = items.length + ' box' + (items.length === 1 ? '' : 'es');
  (function crate(){
    var K = window.THREEKIT, host = $('od3d'), cv = $('od3c');
    if (!K) { host.parentNode.hidden = true; return; }
    var T = K.THREE, ren;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { host.parentNode.hidden = true; return; }
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); ren.outputColorSpace = T.SRGBColorSpace; ren.toneMapping = T.ACESFilmicToneMapping;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 2, 0.1, 100);
    var pm = new T.PMREMGenerator(ren); scene.environment = pm.fromScene(new K.RoomEnvironment(), 0.04).texture;
    scene.add(new T.AmbientLight(0xffffff, 0.35));
    var l1 = new T.PointLight(0xc48bff, 40, 30); l1.position.set(-5, 6, 5); scene.add(l1);
    var l2 = new T.PointLight(0xff7a3d, 35, 30); l2.position.set(5, 2, 4); scene.add(l2);
    var root = new T.Group(); scene.add(root);
    var floor = new T.Mesh(new T.CircleGeometry(4.6, 64), new T.MeshStandardMaterial({ color: 0x0b0a0e, roughness: 0.35, metalness: 0.6 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.01; root.add(floor);
    var ringM = new T.Mesh(new T.RingGeometry(3.62, 3.635, 160), new T.MeshBasicMaterial({ color: 0xff7a3d, side: T.DoubleSide, transparent: true, opacity: 0.35 })); ringM.rotation.x = -Math.PI / 2; ringM.position.y = 0.01; root.add(ringM);
    var n = Math.max(1, items.length), cols = Math.min(3, n), rows = Math.ceil(n / cols), bw = 1.3, gap = 0.18;
    var CW = cols * bw + (cols - 1) * gap + 0.5, CD = rows * bw + (rows - 1) * gap + 0.5, CH = 1.6;
    var glass = new T.MeshPhysicalMaterial({ color: 0x1c1924, metalness: 0.3, roughness: 0.1, transmission: 0.5, thickness: 0.4, clearcoat: 1, transparent: true, opacity: 0.38, side: T.DoubleSide });
    function wall(w, h, x, y, z, ry){ var m = new T.Mesh(new T.PlaneGeometry(w, h), glass); m.position.set(x, y, z); m.rotation.y = ry || 0; root.add(m); return m; }
    var walls = [wall(CW, CH, 0, CH / 2, -CD / 2), wall(CD, CH, -CW / 2, CH / 2, 0, Math.PI / 2), wall(CD, CH, CW / 2, CH / 2, 0, -Math.PI / 2)];
    var edges = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(CW, CH, CD)), new T.LineBasicMaterial({ color: 0xa9a9b6, transparent: true, opacity: 0.55 }));
    edges.position.y = CH / 2; root.add(edges);
    var base = new T.Mesh(new T.BoxGeometry(CW, 0.08, CD), new T.MeshStandardMaterial({ color: 0x1a181e, roughness: 0.4, metalness: 0.7 })); base.position.y = 0.04; root.add(base);
    var lid = new T.Mesh(new T.BoxGeometry(CW + 0.06, 0.08, CD + 0.06), new T.MeshPhysicalMaterial({ color: 0x1c1a22, roughness: 0.25, metalness: 0.8, clearcoat: 1, transparent: true, opacity: 0.85 }));
    lid.position.set(0, CH + 4, 0); root.add(lid);
    function faceTex(p, q){
      var c = document.createElement('canvas'); c.width = c.height = 512; var x = c.getContext('2d');
      x.fillStyle = '#17151c'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#ffffff'; if (x.roundRect) { x.beginPath(); x.roundRect(28, 24, 456, 400, 28); x.fill(); } else x.fillRect(28, 24, 456, 400);
      x.strokeStyle = '#3a3742'; x.lineWidth = 6; x.strokeRect(3, 3, 506, 506);
      x.fillStyle = '#f86018'; x.fillRect(28, 446, 6, 44);
      x.fillStyle = '#e8e6ee'; x.font = '600 32px Inter, system-ui, sans-serif'; x.fillText((p.code || '') + '  ×' + q, 48, 480);
      var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
      if (location.protocol !== 'file:' && p.img) { var im = new Image(); im.onload = function(){ var s = Math.min(380 / im.width, 380 / im.height); x.drawImage(im, (512 - im.width * s) / 2, 40 + (390 - im.height * s) / 2, im.width * s, im.height * s); t.needsUpdate = true; }; im.src = p.img; }
      return t;
    }
    var side = new T.MeshStandardMaterial({ color: 0x24222a, roughness: 0.45, metalness: 0.6 });
    var boxes = items.map(function(e, i){
      var p = prod(e), q = qty[e] || 1, h = 0.7 + Math.min(q, 6) * 0.1;
      var fm = new T.MeshStandardMaterial({ map: faceTex(p, q), roughness: 0.6 });
      var b = new T.Mesh(new T.BoxGeometry(bw, h, bw), [side, side, side, side, fm, side]);
      var cx = i % cols, cz = Math.floor(i / cols);
      b.userData.tgt = new T.Vector3(-CW / 2 + 0.25 + bw / 2 + cx * (bw + gap), h / 2 + 0.08, -CD / 2 + 0.25 + bw / 2 + cz * (bw + gap));
      b.position.set(b.userData.tgt.x, 7 + i * 1.2, b.userData.tgt.z); b.rotation.set(0.4, i, 0.3);
      root.add(b); return b;
    });
    var R0 = Math.max(CW, CD);
    cam.position.set(R0 * 0.95 + 1.2, R0 * 0.7 + 1.6, R0 * 1.15 + 2); cam.lookAt(0, CH * 0.4, 0);
    var t0 = null, rot = -0.5, vel = 0, drag = null, vis = false, started = false;
    function size(){ var w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    size(); addEventListener('resize', size);
    host.addEventListener('pointerdown', function(e){ drag = e.clientX; });
    addEventListener('pointermove', function(e){ if (drag != null) { var dx = e.clientX - drag; rot += dx * 0.008; vel = dx * 0.0008; drag = e.clientX; } });
    addEventListener('pointerup', function(){ drag = null; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; if (vis && !started) { started = true; t0 = performance.now(); } }, { threshold: 0.3 }).observe(host); else { vis = true; started = true; t0 = performance.now(); }
    function ease(x){ x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
    function bounce(x){ x = Math.max(0, Math.min(1, x)); var n1 = 7.5625, d1 = 2.75; if (x < 1 / d1) return n1 * x * x; if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75; if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375; return n1 * (x -= 2.625 / d1) * x + 0.984375; }
    (function loop(now){
      requestAnimationFrame(loop);
      if (!vis) return;
      var t = started ? (now - t0) / 1000 : 0; if (reduce) t = 99;
      boxes.forEach(function(b, i){
        var k = (t - 0.3 - i * 0.35) / 0.9, e = bounce(k), tg = b.userData.tgt;
        b.position.y = tg.y + (7 + i * 1.2 - tg.y) * (1 - e);
        var r = 1 - ease(k); b.rotation.set(0.4 * r, i * r, 0.3 * r);
      });
      var lt = (t - 0.6 - n * 0.35 - 0.6) / 1;
      lid.position.y = CH + 0.04 + 4 * (1 - bounce(lt));
      lid.material.opacity = lt > 0 ? 0.4 : 0;
      if (drag == null) { vel *= 0.95; rot += vel + (reduce ? 0 : 0.0025); }
      root.rotation.y = rot;
      ringM.material.color.setHSL(0.06 + Math.sin(now / 1000) * 0.02, 1, 0.6);
      ren.render(scene, cam);
    })(performance.now());
  })();

  if (gsap && !reduce) {
    gsap.from('.od-top > *', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, delay: 0.2 });
    if (ST) gsap.to('.od-film', { clipPath: 'inset(0% 0% 0% 0% round 36px)', ease: 'none', scrollTrigger: { trigger: '.od-film', start: 'top 85%', end: 'top 20%', scrub: true } });
    gsap.from('#odTrack li', { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, scrollTrigger: ST ? { trigger: '#odTrack', start: 'top 88%', once: true } : null });
    gsap.from('#odItems li', { x: -30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, scrollTrigger: ST ? { trigger: '#odItems', start: 'top 90%', once: true } : null });
  }
})();
