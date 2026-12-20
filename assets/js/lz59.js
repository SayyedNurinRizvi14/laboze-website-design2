(function(){
  var LZ = window.LZ || {}, reduce = !!LZ.reduce, gsap = window.gsap;
  function $(id){ return document.getElementById(id); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(t){ var e = $('pbToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  function uid(){ return 'p' + Math.random().toString(36).slice(2, 9); }
  var P = []; try { P = JSON.parse($('prodData').textContent); } catch (e) {}
  function prod(c){ return P.filter(function(p){ return p.code === c; })[0]; }
  function range(p, re){ if (!p) return null; for (var i = 0; i < p.spec.length; i++) if (re.test(p.spec[i][0])) { var m = p.spec[i][1].match(/(-?[\d.]+)\s*[–-]\s*(-?[\d.]+)/); if (m) return [+m[1], +m[2]]; } return null; }

  var A = {
    shake: { n: 'Shake', c: '#338ced', inst: ['BZSK-501', 'BZSS-501', 'BZDS-502', 'BZDTS-501'], f: ['rpm', 'min'] },
    stir: { n: 'Stir', c: '#e76624', inst: ['BZMS-501', 'BZLM-501', 'BZHMS-501', 'BZHS-601'], f: ['rpm', 'min'] },
    heat: { n: 'Heat & stir', c: '#00a888', inst: ['BZHS-601', 'BZHMS-501'], f: ['rpm', 'temp', 'min'] },
    sonic: { n: 'Sonicate', c: '#d28e05', inst: ['BZUC-603', 'BZUM-501', 'BZMU-501', 'BZMTU-501'], f: ['temp', 'min'] },
    wait: { n: 'Wait', c: '#9887ef', inst: [], f: ['min'] },
    manual: { n: 'Manual step', c: '#6d6676', inst: [], f: ['min'] }
  };
  var ORDER = ['shake', 'stir', 'heat', 'sonic', 'wait', 'manual'];
  var TPL = [
    { n: 'Dissolve a powder', s: [{ a: 'manual', t: 'Weigh the powder and add it to the solvent', min: 0 }, { a: 'stir', i: 'BZMS-501', rpm: 600, min: 15, t: 'Stir until fully dissolved' }, { a: 'manual', t: 'Check for undissolved particles', min: 0 }] },
    { n: 'Clean glassware', s: [{ a: 'sonic', i: 'BZUC-603', min: 5, t: 'Degas fresh cleaning solution' }, { a: 'manual', t: 'Load glassware into the basket, kept apart', min: 0 }, { a: 'sonic', i: 'BZUC-603', min: 10, t: 'Clean cycle' }, { a: 'manual', t: 'Rinse and leave to dry', min: 0 }] },
    { n: 'Gel staining', s: [{ a: 'shake', i: 'BZDS-502', rpm: 40, min: 30, t: 'Stain' }, { a: 'manual', t: 'Pour off stain, add destain', min: 0 }, { a: 'shake', i: 'BZDS-502', rpm: 40, min: 20, t: 'Destain' }] },
    { n: 'Warm mixing', s: [{ a: 'heat', i: 'BZHS-601', rpm: 400, temp: 40, min: 20, t: 'Warm and mix' }, { a: 'wait', min: 5, t: 'Let it settle' }] }
  ];
  function norm(st){ var a = A[st.a] ? st.a : 'manual', o = { id: uid(), a: a, i: A[a].inst.indexOf(st.i) >= 0 ? st.i : (A[a].inst[0] || ''), t: String(st.t || '').slice(0, 120), min: Math.max(0, Math.min(1440, +st.min || 0)) }; if (A[a].f.indexOf('rpm') >= 0) o.rpm = Math.max(0, Math.min(3000, +st.rpm || 0)); if (A[a].f.indexOf('temp') >= 0) o.temp = st.temp === '' || st.temp == null ? '' : Math.max(-20, Math.min(300, +st.temp)); return o; }
  var cur = { id: uid(), n: '', s: [] };
  function fresh(t){ cur = { id: uid(), n: t ? t.n : '', s: (t ? t.s : []).map(norm) }; $('pbName').value = cur.n; draw(); }

  $('pbTpl').insertAdjacentHTML('beforeend', TPL.map(function(t, i){ return '<button type="button" data-t="' + i + '">' + t.n + '</button>'; }).join(''));
  $('pbTpl').addEventListener('click', function(e){ var b = e.target.closest('[data-t]'); if (!b) return; fresh(TPL[+b.dataset.t]); toast('Template loaded · example settings'); var y = $('build'); if (LZ.lenis) LZ.lenis.scrollTo(y, { offset: -80, duration: reduce ? 0 : 1.2 }); else y.scrollIntoView(); });
  $('pbAdd').innerHTML = ORDER.map(function(k){ return '<button type="button" class="pb-chip" data-add="' + k + '"><i style="background:' + A[k].c + '"></i>' + A[k].n + '</button>'; }).join('');
  $('pbAdd').addEventListener('click', function(e){ var b = e.target.closest('[data-add]'); if (!b) return; var k = b.dataset.add; cur.s.push(norm({ a: k, rpm: k === 'shake' ? 120 : 500, temp: k === 'heat' ? 40 : '', min: k === 'manual' ? 0 : 10 })); draw(); var l = $('pbSteps').lastElementChild; if (l) { var f = l.querySelector('input[data-f="t"]'); if (f) f.focus({ preventScroll: false }); } });
  $('pbName').addEventListener('input', function(){ cur.n = this.value.slice(0, 60); });

  function checks(st){
    var p = prod(st.i), w = [];
    if (st.rpm != null && p) { var r = range(p, /speed/i); if (r) { if (st.rpm < r[0] || st.rpm > r[1]) w.push(['bad', 'Speed is outside this instrument’s range (' + r[0] + '–' + r[1] + ' rpm)']); else w.push(['ok', 'Speed within ' + r[0] + '–' + r[1] + ' rpm']); } else w.push(['info', 'Speed range not listed for this model, check the manual']); }
    if (st.temp !== '' && st.temp != null && p) { var t = range(p, /temp|heater/i); if (t) { if (st.temp < t[0] || st.temp > t[1]) w.push(['bad', 'Temperature is outside ' + t[0] + '–' + t[1] + ' °C']); else w.push(['ok', 'Temperature within ' + t[0] + '–' + t[1] + ' °C']); } else w.push(['info', 'Temperature range not listed for this model, check the manual']); }
    if (st.a === 'shake' && st.i === 'BZSS-501' && st.min > 1199) w.push(['bad', 'Longer than the 19 h 59 min timer range']);
    return w;
  }
  function fmt(min){ if (!min) return 'until done'; if (min < 1) return Math.max(1, Math.round(min * 60)) + ' s'; var h = Math.floor(min / 60), m = Math.round(min % 60); return h ? h + ' h' + (m ? ' ' + m + ' min' : '') : m + ' min'; }
  function stepHTML(st, i){
    var a = A[st.a], cks = checks(st);
    var inst = a.inst.length ? '<label class="pb-f"><span>Instrument</span><select data-f="i">' + a.inst.map(function(c){ var p = prod(c); return '<option value="' + c + '"' + (c === st.i ? ' selected' : '') + '>' + esc(p ? p.name : c) + ' · ' + c + '</option>'; }).join('') + '</select></label>' : '';
    var f = '';
    if (st.rpm != null) f += '<label class="pb-f pb-n"><span>Speed</span><span class="pb-u"><input type="number" inputmode="numeric" data-f="rpm" min="0" max="3000" step="10" value="' + st.rpm + '"><i>rpm</i></span></label>';
    if (st.temp != null) f += '<label class="pb-f pb-n"><span>Temperature</span><span class="pb-u"><input type="number" inputmode="decimal" data-f="temp" min="-20" max="300" step="1" value="' + st.temp + '" placeholder="off"><i>°C</i></span></label>';
    f += '<label class="pb-f pb-n"><span>Duration</span><span class="pb-u"><input type="number" inputmode="numeric" data-f="min" min="0" max="1440" step="1" value="' + st.min + '"><i>min</i></span></label>';
    return '<li class="pb-s" data-id="' + st.id + '" draggable="true" style="--c:' + a.c + ';view-transition-name:pbs-' + st.id + '"><div class="pb-sh"><span class="pb-num">' + String(i + 1).padStart(2, '0') + '</span><span class="pb-tag"><i></i>' + a.n + '</span><span class="pb-dur">' + fmt(st.min) + '</span><div class="pb-mv"><button type="button" data-mv="-1" aria-label="Move step ' + (i + 1) + ' up"' + (i ? '' : ' disabled') + '>↑</button><button type="button" data-mv="1" aria-label="Move step ' + (i + 1) + ' down"' + (i < cur.s.length - 1 ? '' : ' disabled') + '>↓</button><button type="button" data-dup aria-label="Duplicate step ' + (i + 1) + '">⧉</button><button type="button" data-del aria-label="Delete step ' + (i + 1) + '">×</button></div></div>' +
      '<div class="pb-sf"><label class="pb-f pb-w"><span>Instruction</span><input data-f="t" maxlength="120" value="' + esc(st.t) + '" placeholder="What to do in this step"></label>' + inst + f + '</div>' +
      (cks.length ? '<ul class="pb-ck">' + cks.map(function(c){ return '<li class="' + c[0] + '">' + (c[0] === 'ok' ? '✓' : c[0] === 'bad' ? '!' : 'i') + ' ' + esc(c[1]) + '</li>'; }).join('') + '</ul>' : '') + '</li>';
  }
  function draw(){
    var L = $('pbSteps');
    L.innerHTML = cur.s.length ? cur.s.map(stepHTML).join('') : '<li class="pb-empty">No steps yet. Pick a template above or add a step below.</li>';
    tl();
  }
  function tl(){
    var tot = cur.s.reduce(function(s, x){ return s + x.min; }, 0), man = cur.s.filter(function(x){ return !x.min; }).length;
    $('pbTotal').textContent = fmt(tot) === 'until done' ? '0 min' : fmt(tot); $('pbCount').textContent = cur.s.length + (cur.s.length === 1 ? ' step' : ' steps') + (man ? ' · ' + man + ' manual' : '');
    var unit = Math.max(1, tot / Math.max(1, cur.s.length) * 0.35);
    $('pbBar').innerHTML = cur.s.map(function(x, i){ return '<i style="flex:' + (x.min || unit) + ';background:' + A[x.a].c + (x.min ? '' : ';background-image:repeating-linear-gradient(45deg,transparent 0 3px,rgba(0,0,0,.35) 3px 6px)') + '" title="' + (i + 1) + '. ' + esc(A[x.a].n) + ' · ' + fmt(x.min) + '"><span>' + (i + 1) + '</span></i>'; }).join('');
    var used = ORDER.filter(function(k){ return cur.s.some(function(x){ return x.a === k; }); });
    $('pbLg').innerHTML = used.map(function(k){ return '<span><i style="background:' + A[k].c + '"></i>' + A[k].n + '</span>'; }).join('');
  }
  function stepOf(el){ var li = el.closest('.pb-s'); return li ? cur.s.filter(function(x){ return x.id === li.dataset.id; })[0] : null; }
  $('pbSteps').addEventListener('input', function(e){
    var f = e.target.dataset.f, st = stepOf(e.target); if (!f || !st) return;
    if (f === 't') { st.t = e.target.value.slice(0, 120); return; }
    if (f === 'i') st.i = e.target.value; else if (f === 'temp') st.temp = e.target.value === '' ? '' : Math.max(-20, Math.min(300, +e.target.value)); else st[f] = Math.max(0, Math.min(f === 'rpm' ? 3000 : 1440, +e.target.value || 0));
    var li = e.target.closest('.pb-s'), i = cur.s.indexOf(st), nx = document.createElement('div'); nx.innerHTML = stepHTML(st, i);
    var ck = li.querySelector('.pb-ck'), nck = nx.querySelector('.pb-ck'); if (ck) ck.remove(); if (nck) li.appendChild(nck);
    li.querySelector('.pb-dur').textContent = fmt(st.min); tl();
  });
  $('pbSteps').addEventListener('change', function(e){ if (e.target.dataset.f === 'i') { var st = stepOf(e.target); st.i = e.target.value; draw(); } });
  function vt(fn){ if (document.startViewTransition && !reduce) document.startViewTransition(fn); else fn(); }
  $('pbSteps').addEventListener('click', function(e){
    var b = e.target.closest('button'); if (!b) return; var st = stepOf(b); if (!st) return; var i = cur.s.indexOf(st);
    if (b.dataset.mv) { var j = i + +b.dataset.mv; if (j < 0 || j >= cur.s.length) return; vt(function(){ cur.s.splice(j, 0, cur.s.splice(i, 1)[0]); draw(); }); var nb = $('pbSteps').children[j]; if (nb) { var t = nb.querySelector('[data-mv="' + b.dataset.mv + '"]:not([disabled])') || nb.querySelector('[data-mv]:not([disabled])'); if (t) t.focus(); } }
    else if (b.hasAttribute('data-dup')) vt(function(){ var c = norm(st); cur.s.splice(i + 1, 0, c); draw(); });
    else if (b.hasAttribute('data-del')) vt(function(){ cur.s.splice(i, 1); draw(); });
  });
  var dragId = null;
  $('pbSteps').addEventListener('dragstart', function(e){ if (/INPUT|SELECT/.test(e.target.tagName)) { e.preventDefault(); return; } var li = e.target.closest('.pb-s'); if (!li) return; dragId = li.dataset.id; li.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch (x) {} });
  $('pbSteps').addEventListener('dragend', function(){ dragId = null; [].forEach.call(document.querySelectorAll('.pb-s.drag, .pb-s.over'), function(x){ x.classList.remove('drag', 'over'); }); });
  $('pbSteps').addEventListener('dragover', function(e){ if (!dragId) return; var li = e.target.closest('.pb-s'); if (!li) return; e.preventDefault(); [].forEach.call(document.querySelectorAll('.pb-s.over'), function(x){ x.classList.remove('over'); }); li.classList.add('over'); });
  $('pbSteps').addEventListener('drop', function(e){ var li = e.target.closest('.pb-s'); if (!li || !dragId) return; e.preventDefault(); var from = cur.s.findIndex(function(x){ return x.id === dragId; }), to = cur.s.findIndex(function(x){ return x.id === li.dataset.id; }); dragId = null; if (from < 0 || to < 0 || from === to) return; vt(function(){ cur.s.splice(to, 0, cur.s.splice(from, 1)[0]); draw(); }); });

  var LIB = get('lz-protocols', []); if (!Array.isArray(LIB)) LIB = [];
  function lib(){
    $('pbLib').innerHTML = LIB.length ? LIB.map(function(p){ var tot = p.s.reduce(function(s, x){ return s + (+x.min || 0); }, 0); return '<article class="pb-lc"><div class="pb-lbar">' + p.s.map(function(x){ return '<i style="flex:' + (x.min || 2) + ';background:' + (A[x.a] || A.manual).c + '"></i>'; }).join('') + '</div><b>' + esc(p.n || 'Untitled protocol') + '</b><small>' + p.s.length + ' steps · ' + fmt(tot) + (p.at ? ' · saved ' + new Date(p.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '') + '</small><div><button type="button" class="pb-a" data-open="' + esc(p.id) + '">Open</button><button type="button" class="pb-a pb-pri" data-runlib="' + esc(p.id) + '">Run</button><button type="button" class="pb-a" data-dellib="' + esc(p.id) + '" aria-label="Delete ' + esc(p.n || 'protocol') + '">Delete</button></div></article>'; }).join('') : '<p class="pb-empty pb-empty-w"><b>Nothing saved yet.</b> Save a protocol and it appears here. Or start from one of these examples:</p>' + TPL.map(function(p, ti){ var tot = p.s.reduce(function(s, x){ return s + (+x.min || 0); }, 0); return '<article class="pb-lc pb-ex"><div class="pb-lbar">' + p.s.map(function(x){ return '<i style="flex:' + (x.min || 2) + ';background:' + (A[x.a] || A.manual).c + '"></i>'; }).join('') + '</div><span class="mono">Example</span><b>' + esc(p.n) + '</b><small>' + p.s.length + ' steps · ' + fmt(tot) + '</small><div><button type="button" class="pb-a pb-pri" data-t="' + ti + '">Open example</button></div></article>'; }).join('');
  }
  function load(p){ cur = { id: p.id || uid(), n: String(p.n || '').slice(0, 60), s: (Array.isArray(p.s) ? p.s : []).slice(0, 60).map(norm) }; $('pbName').value = cur.n; draw(); }
  $('pbLib').addEventListener('click', function(e){ var tb = e.target.closest('[data-t]'); if (tb) { fresh(TPL[+tb.dataset.t]); toast('Example loaded'); var by = $('build'); if (by && LZ.lenis) LZ.lenis.scrollTo(by, { offset: -100 }); return; }
    var b = e.target.closest('button'); if (!b) return; var id = b.dataset.open || b.dataset.runlib || b.dataset.dellib, p = LIB.filter(function(x){ return x.id === id; })[0]; if (!p) return;
    if (b.dataset.dellib) { LIB = LIB.filter(function(x){ return x.id !== id; }); put('lz-protocols', LIB); lib(); toast('Protocol deleted'); return; }
    load(p); if (b.dataset.runlib) run(); else { var y = $('build'); if (LZ.lenis) LZ.lenis.scrollTo(y, { offset: -80, duration: reduce ? 0 : 1.2 }); else y.scrollIntoView(); }
  });
  $('pbNew').addEventListener('click', function(){ fresh(null); $('pbName').focus(); });
  $('pbSave').addEventListener('click', function(){
    if (!cur.s.length) { toast('Add at least one step'); return; }
    if (!cur.n.trim()) { $('pbName').focus(); toast('Give the protocol a name'); return; }
    var o = { id: cur.id, n: cur.n.trim(), s: cur.s.map(function(x){ var c = Object.assign({}, x); delete c.id; return c; }), at: new Date().toISOString() };
    var k = LIB.findIndex(function(x){ return x.id === cur.id; }); if (k >= 0) LIB[k] = o; else LIB.unshift(o); LIB = LIB.slice(0, 40); put('lz-protocols', LIB); lib(); toast('Saved to your protocols');
  });
  function enc(o){ return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function dec(s){ try { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); } catch (e) { return null; } }
  $('pbShare').addEventListener('click', function(){
    if (!cur.s.length) { toast('Add at least one step'); return; }
    var url = location.href.split('#')[0].split('?')[0] + '#p=' + enc({ n: cur.n, s: cur.s.map(function(x){ var c = Object.assign({}, x); delete c.id; return c; }) });
    function ok(){ toast('Link copied'); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(ok, fb); else fb();
    function fb(){ var t = document.createElement('textarea'); t.value = url; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); ok(); }
  });
  $('pbPrint').addEventListener('click', function(){
    if (!cur.s.length) { toast('Add at least one step'); return; }
    var box = document.createElement('div'); box.id = 'pbPrintBox';
    box.innerHTML = '<div class="pp-h"><img src="assets/img/laboze-logo.png" alt="Laboze"><div><b>' + esc(cur.n || 'Untitled protocol') + '</b><span>' + cur.s.length + ' steps · ' + esc($('pbTotal').textContent) + ' timed</span></div></div><table><thead><tr><th>#</th><th>Step</th><th>Instrument</th><th>Settings</th><th>Time</th><th>Done</th></tr></thead><tbody>' + cur.s.map(function(x, i){ var p = prod(x.i); return '<tr><td>' + (i + 1) + '</td><td><b>' + A[x.a].n + '</b><br>' + esc(x.t) + '</td><td>' + (p ? esc(p.name) + '<br><small>' + p.code + '</small>' : '—') + '</td><td>' + [x.rpm != null ? x.rpm + ' rpm' : '', x.temp !== '' && x.temp != null ? x.temp + ' °C' : ''].filter(Boolean).join('<br>') + '</td><td>' + fmt(x.min) + '</td><td class="cb"></td></tr>'; }).join('') + '</tbody></table><div class="pp-f"><span>Operator</span><span>Date</span><span>Signature</span></div><p class="pp-n">Printed from the Laboze protocol builder. Settings are the user’s own; follow your validated method and the instrument manual.</p>';
    document.body.appendChild(box); document.body.classList.add('pb-printing');
    function done(){ box.remove(); document.body.classList.remove('pb-printing'); removeEventListener('afterprint', done); }
    addEventListener('afterprint', done); window.print(); setTimeout(function(){ if (!matchMedia('print').matches && document.body.contains(box)) done(); }, 1500);
  });

  document.body.appendChild($('pbRunner')); document.body.appendChild($('pbToast'));
  var R = null, ac = null, wl = null, pipWin = null;
  function beep(n){ try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); for (var k = 0; k < (n || 3); k++) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + k * 0.28; o.type = 'sine'; o.frequency.value = k % 2 ? 1046 : 880; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.24); } } catch (e) {} if (navigator.vibrate) navigator.vibrate([120, 80, 120]); }
  function mmss(s){ s = Math.max(0, Math.ceil(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(x).padStart(2, '0'); }
  function run(){
    if (!cur.s.length) { toast('Add at least one step'); return; }
    R = { i: 0, paused: false, end: 0, left: 0, steps: cur.s.map(function(x){ return Object.assign({}, x); }), name: cur.n || 'Untitled protocol' };
    $('pbRunner').hidden = false; document.documentElement.classList.add('pb-lock'); if (LZ.lenis) LZ.lenis.stop();
    $('pbRName').textContent = R.name;
    if ('wakeLock' in navigator) navigator.wakeLock.request('screen').then(function(l){ wl = l; $('pbWL').hidden = false; l.addEventListener('release', function(){ $('pbWL').hidden = true; }); }).catch(function(){});
    $('pbPip').hidden = !('documentPictureInPicture' in window);
    if (ac && ac.state === 'suspended') ac.resume(); else beep(0);
    enter(0); $('pbPause').focus();
  }
  function enter(i){
    R.i = i; var st = R.steps[i]; if (!st) { finish(); return; }
    R.left = st.min * 60; R.end = performance.now() + R.left * 1000; R.paused = false;
    var a = A[st.a], p = prod(st.i);
    $('pbRunner').style.setProperty('--c', a.c);
    $('pbRStep').textContent = 'Step ' + (i + 1) + ' of ' + R.steps.length; $('pbRTitle').textContent = st.t || a.n; $('pbRAct').textContent = a.n;
    $('pbRSet').innerHTML = (p ? '<div><dt>Instrument</dt><dd>' + esc(p.name) + '</dd></div>' : '') + (st.rpm != null ? '<div><dt>Speed</dt><dd>' + st.rpm + ' rpm</dd></div>' : '') + (st.temp !== '' && st.temp != null ? '<div><dt>Temperature</dt><dd>' + st.temp + ' °C</dd></div>' : '') + '<div><dt>Time</dt><dd>' + fmt(st.min) + '</dd></div>';
    $('pbRNote').textContent = st.min ? '' : 'Untimed step. Press Done when it is finished.';
    var nx = R.steps[i + 1]; $('pbRNext').textContent = nx ? (i + 2) + '. ' + (nx.t || A[nx.a].n) + ' · ' + fmt(nx.min) : 'Finish';
    $('pbPause').textContent = st.min ? 'Pause' : 'Done'; $('pbPrev').disabled = i === 0;
    $('pbRProg').innerHTML = R.steps.map(function(x, k){ return '<i class="' + (k < i ? 'd' : k === i ? 'c' : '') + '" style="flex:' + (x.min || 2) + ';--c:' + A[x.a].c + '"></i>'; }).join('');
    $('pbLive').textContent = 'Step ' + (i + 1) + ': ' + (st.t || a.n) + (st.min ? ', ' + fmt(st.min) : '');
    paint();
  }
  function paint(){
    if (!R) return; var st = R.steps[R.i]; if (!st) return;
    var left = st.min ? (R.paused ? R.left : (R.end - performance.now()) / 1000) : 0, tot = st.min * 60;
    $('pbRTime').textContent = st.min ? mmss(left) : 'Ready';
    var fr = st.min ? 1 - Math.max(0, left) / tot : 0; $('pbRing').style.strokeDashoffset = 565.5 * (1 - fr);
    if (pipWin && !pipWin.closed) { var d = pipWin.document; d.getElementById('t').textContent = st.min ? mmss(left) : 'Ready'; d.getElementById('s').textContent = (R.i + 1) + '/' + R.steps.length + ' · ' + (st.t || A[st.a].n); d.body.style.setProperty('--c', A[st.a].c); d.getElementById('b').style.width = (fr * 100) + '%'; }
    if (st.min && !R.paused && left <= 0) { beep(3); toast('Step ' + (R.i + 1) + ' done'); enter(R.i + 1); }
  }
  var raf = function(){ if (R) paint(); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  setInterval(function(){ if (R && document.hidden) paint(); }, 500);
  $('pbPause').addEventListener('click', function(){
    var st = R.steps[R.i]; if (!st.min) { enter(R.i + 1); return; }
    if (R.paused) { R.end = performance.now() + R.left * 1000; R.paused = false; this.textContent = 'Pause'; } else { R.left = (R.end - performance.now()) / 1000; R.paused = true; this.textContent = 'Resume'; }
  });
  $('pbSkip').addEventListener('click', function(){ enter(R.i + 1); });
  $('pbPrev').addEventListener('click', function(){ if (R.i > 0) enter(R.i - 1); });
  function close(){ R = null; $('pbRunner').hidden = true; document.documentElement.classList.remove('pb-lock'); if (LZ.lenis) LZ.lenis.start(); if (wl) { wl.release().catch(function(){}); wl = null; } if (pipWin && !pipWin.closed) pipWin.close(); pipWin = null; $('pbRun').focus(); }
  function finish(){ beep(5); toast('Protocol complete'); $('pbLive').textContent = 'Protocol complete'; close(); }
  $('pbStop').addEventListener('click', close);
  document.addEventListener('keydown', function(e){ if (!R) return; if (e.key === 'Escape') close(); if (e.key === ' ' && !/BUTTON|INPUT/.test(document.activeElement.tagName)) { e.preventDefault(); $('pbPause').click(); } if (e.key === 'Tab') { var f = [].slice.call($('pbRunner').querySelectorAll('button:not([disabled]):not([hidden])')); if (!f.length) return; var a = f.indexOf(document.activeElement); if (e.shiftKey && a <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f.length - 1) { e.preventDefault(); f[0].focus(); } } });
  $('pbRun').addEventListener('click', run);
  $('pbPip').addEventListener('click', function(){
    if (!('documentPictureInPicture' in window)) return;
    documentPictureInPicture.requestWindow({ width: 300, height: 170 }).then(function(w){
      pipWin = w; var d = w.document;
      d.body.innerHTML = '<style>body{margin:0;height:100vh;display:flex;flex-direction:column;justify-content:center;padding:0 20px;background:#0d0a11;color:#fff;font-family:system-ui,sans-serif}#t{font:600 52px/1 ui-monospace,monospace;letter-spacing:-.02em}#s{margin-top:8px;font-size:13px;color:#b9b0c4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bar{margin-top:14px;height:4px;border-radius:4px;background:#2a2430;overflow:hidden}#b{height:100%;width:0;background:var(--c,#b07ef0)}</style><div id="t">00:00</div><div id="s"></div><div class="bar"><div id="b"></div></div>';
      w.addEventListener('pagehide', function(){ pipWin = null; });
      paint();
    }).catch(function(){ toast('Pop-out is not available here'); });
  });

  var hraw = location.hash; if (!hraw) { try { hraw = sessionStorage.getItem('lz-hash') || ''; if (/^#p=/.test(hraw)) sessionStorage.removeItem('lz-hash'); } catch (e) { hraw = ''; } }
  var h = hraw.match(/^#p=([\w-]+)/);
  if (h) { var o = dec(h[1]); if (o && Array.isArray(o.s)) { load({ n: o.n, s: o.s }); toast('Shared protocol opened'); } else fresh(TPL[0]); } else fresh(TPL[0]);
  lib();

  var hr = $('pbHeroRing'), hs = 0;
  (function hero(){ if (!reduce) { hs = (hs + 1 / 60 / 12) % 1; hr.style.strokeDashoffset = 553 * hs; var left = 720 * (1 - hs); $('pbHeroT').textContent = mmss(left); } else { hr.style.strokeDashoffset = 553 * 0.35; } if (!reduce) requestAnimationFrame(hero); })();
  if (gsap && !reduce) { gsap.from('.pb-t span, .pb-t em, .pb-sub, .pb-tpl', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: 0.2 }); gsap.from('.pb-clock', { scale: 0.9, opacity: 0, duration: 1.4, ease: 'expo.out', delay: 0.35 }); }
})();
