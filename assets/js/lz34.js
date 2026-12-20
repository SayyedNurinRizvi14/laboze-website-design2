(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('tkToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2600); }

  var PROD = []; try { PROD = JSON.parse($('prodData').textContent); } catch (e) {}
  function prod(s){ s = String(s || ''); for (var i = 0; i < PROD.length; i++) if (s.indexOf(PROD[i].code) > -1 || s === PROD[i].name) return PROD[i]; return { code: '', name: s, img: '' }; }

  var STEPS = [
    { t: 'Received', d: 'Your request reached our team.', h: 0 },
    { t: 'Reviewed', d: 'A specialist checked models and quantities.', h: 2 },
    { t: 'Quote sent', d: 'Pricing and availability emailed to you.', h: 22 },
    { t: 'Confirmed', d: 'You approve the quotation.', h: null },
    { t: 'Dispatched', d: 'Packed, documented and on the road.', h: null },
    { t: 'Installed', d: 'Set up and running at your bench.', h: null }
  ];
  var RX = /^LBZ-[A-Z0-9]{6}$/;

  function records(){
    var h = get('lz-enquiry-history', []), l = get('lz-last-enquiry', null), out = [], seen = {};
    if (l && l.ref) h = [l].concat(h);
    h.forEach(function(r){ if (r && r.ref && !seen[r.ref]) { seen[r.ref] = 1; out.push(r); } });
    return out;
  }
  function lev(a, b){
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function fmtRef(v){
    v = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (v.indexOf('LBZ') !== 0 && v.length >= 6 && !/^L(B)?$/.test(v)) v = 'LBZ' + v;
    if (v.length > 3) v = v.slice(0, 3) + '-' + v.slice(3, 9);
    return v;
  }
  function when(d){ try { return new Date(d).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function reachedFor(r){
    var el = (Date.now() - new Date(r.date).getTime()) / 36e5;
    if (!isFinite(el)) el = 0;
    var k = 1; if (el >= STEPS[1].h) k = 2; if (el >= STEPS[2].h) k = 3; return k;
  }

  var form = $('tkForm'), inRef = $('tkRef'), inMail = $('tkMail'), msg = $('tkMsg'), res = $('status');
  var cur = null, level = 1, playing = false, notify = get('lz-track-notify', {});

  function say(t, bad, html){ msg.className = 'tk-msg' + (bad ? ' bad' : ''); if (html) msg.innerHTML = t; else msg.textContent = t; }

  function chips(){
    var r = records().slice(0, 5), box = $('tkChips');
    $('tkRecent').hidden = !r.length;
    box.innerHTML = r.map(function(x){ return '<button type="button" data-ref="' + esc(x.ref) + '">' + esc(x.ref) + '</button>'; }).join('');
  }
  $('tkChips').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; inRef.value = b.dataset.ref; inMail.value = ''; lookup(); });

  inRef.addEventListener('input', function(){ var p = inRef.selectionStart === inRef.value.length; inRef.value = fmtRef(inRef.value); if (p) inRef.setSelectionRange(inRef.value.length, inRef.value.length); inRef.removeAttribute('aria-invalid'); if (msg.classList.contains('bad')) say(''); });
  form.addEventListener('submit', function(e){ e.preventDefault(); lookup(); });
  msg.addEventListener('click', function(e){
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ref) { inRef.value = b.dataset.ref; lookup(); }
    if (b.dataset.sample) { var s = { ref: 'LBZ-DEMO26', items: ['BZHS-601', 'BZUM-501'], qty: { 'BZHS-601': 2 }, name: 'Sample lab', email: '', date: new Date(Date.now() - 5 * 36e5).toISOString(), sample: true }; inRef.value = s.ref; show(s); say('Showing a sample request. Nothing was saved.'); }
  });

  function lookup(){
    var v = fmtRef(inRef.value); inRef.value = v;
    if (!RX.test(v)) { inRef.setAttribute('aria-invalid', 'true'); say('A reference looks like LBZ- followed by six letters or numbers.', true); inRef.focus(); return; }
    var all = records(), r = null;
    all.forEach(function(x){ if (x.ref === v) r = x; });
    if (!r) {
      var best = null, bd = 9;
      all.forEach(function(x){ var d = lev(x.ref, v); if (d < bd) { bd = d; best = x.ref; } });
      inRef.setAttribute('aria-invalid', 'true');
      if (best && bd <= 2) say('We could not find ' + esc(v) + '. Did you mean <button type="button" data-ref="' + esc(best) + '">' + esc(best) + '</button>?', true, true);
      else say('No request with this reference is saved in this browser. Check the confirmation email, or <button type="button" data-sample="1">see a sample</button>.', true, true);
      return;
    }
    var m = inMail.value.trim().toLowerCase();
    if (m && r.email && m !== String(r.email).toLowerCase()) { inMail.setAttribute('aria-invalid', 'true'); say('This email does not match the reference. For privacy we only show requests to the email that sent them.', true); return; }
    inMail.removeAttribute('aria-invalid');
    say('Found it. Scroll down for the full journey.');
    show(r);
    try { history.replaceState(null, '', location.pathname + '?ref=' + encodeURIComponent(r.ref)); } catch (e) {}
  }

  function show(r, quiet){
    cur = r; playing = false; $('tkPlay').textContent = 'Preview full journey';
    level = reachedFor(r);
    res.hidden = false;
    $('tkRefOut').textContent = r.ref;
    $('tkWhen').textContent = 'Sent ' + when(r.date) + (r.sample ? ' · Sample' : '');
    $('tkOpen').href = 'orderdetails.html?ref=' + encodeURIComponent(r.ref);
    $('tkOpen').hidden = !!r.sample;
    $('tkAsk').href = 'contactus.html?ref=' + encodeURIComponent(r.ref);
    $('tkBell').setAttribute('aria-pressed', notify[r.ref] ? 'true' : 'false');
    var items = (r.items || []), qty = r.qty || {};
    $('tkItems').innerHTML = items.map(function(e){ var p = prod(e); return '<li>' + (p.img ? '<img src="' + esc(p.img) + '" alt="" loading="lazy">' : '<span></span>') + '<div><strong>' + esc(p.name) + '</strong><span class="mono">' + esc(p.code) + '</span></div><span class="q">×' + (qty[e] || 1) + '</span></li>'; }).join('') || '<li>No instruments listed.</li>';
    paint(level, false);
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    var sc = S(); if (sc && sc.pulse) sc.pulse();
    if (!quiet) setTimeout(function(){ if (LZ.lenis) LZ.lenis.scrollTo(res, { offset: -90, duration: 1.4 }); else res.scrollIntoView({ behavior: 'smooth' }); }, 120);
    scene.go(level);
  }

  function paint(k, sim){
    var t = new Date(cur.date).getTime();
    $('tkSteps').innerHTML = STEPS.map(function(s, i){ var c = i < k - 1 || (i === k - 1 && k === 6) ? 'ok' : i === k - 1 ? 'tk-on ok' : ''; return '<li class="' + c + '"><span class="n">0' + (i + 1) + '</span><b>' + s.t + '</b><span class="d">' + s.d + '</span></li>'; }).join('');
    var now = STEPS[k - 1];
    var next = k < 6 ? STEPS[k] : null;
    var line = '<b>' + now.t + '.</b> ' + (k === 3 && !sim ? 'Check your inbox and reply to confirm.' : next ? 'Next: ' + next.t.toLowerCase() + '.' : 'Your instruments are ready to use.');
    $('tkNow').innerHTML = line + (sim ? ' <span class="mono" style="color:#ffb48c">Simulated</span>' : '');
    $('tkPct').textContent = Math.round(k / 6 * 100);
    $('tkStep').textContent = 'Step ' + k + ' of 6';
    var log = [];
    for (var i = 0; i < 6; i++) {
      var s = STEPS[i], at = s.h != null ? new Date(t + s.h * 36e5) : null;
      if (i < k) log.unshift('<li><time>' + (at && !sim ? when(at) : sim ? 'Preview' : '') + '</time><div><b>' + s.t + '</b><p>' + s.d + '</p></div></li>');
      else if (i === k) log.unshift('<li class="wait"><time>' + (at && !sim ? 'By ' + when(at) : i === 3 ? 'Waiting for you' : 'Upcoming') + '</time><div><b>' + s.t + '</b><p>' + s.d + '</p></div></li>');
    }
    $('tkLog').innerHTML = log.join('');
    pins(k);
  }

  function pins(k){ var el = $('tkPins').children; for (var i = 0; i < el.length; i++) { el[i].classList.toggle('ok', i < k); el[i].classList.toggle('tk-on', i === k - 1); } }
  $('tkPins').innerHTML = STEPS.map(function(s, i){ return '<div class="tk-pin"><b>0' + (i + 1) + '</b>' + s.t + '</div>'; }).join('');

  $('tkPlay').addEventListener('click', function(){
    if (!cur) return;
    if (playing) { playing = false; this.textContent = 'Preview full journey'; paint(level, false); scene.go(level); return; }
    playing = true; this.textContent = 'Back to live status';
    var k = 1, btn = this;
    (function step(){
      if (!playing) return;
      paint(k, true); scene.go(k);
      if (notify[cur.ref] && k > 1 && window.Notification && Notification.permission === 'granted') { try { new Notification('Laboze · ' + cur.ref, { body: STEPS[k - 1].t + ' (preview)', icon: 'assets/img/laboze-mark.png' }); } catch (e) {} }
      if (k < 6) { k++; setTimeout(step, reduce ? 600 : 1500); } else setTimeout(function(){ if (playing) { playing = false; btn.textContent = 'Preview full journey'; paint(level, false); scene.go(level); } }, 3200);
    })();
  });

  $('tkCopy').addEventListener('click', function(){
    if (!cur) return;
    var u = location.origin + location.pathname + '?ref=' + encodeURIComponent(cur.ref);
    if (location.protocol === 'file:') u = 'track.html?ref=' + cur.ref;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function(){ toast('Tracking link copied'); }, function(){ window.prompt('Copy this link', u); });
  });
  $('tkCal').addEventListener('click', function(){
    if (!cur) return;
    var d = new Date(Math.max(Date.now() + 36e5, new Date(cur.date).getTime() + 26 * 36e5)), p = function(n){ return String(n).padStart(2, '0'); };
    var f = function(x){ return x.getUTCFullYear() + p(x.getUTCMonth() + 1) + p(x.getUTCDate()) + 'T' + p(x.getUTCHours()) + p(x.getUTCMinutes()) + '00Z'; };
    var e = new Date(d.getTime() + 15 * 6e4);
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Laboze//Track//EN', 'BEGIN:VEVENT', 'UID:' + cur.ref + '-track@laboze', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(d), 'DTEND:' + f(e), 'SUMMARY:Check Laboze quotation ' + cur.ref, 'DESCRIPTION:Track the request with reference ' + cur.ref + ' on the Laboze website.', 'BEGIN:VALARM', 'TRIGGER:-PT10M', 'ACTION:DISPLAY', 'DESCRIPTION:Laboze quotation', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'laboze-' + cur.ref + '.ics'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('Reminder added to your downloads');
  });
  $('tkBell').addEventListener('click', function(){
    if (!cur) return;
    var b = this, on = b.getAttribute('aria-pressed') !== 'true';
    function set(v){ b.setAttribute('aria-pressed', v ? 'true' : 'false'); if (v) notify[cur.ref] = 1; else delete notify[cur.ref]; put('lz-track-notify', notify); toast(v ? 'We will notify you in this browser' : 'Notifications off'); }
    if (!on) return set(false);
    if (!('Notification' in window)) { toast('This browser does not support notifications'); return; }
    if (Notification.permission === 'granted') return set(true);
    if (Notification.permission === 'denied') { toast('Notifications are blocked in browser settings'); return; }
    Notification.requestPermission().then(function(p){ if (p === 'granted') set(true); else toast('Notifications were not allowed'); });
  });

  var scene = (function(){
    var K = window.THREEKIT, cv = $('tkC'), stage = cv.parentNode, noop = { go: function(){} };
    if (!K) return noop;
    var T = K.THREE, ren;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return noop; }
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); ren.outputColorSpace = T.SRGBColorSpace; ren.toneMapping = T.ACESFilmicToneMapping;
    var sc = new T.Scene(), cam = new T.PerspectiveCamera(36, 2, 0.1, 200);
    sc.fog = new T.Fog(0x08040e, 18, 46);
    try { var pm = new T.PMREMGenerator(ren); sc.environment = pm.fromScene(new K.RoomEnvironment(), 0.04).texture; } catch (e) {}
    sc.add(new T.AmbientLight(0xffffff, 0.3));
    var l1 = new T.PointLight(0xc48bff, 60, 40); l1.position.set(-8, 8, 6); sc.add(l1);
    var l2 = new T.PointLight(0xff7a3d, 50, 40); l2.position.set(8, 5, -4); sc.add(l2);
    var root = new T.Group(); sc.add(root);

    var grid = new T.GridHelper(60, 60, 0x3a1f5a, 0x1c1030); grid.material.transparent = true; grid.material.opacity = 0.55; root.add(grid);
    var pts = [[-11, 0, 3], [-6.5, 0, -2.5], [-2, 0, 2.2], [2.4, 0, -2.4], [6.8, 0, 2], [11, 0, -1.6]].map(function(p){ return new T.Vector3(p[0], p[1], p[2]); });
    var curve = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
    var lifted = new T.CatmullRomCurve3(pts.map(function(p){ return p.clone().setY(0.18); }), false, 'catmullrom', 0.5);
    var SEG = 360;
    var dim = new T.Mesh(new T.TubeGeometry(lifted, SEG, 0.07, 10, false), new T.MeshBasicMaterial({ color: 0x3b2456, transparent: true, opacity: 0.9 }));
    root.add(dim);
    var hotG = new T.TubeGeometry(lifted, SEG, 0.1, 12, false);
    var cols = [], c1 = new T.Color(0x9b3dff), c2 = new T.Color(0xff6a20), pos = hotG.attributes.position, ring = 13;
    for (var i = 0; i < pos.count; i++) { var u = Math.floor(i / ring) / SEG, c = c1.clone().lerp(c2, u); cols.push(c.r, c.g, c.b); }
    hotG.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
    var hot = new T.Mesh(hotG, new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); root.add(hot);
    var idxN = hotG.index.count, perSeg = idxN / SEG;
    hotG.setDrawRange(0, 0);

    var dash = new T.Points(new T.BufferGeometry().setFromPoints(lifted.getSpacedPoints(160)), new T.PointsMaterial({ color: 0xffffff, size: 0.06, transparent: true, opacity: 0.35 }));
    root.add(dash);

    var STOPU = [0, 0.2, 0.4, 0.6, 0.8, 1];
    var nodes = STOPU.map(function(u, i){
      var g = new T.Group(), p = lifted.getPointAt(u);
      g.position.copy(p).setY(0);
      var base = new T.Mesh(new T.CylinderGeometry(0.7, 0.8, 0.14, 48), new T.MeshStandardMaterial({ color: 0x1d1030, metalness: 0.7, roughness: 0.3 }));
      base.position.y = 0.07; g.add(base);
      var rg = new T.Mesh(new T.TorusGeometry(0.62, 0.035, 12, 64), new T.MeshBasicMaterial({ color: 0x4b2d6b, toneMapped: false }));
      rg.rotation.x = Math.PI / 2; rg.position.y = 0.16; g.add(rg);
      var col = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.6, 12), new T.MeshBasicMaterial({ color: 0x4b2d6b, transparent: true, opacity: 0.6 }));
      col.position.y = 0.95; g.add(col);
      var top = new T.Mesh(new T.OctahedronGeometry(0.2, 0), new T.MeshStandardMaterial({ color: 0x6b4a8f, metalness: 0.5, roughness: 0.2, emissive: 0x000000 }));
      top.position.y = 1.85; g.add(top);
      g.userData = { rg: rg, col: col, top: top, on: 0 };
      root.add(g); return g;
    });

    var pod = new T.Group();
    var body = new T.Mesh(new T.CapsuleGeometry(0.28, 0.5, 8, 24), new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.2, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1 }));
    body.rotation.z = Math.PI / 2; pod.add(body);
    var band = new T.Mesh(new T.TorusGeometry(0.29, 0.05, 12, 48), new T.MeshBasicMaterial({ color: 0xff6a20, toneMapped: false }));
    band.rotation.y = Math.PI / 2; pod.add(band);
    var glow = new T.PointLight(0xff7a3d, 12, 6); pod.add(glow);
    var halo = new T.Mesh(new T.RingGeometry(0.5, 0.56, 64), new T.MeshBasicMaterial({ color: 0xff7a3d, transparent: true, opacity: 0.6, side: T.DoubleSide, toneMapped: false }));
    halo.rotation.x = -Math.PI / 2; halo.position.y = -0.45; pod.add(halo);
    pod.scale.setScalar(1.3); root.add(pod);

    var st = { u: 0, tu: 0, k: 1, yaw: 0, ty: 0, drag: null, vis: true };
    function setPod(u){
      var p = lifted.getPointAt(Math.min(0.999, Math.max(0.001, u))), t = lifted.getTangentAt(Math.min(0.999, Math.max(0.001, u)));
      pod.position.set(p.x, 0.75, p.z);
      pod.rotation.y = Math.atan2(-t.z, t.x);
      hotG.setDrawRange(0, Math.floor(Math.floor(u * SEG) * perSeg / 3) * 3);
    }
    function go(k){
      size(); st.k = k; st.tu = STOPU[k - 1];
      if (!gsap || reduce) { st.u = st.tu; return; }
      gsap.to(st, { u: st.tu, duration: 1.6, ease: 'power3.inOut', overwrite: true });
    }
    var pinEls = $('tkPins').children, v = new T.Vector3();
    function size(){ var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    size(); addEventListener('resize', size);
    cv.addEventListener('pointerdown', function(e){ st.drag = { x: e.clientX, y: st.ty }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function(e){ if (st.drag) st.ty = Math.max(-0.9, Math.min(0.9, st.drag.y + (e.clientX - st.drag.x) * 0.004)); });
    cv.addEventListener('pointerup', function(){ st.drag = null; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(en){ st.vis = en[0].isIntersecting; }).observe(stage);
    var clk = new T.Clock(), on = new T.Color(0xff7a3d), onA = new T.Color(0xc48bff), off = new T.Color(0x4b2d6b);
    function frame(){
      requestAnimationFrame(frame);
      if (!st.vis || res.hidden) return;
      var t = clk.getElapsedTime();
      setPod(st.u);
      pod.position.y = 0.75 + Math.sin(t * 2) * 0.06;
      halo.scale.setScalar(1 + (t * 0.8 % 1) * 0.8); halo.material.opacity = 0.6 * (1 - (t * 0.8 % 1));
      st.yaw += (st.ty - st.yaw) * 0.08;
      var nar = cam.aspect < 1, fx = pod.position.x * (nar ? 0.8 : 0.55), r = nar ? 23 : 15, a = -0.2 + st.yaw + (reduce ? 0 : Math.sin(t * 0.15) * 0.06);
      cam.position.set(fx + Math.sin(a) * r, nar ? 13 : 8.5, Math.cos(a) * r);
      cam.lookAt(fx, 0.4, 0);
      nodes.forEach(function(n, i){
        var lit = i < st.k && STOPU[i] <= st.u + 0.001, d = n.userData;
        d.on += ((lit ? 1 : 0) - d.on) * 0.08;
        var c = off.clone().lerp(i === st.k - 1 ? on : onA, d.on);
        d.rg.material.color.copy(c); d.col.material.color.copy(c); d.top.material.emissive.copy(c).multiplyScalar(0.8);
        d.top.rotation.y = t * (0.5 + d.on); d.top.position.y = 1.85 + Math.sin(t * 1.5 + i) * 0.06 * d.on;
        v.copy(n.position); v.y = 2.25; v.project(cam);
        var el = pinEls[i]; if (el) { el.style.transform = 'translate(' + ((v.x * 0.5 + 0.5) * stage.clientWidth) + 'px,' + ((-v.y * 0.5 + 0.5) * stage.clientHeight) + 'px) translate(-50%,-100%)'; el.style.opacity = v.z < 1 ? 1 : 0; }
      });
      dash.material.opacity = 0.25 + Math.sin(t * 3) * 0.1;
      ren.render(sc, cam);
    }
    frame();
    return { go: go };
  })();

  chips();
  var q = new URLSearchParams(location.search).get('ref');
  if (q) { inRef.value = fmtRef(q); var all = records(), hit = all.filter(function(x){ return x.ref === inRef.value; })[0]; if (hit) { say('Showing ' + hit.ref + '.'); setTimeout(function(){ show(hit); }, 600); } else lookup(); }
  else if (!records().length) { setTimeout(function(){ show({ ref: 'LBZ-DEMO26', items: ['BZHS-601', 'BZUM-501'], qty: { 'BZHS-601': 2 }, name: 'Sample lab', email: '', date: new Date(Date.now() - 5 * 36e5).toISOString(), sample: true }, true); say('Showing a sample request. Enter your own reference above to see yours.'); }, 500); }
  else { var latest = records().slice().sort(function(a, b){ return new Date(b.date || 0) - new Date(a.date || 0); })[0]; if (latest) { inRef.value = latest.ref; say('Showing your latest request, ' + esc(latest.ref) + '.'); setTimeout(function(){ show(latest, true); }, 500); } }
  (function mine(){
    function g(k){ try { var v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
    var L = [];
    records().forEach(function(r){ L.push({ c: '#b07ef0', t: 'Quotation · ' + ((r.items || []).length) + ' item' + ((r.items || []).length === 1 ? '' : 's'), r: r.ref, d: r.date, lbz: 1 }); });
    g('lz-service').forEach(function(r){ L.push({ c: '#338ced', t: 'Service visit', r: r.ticket, d: r.at, h: 'service.html' }); });
    g('lz-returns').forEach(function(r){ L.push({ c: '#e76624', t: 'Return or claim', r: r.rma, d: r.at, h: 'shipping.html' }); });
    g('lz-demos').forEach(function(r){ L.push({ c: '#00a888', t: 'Demo', r: r.ref, d: r.at, h: 'demo.html' }); });
    L = L.filter(function(x){ return x.r; }).sort(function(a, b){ return new Date(b.d || 0) - new Date(a.d || 0); });
    $('tk2N').textContent = L.length + (L.length === 1 ? ' request' : ' requests');
    $('tk2List').innerHTML = L.length ? L.slice(0, 10).map(function(x){ var dt = new Date(x.d); return '<li><i style="background:' + x.c + '"></i><span>' + esc(x.t) + '</span>' + (x.lbz ? '<button type="button" data-open="' + esc(x.r) + '">' + esc(x.r) + '</button>' : '<a href="' + x.h + '">' + esc(x.r) + '</a>') + (isNaN(dt) ? '' : '<time>' + dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</time>') + '</li>'; }).join('') : '<li class="tk2-none">Requests you send from this browser appear here: quotes, service visits, returns and demos.</li>';
    $('tk2List').addEventListener('click', function(e){ var b = e.target.closest('[data-open]'); if (!b) return; inRef.value = b.dataset.open; lookup(); var y = document.getElementById('find'); if (LZ.lenis) LZ.lenis.scrollTo(y, { duration: reduce ? 0 : 1 }); else y.scrollIntoView(); });
  })();

  if (gsap && !reduce) {
    gsap.from('.tk-copy > *', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, delay: 0.2 });
    gsap.from('.tk-form', { y: 60, opacity: 0, rotateX: 12, transformPerspective: 900, duration: 1.3, ease: 'expo.out', delay: 0.35 });
    gsap.from('.tk-qs details', { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, scrollTrigger: ST ? { trigger: '.tk-qs', start: 'top 88%', once: true } : null });
  }
})();
