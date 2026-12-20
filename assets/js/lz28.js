(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sput(k, v){ try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  if (!$('suF')) return;
  var EM = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var FREE = ['gmail.com', 'yahoo.com', 'yahoo.in', 'outlook.com', 'hotmail.com', 'live.com', 'icloud.com', 'rediffmail.com', 'proton.me', 'protonmail.com', 'aol.com', 'zoho.com'];
  var TYPO = { 'gmial.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'yahooo.com': 'yahoo.com', 'hotmial.com': 'hotmail.com', 'outlok.com': 'outlook.com', 'outlook.co': 'outlook.com' };
  var GR = ['linear-gradient(140deg,#7018a0,#c48bff)', 'linear-gradient(140deg,#f86018,#ffb48c)', 'linear-gradient(140deg,#4b1670,#f86018)', 'linear-gradient(140deg,#a33ad6,#ff7a3d)'];
  var nm = $('suName'), em = $('suEmail'), org = $('suOrg'), team = [], step = 1;
  function ini(s){ return (s || '').trim().split(/\s+/).map(function(w){ return w[0] || ''; }).join('').slice(0, 2).toUpperCase(); }
  function orgFromDomain(d){ if (!d || FREE.indexOf(d) > -1) return ''; var b = d.split('.')[0]; return b.charAt(0).toUpperCase() + b.slice(1); }
  function val(n){ var r = document.querySelector('input[name="' + n + '"]:checked'); return r ? r.value : ''; }
  function preview(){
    var name = nm.value.trim(), first = name.split(' ')[0], d = (em.value.split('@')[1] || '').toLowerCase(), o = org.value.trim() || orgFromDomain(d);
    $('wsAv').textContent = ini(name) || '?';
    $('wsHi').textContent = first ? 'Hello, ' + first + '.' : 'Hello there.';
    $('wsOrg').textContent = o || (d && FREE.indexOf(d) > -1 ? 'Personal workspace' : 'Your organisation');
    $('wsUrl').textContent = 'laboze.com/' + ((o || first || 'account').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'account');
    var role = val('role'), lab = val('lab'); $('wsRole').hidden = !role; $('wsRole').textContent = role;
    $('wsLab').hidden = !lab; $('wsLab').textContent = lab ? lab + ' lab · suggestions tuned for you' : '';
    $('wsTeam').innerHTML = (name ? '<span style="background:' + GR[0] + '">' + esc(ini(name)) + '</span>' : '') + team.map(function(t, i){ return '<span style="background:' + GR[(i + 1) % 4] + '">' + esc(t.slice(0, 2).toUpperCase()) + '</span>'; }).join('') + '<span class="ws-add">+</span>';
    var pts = [name, EM.test(em.value.trim()), o, role, lab, team.length].filter(Boolean).length, pct = Math.round(pts / 6 * 100);
    $('wsPct').textContent = pct + '%'; $('wsR').style.strokeDashoffset = 157 * (1 - pct / 100);
  }
  [nm, em, org].forEach(function(i){ i.addEventListener('input', function(){ i.removeAttribute('aria-invalid'); preview(); }); });
  em.addEventListener('blur', function(){ var d = (em.value.split('@')[1] || '').toLowerCase(), h = $('suHe'); h.classList.remove('bad'); if (TYPO[d]) { var f = em.value.split('@')[0] + '@' + TYPO[d]; h.innerHTML = 'Did you mean <button type="button" data-fix="' + esc(f) + '">' + esc(f) + '</button>?'; } else h.textContent = ''; });
  $('suHe').addEventListener('click', function(e){ var b = e.target.closest('button[data-fix]'); if (b) { em.value = b.dataset.fix; this.textContent = ''; preview(); } });
  document.addEventListener('change', function(e){ if (e.target.name === 'role' || e.target.name === 'lab') { preview(); var a = $('wsAv'); if (gsap && !reduce) gsap.fromTo(a, { scale: 0.85 }, { scale: 1, duration: 0.5, ease: 'back.out(2)' }); } });

  function addInv(v){ v = v.trim().replace(/,$/, ''); if (!v) return; if (!EM.test(v)) { $('suErr').textContent = 'That teammate email does not look right.'; return; } if (team.indexOf(v) < 0 && v !== em.value.trim() && team.length < 8) team.push(v); $('suInvIn').value = ''; $('suErr').textContent = ''; renderInv(); }
  function renderInv(){ Array.prototype.forEach.call(document.querySelectorAll('#suInv span'), function(s){ s.remove(); }); team.forEach(function(t, i){ var s = document.createElement('span'); s.innerHTML = esc(t) + '<button type="button" aria-label="Remove ' + esc(t) + '" data-i="' + i + '">&times;</button>'; $('suInv').insertBefore(s, $('suInvIn')); }); preview(); }
  $('suInvIn').addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addInv(this.value); } if (e.key === 'Backspace' && !this.value && team.length) { team.pop(); renderInv(); } });
  $('suInvIn').addEventListener('blur', function(){ if (this.value) addInv(this.value); });
  $('suInv').addEventListener('click', function(e){ var b = e.target.closest('button[data-i]'); if (b) { team.splice(+b.dataset.i, 1); renderInv(); } else $('suInvIn').focus(); });

  function go2(){
    step = 2; $('suS1').hidden = true; $('suS2').hidden = false; $('suBar').style.width = '100%'; $('suStepT').textContent = 'Step 2 of 2';
    $('suTitle').textContent = 'Tell us about your lab'; $('suSub').textContent = 'This helps us suggest the right instruments. You can change it later.';
    if (!org.value) org.value = orgFromDomain((em.value.split('@')[1] || '').toLowerCase());
    preview(); if (gsap && !reduce) gsap.from('#suS2 > *', { y: 14, opacity: 0, duration: 0.6, ease: 'expo.out', stagger: 0.03 }); org.focus();
  }
  $('suBack').addEventListener('click', function(){ step = 1; $('suS2').hidden = true; $('suS1').hidden = false; $('suBar').style.width = '50%'; $('suStepT').textContent = 'Step 1 of 2'; $('suTitle').textContent = 'Create your account'; $('suSub').textContent = 'Save lists, track requests and plan purchases with your team.'; nm.focus(); });

  $('suF').addEventListener('submit', function(e){
    e.preventDefault();
    if (step === 1) {
      var bad = null; $('suHn').textContent = ''; $('suHn').classList.remove('bad');
      if (nm.value.trim().length < 2) { bad = nm; $('suHn').textContent = 'Please enter your full name.'; $('suHn').classList.add('bad'); }
      if (!EM.test(em.value.trim())) { bad = bad || em; $('suHe').textContent = 'Please enter a valid work email.'; $('suHe').classList.add('bad'); }
      if (bad) { bad.setAttribute('aria-invalid', 'true'); bad.focus(); return; }
      go2(); return;
    }
    if (!$('suTerms').checked) { $('suErr').textContent = 'Please agree to the Terms and Privacy policy to continue.'; $('suTerms').focus(); return; }
    var b = $('suGo'); b.setAttribute('aria-busy', 'true');
    var pf = { name: nm.value.trim(), email: em.value.trim(), org: org.value.trim(), role: val('role'), lab: val('lab') };
    sput('lz-signup', { profile: pf, team: team, news: $('suNews').checked, at: Date.now() });
    sput('lz-otp', { email: pf.email, purpose: 'signup' }); try { sessionStorage.removeItem('lz-otp-demo'); } catch (x) {}
    var sc = S(); if (sc) sc.pulse();
    setTimeout(function(){ location.href = 'enterotp.html?for=signup'; }, reduce ? 0 : 500);
  });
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
      'vec3 c=mix(deep,pur,smoothstep(.25,.75,f));c=mix(c,org,smoothstep(.36,.82,w.x*f*1.9)*.95);c=mix(c,lil,pow(smoothstep(.62,.98,f),3.)*.55);',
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
    var cards = document.querySelectorAll('.ws'), t0 = performance.now();
    (function loop(now){
      requestAnimationFrame(loop); if (!vis) return;
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, reduce ? 12 : (now - t0) / 1000); gl.uniform2f(uM, mx, -my);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reduce) Array.prototype.forEach.call(cards, function(c, i){ c.style.setProperty('--ry', (-10 + mx * 16).toFixed(2) + 'deg'); c.style.setProperty('--rx', (6 - my * 10).toFixed(2) + 'deg'); });
    })(performance.now());
  })();


  preview();
  if (gsap && !reduce) { gsap.from('.ws', { y: 60, opacity: 0, duration: 1.4, ease: 'expo.out', delay: 0.3 }); gsap.from('.si-box > *', { y: 20, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05, delay: 0.2 }); }
  setTimeout(function(){ if (matchMedia('(pointer: fine)').matches) nm.focus({ preventScroll: true }); }, 700);
})();
