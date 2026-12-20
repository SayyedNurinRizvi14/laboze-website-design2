(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('fdToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  var PROD = []; try { PROD = JSON.parse($('prodData').textContent); } catch (e) {}
  var BY = {}; PROD.forEach(function(p){ BY[p.code] = p; });
  var ATT = {
    'BZDS-502': { job: 'shake', size: 's', heat: 0, digi: 1, duty: 'daily' },
    'BZSS-501': { job: 'shake', size: 's', heat: 0, digi: 1, duty: 'long' },
    'BZDTS-501': { job: 'shake', size: 'l', heat: 1, digi: 1, duty: 'long' },
    'BZSK-501': { job: 'shake', size: 'm', heat: 0, digi: 1, duty: 'daily' },
    'BZHMS-501': { job: 'stir', size: 'l', heat: 1, digi: 0, duty: 'daily' },
    'BZLM-501': { job: 'stir', size: 'm', heat: 0, digi: 1, duty: 'long' },
    'BZHS-601': { job: 'stir', size: 's', heat: 1, digi: 1, duty: 'daily' },
    'BZMS-501': { job: 'stir', size: 'm', heat: 0, digi: 0, duty: 'occ' },
    'BZUC-603': { job: 'clean', size: 's', heat: 0, digi: 1, duty: 'daily' },
    'BZUM-501': { job: 'clean', size: 's', heat: 0, digi: 0, duty: 'occ' },
    'BZMU-501': { job: 'clean', size: 's', heat: 1, digi: 1, duty: 'daily' },
    'BZMTU-501': { job: 'clean', size: 'l', heat: 1, digi: 1, duty: 'long' }
  };
  var I = {
    shake: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="24" width="28" height="8" rx="2"/><path d="M12 24v-6h16v6M4 16c2-2 4-2 6 0M30 16c2-2 4-2 6 0"/></svg>',
    stir: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 6h12M16 6v10l-6 14a3 3 0 0 0 3 4h14a3 3 0 0 0 3-4l-6-14V6"/><ellipse cx="20" cy="28" rx="4" ry="1.4"/></svg>',
    clean: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="14" width="28" height="18" rx="3"/><path d="M10 20c2-2 4 2 6 0s4 2 6 0 4 2 6 0M14 8c0 2 2 2 2 4M20 6c0 2 2 2 2 4M26 8c0 2 2 2 2 4"/></svg>',
    s: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M16 12h8v18a4 4 0 0 1-8 0z"/></svg>',
    m: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 8h10M17 8v8l-7 14a3 3 0 0 0 3 4h14a3 3 0 0 0 3-4l-7-14V8"/></svg>',
    l: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="10" width="28" height="22" rx="3"/><path d="M6 16h28"/></svg>',
    yes: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 6v18M14 30a6 6 0 1 0 12 0 6 6 0 0 0-12 0z"/><path d="M26 10h4M26 15h4"/></svg>',
    no: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="20" cy="20" r="12"/><path d="M11 29l18-18"/></svg>',
    digi: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="10" width="28" height="20" rx="3"/><path d="M12 22h4M20 16v8M26 18h4"/></svg>',
    knob: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="20" cy="20" r="11"/><path d="M20 20l5-6"/></svg>',
    any: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="14" cy="20" r="2"/><circle cx="20" cy="20" r="2"/><circle cx="26" cy="20" r="2"/></svg>',
    occ: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="8" y="10" width="24" height="22" rx="3"/><path d="M8 16h24M14 6v6M26 6v6"/><circle cx="16" cy="24" r="1.5"/></svg>',
    daily: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="20" cy="20" r="12"/><path d="M20 12v8l5 3"/></svg>',
    long: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 20c0-6 5-8 8-4s8 8 12 4 0-10-4-8M8 20c0 6 5 8 8 4"/></svg>'
  };
  var Q = [
    { k: 'job', q: 'What do you need <em class="s">to do?</em>', h: 'Pick the closest. You can change it later.', o: [['shake', 'Mix or shake samples', 'Flasks, plates, tubes, cultures'], ['stir', 'Stir liquids', 'Solutions, media, buffers'], ['clean', 'Clean glassware and parts', 'Pipettes, slides, small parts']] },
    { k: 'size', q: 'How much <em class="s">at a time?</em>', h: 'Think of the largest load in a normal day.', o: [['s', 'Small', 'Up to about 1 litre'], ['m', 'Medium', 'About 1 to 10 litres'], ['l', 'Large', 'More than 10 litres']] },
    { k: 'heat', q: 'Do you need <em class="s">heat?</em>', h: 'Heating or temperature control during the run.', o: [['yes', 'Yes', 'Heating or set temperature'], ['no', 'No', 'Room temperature is fine'], ['any', 'Not sure', 'Show both']] },
    { k: 'digi', q: 'How do you like <em class="s">to set it?</em>', h: 'Displays help repeat the same run every time.', o: [['digi', 'Digital display', 'Exact speed, time or temperature'], ['knob', 'Simple controls', 'Quick dials, easy for anyone'], ['any', 'Either', 'No preference']] },
    { k: 'duty', q: 'How often will <em class="s">it run?</em>', h: 'Helps us weigh duty cycle and robustness.', o: [['occ', 'Now and then', 'A few times a week'], ['daily', 'Every day', 'Most shifts'], ['long', 'Long runs', 'Overnight or continuous']] }
  ];
  var A = get('lz-finder', {}), step = -1;
  var bar = $('fdBar'), intro = $('fdIntro'), qEl = $('fdQ'), res = $('fdRes');

  var strip = PROD.map(function(p){ return '<span><img src="' + esc(p.img) + '" alt="" loading="lazy"></span>'; }).join('');
  $('fdStrip').innerHTML = '<div>' + strip + strip + '</div>';

  function anim(el){ if (gsap && !reduce) gsap.from(el.children, { y: 30, opacity: 0, duration: 0.7, ease: 'expo.out', stagger: 0.06 }); }
  function show(n){
    step = n; intro.hidden = n !== -1; qEl.hidden = n < 0 || n >= Q.length; res.hidden = n < Q.length;
    bar.style.width = (n < 0 ? 0 : Math.min(1, n / Q.length) * 100) + '%';
    if (n >= 0 && n < Q.length) {
      var q = Q[n];
      qEl.innerHTML = '<div class="fd-qh"><div><p class="mono fd-qn">Question ' + (n + 1) + ' of ' + Q.length + '</p><h2 class="fd-h">' + q.q + '</h2><p class="fd-help">' + q.h + '</p></div></div><div class="fd-opts" style="--n:' + q.o.length + '" role="group" aria-label="Choices">' + q.o.map(function(o, i){ return '<button type="button" class="fd-o" data-v="' + o[0] + '" aria-pressed="' + (A[q.k] === o[0]) + '"><kbd>' + (i + 1) + '</kbd>' + I[o[0]] + '<b>' + o[1] + '</b><span>' + o[2] + '</span></button>'; }).join('') + '</div><div class="fd-nav"><button type="button" class="fd-a" id="fdBack">Back</button><p>Press 1, 2 or 3 to choose</p></div>';
      anim(qEl); var f = qEl.querySelector('.fd-o[aria-pressed="true"]') || qEl.querySelector('.fd-o'); f.focus({ preventScroll: true });
    }
    if (n >= Q.length) result();
    if (LZ.lenis) LZ.lenis.scrollTo(0, { duration: 0.8 });
  }
  qEl.addEventListener('click', function(e){
    if (e.target.closest('#fdBack')) { show(step - 1); return; }
    var b = e.target.closest('.fd-o'); if (!b) return;
    A[Q[step].k] = b.dataset.v; put('lz-finder', A);
    [].forEach.call(qEl.querySelectorAll('.fd-o'), function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    var s = window.LZ4 && window.LZ4.scene; if (s && s.pulse && !reduce) s.pulse();
    setTimeout(function(){ show(step + 1); }, reduce ? 0 : 320);
  });
  addEventListener('keydown', function(e){
    if (step < 0 || step >= Q.length || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    var n = parseInt(e.key, 10); if (n >= 1 && n <= Q[step].o.length) { var b = qEl.querySelectorAll('.fd-o')[n - 1]; if (b) b.click(); }
    if (e.key === 'Backspace' || e.key === 'ArrowLeft') { e.preventDefault(); show(step - 1); }
  });
  $('fdStart').addEventListener('click', function(){ show(0); });

  var SZ = { s: 0, m: 1, l: 2 }, DU = { occ: 0, daily: 1, long: 2 };
  function score(code){
    var a = ATT[code], s = 0, why = [];
    if (a.job === A.job) { s += 40; } else return { s: 0, why: [] };
    var d = Math.abs(SZ[a.size] - SZ[A.size]); s += [25, 12, 0][d]; why.push([d === 0, d === 0 ? 'Right size for ' + { s: 'small', m: 'medium', l: 'large' }[A.size] + ' loads' : 'Sized for ' + { s: 'smaller', m: 'medium', l: 'larger' }[a.size] + ' loads']);
    if (A.heat === 'any') s += 10; else { var hk = (A.heat === 'yes') === !!a.heat; s += hk ? 15 : 0; why.push([hk, a.heat ? 'Has heating or temperature control' : 'No heating, runs at room temperature']); }
    if (A.digi === 'any') s += 7; else { var dk = (A.digi === 'digi') === !!a.digi; s += dk ? 10 : 2; why.push([dk, a.digi ? 'Digital display for repeatable runs' : 'Simple controls, quick to learn']); }
    var u = DU[a.duty] - DU[A.duty]; s += u >= 0 ? 10 : u === -1 ? 5 : 0; why.push([u >= 0, u >= 0 ? 'Suited to ' + { occ: 'occasional use', daily: 'daily use', long: 'long runs' }[A.duty] : 'Better for lighter duty than you need']);
    return { s: s, why: why };
  }
  function ring(p){ var C = 2 * Math.PI * 16; return '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="4"/><circle cx="20" cy="20" r="16" fill="none" stroke="url(#fdg)" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + (C * (1 - p / 100)) + '" transform="rotate(-90 20 20)"/><defs><linearGradient id="fdg"><stop offset="0" stop-color="#9b3dff"/><stop offset="1" stop-color="#ff6a20"/></linearGradient></defs></svg>'; }
  var OK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12l5 5 9-10"/></svg>', NO = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 7v6M12 17h.01"/></svg>';
  var top = null;
  function result(){
    var r = Object.keys(ATT).map(function(c){ var x = score(c); return { c: c, s: x.s, why: x.why }; }).filter(function(x){ return x.s > 0; }).sort(function(a, b){ return b.s - a.s; });
    top = r[0]; var p = BY[top.c];
    res.innerHTML = '<div class="fd-rg"><div class="fd-pic"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '"><div class="fd-score">' + ring(top.s) + '<div><b>' + top.s + '% match</b><span>Best fit</span></div></div></div><div><p class="mono fd-rk">Your best match</p><h1 class="fd-rn">' + esc(p.name) + '</h1><span class="fd-rc">' + esc(p.code) + '</span><ul class="fd-why">' + top.why.map(function(w){ return '<li' + (w[0] ? '' : ' class="no"') + '>' + (w[0] ? OK : NO) + '<span>' + w[1] + '</span></li>'; }).join('') + '</ul><div class="fd-spec">' + p.spec.map(function(s){ return '<div><span>' + esc(s[0]) + '</span><b>' + esc(s[1]) + '</b></div>'; }).join('') + '</div><div class="fd-ra"><button type="button" class="btn neon" id="fdAdd">Add to enquiry <span class="ic"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></button><a class="fd-a" href="description.html?c=' + p.code + '">Full details</a><a class="fd-a" href="resources.html?doc=' + p.code + '">Datasheet</a><a class="fd-a" href="demo.html?p=' + p.code + '">Book a demo</a><button type="button" class="fd-a" id="fdCmp">Compare top 3</button><button type="button" class="fd-a" id="fdAgain">Start again</button></div></div></div>' +
      (r.length > 1 ? '<div class="fd-alt"><h3>Also worth a look</h3><div class="fd-ag">' + r.slice(1, 4).map(function(x){ var q = BY[x.c]; return '<a class="fd-ac" href="description.html?c=' + q.code + '"><img src="' + esc(q.img) + '" alt=""><div><b>' + esc(q.name) + '</b><span>' + q.code + '</span></div><em>' + x.s + '%</em></a>'; }).join('') + '</div></div>' : '') +
      '<p class="fd-note">Matches are based on published specifications and your answers. A specialist can confirm the right model for your method.</p>';
    bar.style.width = '100%';
    if (gsap && !reduce) { gsap.from('.fd-pic', { scale: 0.92, opacity: 0, duration: 1, ease: 'expo.out' }); gsap.from('.fd-rg > div:last-child > *, .fd-ac', { y: 24, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05, delay: 0.15 }); }
    $('fdAdd').addEventListener('click', function(){ var l = get('lz-enquiry', []); if (l.indexOf(p.code) < 0) { l.push(p.code); put('lz-enquiry', l); } var c = $('enqCount'); if (c) { c.textContent = l.length; c.hidden = false; } toast(p.name + ' added to your enquiry'); });
    $('fdCmp').addEventListener('click', function(){ put('lz-compare', r.slice(0, 3).map(function(x){ return x.c; })); location.href = 'compare.html'; });
    $('fdAgain').addEventListener('click', function(){ A = {}; put('lz-finder', A); show(0); });
    try { history.replaceState(null, '', location.pathname + '?m=' + top.c); } catch (e) {}
  }
  if (A.job && A.size && A.heat && A.digi && A.duty && new URLSearchParams(location.search).get('m')) show(Q.length);
  if (gsap && !reduce) { gsap.from('.fd-t span, .fd-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.2 }); gsap.from('.fd-sub, .fd-cta, .fd-strip', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.45 }); }
})();
