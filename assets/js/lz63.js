(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = !!LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('fxToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  function vt(fn){ if (document.startViewTransition && !reduce) document.startViewTransition(fn); else fn(); }
  var PROD = []; try { PROD = JSON.parse($('prodData').textContent); } catch (e) {}
  var BY = {}; PROD.forEach(function(p){ BY[p.code] = p; });
  var ATT = {
    'BZDS-502': { job: 'shake', size: 's', heat: 0, digi: 1, duty: 'daily' }, 'BZSS-501': { job: 'shake', size: 's', heat: 0, digi: 1, duty: 'long' },
    'BZDTS-501': { job: 'shake', size: 'l', heat: 1, digi: 1, duty: 'long' }, 'BZSK-501': { job: 'shake', size: 'm', heat: 0, digi: 1, duty: 'daily' },
    'BZHMS-501': { job: 'stir', size: 'l', heat: 1, digi: 0, duty: 'daily' }, 'BZLM-501': { job: 'stir', size: 'm', heat: 0, digi: 1, duty: 'long' },
    'BZHS-601': { job: 'stir', size: 's', heat: 1, digi: 1, duty: 'daily' }, 'BZMS-501': { job: 'stir', size: 'm', heat: 0, digi: 0, duty: 'occ' },
    'BZUC-603': { job: 'clean', size: 's', heat: 0, digi: 1, duty: 'daily' }, 'BZUM-501': { job: 'clean', size: 's', heat: 0, digi: 0, duty: 'occ' },
    'BZMU-501': { job: 'clean', size: 's', heat: 1, digi: 1, duty: 'daily' }, 'BZMTU-501': { job: 'clean', size: 'l', heat: 1, digi: 1, duty: 'long' }
  };
  var Q = [
    { k: 'job', t: 'Job', q: 'What do you need <em class="s">to do?</em>', h: 'Pick the closest. You can change it any time.', o: [['shake', 'Mix or shake samples', 'Flasks, plates, tubes, cultures'], ['stir', 'Stir liquids', 'Solutions, media, buffers'], ['clean', 'Clean or degas', 'Glassware, parts, tools, solvents']] },
    { k: 'size', t: 'Load', q: 'How much <em class="s">at a time?</em>', h: 'Think of the largest load in a normal day.', o: [['s', 'Small', 'Up to about 1 litre'], ['m', 'Medium', 'About 1 to 10 litres'], ['l', 'Large', 'More than 10 litres']] },
    { k: 'heat', t: 'Heat', q: 'Do you need <em class="s">heat?</em>', h: 'Heating or temperature control during the run.', o: [['yes', 'Yes', 'Heating or a set temperature'], ['no', 'No', 'Room temperature is fine'], ['any', 'Not sure', 'Show both']] },
    { k: 'digi', t: 'Controls', q: 'How do you like <em class="s">to set it?</em>', h: 'Displays help you repeat the same run.', o: [['digi', 'Digital display', 'Exact speed, time or temperature'], ['knob', 'Simple controls', 'Quick dials, easy for anyone'], ['any', 'No preference', 'Show both']] },
    { k: 'duty', t: 'Use', q: 'How often will <em class="s">it run?</em>', h: 'Helps weigh duty cycle and robustness.', o: [['occ', 'Now and then', 'A few times a week'], ['daily', 'Every day', 'Most shifts'], ['long', 'Long runs', 'Overnight or continuous']] }
  ];
  var LAB = { job: { shake: 'Shake', stir: 'Stir', clean: 'Clean' }, size: { s: 'Small', m: 'Medium', l: 'Large' }, heat: { yes: 'Heat', no: 'No heat', any: 'Heat: either' }, digi: { digi: 'Digital', knob: 'Simple', any: 'Controls: either' }, duty: { occ: 'Occasional', daily: 'Daily', long: 'Long runs' } };
  var W = { job: 40, size: 25, heat: 15, digi: 10, duty: 10 };
  var PRE = [['Cultures in flasks, overnight', { job: 'shake', size: 'm', heat: 'any', digi: 'digi', duty: 'long' }], ['Warm buffer prep', { job: 'stir', size: 's', heat: 'yes', digi: 'digi', duty: 'daily' }], ['Glassware cleaning', { job: 'clean', size: 's', heat: 'any', digi: 'any', duty: 'daily' }], ['Gel staining', { job: 'shake', size: 's', heat: 'no', digi: 'digi', duty: 'daily' }], ['Large parts washing line', { job: 'clean', size: 'l', heat: 'yes', digi: 'digi', duty: 'long' }]];
  var A = get('lz-finder', {}); if (!A || typeof A !== 'object') A = {};
  Object.keys(A).forEach(function(k){ var q = Q.filter(function(x){ return x.k === k; })[0]; if (!q || !q.o.some(function(o){ return o[0] === A[k]; })) delete A[k]; });
  var step = 0; while (step < Q.length && A[Q[step].k]) step++; if (step >= Q.length) step = Q.length;

  var SZ = { s: 0, m: 1, l: 2 }, DU = { occ: 0, daily: 1, long: 2 };
  function score(code){
    var a = ATT[code], got = 0, max = 0, why = [];
    if (A.job) { max += W.job; if (a.job === A.job) { got += W.job; why.push([1, 'Made to ' + LAB.job[A.job].toLowerCase()]); } else return { p: 0, why: [[0, 'Built to ' + LAB.job[a.job].toLowerCase() + ', not ' + LAB.job[A.job].toLowerCase()]], out: true }; }
    if (A.size) { max += W.size; var d = Math.abs(SZ[a.size] - SZ[A.size]); got += [25, 12, 0][d]; why.push([d === 0 ? 1 : d === 1 ? 0.5 : 0, d === 0 ? 'Right size for ' + LAB.size[A.size].toLowerCase() + ' loads' : 'Sized for ' + LAB.size[a.size].toLowerCase() + ' loads']); }
    if (A.heat) { max += W.heat; if (A.heat === 'any') { got += 10; } else { var hk = (A.heat === 'yes') === !!a.heat; got += hk ? 15 : 0; why.push([hk ? 1 : 0, a.heat ? 'Heating or temperature control' : 'Room temperature only']); } }
    if (A.digi) { max += W.digi; if (A.digi === 'any') got += 7; else { var dk = (A.digi === 'digi') === !!a.digi; got += dk ? 10 : 2; why.push([dk ? 1 : 0, a.digi ? 'Digital display' : 'Simple controls']); } }
    if (A.duty) { max += W.duty; var u = DU[a.duty] - DU[A.duty]; got += u >= 0 ? 10 : u === -1 ? 5 : 0; why.push([u >= 0 ? 1 : 0.5, u >= 0 ? 'Suited to ' + LAB.duty[A.duty].toLowerCase() + ' use' : 'Lighter duty than you need']); }
    return { p: max ? Math.round(got / max * 100) : null, why: why, out: false };
  }
  function ranked(){ return PROD.map(function(p, i){ var s = score(p.code); return { p: p, s: s, i: i }; }).sort(function(a, b){ return (b.s.p || 0) - (a.s.p || 0) || a.i - b.i; }); }

  var list = $('fxList'), rows = {};
  PROD.forEach(function(p){
    var li = document.createElement('li'); li.className = 'fx-r'; li.dataset.c = p.code; li.style.setProperty('--i', list.children.length);
    li.innerHTML = '<span class="fx-rank"></span><span class="fx-im"><img src="' + esc(p.img) + '" alt="" loading="lazy"></span><div class="fx-rb"><b>' + esc(p.name) + '</b><small>' + esc(p.code) + '</small><span class="fx-why"></span></div><div class="fx-sc"><span class="fx-pc">—</span><span class="fx-bar"><i></i></span></div>';
    list.appendChild(li); rows[p.code] = li;
  });
  function rankList(){
    var R = ranked(), first = {};
    if (!reduce) Object.keys(rows).forEach(function(c){ first[c] = rows[c].getBoundingClientRect().top; });
    R.forEach(function(r, k){
      var li = rows[r.p.code]; list.appendChild(li);
      var p = r.s.p, out = r.s.out;
      li.classList.toggle('out', !!out || (p != null && p < 40)); li.classList.toggle('top', k === 0 && p != null && !out);
      li.querySelector('.fx-rank').textContent = String(k + 1).padStart(2, '0');
      li.querySelector('.fx-pc').textContent = p == null ? '—' : out ? '0%' : p + '%';
      li.querySelector('.fx-bar i').style.width = (p == null ? 0 : out ? 0 : p) + '%';
      li.querySelector('.fx-why').innerHTML = r.s.why.slice(0, 3).map(function(w){ return '<i class="' + (w[0] === 1 ? 'y' : w[0] ? 'm' : 'n') + '">' + esc(w[1]) + '</i>'; }).join('');
      li.setAttribute('aria-label', (k + 1) + '. ' + r.p.name + (p == null ? '' : ', ' + (out ? 0 : p) + ' percent match'));
    });
    if (!reduce) Object.keys(rows).forEach(function(c){ var li = rows[c], dy = first[c] - li.getBoundingClientRect().top; if (dy) li.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
    var top = R[0]; $('fxLead').textContent = A.job ? (top.s.p != null ? 'Top match · ' + top.p.name : 'All 12 instruments') : 'All 12 instruments';
  }
  function qcard(){
    var el = $('fxQ');
    if (step >= Q.length) { el.innerHTML = '<div class="fx-done"><p class="mono">All five answered</p><h2 class="fx-h">Your match <em class="s">is ready.</em></h2><p class="fx-help">Change any answer below and the ranking updates instantly.</p><div class="fx-dn"><a class="fx-a fx-pri" href="#result">See the result</a><button type="button" class="fx-a" id="fxRestart">Start over</button></div></div>'; return; }
    var q = Q[step];
    el.innerHTML = '<div class="fx-qh"><p class="mono">Question ' + (step + 1) + ' of ' + Q.length + '</p><div class="fx-dots">' + Q.map(function(x, i){ return '<i class="' + (A[x.k] ? 'd' : '') + (i === step ? ' c' : '') + '"></i>'; }).join('') + '</div></div><h2 class="fx-h" style="view-transition-name:fxh">' + q.q + '</h2><p class="fx-help">' + q.h + '</p><div class="fx-opts" role="radiogroup" aria-label="' + q.t + '">' + q.o.map(function(o, i){ return '<button type="button" class="fx-o" role="radio" aria-checked="' + (A[q.k] === o[0]) + '" data-v="' + o[0] + '"><kbd>' + (i + 1) + '</kbd><span><b>' + o[1] + '</b><small>' + o[2] + '</small></span></button>'; }).join('') + '</div>' + (step ? '<button type="button" class="fx-back" id="fxBack">← Back</button>' : '');
  }
  function chips(){
    $('fxAns').innerHTML = Q.map(function(q, i){ var v = A[q.k]; return '<button type="button" class="fx-ch' + (v ? ' on' : '') + (i === step ? ' fx-cur' : '') + '" data-i="' + i + '"><span>' + q.t + '</span><b>' + (v ? LAB[q.k][v] : '—') + '</b></button>'; }).join('');
  }
  function win(){
    var sec = $('result'), done = Q.every(function(q){ return A[q.k]; }); sec.hidden = !done; if (!done) return;
    var R = ranked().filter(function(r){ return !r.s.out && r.s.p >= 40; }), t = R[0]; if (!t) { sec.hidden = true; return; }
    var alt = R.slice(1, 3), p = t.p;
    $('fxWin').innerHTML = '<div class="fx-wg"><div class="fx-wi"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '"><span class="fx-badge">' + t.s.p + '% match</span></div><div><p class="mono fx-k">Your best match</p><h2 class="fx-wn">' + esc(p.name) + '</h2><p class="fx-wc2">' + esc(p.code) + '</p><ul class="fx-wy">' + t.s.why.map(function(w){ return '<li class="' + (w[0] === 1 ? 'y' : w[0] ? 'm' : 'n') + '">' + esc(w[1]) + '</li>'; }).join('') + '</ul><dl class="fx-sp">' + p.spec.map(function(s){ return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl><div class="fx-wa"><button type="button" class="fx-a fx-pri" id="fxAdd">Add to enquiry</button><button type="button" class="fx-a" id="fxCmp">Compare top ' + Math.min(3, R.length) + '</button><a class="fx-a" href="showroom.html?c=' + encodeURIComponent(p.code) + '">View in showroom</a><a class="fx-a" href="demo.html">Book a demo</a></div></div></div>' + (alt.length ? '<div class="fx-alt"><p class="mono">Also worth a look</p><div>' + alt.map(function(r){ return '<a href="description.html?c=' + encodeURIComponent(r.p.code) + '"><img src="' + esc(r.p.img) + '" alt=""><span><b>' + esc(r.p.name) + '</b><small>' + r.s.p + '% match · ' + esc(r.p.code) + '</small></span></a>'; }).join('') + '</div></div>' : '');
    $('fxAdd').onclick = function(){ var l = get('lz-enquiry', []); if (!Array.isArray(l)) l = []; if (l.indexOf(p.code) < 0) { l.push(p.code); put('lz-enquiry', l); } var c = $('enqCount'); if (c) { c.textContent = l.length; c.hidden = false; } toast(p.name + ' added to your enquiry'); };
    $('fxCmp').onclick = function(){ put('lz-compare', R.slice(0, 3).map(function(r){ return r.p.code; })); location.href = 'compare.html'; };
  }
  function all(){ qcard(); chips(); rankList(); win(); }
  function pick(v){ A[Q[step].k] = v; put('lz-finder', A); var s = window.LZ4 && window.LZ4.scene; if (s && s.pulse && !reduce) s.pulse(); var nx = step + 1; while (nx < Q.length && A[Q[nx].k]) nx++; setTimeout(function(){ vt(function(){ step = nx; qcard(); chips(); }); rankList(); win(); var f = $('fxQ').querySelector('.fx-o') || $('fxQ').querySelector('a,button'); if (f) f.focus({ preventScroll: true }); }, reduce ? 0 : 220); }
  $('fxQ').addEventListener('click', function(e){
    var b = e.target.closest('.fx-o'); if (b) { [].forEach.call(this.querySelectorAll('.fx-o'), function(x){ x.setAttribute('aria-checked', x === b); }); pick(b.dataset.v); return; }
    if (e.target.closest('#fxBack')) { vt(function(){ step = Math.max(0, step - 1); qcard(); chips(); }); return; }
    if (e.target.closest('#fxRestart')) { A = {}; put('lz-finder', A); vt(function(){ step = 0; all(); }); return; }
    var r = e.target.closest('a[href="#result"]'); if (r) { e.preventDefault(); var y = $('result'); if (LZ.lenis) LZ.lenis.scrollTo(y, { offset: -80, duration: reduce ? 0 : 1.2 }); else y.scrollIntoView(); }
  });
  $('fxAns').addEventListener('click', function(e){ var b = e.target.closest('.fx-ch'); if (!b) return; vt(function(){ step = +b.dataset.i; qcard(); chips(); }); var f = $('fxQ').querySelector('.fx-o[aria-checked="true"]') || $('fxQ').querySelector('.fx-o'); if (f) f.focus({ preventScroll: true }); });
  addEventListener('keydown', function(e){
    if (step >= Q.length || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    var r = $('finder').getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    var n = parseInt(e.key, 10); if (n >= 1 && n <= Q[step].o.length) { var b = $('fxQ').querySelectorAll('.fx-o')[n - 1]; if (b) b.click(); }
  });
  $('fxPre').innerHTML = PRE.map(function(p, i){ return '<button type="button" data-p="' + i + '">' + p[0] + '</button>'; }).join('');
  $('fxPre').addEventListener('click', function(e){ var b = e.target.closest('[data-p]'); if (!b) return; A = Object.assign({}, PRE[+b.dataset.p][1]); put('lz-finder', A); vt(function(){ step = Q.length; qcard(); chips(); }); rankList(); win(); toast('Answers filled in · ' + PRE[+b.dataset.p][0]); });
  $('fxW').innerHTML = Q.map(function(q){ return '<div class="fx-wt"><div class="fx-wh"><b>' + q.t + '</b><span>' + W[q.k] + ' pts</span></div><span class="fx-wb"><i style="width:' + W[q.k] / 40 * 100 + '%"></i></span><p>' + { job: 'The instrument must be built for the job. A shaker never ranks for stirring.', size: 'Full points for the right size, half for one size away.', heat: 'Heating must match when you ask for it, or ask for none.', digi: 'Displays help repeat a run; simple controls are quicker to learn.', duty: 'Rated for your amount of use, or more.' }[q.k] + '</p></div>'; }).join('');
  all();
  if (gsap && !reduce) { gsap.from('.fx-t span, .fx-t em, .fx-sub', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: 0.15 }); }
})();
