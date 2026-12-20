(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function sput(k, v){ try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  if (!$('siF')) return;
  var EM = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var FREE = ['gmail.com', 'yahoo.com', 'yahoo.in', 'outlook.com', 'hotmail.com', 'live.com', 'icloud.com', 'rediffmail.com', 'proton.me', 'protonmail.com', 'aol.com', 'zoho.com'];
  var TYPO = { 'gmial.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gnail.com': 'gmail.com', 'yahooo.com': 'yahoo.com', 'yaho.com': 'yahoo.com', 'hotmial.com': 'hotmail.com', 'hotmail.co': 'hotmail.com', 'outlok.com': 'outlook.com', 'outllok.com': 'outlook.com', 'outlook.co': 'outlook.com', 'iclod.com': 'icloud.com', 'rediffmal.com': 'rediffmail.com' };
  var em = $('siEmail'), hint = $('siHint'), s1 = $('siS1'), s2 = $('siS2'), step = 1;
  var saved = get('lz-signin-email', ''), lastM = get('lz-signin-method', 'code');
  if (saved) em.value = saved;

  function domainOf(v){ return (v.split('@')[1] || '').toLowerCase(); }
  function checkTypo(){
    var d = domainOf(em.value.trim()); hint.classList.remove('bad');
    if (TYPO[d]) { var fixd = em.value.trim().split('@')[0] + '@' + TYPO[d]; hint.innerHTML = 'Did you mean <button type="button" data-fix="' + fixd.replace(/"/g, '') + '">' + fixd.replace(/[<>&"]/g, '') + '</button>?'; return true; }
    hint.textContent = ''; return false;
  }
  em.addEventListener('input', function(){ em.removeAttribute('aria-invalid'); clearTimeout(em._t); em._t = setTimeout(checkTypo, 350); });
  hint.addEventListener('click', function(e){ var b = e.target.closest('button[data-fix]'); if (b) { em.value = b.dataset.fix; hint.textContent = ''; em.focus(); } });

  function toStep2(){
    var v = em.value.trim(), d = domainOf(v), user = v.split('@')[0];
    $('siMail').textContent = v;
    $('siOrg').textContent = FREE.indexOf(d) > -1 ? 'Personal email' : 'Signing in for ' + d;
    $('siAv').textContent = (user.replace(/[^a-z]/gi, '').slice(0, 2) || 'L').toUpperCase();
    $('siTitle').textContent = 'Choose how to sign in'; $('siSub').textContent = 'Pick the option that suits you. You can switch any time.';
    s1.hidden = true; s2.hidden = false; step = 2;
    var r = document.querySelector('input[name="m"][value="' + lastM + '"]'); if (r) r.checked = true; method();
    if (gsap && !reduce) gsap.from('#siS2 > *', { y: 14, opacity: 0, duration: 0.6, ease: 'expo.out', stagger: 0.05 });
    var c = document.querySelector('input[name="m"]:checked'); if (c) c.focus();
  }
  function toStep1(){ s2.hidden = true; s1.hidden = false; step = 1; $('siTitle').textContent = 'Sign in to Laboze'; $('siSub').textContent = 'Use your work email. We will send you a code, no password needed.'; $('siErr').textContent = ''; em.focus(); }
  $('siWho').addEventListener('click', toStep1);

  function method(){
    var m = document.querySelector('input[name="m"]:checked').value;
    $('siPwBox').hidden = m !== 'pw';
    $('siGo2').firstChild.textContent = m === 'pw' ? 'Sign in ' : 'Send code ';
    $('siErr').textContent = '';
    if (m === 'pw') setTimeout(function(){ $('siPw').focus(); }, 30);
  }
  Array.prototype.forEach.call(document.querySelectorAll('input[name="m"]'), function(r){ r.addEventListener('change', method); });
  $('siEye').addEventListener('click', function(){ var i = $('siPw'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; this.setAttribute('aria-pressed', on); this.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); i.focus(); });
  ['keydown', 'keyup'].forEach(function(ev){ $('siPw').addEventListener(ev, function(e){ if (e.getModifierState) $('siCaps').hidden = !e.getModifierState('CapsLock'); }); });

  $('siF').addEventListener('submit', function(e){
    e.preventDefault();
    if (step === 1) {
      var v = em.value.trim();
      if (!EM.test(v)) { em.setAttribute('aria-invalid', 'true'); hint.classList.add('bad'); hint.textContent = v ? 'That email does not look complete.' : 'Enter your work email to continue.'; em.focus(); return; }
      if (checkTypo()) { hint.insertAdjacentHTML('beforeend', ' Or press Continue again to keep it.'); if (!em._warned) { em._warned = true; return; } }
      var b = $('siGo'); b.setAttribute('aria-busy', 'true');
      setTimeout(function(){ b.removeAttribute('aria-busy'); toStep2(); }, reduce ? 0 : 450);
      return;
    }
    var m = document.querySelector('input[name="m"]:checked').value, v2 = em.value.trim();
    if ($('siRem').checked) put('lz-signin-email', v2); else { try { localStorage.removeItem('lz-signin-email'); } catch (x) {} }
    put('lz-signin-method', m);
    if (m === 'pw') {
      if (!$('siPw').value) { $('siErr').textContent = 'Enter your password.'; $('siPw').focus(); return; }
      $('siPw').value = '';
      $('siErr').innerHTML = 'Password sign-in starts when accounts are connected. For now, choose <b>Email me a code</b>.';
      return;
    }
    var b2 = $('siGo2'); b2.setAttribute('aria-busy', 'true');
    sput('lz-otp', { email: v2, purpose: 'signin' }); try { sessionStorage.removeItem('lz-otp-demo'); } catch (x) {}
    var sc = S(); if (sc) sc.pulse();
    setTimeout(function(){ location.href = 'enterotp.html?for=signin'; }, reduce ? 0 : 500);
  });

  var dev = $('siDev');
  dev.textContent = 'Your email is only used to sign you in.';
  if (window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) {
    PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(function(ok){ if (ok) dev.textContent = 'This device supports passkeys. Passkey sign-in comes when accounts go live.'; }).catch(function(){});
  }

  (function shader(){
    var cv = $('siShader'), gl = cv && (cv.getContext('webgl', { antialias: false, premultipliedAlpha: false }) || cv.getContext('experimental-webgl'));
    if (!gl) { if (cv) cv.parentNode.style.background = 'radial-gradient(circle at 30% 30%,#4b1670,#07040c 60%),radial-gradient(circle at 80% 80%,#7a2a0c,transparent 50%)'; return; }
    var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    var fs = [
      'precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;',
      'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
      'float fbm(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*n(p);p=R*p*2.02;a*=.5;}return v;}',
      'void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/r.y;',
      'vec2 q=vec2(fbm(p*1.4+vec2(0.,t*.05)),fbm(p*1.4+vec2(5.2,1.3)-t*.04));',
      'vec2 w=vec2(fbm(p*1.6+2.2*q+vec2(1.7,9.2)+t*.03+m*.4),fbm(p*1.6+2.2*q+vec2(8.3,2.8)-t*.035));',
      'float f=fbm(p*1.5+2.6*w);',
      'vec3 deep=vec3(.027,.016,.047),pur=vec3(.44,.094,.63),lil=vec3(.77,.55,1.),org=vec3(.97,.38,.09);',
      'vec3 c=mix(deep,pur,smoothstep(.25,.75,f));c=mix(c,org,smoothstep(.42,.9,w.x*f*1.9)*.85);c=mix(c,lil,pow(smoothstep(.62,.98,f),3.)*.55);',
      'float streak=smoothstep(.02,0.,abs(p.y+.35*sin(p.x*1.3+t*.15)-.1*f))*.25;c+=streak*vec3(1.,.8,.95);',
      'c*=.55+.6*smoothstep(1.3,.1,length(p-vec2(.15,.15)));',
      'c+= (h(gl_FragCoord.xy+t)-.5)*.035;',
      'gl_FragColor=vec4(c,1.);}'
    ].join('\n');
    function sh(type, src){ var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm');
    var dpr = Math.min(devicePixelRatio || 1, 1.25), mx = 0, my = 0, tx = 0, ty = 0, vis = true, art = cv.parentNode;
    function size(){ var w = art.clientWidth, h = art.clientHeight; cv.width = w * dpr; cv.height = h * dpr; gl.viewport(0, 0, cv.width, cv.height); }
    size(); addEventListener('resize', size);
    art.addEventListener('pointermove', function(e){ var r = art.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; }).observe(art);
    var cards = document.querySelectorAll('.si-card'), t0 = performance.now();
    (function loop(now){
      requestAnimationFrame(loop); if (!vis) return;
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, reduce ? 12 : (now - t0) / 1000); gl.uniform2f(uM, mx, -my);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reduce) Array.prototype.forEach.call(cards, function(c, i){ var k = (i + 1) * 8; c.style.transform = 'translate3d(' + (mx * k).toFixed(1) + 'px,' + (my * k).toFixed(1) + 'px,0)'; });
    })(performance.now());
  })();

  if (gsap && !reduce) {
    gsap.from('.si-big', { y: 50, opacity: 0, duration: 1.4, ease: 'expo.out', delay: 0.2 });
    gsap.from('.si-card', { y: 30, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, delay: 0.5 });
    gsap.from('.si-box > *', { y: 20, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05, delay: 0.3 });
  }
  setTimeout(function(){ if (matchMedia('(pointer: fine)').matches) em.focus({ preventScroll: true }); }, 700);
})();
