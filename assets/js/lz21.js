(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function sget(k, d){ try { var v = JSON.parse(sessionStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function sput(k, v){ try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('adToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2600); }
  var card = $('fpCard'); if (!card) return;
  var EM = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var q = new URLSearchParams(location.search), ctx = sget('lz-otp', {}), ver = sget('lz-verified', null);
  var stepNew = q.get('step') === 'new';

  function steps(i){ $$('.fp-steps li').forEach(function(li, j){ li.classList.toggle('on', j === i); li.classList.toggle('ok', j < i); if (j === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); }); }
  function show(id){ ['fpP1', 'fpP2', 'fpP3'].forEach(function(p){ $(p).hidden = p !== id; }); if (gsap && !reduce) gsap.from('#' + id + ' > *', { y: 24, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05 }); }

  if (!stepNew) {
    steps(0); show('fpP1');
    if (ctx.email) $('fpEmail').value = ctx.email;
    $('fpF1').addEventListener('submit', function(e){
      e.preventDefault(); var v = $('fpEmail').value.trim();
      if (!EM.test(v)) { $('fpEmail').setAttribute('aria-invalid', 'true'); $('fpE1').textContent = 'Please enter a valid email address.'; $('fpEmail').focus(); return; }
      $('fpEmail').removeAttribute('aria-invalid'); $('fpE1').textContent = '';
      sput('lz-otp', { email: v, purpose: 'reset' }); sessionStorage.removeItem('lz-otp-demo');
      var sc = S(); if (sc) sc.pulse();
      location.href = 'enterotp.html?for=reset';
    });
  } else {
    steps(2); show('fpP2'); card.classList.add('mol');
    $('fpArtK').textContent = 'Your new key'; $('fpArtH').innerHTML = 'Built atom<br>by atom.';
    var okVer = ver && ver.purpose === 'reset' && Date.now() - ver.at < 15 * 60 * 1000;
    if (!okVer) { $('fpNeed').hidden = false; $$('#fpF2 input, #fpF2 button').forEach(function(x){ x.disabled = true; }); }
    if (ctx.email) { $('fpUser').value = ctx.email; $('fpFor').innerHTML = 'For <b>' + ctx.email.replace(/[<>&"]/g, '') + '</b>. Make it long and memorable. A few unrelated words work well.'; }
    $('fpBack').addEventListener('click', function(){ location.href = 'forgotpassword.html'; });
  }

  var COMMON = ['password', 'password1', 'password123', '123456', '12345678', '123456789', '1234567890', 'qwerty', 'qwerty123', 'qwertyuiop', '111111', '000000', 'abc123', 'iloveyou', 'admin', 'admin123', 'welcome', 'welcome1', 'letmein', 'monkey', 'dragon', 'football', 'sunshine', 'princess', 'passw0rd', 'p@ssw0rd', 'laboze', 'laboratory', 'changeme', 'trustno1', '1q2w3e4r', 'zaq12wsx', 'asdfghjkl', 'india123', 'india@123'];
  var pw = $('fpPw'), pw2 = $('fpPw2');
  function assess(v){
    var low = v.toLowerCase(), L = v.length, user = (ctx.email || '').split('@')[0].toLowerCase();
    var common = COMMON.some(function(c){ return low === c || (c.length >= 6 && low.replace(/[^a-z0-9@]/g, '').indexOf(c) === 0 && L < c.length + 4); }) || /^(.)\1+$/.test(v) || /^(0123456789|1234567890|abcdefghijkl)/.test(low);
    var mail = user.length >= 3 && low.indexOf(user) > -1;
    var s = 0;
    if (L) s = 1;
    if (L >= 12 && !common && !mail) s = 2;
    if (L >= 15 && !common && !mail) s = 3;
    if ((L >= 20 || (L >= 15 && v.split(/[\s\-_.]+/).length >= 3)) && !common && !mail) s = 4;
    return { s: s, L: L, common: common, mail: mail };
  }
  var LBL = ['At least 12 characters', 'Too short or too easy to guess', 'Okay. A little longer would be stronger.', 'Strong password', 'Excellent. Hard to guess, easy to remember.'];
  var state = { s: 0, L: 0 };
  function update(){
    var a = assess(pw.value); state = a;
    var m = document.querySelector('.fp-meter'); m.dataset.s = a.s;
    $('fpMeterT').textContent = a.common ? 'This is a common password. Try a few unrelated words.' : a.mail ? 'Avoid using your email name.' : a.L && a.L < 12 ? (12 - a.L) + ' more character' + (12 - a.L === 1 ? '' : 's') + ' needed' : LBL[a.s];
    var tl = { len: a.L >= 12, common: a.L > 0 && !a.common, mail: a.L > 0 && !a.mail };
    $$('#fpTips li').forEach(function(li){ var t = li.dataset.t; li.classList.toggle('ok', tl[t]); li.classList.toggle('bad', a.L > 0 && ((t === 'common' && a.common) || (t === 'mail' && a.mail))); });
    $('fpMatch').classList.toggle('on', pw2.value.length > 0 && pw2.value === pw.value);
    mol.target = Math.min(a.L, 30); mol.s = a.s;
  }
  pw.addEventListener('input', update); pw2.addEventListener('input', update);
  $$('.fp-eye').forEach(function(b){ b.addEventListener('click', function(){ var i = $(b.dataset.for), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); i.focus(); }); });

  var WORDS = 'amber atlas beacon birch canyon cedar cobalt comet coral crystal delta ember falcon fern fjord flint garnet glacier harbor hazel indigo iris jasper juniper kelp lagoon lantern larch lotus lunar maple marble meadow mesa nebula nectar nickel nova oasis onyx orbit orchid pebble pepper pine planet plume prism quartz quill raven reef ridge river saffron sage satin sequoia sierra silver sparrow spruce summit swift tango thistle tide topaz tundra velvet violet walnut willow zephyr zinc vertex helix photon quanta cobble meteor aurora basil cinder dune echo fable granite harvest island jungle kestrel lilac mango nimbus olive pumice ripple sonnet thyme umber vista wren yonder'.split(' ');
  function rnd(n){ var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
  $('fpGen').addEventListener('click', function(){
    var w = []; while (w.length < 4) { var x = WORDS[rnd(WORDS.length)]; if (w.indexOf(x) < 0) w.push(x); }
    var p = w.map(function(x, i){ return i === 1 ? x.charAt(0).toUpperCase() + x.slice(1) : x; }).join('-') + '-' + (10 + rnd(90));
    pw.value = p; pw2.value = p; pw.type = 'text'; pw2.type = 'text';
    $$('.fp-eye').forEach(function(b){ b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', 'Hide password'); });
    update(); toast('Passphrase added. Save it in your password manager.');
    var sc = S(); if (sc) sc.pulse();
  });

  $('fpF2').addEventListener('submit', function(e){
    e.preventDefault(); var a = assess(pw.value), err = $('fpE2');
    [pw, pw2].forEach(function(i){ i.removeAttribute('aria-invalid'); });
    if (a.L < 12) { err.textContent = 'Use at least 12 characters.'; pw.setAttribute('aria-invalid', 'true'); pw.focus(); return; }
    if (a.common || a.mail) { err.textContent = a.common ? 'That password is too common. Try a few unrelated words.' : 'Please do not include your email name.'; pw.setAttribute('aria-invalid', 'true'); pw.focus(); return; }
    if (pw2.value !== pw.value) { err.textContent = 'The two passwords do not match.'; pw2.setAttribute('aria-invalid', 'true'); pw2.focus(); return; }
    err.textContent = '';
    var out = $('fpOut').checked;
    pw.value = ''; pw2.value = '';
    sessionStorage.removeItem('lz-verified');
    $('fpDoneP').textContent = 'You can now sign in with your new password.' + (out ? ' Other devices have been asked to sign in again.' : '');
    $$('.fp-steps li').forEach(function(li){ li.classList.remove('on'); li.classList.add('ok'); });
    show('fpP3'); $('fpP3').focus({ preventScroll: true });
    mol.done = true; mol.s = 4;
    $('fpArtK').textContent = 'Stable'; $('fpArtH').innerHTML = 'Locked in.<br>Well done.';
    var sc = S(); if (sc) { sc.pulse(); if (sc.spinBy) sc.spinBy(1); }
  });

  var cv = $('fpMol'), cx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2);
  var mol = { atoms: [], target: 0, s: 0, done: false };
  function size(){ var r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; }
  size(); addEventListener('resize', size);
  var COL = [['#6e6478', '#6e6478'], ['#e0442f', '#ff7a5c'], ['#f08a24', '#ffc070'], ['#a33ad6', '#d9a6ff'], ['#c48bff', '#ff7a3d']];
  function addAtom(){
    var n = mol.atoms.length, parent = n ? mol.atoms[n > 3 && n % 3 === 0 ? n - 3 : n - 1] : null, ang = n * 2.399;
    var a = { x: parent ? parent.x + Math.cos(ang) * 40 : 0, y: parent ? parent.y + Math.sin(ang) * 40 : 0, vx: 0, vy: 0, p: parent ? mol.atoms.indexOf(parent) : -1, r: 9 + (n % 3) * 3, b: 0 };
    mol.atoms.push(a);
  }
  var rot = 0, t0 = performance.now();
  (function loop(now){
    requestAnimationFrame(loop);
    if (!card.classList.contains('mol')) return;
    var t = (now - t0) / 1000;
    while (mol.atoms.length < mol.target) addAtom();
    while (mol.atoms.length > mol.target) mol.atoms.pop();
    var A = mol.atoms, n = A.length, s = mol.s, jitter = reduce ? 0 : (4 - s) * 0.6;
    for (var i = 0; i < n; i++) {
      var a = A[i];
      if (mol.done) { var ang2 = i / n * Math.PI * 2, rr = 60 + (i % 2) * 50; a.vx += (Math.cos(ang2) * rr - a.x) * 0.02; a.vy += (Math.sin(ang2) * rr - a.y) * 0.02; }
      for (var j = i + 1; j < n; j++) { var b = A[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy + 0.01, f = 900 / d2; if (d2 < 22000) { a.vx -= dx * f * 0.01; a.vy -= dy * f * 0.01; b.vx += dx * f * 0.01; b.vy += dy * f * 0.01; } }
      if (a.p > -1 && A[a.p]) { var P = A[a.p], ex = a.x - P.x, ey = a.y - P.y, d = Math.sqrt(ex * ex + ey * ey) || 1, k = (d - 46) * 0.02; a.vx -= ex / d * k; a.vy -= ey / d * k; P.vx += ex / d * k; P.vy += ey / d * k; }
      a.vx += -a.x * 0.0015 + (Math.random() - 0.5) * jitter; a.vy += -a.y * 0.0015 + (Math.random() - 0.5) * jitter;
      a.vx *= 0.86; a.vy *= 0.86; a.x += a.vx; a.y += a.vy; a.b = Math.min(1, a.b + 0.06);
    }
    rot += reduce ? 0 : (s >= 3 ? 0.004 : 0.0015);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    var ox = W / 2, oy = H * 0.42, cr = Math.cos(rot), sr = Math.sin(rot);
    function P2(a){ return [ox + a.x * cr - a.y * sr, oy + a.x * sr + a.y * cr]; }
    var c = COL[s];
    cx.lineWidth = 3; cx.lineCap = 'round';
    A.forEach(function(a, i){ if (a.p < 0 || !A[a.p]) return; var p1 = P2(a), p2 = P2(A[a.p]); var g = cx.createLinearGradient(p1[0], p1[1], p2[0], p2[1]); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); cx.strokeStyle = g; cx.globalAlpha = 0.55 * a.b; cx.beginPath(); cx.moveTo(p1[0], p1[1]); cx.lineTo(p2[0], p2[1]); cx.stroke(); });
    if (mol.done && n > 2) { cx.globalAlpha = 0.35; cx.strokeStyle = c[1]; cx.beginPath(); A.forEach(function(a, i){ var p = P2(a); if (i === 0) cx.moveTo(p[0], p[1]); else cx.lineTo(p[0], p[1]); }); cx.closePath(); cx.stroke(); }
    cx.globalAlpha = 1;
    A.forEach(function(a, i){
      var p = P2(a), r = a.r * a.b * (s === 4 ? 1 + 0.08 * Math.sin(t * 3 + i) : 1);
      var g = cx.createRadialGradient(p[0] - r * 0.35, p[1] - r * 0.4, r * 0.1, p[0], p[1], r);
      g.addColorStop(0, '#fff'); g.addColorStop(0.35, i % 2 ? c[1] : c[0]); g.addColorStop(1, 'rgba(10,4,20,.9)');
      cx.shadowColor = c[1]; cx.shadowBlur = s >= 3 ? 24 : 8;
      cx.fillStyle = g; cx.beginPath(); cx.arc(p[0], p[1], r, 0, Math.PI * 2); cx.fill();
    });
    cx.shadowBlur = 0;
    if (!n) { cx.fillStyle = 'rgba(255,255,255,.35)'; cx.font = '500 12px ui-monospace,monospace'; cx.textAlign = 'center'; cx.fillText('START TYPING TO BUILD YOUR KEY', ox, oy); }
  })(performance.now());

  if (gsap && !reduce) gsap.from('.fp-card', { y: 60, opacity: 0, scale: 0.97, duration: 1.4, ease: 'expo.out', delay: 0.2, clearProps: 'all' });
  setTimeout(function(){ if (matchMedia('(pointer: fine)').matches) { var f = stepNew ? pw : $('fpEmail'); if (f && !f.disabled) f.focus({ preventScroll: true }); } }, 900);
})();
