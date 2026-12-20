(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('shpToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2800); }
  function iso(d){ var p = function(n){ return String(n).padStart(2, '0'); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function fmt(d){ return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); }
  function ph(t){ return '<mark class="shp-ph">[' + t + ']</mark>'; }

  var PROD = []; try { PROD = JSON.parse($('prodData').textContent); } catch (e) {}
  var CFG = {}; try { CFG = JSON.parse($('shpCfg').textContent); } catch (e) {}
  var BIG = { 'BZDTS-501': 1, 'BZMTU-501': 1, 'BZLM-501': 1 };
  var optHtml = PROD.map(function(p){ return '<option value="' + p.code + '">' + esc(p.name) + ' · ' + p.code + '</option>'; }).join('');
  ['shpItem', 'shpRItem', 'shpWItem'].forEach(function(id){ $(id).innerHTML = optHtml; });

  function addWork(d, n){ var r = new Date(d); while (n > 0) { r.setDate(r.getDate() + 1); var w = r.getDay(); if (w !== 0 && w !== 6) n--; } return r; }

  var ef = $('shpEf'), fromIn = $('shpFrom');
  fromIn.value = iso(new Date());
  function estimate(){
    var z = (ef.querySelector('input[name=zone]:checked') || {}).value || 'metro', zone = CFG.zones[z], code = $('shpItem').value, big = !!BIG[code], inst = ef.inst.checked;
    var start = fromIn.value ? new Date(fromIn.value + 'T09:00') : new Date();
    var prep = big ? CFG.bigPrep : CFG.prep, steps = [['Packed and tested', 'Checked, packed in a fitted crate, documents added.', prep], [big ? 'Freight transit' : 'Courier transit', zone.t + (big ? ', by freight. A loading point helps.' : ', with tracking.'), zone.ship]];
    if (inst) steps.push(['Installation', z === 'intl' ? 'Through a partner, where available.' : 'Engineer visit, setup and a short training.', CFG.install]);
    var lo = 0, hi = 0, html = '', bar = '', tot = steps.reduce(function(a, s){ return a + s[2][1]; }, 0);
    steps.forEach(function(s){
      lo += s[2][0]; hi += s[2][1];
      var a = addWork(start, lo), b = addWork(start, hi);
      html += '<li><div><b>' + s[0] + '</b><span>' + s[1] + ' ' + ph(s[2][0] + '–' + s[2][1] + ' working days') + '</span></div><time>' + fmt(a) + ' – ' + fmt(b) + '</time></li>';
      bar += '<i style="width:' + (s[2][1] / tot * 100) + '%"></i>';
    });
    var A = addWork(start, lo), B = addWork(start, hi);
    $('shpBig').textContent = fmt(A) + ' – ' + fmt(B);
    $('shpNote').innerHTML = (inst ? 'Ready to use' : 'At your door') + ' in ' + lo + '–' + hi + ' working days. Placeholder timings until Laboze confirms them.';
    $('shpTl').innerHTML = '<li style="display:block;padding:0 0 6px"><div class="shp-bar">' + bar + '</div></li>' + html;
  }
  ef.addEventListener('change', estimate); fromIn.addEventListener('input', estimate); estimate();

  var hist = get('lz-enquiry-history', []), last = get('lz-last-enquiry', null), refs = [];
  (last ? [last] : []).concat(hist).forEach(function(r){ if (r && r.ref && refs.indexOf(r.ref) < 0) refs.push(r.ref); });
  $('shpChips').innerHTML = refs.slice(0, 4).map(function(r){ return '<button type="button" data-r="' + esc(r) + '">' + esc(r) + '</button>'; }).join('');
  function recOf(ref){ var all = (last ? [last] : []).concat(hist); for (var i = 0; i < all.length; i++) if (all[i] && all[i].ref === ref) return all[i]; return null; }
  $('shpChips').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; $('shpRef').value = b.dataset.r; var r = recOf(b.dataset.r); if (r && r.items && r.items.length) { var m = String(r.items[0]).match(/BZ[A-Z]+-\d{3}/); if (m) $('shpRItem').value = m[0]; } });
  $('shpRef').addEventListener('input', function(){ var v = this.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v.length > 3) v = v.slice(0, 3) + '-' + v.slice(3, 9); this.value = v; });
  $('shpGot').value = iso(new Date(Date.now() - 864e5));

  var rf = $('shpRf'), step = 0, photos = [];
  var panes = rf.querySelectorAll('.shp-p'), dots = $('shpRs').children;
  function show(n){
    step = n;
    [].forEach.call(panes, function(p, i){ p.hidden = i !== n; });
    [].forEach.call(dots, function(d, i){ d.classList.toggle('on', i === n); d.classList.toggle('ok', i < n); });
    $('shpPrev').disabled = n === 0;
    $('shpNext').firstChild.nodeValue = n === 3 ? 'Save return request ' : 'Continue ';
    $('shpMsg').textContent = '';
    if (n === 3) review();
  }
  function bad(t, el){ $('shpMsg').textContent = t; if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } }
  $('shpPrev').addEventListener('click', function(){ if (step > 0) show(step - 1); });
  $('shpNext').addEventListener('click', function(){
    if (step === 0) { var r = $('shpRef'); if (!/^LBZ-[A-Z0-9]{6}$/.test(r.value)) return bad('Enter the reference from your quotation, like LBZ-K3F9QA.', r); r.removeAttribute('aria-invalid'); if (!$('shpGot').value) return bad('Add the delivery date.', $('shpGot')); }
    if (step === 1 && !rf.querySelector('input[name=why]:checked')) return bad('Choose what happened.');
    if (step === 2 && (rf.querySelector('input[name=why]:checked').value === 'damaged') && !photos.length) return bad('Please add at least one photo of the damage.');
    if (step < 3) return show(step + 1);
    save();
  });
  var VER;
  function review(){
    var why = rf.querySelector('input[name=why]:checked').value, got = new Date($('shpGot').value + 'T12:00'), hrs = (Date.now() - got) / 36e5, days = hrs / 24, months = days / 30.44;
    var ok = true, t = '', p = '';
    if (why === 'damaged') { ok = hrs <= CFG.damageHours + 24; t = ok ? 'Covered for repair or replacement' : 'Reported after the damage window'; p = ok ? 'Reported within the window. We raise a transit claim and arrange a replacement or repair at no cost.' : 'Damage should be reported within ' + ph(CFG.damageHours + ' hours') + '. We will still review your photos and do what we can.'; }
    else if (why === 'wrong') { t = 'Covered: we will collect and replace it'; p = 'Wrong items are collected at our cost and the right instrument is sent.'; }
    else if (why === 'fault') { ok = months <= CFG.warrantyMonths; t = ok ? 'Covered under warranty' : 'Outside the standard warranty'; p = ok ? 'An engineer will diagnose the fault and repair or replace under warranty.' : 'We can still repair it. You will get a service quotation first.'; }
    else { ok = days <= CFG.returnDays; t = ok ? 'Eligible for return' : 'Outside the return window'; p = ok ? 'Unused items in original packing can come back, subject to inspection. Custom orders may not be returnable.' : 'Returns are accepted within ' + ph(CFG.returnDays + ' days') + ' of delivery. Talk to us if something special applies.'; }
    VER = { ok: ok, t: t };
    var v = $('shpVerdict'); v.className = 'shp-verdict' + (ok ? '' : ' warn');
    v.innerHTML = '<b>' + esc(t) + '</b><p>' + p + '</p><p>Based on the draft policy. Our team confirms the outcome.</p>';
    var item = PROD.filter(function(x){ return x.code === $('shpRItem').value; })[0] || {};
    var lbl = { damaged: 'Damaged on arrival', wrong: 'Wrong item', fault: 'Not working', change: 'No longer needed' }[why];
    $('shpSum').innerHTML = '<dt>Reference</dt><dd>' + esc($('shpRef').value) + '</dd><dt>Instrument</dt><dd>' + esc(item.name) + ' · ' + esc(item.code) + '</dd><dt>Delivered</dt><dd>' + got.toLocaleDateString() + '</dd><dt>Reason</dt><dd>' + lbl + '</dd><dt>Photos</dt><dd>' + photos.length + '</dd>' + (rf.desc.value.trim() ? '<dt>Notes</dt><dd>' + esc(rf.desc.value.trim()) + '</dd>' : '');
  }
  function save(){
    var rma = 'RTN-' + Date.now().toString(36).toUpperCase().slice(-6), why = rf.querySelector('input[name=why]:checked').value;
    var l = get('lz-returns', []); l.unshift({ rma: rma, ref: $('shpRef').value, item: $('shpRItem').value, got: $('shpGot').value, why: why, notes: rf.desc.value.trim(), photos: photos.length, verdict: VER && VER.t, at: new Date().toISOString() }); put('lz-returns', l.slice(0, 20));
    $('shpVerdict').insertAdjacentHTML('beforeend', '<span class="rma">' + rma + '</span><p>Saved on this device. Share this number when you contact us. Requests reach the team once the website is connected.</p>');
    $('shpNext').disabled = true; $('shpNext').firstChild.nodeValue = 'Saved ';
    toast('Return request ' + rma + ' saved');
    var s = window.LZ4 && window.LZ4.scene; if (s && s.pulse) s.pulse();
  }
  var files = $('shpFiles'), drop = $('shpDrop');
  ['dragenter', 'dragover'].forEach(function(t){ drop.addEventListener(t, function(e){ e.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function(t){ drop.addEventListener(t, function(e){ e.preventDefault(); drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function(e){ addFiles(e.dataTransfer.files); });
  files.addEventListener('change', function(){ addFiles(files.files); files.value = ''; });
  function addFiles(list){
    [].slice.call(list || []).filter(function(f){ return /^image\//.test(f.type); }).slice(0, 6 - photos.length).forEach(function(f){ photos.push({ n: f.name, u: URL.createObjectURL(f) }); });
    thumbs();
  }
  function thumbs(){ $('shpThumbs').innerHTML = photos.map(function(p, i){ return '<figure><img src="' + p.u + '" alt="' + esc(p.n) + '"><button type="button" data-i="' + i + '" aria-label="Remove photo">×</button></figure>'; }).join(''); }
  $('shpThumbs').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; URL.revokeObjectURL(photos[+b.dataset.i].u); photos.splice(+b.dataset.i, 1); thumbs(); });

  var arc = $('shpArc'), C = 2 * Math.PI * 92, wd = $('shpWDate');
  wd.value = iso(new Date(Date.now() - 140 * 864e5));
  function warranty(){
    if (!wd.value) return;
    var a = new Date(wd.value + 'T12:00'), end = new Date(a); end.setMonth(end.getMonth() + CFG.warrantyMonths);
    var total = end - a, left = end - Date.now(), f = Math.max(0, Math.min(1, left / total));
    if (a > Date.now()) { $('shpWLeft').textContent = CFG.warrantyMonths; $('shpWUnit').textContent = 'months, from install'; $('shpWTxt').textContent = 'Starts on the installation date.'; arc.style.strokeDashoffset = 0; return; }
    var m = left / (30.44 * 864e5);
    $('shpWLeft').textContent = left > 0 ? (m >= 1 ? Math.floor(m) : Math.ceil(left / 864e5)) : '0';
    $('shpWUnit').textContent = left > 0 ? (m >= 1 ? 'months left' : 'days left') : 'months left';
    $('shpWTxt').textContent = left > 0 ? 'Covered until ' + end.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) + '.' : 'Ended on ' + end.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) + '. Annual maintenance can extend support.';
    arc.style.strokeDashoffset = C * (1 - f);
  }
  arc.setAttribute('stroke-dasharray', C); arc.style.strokeDashoffset = C;
  wd.addEventListener('input', warranty); $('shpWItem').addEventListener('change', warranty);
  if ('IntersectionObserver' in window) { var wo = new IntersectionObserver(function(en){ if (en[0].isIntersecting) { warranty(); wo.disconnect(); } }, { threshold: 0.3 }); wo.observe($('warranty')); } else warranty();

  var tocA = [].slice.call(document.querySelectorAll('.shp-toc a'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(en){ en.forEach(function(x){ if (x.isIntersecting) tocA.forEach(function(a){ a.classList.toggle('on', a.getAttribute('href') === '#' + x.target.id); }); }); }, { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('.shp-doc article').forEach(function(a){ io.observe(a); });
  }
  $('shpPrint').addEventListener('click', function(){ window.print(); });
  [].forEach.call(document.querySelectorAll('a[data-scroll], .shp-toc a'), function(a){ a.addEventListener('click', function(e){ var t = document.querySelector(a.getAttribute('href')); if (!t) return; e.preventDefault(); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -90, duration: 1.3 }); else t.scrollIntoView({ behavior: 'smooth' }); }); });

  (function(){
    var K = window.THREEKIT, cv = $('shpC'), host = cv.parentNode;
    if (!K) return;
    var T = K.THREE, ren;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); ren.outputColorSpace = T.SRGBColorSpace; ren.toneMapping = T.ACESFilmicToneMapping;
    ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
    var sc = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.1, 100);
    try { var pm = new T.PMREMGenerator(ren); sc.environment = pm.fromScene(new K.RoomEnvironment(), 0.04).texture; } catch (e) {}
    sc.add(new T.AmbientLight(0xffffff, 0.12));
    var key = new T.SpotLight(0xffffff, 110, 30, 0.6, 0.7, 1.4); key.position.set(3.5, 9, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0004; sc.add(key);
    var rim = new T.PointLight(0xa24dff, 22, 20); rim.position.set(-5, 3, -4); sc.add(rim);
    var warm = new T.PointLight(0xff7a3d, 14, 16); warm.position.set(4, 1.2, 4); sc.add(warm);
    var floor = new T.Mesh(new T.CircleGeometry(7, 64), new T.ShadowMaterial({ opacity: 0.55 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
    var root = new T.Group(); sc.add(root);
    function tex(draw, w, h){ var c = document.createElement('canvas'); c.width = w || 512; c.height = h || 512; draw(c.getContext('2d'), c.width, c.height); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
    function rounded(w, d, r){ var sh = new T.Shape(), x = -w / 2, y = -d / 2; sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r); sh.lineTo(x + w, y + d - r); sh.quadraticCurveTo(x + w, y + d, x + w - r, y + d); sh.lineTo(x + r, y + d); sh.quadraticCurveTo(x, y + d, x, y + d - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y); return sh; }
    function slab(w, d, h, r, m){ var g = new T.ExtrudeGeometry(rounded(w, d, r), { depth: h, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 4, curveSegments: 10 }); g.rotateX(-Math.PI / 2); var o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; }
    var grain = tex(function(x, w, h){ x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); for (var i = 0; i < 26000; i++) { var v = 110 + Math.random() * 40; x.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; x.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } });
    grain.wrapS = grain.wrapT = T.RepeatWrapping; grain.repeat.set(3, 3);
    var shell = new T.MeshPhysicalMaterial({ color: 0x1a181e, roughness: 0.5, metalness: 0.55, roughnessMap: grain, clearcoat: 0.6, clearcoatRoughness: 0.35 });
    var alu = new T.MeshStandardMaterial({ color: 0x9c9ca8, metalness: 1, roughness: 0.42 });
    var foam = new T.MeshStandardMaterial({ color: 0x141317, roughness: 1, bumpMap: grain, bumpScale: 0.6 });
    var egg = tex(function(x, w, h){ for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) { var g = x.createRadialGradient(i * 64 + 32, j * 64 + 32, 2, i * 64 + 32, j * 64 + 32, 34); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#000000'); x.fillStyle = g; x.fillRect(i * 64, j * 64, 64, 64); } });
    var foamLid = new T.MeshStandardMaterial({ color: 0x1d1b22, roughness: 1, bumpMap: egg, bumpScale: 3 });
    var accent = new T.MeshStandardMaterial({ color: 0xf86018, metalness: 0.6, roughness: 0.35 });
    var W = 2.6, D = 1.8, H = 0.95, LH = 0.42, r = 0.14;
    var base = slab(W, D, H, r, shell); root.add(base);
    var inner = new T.Mesh(new T.BoxGeometry(W - 0.16, 0.02, D - 0.16), foam); inner.position.y = H - 0.04; inner.receiveShadow = true; root.add(inner);
    var cut = new T.Mesh(new T.BoxGeometry(1.25, 0.02, 1.05), new T.MeshStandardMaterial({ color: 0x0c0b0f, roughness: 1 })); cut.position.set(-0.3, H - 0.025, 0); root.add(cut);
    var cut2 = new T.Mesh(new T.BoxGeometry(0.6, 0.02, 0.8), new T.MeshStandardMaterial({ color: 0x0c0b0f, roughness: 1 })); cut2.position.set(0.75, H - 0.025, 0.1); root.add(cut2);
    function trim(w, d, y){ var g = new T.Group(); [[w, 0.035, 0.04, 0, d / 2], [w, 0.035, 0.04, 0, -d / 2], [0.04, 0.035, d, w / 2, 0], [0.04, 0.035, d, -w / 2, 0]].forEach(function(q){ var m = new T.Mesh(new T.BoxGeometry(q[0], q[1], q[2]), alu); m.position.set(q[3], 0, q[4]); m.castShadow = true; g.add(m); }); g.position.y = y; return g; }
    root.add(trim(W + 0.06, D + 0.06, H + 0.02));
        var hinge = new T.Group(); hinge.position.set(0, H + 0.04, -D / 2); root.add(hinge);
    var lidG = new T.Group(); lidG.position.set(0, 0, D / 2); hinge.add(lidG);
    var lidS = slab(W, D, LH, r, shell); lidG.add(lidS);
    var lidF = new T.Mesh(new T.BoxGeometry(W - 0.16, 0.02, D - 0.16), foamLid); lidF.position.y = 0.0; lidF.rotation.x = Math.PI; lidG.add(lidF);
    lidG.add(trim(W + 0.06, D + 0.06, 0.0));
    var badge = new T.Mesh(new T.PlaneGeometry(0.9, 0.22), new T.MeshStandardMaterial({ map: tex(function(x, w, h){ x.fillStyle = '#1a181f'; x.fillRect(0, 0, w, h); x.fillStyle = '#d9d9e2'; x.font = '600 74px Sora, Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LABOZE', w / 2, h / 2 + 4); x.fillStyle = '#f86018'; x.fillRect(w * 0.18, h - 18, w * 0.64, 6); }, 512, 128), metalness: 0.8, roughness: 0.3 }));
    badge.rotation.x = -Math.PI / 2; badge.position.set(0, LH + 0.03, 0.1); lidG.add(badge);
    var handle = new T.Mesh(new T.TorusGeometry(0.28, 0.035, 16, 40, Math.PI), alu); handle.rotation.y = Math.PI / 2; handle.rotation.z = Math.PI / 2; handle.position.set(0, LH / 2 + 0.02, D / 2 + 0.06); handle.rotation.set(0, 0, 0); handle.position.set(0, LH * 0.5, D / 2 + 0.05); handle.rotation.x = Math.PI / 2; lidG.add(handle);
    var latches = [];
    [-0.75, 0.75].forEach(function(x){ var l = new T.Mesh(new T.BoxGeometry(0.2, 0.16, 0.04), new T.MeshStandardMaterial({ color: 0x8a8a96, metalness: 1, roughness: 0.35 })); l.position.set(x, H - 0.02, D / 2 + 0.04); l.castShadow = true; root.add(l); var a = new T.Mesh(new T.BoxGeometry(0.08, 0.03, 0.045), accent); a.position.set(x, H - 0.07, D / 2 + 0.045); root.add(a); latches.push(l); });
    var prodTex = new T.CanvasTexture(document.createElement('canvas'));
    var bb = new T.Mesh(new T.PlaneGeometry(1.75, 1.75), new T.MeshBasicMaterial({ map: prodTex, transparent: true, alphaTest: 0.04, side: T.DoubleSide, toneMapped: false }));
    bb.position.set(-0.3, H + 0.1, 0); root.add(bb);
    var glow = new T.Mesh(new T.CircleGeometry(0.7, 48), new T.MeshBasicMaterial({ color: 0xa24dff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.set(-0.3, H - 0.005, 0); root.add(glow);
    if (location.protocol !== 'file:') { var im = new Image(); im.onload = function(){ var c = document.createElement('canvas'); c.width = c.height = 512; var x = c.getContext('2d'), s = Math.min(480 / im.width, 480 / im.height); x.drawImage(im, (512 - im.width * s) / 2, 512 - im.height * s - 8, im.width * s, im.height * s); var d = x.getImageData(0, 0, 512, 512), a = d.data; for (var j = 0; j < a.length; j += 4) { var m = Math.min(a[j], a[j + 1], a[j + 2]); if (m > 240) a[j + 3] = 0; else if (m > 222) a[j + 3] = (240 - m) * 14; } x.putImageData(d, 0, 0); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; bb.material.map = t; bb.material.needsUpdate = true; }; im.src = 'assets/img/products/bzhs-601.webp'; }
    var docs = new T.Group(); root.add(docs);
    [0x7018a0, 0xeeeaf2, 0xeeeaf2].forEach(function(cl, i){ var pg = new T.Mesh(new T.BoxGeometry(0.46, 0.012, 0.64), new T.MeshStandardMaterial({ color: cl, roughness: 0.55 })); pg.position.set(i * 0.02, i * 0.013, i * 0.015); pg.castShadow = true; docs.add(pg); });
    docs.position.set(0.75, H - 0.02, 0.1);
    var st = { k: 0, tk: 0, yaw: -0.55, ty: -0.55, drag: null, vis: true, auto: true };
    var lis = $('shpLayers').children, btn = $('shpOpen');
    function setOpen(v){ st.tk = v ? 1 : 0; btn.setAttribute('aria-pressed', v ? 'true' : 'false'); btn.textContent = v ? 'Close the case' : 'Open the case'; }
    btn.addEventListener('click', function(){ st.auto = false; setOpen(st.tk < 0.5); });
    setTimeout(function(){ if (st.auto) setOpen(true); }, reduce ? 0 : 1400);
    function size(){ var w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    size(); addEventListener('resize', size);
    cv.addEventListener('pointerdown', function(e){ st.drag = { x: e.clientX, y: st.ty }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function(e){ if (st.drag) st.ty = st.drag.y + (e.clientX - st.drag.x) * 0.006; });
    cv.addEventListener('pointerup', function(){ st.drag = null; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(en){ st.vis = en[0].isIntersecting; }).observe(host);
    var clk = new T.Clock(), v = new T.Vector3();
    function ease(t){ return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function seg(a, b){ return ease(Math.max(0, Math.min(1, (st.k - a) / (b - a)))); }
    (function frame(){
      requestAnimationFrame(frame);
      if (!st.vis) return;
      var t = clk.getElapsedTime();
      st.k += (st.tk - st.k) * (reduce ? 1 : 0.03);
      latches.forEach(function(l){ l.rotation.x = -0.9 * seg(0, 0.18); });
      hinge.rotation.x = -1.95 * seg(0.12, 0.55);
      var rise = seg(0.45, 0.85);
      bb.position.y = H - 0.7 + rise * 1.5 + Math.sin(t * 1.3) * 0.03 * rise; bb.scale.setScalar(0.6 + rise * 0.4);
      bb.quaternion.copy(cam.quaternion); bb.material.opacity = rise; bb.visible = rise > 0.02;
      glow.material.opacity = rise * (0.35 + Math.sin(t * 2) * 0.08);
      var dk = seg(0.65, 1); docs.position.set(0.78, H - 0.02 + dk * 0.04, 0.1); docs.rotation.set(0, -0.25 * dk, 0);
      var stages = [0.05, 0.3, 0.55, 0.8];
      for (var i = 0; i < lis.length; i++) lis[i].classList.toggle('on', st.k > stages[i]);
      if (!st.drag && !reduce) st.ty += 0.0015;
      st.yaw += (st.ty - st.yaw) * 0.08;
      var rr = cam.aspect < 0.8 ? 10.5 : 8.2, ox = 0, oy = cam.aspect < 0.8 ? -0.5 : 0;
      cam.position.set(Math.sin(st.yaw) * rr, 4.8 + st.k * 0.4, Math.cos(st.yaw) * rr); cam.lookAt(0, 0.55 + st.k * 0.5 + oy, 0); cam.translateX(ox);
      ren.render(sc, cam);
    })();
  })();

  if (gsap && !reduce) {
    gsap.from('.shp-t span, .shp-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.2 });
    gsap.from('.shp-sub, .shp-draft, .shp-jump', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.5 });
    if (ST) gsap.from('.shp-rules > div', { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.shp-rules', start: 'top 88%', once: true } });
  }
})();
