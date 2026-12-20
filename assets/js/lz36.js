(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('bqToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2600); }

  var PROD = []; try { PROD = JSON.parse($('prodData').textContent); } catch (e) {}
  var BY = {}; PROD.forEach(function(p, i){ p.fam = i < 4 ? 0 : i < 8 ? 1 : 2; BY[p.code] = p; });

  var RULES = {
    teaching: { t: 'Teaching lab kit', r: [['BZMS-501', 1], ['BZHMS-501', 2], ['BZSS-501', 4], ['BZUM-501', 6]] },
    research: { t: 'Research lab kit', r: [['BZHS-601', 1], ['BZDS-502', 3], ['BZSK-501', 3], ['BZMU-501', 5], ['BZLM-501', 6]] },
    micro: { t: 'Microbiology lab kit', r: [['BZDTS-501', 3], ['BZSS-501', 2], ['BZHMS-501', 2], ['BZUM-501', 6]] },
    qc: { t: 'Industry QC kit', r: [['BZHS-601', 1], ['BZUC-603', 4], ['BZSK-501', 4], ['BZMTU-501', 10]] }
  };
  function per(n){ return n === 1 ? '1 per bench' : '1 per ' + n + ' benches'; }

  var nIn = $('bqN'), sIn = $('bqS'), kit = [], lab = 'teaching';
  function benches(){ return +nIn.value; }
  function sites(){ return +sIn.value; }
  function suggest(){
    var R = RULES[lab], n = benches();
    kit = R.r.map(function(x){ return { code: x[0], qty: Math.max(1, Math.ceil(n / x[1])), why: per(x[1]), auto: true }; });
    $('bqKitT').textContent = R.t;
  }
  function relabel(){
    var R = RULES[lab], n = benches();
    kit.forEach(function(k){ if (!k.auto) return; var r = R.r.filter(function(x){ return x[0] === k.code; })[0]; if (r) k.qty = Math.max(1, Math.ceil(n / r[1])); });
  }
  function units(){ return kit.reduce(function(a, k){ return a + k.qty; }, 0); }

  function fill(el){ el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min) * 100) + '%'); }
  var addSel = $('bqAdd');
  function opts(){
    var have = {}; kit.forEach(function(k){ have[k.code] = 1; });
    addSel.innerHTML = '<option value="">Add an instrument</option>' + PROD.filter(function(p){ return !have[p.code]; }).map(function(p){ return '<option value="' + p.code + '">' + esc(p.name) + ' · ' + p.code + '</option>'; }).join('');
  }
  function rows(flash){
    $('bqRows').innerHTML = kit.map(function(k, i){
      var p = BY[k.code] || { name: k.code, img: '' };
      return '<tr data-i="' + i + '"' + (flash === k.code ? ' class="new"' : '') + '><td><div class="bq-pi">' + (p.img ? '<img src="' + esc(p.img) + '" alt="" loading="lazy">' : '') + '<div><b>' + esc(p.name) + '</b><span>' + esc(k.code) + '</span></div></div></td><td><span class="bq-why' + (k.auto ? '' : ' up') + '">' + esc(k.why) + '</span></td><td class="r"><span class="bq-q"><button type="button" data-d="-1" aria-label="Fewer">−</button><input type="number" min="1" max="999" value="' + k.qty + '" aria-label="Quantity of ' + esc(p.name) + '"><button type="button" data-d="1" aria-label="More">+</button></span></td><td class="r"><button type="button" class="bq-x" aria-label="Remove ' + esc(p.name) + '">×</button></td></tr>';
    }).join('') || '<tr><td colspan="4" class="bq-why">No instruments yet. Add one above or upload a list.</td></tr>';
    opts(); totals();
  }
  var TIERS = [[0, 'Standard', 'Quoted line by line with one delivery.'], [10, 'Volume', 'Priced as a group, with combined delivery and one set of documents.'], [50, 'Institutional', 'A dedicated specialist plans delivery, installation and training across your sites.']];
  function totals(){
    var u = units(), n = benches(), s = sites();
    $('bqLines').textContent = kit.length; $('bqUnits').textContent = u; $('bqPer').textContent = (u / n).toFixed(1).replace(/\.0$/, '');
    var t = TIERS[0]; TIERS.forEach(function(x){ if (u >= x[0]) t = x; });
    $('bqTierN').textContent = t[1]; $('bqTierD').textContent = t[2]; $('bqTbar').style.width = Math.min(100, u / 80 * 100) + '%';
    $('bqVh').textContent = n + ' bench' + (n === 1 ? '' : 'es') + ' · ' + s + ' site' + (s === 1 ? '' : 's') + ' · ' + u + ' units';
    var csv = 'code,name,quantity\n' + kit.map(function(k){ return k.code + ',"' + ((BY[k.code] || {}).name || '') + '",' + k.qty; }).join('\n');
    $('bqCsv').href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    put('lz-bulk-draft', { lab: lab, n: n, s: s, kit: kit });
    scene.set(n, s, kit);
  }

  $('bqType').addEventListener('change', function(e){ lab = e.target.value; suggest(); rows(); });
  nIn.addEventListener('input', function(){ fill(nIn); $('bqNo').textContent = nIn.value; relabel(); rows(); });
  sIn.addEventListener('input', function(){ fill(sIn); $('bqSo').textContent = sIn.value; totals(); });
  $('bqReset').addEventListener('click', function(){ suggest(); rows(); toast('Back to the suggested kit'); });
  addSel.addEventListener('change', function(){ var c = addSel.value; if (!c) return; kit.push({ code: c, qty: 1, why: 'Added by you', auto: false }); rows(c); });
  $('bqRows').addEventListener('click', function(e){
    var tr = e.target.closest('tr[data-i]'); if (!tr) return; var k = kit[+tr.dataset.i];
    if (e.target.closest('.bq-x')) { kit.splice(+tr.dataset.i, 1); rows(); return; }
    var b = e.target.closest('button[data-d]'); if (!b) return;
    k.qty = Math.max(1, Math.min(999, k.qty + +b.dataset.d)); k.auto = false; k.why = 'Adjusted by you'; rows();
  });
  $('bqRows').addEventListener('change', function(e){
    if (e.target.tagName !== 'INPUT') return; var tr = e.target.closest('tr'), k = kit[+tr.dataset.i];
    k.qty = Math.max(1, Math.min(999, parseInt(e.target.value, 10) || 1)); k.auto = false; k.why = 'Adjusted by you'; rows();
  });

  $('bqTpl').href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('code,quantity\nBZMS-501,12\nBZHMS-501,6\nBZSS-501,3\n');
  var drop = $('bqDrop'), file = $('bqFile');
  ['dragenter', 'dragover'].forEach(function(t){ drop.addEventListener(t, function(e){ e.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function(t){ drop.addEventListener(t, function(e){ e.preventDefault(); drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function(e){ var f = e.dataTransfer && e.dataTransfer.files[0]; if (f) read(f); });
  file.addEventListener('change', function(){ if (file.files[0]) read(file.files[0]); file.value = ''; });
  function read(f){
    if (f.size > 2e6) { $('bqRes').textContent = 'That file is larger than 2 MB. Please use a CSV export.'; return; }
    if (/\.(xlsx?|pdf|docx?)$/i.test(f.name)) { $('bqRes').innerHTML = 'Please save the sheet as <em>CSV</em> first, then drop it here.'; return; }
    var r = new FileReader(); r.onload = function(){ parse(String(r.result || '')); }; r.readAsText(f);
  }
  function parse(txt){
    var lines = txt.split(/\r?\n/).map(function(l){ return l.trim(); }).filter(Boolean), ok = 0, miss = [], first = null;
    lines.forEach(function(l, i){
      var m = l.toUpperCase().match(/BZ[A-Z]{1,4}-\d{3}/), code = m && BY[m[0]] ? m[0] : null;
      if (!code) { var low = l.toLowerCase(); PROD.forEach(function(p){ if (!code && low.indexOf(p.name.toLowerCase()) > -1) code = p.code; }); }
      var rest = m ? l.replace(m[0], '') : l, q = (rest.match(/(^|[,;\t\s"])(\d{1,4})(?=$|[,;\t\s"])/) || [])[2];
      if (!code) { if (i === 0 && /code|model|item|name/i.test(l)) return; miss.push(l.slice(0, 40)); return; }
      q = Math.max(1, Math.min(999, parseInt(q, 10) || 1));
      var k = kit.filter(function(x){ return x.code === code; })[0];
      if (k) { k.qty += q; k.auto = false; k.why = 'From your list'; } else kit.push({ code: code, qty: q, why: 'From your list', auto: false });
      ok++; if (!first) first = code;
    });
    rows(first);
    $('bqRes').innerHTML = '<em>' + ok + '</em> row' + (ok === 1 ? '' : 's') + ' added' + (miss.length ? ', <em>' + miss.length + '</em> not matched: ' + esc(miss.slice(0, 3).join(' · ')) + (miss.length > 3 ? '…' : '') : '') + '.';
    if (ok) { toast(ok + ' instruments added to your kit'); setTimeout(function(){ var t = $('builder'); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -80, duration: 1.4 }); else t.scrollIntoView({ behavior: 'smooth' }); }, 700); }
  }

  $('bqForm').addEventListener('submit', function(e){
    e.preventDefault();
    var f = this, bad = null, msg = $('bqMsg');
    ['org', 'name', 'email'].forEach(function(n){ var el = f[n], v = el.value.trim(), ok = v && (n !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)); el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !bad) bad = el; });
    if (bad) { msg.textContent = 'Please fill the highlighted fields.'; msg.classList.add('bq-msg-bad'); bad.focus(); return; }
    if (!kit.length) { msg.textContent = 'Add at least one instrument to the kit.'; msg.classList.add('bq-msg-bad'); return; }
    if (!f.ok.checked) { msg.textContent = 'Please accept the privacy note to continue.'; msg.classList.add('bq-msg-bad'); f.ok.focus(); return; }
    msg.classList.remove('bq-msg-bad');
    var ref = 'LBZ-' + Date.now().toString(36).toUpperCase().slice(-6), qty = {}, items = [];
    kit.forEach(function(k){ items.push(k.code); qty[k.code] = k.qty; });
    var ex = [].map.call(f.querySelectorAll('input[name=extra]:checked'), function(x){ return x.value; });
    var by = f.by.value ? new Date(f.by.value + 'T00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
    var notes = ['Bulk request · ' + RULES[lab].t + ' · ' + benches() + ' benches · ' + sites() + ' site(s)', 'Institution type: ' + f.itype.value, f.role.value.trim() && 'Role: ' + f.role.value.trim(), f.tax.value.trim() && 'Tax ID: ' + f.tax.value.trim(), f.tender.value.trim() && 'Tender/PO: ' + f.tender.value.trim(), 'Budget cycle: ' + f.cycle.value, f.sites.value.trim() && 'Sites: ' + f.sites.value.trim().replace(/\n+/g, '; '), f.notes.value.trim()].filter(Boolean).join('\n');
    var rec = { ref: ref, kind: 'bulk', items: items, qty: qty, name: f.name.value.trim(), org: f.org.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(), when: by ? 'Needed by ' + by : f.cycle.value, extra: ex, cc: [], notes: notes, date: new Date().toISOString() };
    var h = get('lz-enquiry-history', []); h.unshift(rec); put('lz-enquiry-history', h.slice(0, 20)); put('lz-last-enquiry', rec);
    try { localStorage.removeItem('lz-bulk-draft'); } catch (x) {}
    var b = f.querySelector('button[type=submit]'); b.disabled = true; msg.textContent = 'Sending…';
    var sc = window.LZ4 && window.LZ4.scene; if (sc && sc.gather) sc.gather();
    setTimeout(function(){ location.href = 'thankyou.html?ref=' + encodeURIComponent(ref); }, reduce ? 200 : 900);
  });

  [].forEach.call(document.querySelectorAll('a[data-scroll]'), function(a){ a.addEventListener('click', function(e){ var t = document.querySelector(a.getAttribute('href')); if (!t) return; e.preventDefault(); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -80, duration: 1.4 }); else t.scrollIntoView({ behavior: 'smooth' }); }); });

  var scene = (function(){
    var K = window.THREEKIT, cv = $('bqC'), host = cv.parentNode, noop = { set: function(){} };
    if (!K) return noop;
    var T = K.THREE, ren;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return noop; }
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); ren.outputColorSpace = T.SRGBColorSpace; ren.toneMapping = T.ACESFilmicToneMapping;
    ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
    var sc = new T.Scene(), cam = new T.PerspectiveCamera(32, 2, 0.1, 400);
    try { var pm = new T.PMREMGenerator(ren); sc.environment = pm.fromScene(new K.RoomEnvironment(), 0.04).texture; } catch (e) {}
    sc.add(new T.AmbientLight(0xffffff, 0.35));
    var sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(12, 26, 14); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    var sh = sun.shadow.camera; sh.left = sh.bottom = -40; sh.right = sh.top = 40; sh.near = 1; sh.far = 80; sc.add(sun);
    var l1 = new T.PointLight(0xc48bff, 120, 80); l1.position.set(-18, 10, 10); sc.add(l1);
    var l2 = new T.PointLight(0xff7a3d, 100, 80); l2.position.set(18, 8, -10); sc.add(l2);
    var floor = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ opacity: 0.35 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
    var grid = new T.GridHelper(200, 100, 0x3a1f5a, 0x1a0e2c); grid.material.transparent = true; grid.material.opacity = 0.5; grid.position.y = 0.002; sc.add(grid);
    var world = new T.Group(); sc.add(world);
    var topM = new T.MeshPhysicalMaterial({ color: 0x1c1b21, roughness: 0.32, metalness: 0.1, clearcoat: 0.8, clearcoatRoughness: 0.2 });
    var legM = new T.MeshStandardMaterial({ color: 0xa8a8b4, metalness: 1, roughness: 0.35 });
    var padM = new T.MeshStandardMaterial({ color: 0x0e0d12, metalness: 0.2, roughness: 0.85 });
    var edgeM = new T.LineBasicMaterial({ color: 0x8a5cc0, transparent: true, opacity: 0.45 });
    var famM = [new T.MeshPhysicalMaterial({ color: 0x9b3dff, roughness: 0.25, clearcoat: 1 }), new T.MeshPhysicalMaterial({ color: 0xff6a20, roughness: 0.25, clearcoat: 1 }), new T.MeshPhysicalMaterial({ color: 0xd9c9f0, roughness: 0.15, metalness: 0.4, clearcoat: 1 })];
    var BW = 2.4, BD = 1.1, BH = 0.9, GX = 1.1, GZ = 1.6, SGAP = 3.2;
    var topG = new T.BoxGeometry(BW, 0.08, BD), legG = new T.BoxGeometry(0.08, BH, 0.08), boxG = new T.BoxGeometry(0.42, 0.34, 0.42), cylG = new T.CylinderGeometry(0.2, 0.22, 0.26, 24), tankG = new T.BoxGeometry(0.55, 0.3, 0.38);
    var st = { yaw: 0.6, ty: 0.6, drag: null, dist: 30, tdist: 30, cy: 0, vis: true, key: '' };
    function bench(){
      var g = new T.Group(), t = new T.Mesh(topG, topM); t.position.y = BH; t.castShadow = t.receiveShadow = true; g.add(t);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function(s){ var l = new T.Mesh(legG, legM); l.position.set(s[0] * (BW / 2 - 0.1), BH / 2, s[1] * (BD / 2 - 0.1)); l.castShadow = true; g.add(l); });
      return g;
    }
    var TX = {}, IG = new T.PlaneGeometry(0.95, 0.95);
    function ptex(code){
      if (TX[code]) return TX[code];
      var c = document.createElement('canvas'); c.width = c.height = 256; var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
      var mat = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.05, side: T.DoubleSide, toneMapped: false }); TX[code] = mat;
      var p = BY[code]; if (p && p.img && location.protocol !== 'file:') { var im = new Image(); im.onload = function(){ var x = c.getContext('2d'), s = Math.min(240 / im.width, 240 / im.height); x.drawImage(im, (256 - im.width * s) / 2, 256 - im.height * s - 4, im.width * s, im.height * s); var d = x.getImageData(0, 0, 256, 256), a = d.data; for (var j = 0; j < a.length; j += 4) { var m = Math.min(a[j], a[j + 1], a[j + 2]); if (m > 238) a[j + 3] = 0; else if (m > 220) a[j + 3] = (238 - m) * 14; } x.putImageData(d, 0, 0); t.needsUpdate = true; }; im.src = p.img; }
      return mat;
    }
    var bills = [];
    function inst(code){ var m = new T.Mesh(IG, ptex(code)); m.geometry.parameters.height = 0.95; bills.push(m); return m; }
    function set(n, s, k){
      var key = n + '|' + s + '|' + k.map(function(x){ return x.code + x.qty; }).join(',');
      if (key === st.key) return; st.key = key;
      var old = world.children.slice(); old.forEach(function(c){ world.remove(c); }); bills = [];
      var queue = []; k.forEach(function(x){ for (var i = 0; i < x.qty; i++) queue.push(x.code); });
      var slots = n * 4, show = queue.length > slots ? queue.filter(function(_, i){ return i % Math.ceil(queue.length / slots) === 0; }) : queue;
      var perSite = [], left = n; for (var i = 0; i < s; i++) { var c = Math.ceil(left / (s - i)); perSite.push(c); left -= c; }
      perSite = perSite.filter(function(c){ return c > 0; });
      var siteCols = Math.ceil(Math.sqrt(perSite.length * 1.4)), boxes = [], qi = 0, maxW = 0, sites = [];
      perSite.forEach(function(cnt){ var cols = Math.max(1, Math.ceil(Math.sqrt(cnt * 0.9))), rowsN = Math.ceil(cnt / cols); sites.push({ cnt: cnt, cols: cols, rows: rowsN, w: cols * (BW + GX) - GX + 1.6, d: rowsN * (BD + GZ) - GZ + 1.6 }); });
      var cw = Math.max.apply(null, sites.map(function(x){ return x.w; })), cd = Math.max.apply(null, sites.map(function(x){ return x.d; }));
      var srows = Math.ceil(sites.length / siteCols), totalW = Math.min(sites.length, siteCols) * (cw + SGAP) - SGAP, totalD = srows * (cd + SGAP) - SGAP;
      var benchIdx = 0, load = []; for (var z = 0; z < n; z++) load.push([]); show.forEach(function(c, i){ if (load[i % n].length < 4) load[i % n].push(c); });
      sites.forEach(function(si, sidx){
        var ox = (sidx % siteCols) * (cw + SGAP) - totalW / 2 + cw / 2, oz = Math.floor(sidx / siteCols) * (cd + SGAP) - totalD / 2 + cd / 2;
        var pad = new T.Mesh(new T.BoxGeometry(si.w, 0.06, si.d), padM); pad.position.set(ox, 0.03, oz); pad.receiveShadow = true; world.add(pad);
        if (sites.length > 1) { var e = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(si.w, 0.06, si.d)), edgeM); e.position.copy(pad.position); world.add(e); }
        for (var b = 0; b < si.cnt; b++) {
          var bx = ox - si.w / 2 + 0.8 + BW / 2 + (b % si.cols) * (BW + GX), bz = oz - si.d / 2 + 0.8 + BD / 2 + Math.floor(b / si.cols) * (BD + GZ);
          var g = bench(); g.position.set(bx, 0, bz); world.add(g); boxes.push(g);
          var mine = load[benchIdx] || [];
          for (var j = 0; j < mine.length; j++) { var m = inst(mine[j]); m.position.set(-BW / 2 + 0.35 + j * ((BW - 0.7) / 3), BH + 0.04 + (m.geometry.parameters.height || 0.3) / 2, 0); g.add(m); }
          benchIdx++;
        }
      });
      maxW = Math.max(totalW, totalD * 1.3);
      st.tdist = Math.max(13, maxW * 1.18 + 6);
      if (gsap && !reduce) boxes.forEach(function(g, i){ g.scale.set(1, 0.001, 1); gsap.to(g.scale, { y: 1, duration: 0.7, ease: 'back.out(1.6)', delay: Math.min(1, i * 0.025) }); });
    }
    function size(){ var w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    size(); addEventListener('resize', size);
    cv.addEventListener('pointerdown', function(e){ st.drag = { x: e.clientX, y: st.ty }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function(e){ if (st.drag) st.ty = st.drag.y + (e.clientX - st.drag.x) * 0.006; });
    cv.addEventListener('pointerup', function(){ st.drag = null; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(en){ st.vis = en[0].isIntersecting; }).observe(host);
    var clk = new T.Clock();
    (function frame(){
      requestAnimationFrame(frame);
      if (!st.vis) return;
      var t = clk.getElapsedTime();
      if (!st.drag && !reduce) st.ty += 0.0012;
      st.yaw += (st.ty - st.yaw) * 0.08; st.dist += (st.tdist - st.dist) * 0.06;
      var d = st.dist / Math.min(1.2, Math.max(0.65, cam.aspect));
      cam.position.set(Math.sin(st.yaw) * d, d * 0.62, Math.cos(st.yaw) * d); cam.lookAt(0, 0.6, 0);
      l1.position.x = -18 + Math.sin(t * 0.4) * 6;
      for (var bi = 0; bi < bills.length; bi++) bills[bi].quaternion.copy(cam.quaternion);
      ren.render(sc, cam);
    })();
    return { set: set };
  })();

  var draft = get('lz-bulk-draft', null), qLab = new URLSearchParams(location.search).get('lab');
  if (qLab && RULES[qLab]) { lab = qLab; var qr = document.querySelector('#bqType input[value="' + lab + '"]'); if (qr) qr.checked = true; suggest(); }
  else if (draft && draft.kit && draft.kit.length) {
    lab = RULES[draft.lab] ? draft.lab : 'teaching'; nIn.value = draft.n || 12; sIn.value = draft.s || 1; kit = draft.kit;
    var r = document.querySelector('#bqType input[value="' + lab + '"]'); if (r) r.checked = true;
    $('bqKitT').textContent = RULES[lab].t;
  } else suggest();
  fill(nIn); fill(sIn); $('bqNo').textContent = nIn.value; $('bqSo').textContent = sIn.value;
  rows();

  if (gsap && !reduce) {
    gsap.from('.bq-t span, .bq-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.2 });
    gsap.from('.bq-hb > *, .bq-pills li', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.07, delay: 0.45 });
    if (ST) gsap.from('.bq-steps li', { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.bq-steps', start: 'top 88%', once: true } });
  }
})();
