(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(t){ var e = $('adToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  if (!$('ppBody')) return;
  function go(el){ if (LZ.lenis) LZ.lenis.scrollTo(el, { offset: -100, duration: 1.2 }); else el.scrollIntoView({ behavior: 'smooth' }); }

  $$('a[href^="#"]').forEach(function(a){ var t = document.getElementById(a.getAttribute('href').slice(1)); if (!t || !a.closest('#main')) return; a.addEventListener('click', function(e){ e.preventDefault(); go(t); history.replaceState(null, '', '#' + t.id); }); });
  var secs = $$('.pp-s'), toc = $$('#ppToc a'), bar = $('ppBar'), body = $('ppBody');
  function spy(){
    var r = body.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * 0.4 - r.top) / r.height)); bar.style.transform = 'scaleX(' + p + ')';
    var on = secs[0].id; secs.forEach(function(s){ if (s.getBoundingClientRect().top < innerHeight * 0.4) on = s.id; });
    toc.forEach(function(a){ a.classList.toggle('on', a.dataset.s === on); });
  }
  if (LZ.lenis) LZ.lenis.on('scroll', spy); addEventListener('scroll', spy, { passive: true }); spy();
  $('ppShort').addEventListener('change', function(){ document.body.classList.toggle('pp-shortonly', this.checked); if (ST) ST.refresh(); toast(this.checked ? 'Showing summaries only' : 'Showing the full policy'); });
  $('ppPrint').addEventListener('click', function(){ window.print(); });

  var NAMES = {
    'lz-enquiry': ['Enquiry list', 'Lists'], 'lz-enquiry-qty': ['Enquiry quantities', 'Lists'], 'lz-lists': ['Saved lists', 'Lists'], 'lz-compare': ['Comparison', 'Lists'], 'lz-recent': ['Recently viewed', 'Lists'],
    'lz-checkout-draft': ['Quote request draft', 'Drafts'], 'lz-contact-draft': ['Contact message draft', 'Drafts'],
    'lz-enquiry-history': ['Request history', 'History'], 'lz-last-enquiry': ['Last request', 'History'], 'lz-messages': ['Sent messages', 'History'], 'lz-applications': ['Job applications', 'History'],
    'lz-notes': ['Reading notes', 'Notes'], 'lz-checklists': ['Checklists', 'Notes'], 'lz-team-note': ['Team notes', 'Notes'], 'lz-votes': ['Team votes', 'Notes'],
    'lz-profile': ['Profile on this device', 'Profile'], 'lz-team': ['Team members', 'Profile'], 'lz-sites': ['Lab sites', 'Profile'], 'lz-newsletter': ['Newsletter choice', 'Profile'], 'lz-role-alert': ['Role alerts', 'Profile'],
    'lz-read-history': ['Reading history', 'Preferences'], 'lz-read-fs': ['Text size', 'Preferences'], 'lz-read-paper': ['Paper mode', 'Preferences'], 'lz-faq-views': ['FAQ views', 'Preferences'], 'lz-faq-votes': ['FAQ feedback', 'Preferences'], 'lz-helpful': ['Guide feedback', 'Preferences']
  };
  var COL = { Lists: '#c48bff', Drafts: '#ffb48c', History: '#ff7a3d', Notes: '#a33ad6', Profile: '#f2e9ff', Preferences: '#7a5aa0', Other: '#8b8295' };
  function items(){
    var out = [];
    try { Object.keys(localStorage).filter(function(k){ return k.indexOf('lz-') === 0; }).sort().forEach(function(k){ var n = NAMES[k] || [k.replace('lz-', '').replace(/-/g, ' '), 'Other'], v = localStorage.getItem(k) || ''; out.push({ k: k, name: n[0], g: n[1], size: v.length }); }); } catch (e) {}
    return out;
  }
  function fmt(b){ return b < 1024 ? b + ' B' : (b / 1024).toFixed(1) + ' KB'; }
  var vault3d = null;
  function renderVault(){
    var L = items(), tot = L.reduce(function(s, i){ return s + i.size; }, 0);
    $('ppVl').innerHTML = L.length ? L.map(function(i){ return '<li><i style="background:' + COL[i.g] + '"></i><span>' + esc(i.name) + ' <small>' + esc(i.g) + '</small></span><small>' + fmt(i.size) + '</small><button type="button" data-k="' + esc(i.k) + '" aria-label="Delete ' + esc(i.name) + '">Delete</button></li>'; }).join('') : '<li class="empty">Nothing saved in this browser. Your vault is empty.</li>';
    $('ppVt').textContent = L.length + ' item' + (L.length === 1 ? '' : 's') + ' · ' + fmt(tot);
    $('ppVall').hidden = !L.length;
    $('ppVc').textContent = L.length ? L.length + ' item' + (L.length === 1 ? '' : 's') + ' on this device' : 'Empty vault';
    if (vault3d) vault3d(L);
  }
  $('ppVl').addEventListener('click', function(e){ var b = e.target.closest('button[data-k]'); if (!b) return; try { localStorage.removeItem(b.dataset.k); } catch (x) {} if (b.dataset.k === 'lz-enquiry') { var c = $('enqCount'); if (c) c.textContent = ''; } renderVault(); toast('Deleted from this browser'); });
  $('ppVall').addEventListener('click', function(){ $('ppVconf').hidden = false; $('ppVno').focus(); });
  $('ppVno').addEventListener('click', function(){ $('ppVconf').hidden = true; $('ppVall').focus(); });
  $('ppVyes').addEventListener('click', function(){ items().forEach(function(i){ try { localStorage.removeItem(i.k); } catch (x) {} }); var c = $('enqCount'); if (c) c.textContent = ''; $('ppVconf').hidden = true; renderVault(); toast('Everything deleted from this browser'); var sc = S(); if (sc) sc.pulse(); });

  (function(){
    var K = window.THREEKIT, cv = $('ppV'); if (!K || !cv) return;
    var T = K.THREE, ren;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); ren.outputColorSpace = T.SRGBColorSpace; ren.toneMapping = T.ACESFilmicToneMapping;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 0.1, 100); cam.position.set(0, 1.4, 11.5); cam.lookAt(0, 0, 0);
    var pm = new T.PMREMGenerator(ren); scene.environment = pm.fromScene(new K.RoomEnvironment(), 0.04).texture;
    var l1 = new T.PointLight(0xc48bff, 40, 30); l1.position.set(-4, 4, 5); scene.add(l1);
    var l2 = new T.PointLight(0xff7a3d, 40, 30); l2.position.set(4, -2, 4); scene.add(l2);
    var root = new T.Group(); scene.add(root);
    var shell = new T.Mesh(new T.SphereGeometry(3, 96, 64), new T.MeshPhysicalMaterial({ color: 0x1e1828, metalness: 0.6, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.6, transparent: true, opacity: 0.28, depthWrite: false, side: T.FrontSide }));
    root.add(shell);
    var ringM = new T.MeshStandardMaterial({ color: 0xbdbdc8, metalness: 1, roughness: 0.25 });
    var wire = new T.Group(); root.add(wire);
    [[0, 0], [Math.PI / 2, 0.4], [Math.PI / 2, -0.9]].forEach(function(r, i){ var t = new T.Mesh(new T.TorusGeometry(3.06 + i * 0.04, 0.012, 12, 200), ringM); t.rotation.set(r[0], r[1], 0); wire.add(t); });
    var core = new T.Mesh(new T.SphereGeometry(0.32, 48, 48), new T.MeshStandardMaterial({ color: 0x1a1020, emissive: 0xff7a3d, emissiveIntensity: 1.6, roughness: 0.3 })); root.add(core);
    var haloC = document.createElement('canvas'); haloC.width = haloC.height = 256; var hx = haloC.getContext('2d'), hg = hx.createRadialGradient(128, 128, 0, 128, 128, 128); hg.addColorStop(0, 'rgba(255,140,80,.85)'); hg.addColorStop(0.35, 'rgba(162,77,255,.25)'); hg.addColorStop(1, 'rgba(0,0,0,0)'); hx.fillStyle = hg; hx.fillRect(0, 0, 256, 256);
    var halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(haloC), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); halo.scale.set(3.2, 3.2, 1); root.add(halo);
    var cubes = [];
    vault3d = function(L){
      cubes.forEach(function(c){ c.userData.dead = true; });
      L.forEach(function(it, i){
        var m = cubes.filter(function(c){ return c.userData.k === it.k; })[0];
        if (m) { m.userData.dead = false; return; }
        var s = 0.28 + Math.min(0.5, Math.log10(it.size + 10) * 0.12);
        m = new T.Mesh(new T.BoxGeometry(s * 1.3, s * 0.12, s * 0.9), new T.MeshPhysicalMaterial({ color: 0x24222a, metalness: 0.9, roughness: 0.22, clearcoat: 1, emissive: new T.Color(COL[it.g]), emissiveIntensity: 0.45 }));
        var y = 1 - (i + 0.5) / Math.max(L.length, 1) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399;
        m.userData = { k: it.k, home: new T.Vector3(Math.cos(th) * r * 1.9, y * 1.9, Math.sin(th) * r * 1.9), sp: 0.5 + Math.random(), born: performance.now(), dead: false };
        m.position.set(0, 0, 0); m.scale.setScalar(0.01); root.add(m); cubes.push(m);
      });
    };
    var rot = 0, vel = 0, drag = null, vis = false, host = cv.parentNode;
    host.addEventListener('pointerdown', function(e){ drag = e.clientX; });
    addEventListener('pointermove', function(e){ if (drag != null) { var dx = e.clientX - drag; rot += dx * 0.008; vel = dx * 0.0008; drag = e.clientX; } });
    addEventListener('pointerup', function(){ drag = null; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; }).observe(host); else vis = true;
    function size(){ var w = host.clientWidth, h = host.clientHeight; if (!w) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    size(); addEventListener('resize', size);
    (function loop(now){
      requestAnimationFrame(loop); if (!vis) return;
      var t = now / 1000;
      if (drag == null) { vel *= 0.95; rot += vel + (reduce ? 0 : 0.003); }
      root.rotation.y = rot; root.rotation.x = Math.sin(t * 0.3) * 0.12;
      core.scale.setScalar(1 + Math.sin(t * 2.4) * 0.06); halo.material.opacity = 0.75 + Math.sin(t * 2.4) * 0.2;
      for (var i = cubes.length - 1; i >= 0; i--) {
        var c = cubes[i], u = c.userData;
        if (u.dead) { c.position.multiplyScalar(1.06); c.scale.multiplyScalar(0.9); if (c.scale.x < 0.02) { root.remove(c); cubes.splice(i, 1); } continue; }
        var a = Math.min(1, (now - u.born) / 900), e = 1 - Math.pow(1 - a, 3);
        c.position.lerpVectors(new T.Vector3(0, 0, 0), u.home, e);
        c.position.y += Math.sin(t * u.sp + i) * 0.06;
        c.scale.setScalar(Math.max(0.01, e)); c.rotation.x += 0.004 * u.sp; c.rotation.y += 0.006 * u.sp;
      }
      ren.render(scene, cam);
    })(performance.now());
  })();
  renderVault();
  addEventListener('storage', renderVault);

  if (gsap && !reduce) {
    gsap.from('.pp-c', { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.6 });
    if (ST) secs.forEach(function(s){ gsap.fromTo(s.querySelectorAll('h2, .pp-short, .pp-full'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.06, clearProps: 'transform,opacity', scrollTrigger: { trigger: s, start: 'top 88%', once: true } }); });
  }
})();
