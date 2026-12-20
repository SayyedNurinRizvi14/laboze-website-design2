(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function sget(k, d){ try { var v = JSON.parse(sessionStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function sput(k, v){ try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('adToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  var inp = $('otIn'); if (!inp) return;

  var q = new URLSearchParams(location.search), ctx = sget('lz-otp', {});
  if (q.get('email')) ctx.email = q.get('email');
  if (q.get('for')) ctx.purpose = q.get('for');
  ctx.purpose = ({ signin: 1, reset: 1, signup: 1 })[ctx.purpose] ? ctx.purpose : 'signin';
  sput('lz-otp', ctx);
  var NEXT = {
    signin: ['myaccount.html', 'Signing in', 'Welcome back. Your account is ready.', 'Sign in'],
    reset: ['forgotpassword.html?step=new', 'Password reset', 'Now choose a new password.', 'Reset password'],
    signup: ['myaccount.html?welcome=1', 'New account', 'Your email is confirmed. Welcome to Laboze.', 'Create account']
  }[ctx.purpose];
  $('otStep').textContent = NEXT[3] + ' · Verify it is you';
  $('kcWho').textContent = NEXT[1];
  function mask(e){ var m = String(e || '').match(/^([^@]{1,2})[^@]*(@.+)$/); return m ? m[1] + '•••' + m[2] : 'your email'; }
  $('otMail').textContent = mask(ctx.email);

  var CODE, EXP, tries = 5, lockUntil = 0, cool = 30, rsAt = 0, rsDur = 30, done = false;
  function newCode(){
    CODE = String(Math.floor(100000 + Math.random() * 900000));
    EXP = Date.now() + 10 * 60 * 1000;
    sput('lz-otp-demo', { c: CODE, e: EXP });
    $('otDemoC').textContent = CODE.slice(0, 3) + ' ' + CODE.slice(3);
  }
  var saved = sget('lz-otp-demo', null);
  if (saved && saved.e > Date.now()) { CODE = saved.c; EXP = saved.e; $('otDemoC').textContent = CODE.slice(0, 3) + ' ' + CODE.slice(3); } else newCode();

  var segs = [].slice.call(document.querySelectorAll('.kc-seg'));
  (function(){
    var R = 186, c = 200, gap = 0.09;
    segs.forEach(function(p, i){
      var a0 = i / 6 * Math.PI * 2 + gap / 2, a1 = (i + 1) / 6 * Math.PI * 2 - gap / 2;
      p.setAttribute('d', 'M' + (c + R * Math.cos(a0)).toFixed(2) + ' ' + (c + R * Math.sin(a0)).toFixed(2) + ' A' + R + ' ' + R + ' 0 0 1 ' + (c + R * Math.cos(a1)).toFixed(2) + ' ' + (c + R * Math.sin(a1)).toFixed(2));
    });
  })();

  var box = $('otBox'), cells = [].slice.call(document.querySelectorAll('.ot-cells span:not(.gap)')), cd = [].slice.call(document.querySelectorAll('#kcDigits i')), stage = document.querySelector('.kc-stage');
  function paint(){
    var v = inp.value, foc = document.activeElement === inp;
    cells.forEach(function(c, i){ c.textContent = v[i] || ''; c.classList.toggle('fill', i < v.length); c.classList.toggle('cur', foc && i === Math.min(v.length, 5) && !done); });
    cd.forEach(function(c, i){ c.textContent = v[i] ? v[i] : ''; });
    segs.forEach(function(s, i){ s.classList.toggle('on', i < v.length); });
  }
  inp.addEventListener('input', function(){
    var before = inp.value; inp.value = inp.value.replace(/\D/g, '').slice(0, 6);
    if (before !== inp.value && before.replace(/\D/g, '').length >= 6) toast('Code pasted');
    box.classList.remove('bad'); stage.classList.remove('bad'); $('otMsg').textContent = '';
    paint();
    if (inp.value.length === 6) setTimeout(verify, 180);
  });
  inp.addEventListener('focus', paint); inp.addEventListener('blur', paint);
  inp.addEventListener('keydown', function(){ setTimeout(function(){ inp.setSelectionRange(inp.value.length, inp.value.length); }, 0); });

  function fmt(ms){ var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function msg(t, good){ var m = $('otMsg'); m.textContent = t; m.classList.toggle('good', !!good); }
  function verify(){
    if (done) return;
    var now = Date.now();
    if (now < lockUntil) { msg('Too many attempts. Try again in ' + fmt(lockUntil - now) + '.'); return; }
    if (now > EXP) { msg('This code has expired. Ask for a new one below.'); return; }
    if (inp.value.length < 6) { msg('Enter all six digits.'); inp.focus(); return; }
    if (inp.value === CODE) return success();
    tries--;
    box.classList.add('bad'); stage.classList.add('bad');
    if (tries <= 0) { lockUntil = Date.now() + 60000; tries = 5; msg('Too many attempts. Please wait a minute, then try again.'); }
    else msg('That code is not right. ' + tries + (tries === 1 ? ' attempt' : ' attempts') + ' left.');
    var sc = S(); if (sc) sc.spinBy && sc.spinBy(-0.6);
    setTimeout(function(){ inp.value = ''; box.classList.remove('bad'); stage.classList.remove('bad'); paint(); inp.focus(); }, 700);
  }
  function success(){
    done = true; inp.blur(); inp.readOnly = true;
    box.classList.add('ok'); stage.classList.add('ok'); $('kcState').textContent = 'Unlocked';
    msg('Code accepted.', true); paint();
    sessionStorage.removeItem('lz-otp-demo'); sput('lz-verified', { email: ctx.email || '', purpose: ctx.purpose, at: Date.now() });
    var sc = S(); if (sc) { sc.pulse(); if (sc.spinBy) sc.spinBy(1.2); }
    $('otDoneP').textContent = NEXT[2];
    $('otNext').setAttribute('href', NEXT[0]);
    setTimeout(function(){
      document.querySelector('.ot-p').classList.add('is-done'); $('otDone').hidden = false; $('otDone').focus({ preventScroll: true });
      if (gsap && !reduce) gsap.from('#otDone > *', { y: 24, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08 });
    }, 1200);
  }
  $('otF').addEventListener('submit', function(e){ e.preventDefault(); verify(); });
  document.querySelector('.ot-cells').addEventListener('click', function(){ inp.focus(); });

  var ring = $('otRsRing'), rsb = $('otResend');
  function startCool(){ rsDur = cool; rsAt = Date.now() + cool * 1000; rsb.disabled = true; cool = Math.min(cool + 30, 90); }
  rsb.addEventListener('click', function(){
    if (rsb.disabled) return;
    newCode(); startCool(); inp.value = ''; tries = 5; paint(); inp.focus();
    msg('A new code is on its way. The old one no longer works.', true);
    var sc = S(); if (sc) sc.pulse();
  });
  startCool();
  (function tick(){
    var now = Date.now(), left = rsAt - now;
    if (left > 0) { $('otRsT').textContent = 'Resend code in ' + Math.ceil(left / 1000) + 's'; ring.style.strokeDashoffset = (100.5 * (1 - left / (rsDur * 1000))).toFixed(2); }
    else if (rsb.disabled) { rsb.disabled = false; $('otRsT').textContent = 'Resend code'; ring.style.strokeDashoffset = 100.5; }
    var ex = $('otExp'), el = EXP - now; ex.textContent = fmt(el); ex.classList.toggle('low', el < 60000);
    if (el <= 0 && !done && !$('otMsg').textContent) msg('This code has expired. Ask for a new one below.');
    setTimeout(tick, 250);
  })();

  $('otChange').addEventListener('click', function(){ var f = $('otChgF'); f.hidden = !f.hidden; if (!f.hidden) { $('otChgIn').value = ctx.email || ''; $('otChgIn').focus(); } });
  $('otChgF').addEventListener('submit', function(e){
    e.preventDefault(); var v = $('otChgIn').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { $('otChgIn').setAttribute('aria-invalid', 'true'); toast('Please enter a valid email'); return; }
    $('otChgIn').removeAttribute('aria-invalid');
    ctx.email = v; sput('lz-otp', ctx); $('otMail').textContent = mask(v); this.hidden = true;
    newCode(); startCool(); inp.value = ''; paint(); inp.focus(); msg('Code sent to the new address.', true);
  });

  var kc = $('kc');
  if (!reduce && matchMedia('(hover: hover)').matches) {
    stage.addEventListener('pointermove', function(e){ if (done) return; var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; kc.style.setProperty('--ry', ((x - 0.5) * 30).toFixed(2) + 'deg'); kc.style.setProperty('--rx', ((0.5 - y) * 22).toFixed(2) + 'deg'); kc.style.setProperty('--hx', x * 100 + '%'); kc.style.setProperty('--hy', y * 100 + '%'); kc.style.setProperty('--ha', x * 360 + 'deg'); });
    stage.addEventListener('pointerleave', function(){ kc.style.removeProperty('--rx'); kc.style.removeProperty('--ry'); });
  }
  paint();
  if (gsap && !reduce) {
    gsap.from('.kc', { y: 80, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.3, clearProps: 'all' });
    gsap.from('.kc-ring', { scale: 0.7, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.2 });
    gsap.from('.ot-p > *', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.05, delay: 0.4 });
  }
  setTimeout(function(){ if (matchMedia('(pointer: fine)').matches) inp.focus({ preventScroll: true }); }, 900);
})();
