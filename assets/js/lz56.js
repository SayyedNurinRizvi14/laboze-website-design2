(function(){
  var LZ = window.LZ || {}, reduce = !!LZ.reduce, gsap = window.gsap;
  function $(id){ return document.getElementById(id); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(t){ var e = $('acToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2300); }
  function vt(fn){ if (document.startViewTransition && !reduce) document.startViewTransition(fn); else fn(); }
  var PASS = 75;

  var M = [
    { id: 'shake', t: 'Shakers', s: 'Motions, loading and speed', img: 'assets/img/products/bzss-501.webp', mins: 3,
      L: [['Pick the motion for the job', 'Orbital motion swirls liquid around the flask wall and suits cultures and general mixing. Linear motion moves liquid end to end for extractions and washing. 3D rocking tilts gently and suits gels, blots and anything that must not foam.'], ['Load it so it stays put', 'Clamp flasks or use a grip mat, and spread the load evenly across the platform. An unbalanced platform wobbles, wears the drive and can walk across the bench.'], ['Match speed to vessel', 'Larger flasks usually need a larger orbit and a lower speed. Start slow, watch the liquid, then raise the speed until it moves well without splashing.']],
      Q: [['Which motion swirls liquid around the wall of a flask, the usual choice for cultures?', ['Orbital', 'Linear', '3D rocking', 'Vortex'], 0, 'Orbital motion moves the platform in a small circle, so liquid swirls evenly around the flask.'], ['You need gentle mixing for a gel stain with no foaming. Which motion fits best?', ['Linear at high speed', '3D rocking', 'Orbital at maximum speed', 'Any motion works the same'], 1, '3D rocking tilts the platform slowly, so liquid rolls across without shear or foam.'], ['Before starting the shaker, what should you check about the flasks?', ['That they are full to the brim', 'That they are clamped and the load is balanced', 'That the lids are removed', 'Nothing, the shaker holds them'], 1, 'Secured, balanced loads keep the platform stable and protect the drive.'], ['As a general rule, larger flasks need…', ['A smaller orbit and higher speed', 'A larger orbit and a lower speed', 'Maximum speed for good mixing', 'No change at all'], 1, 'Bigger volumes move more mass, so a larger orbit at moderate speed mixes well without splashing.']] },
    { id: 'stir', t: 'Magnetic stirrers', s: 'Vortex, stir bars and heat', img: 'assets/img/products/bzhs-601.webp', mins: 3,
      L: [['Couple first, then speed up', 'The stir bar follows a rotating magnet under the plate. Start slow and raise the speed in steps so the bar stays locked to the magnet.'], ['Choose the right bar', 'Very short bars stir poorly in wide vessels, very long ones can hit the walls. Thicker liquids need a longer bar and a lower speed.'], ['Heat with care', 'On a hotplate stirrer use vessels rated for heating and stay within the temperature and volume limits in the manual. Never leave heating unattended for long.']],
      Q: [['The stir bar starts to rattle and jump. What has happened?', ['It has decoupled from the magnet', 'The liquid is too cold', 'The bar is perfectly placed', 'The plate is overheating'], 0, 'A rattling bar is no longer following the magnet. Turn the speed down, then raise it more slowly.'], ['What is the best way to bring a stirrer up to speed?', ['Switch straight to maximum', 'Raise the speed slowly in steps', 'Start at maximum, then lower it', 'Speed does not matter'], 1, 'Gradual increases keep the bar coupled to the magnet.'], ['For a thick, syrup-like liquid you should use…', ['A shorter bar and higher speed', 'A longer bar and lower speed', 'No stir bar', 'The highest speed available'], 1, 'Viscous liquids resist movement, so a longer bar at lower speed keeps coupling stable.'], ['Heating on a hotplate stirrer, which practice is right?', ['Use any glass vessel to hand', 'Use vessels rated for heating and stay within the manual’s limits', 'Cover the plate with foil', 'Leave it running overnight unattended'], 1, 'Rated vessels and the manual’s limits prevent cracks, spills and overheating.']] },
    { id: 'sonic', t: 'Ultrasonic cleaners', s: 'Cavitation, liquids and safety', img: 'assets/img/products/bzuc-603.webp', mins: 4,
      L: [['How it cleans', 'Ultrasound creates tiny bubbles in the liquid that collapse against surfaces and lift dirt away. This is called cavitation. Lower frequencies make larger, stronger bubbles; higher frequencies are gentler.'], ['Prepare the bath', 'Fill to the marked level with water and a cleaning solution made for ultrasonic baths. Run fresh liquid for a few minutes first to degas it, because dissolved air dampens cavitation.'], ['Load and stay safe', 'Hang parts in the basket, never on the tank floor. Never run the tank empty, and do not use flammable solvents in a standard bath.']],
      Q: [['What actually does the cleaning in an ultrasonic bath?', ['Heat alone', 'Collapsing cavitation bubbles', 'Strong water jets', 'Magnetic force'], 1, 'Ultrasound forms microscopic bubbles that implode at surfaces and lift contaminants.'], ['Why run fresh liquid for a few minutes before cleaning?', ['To warm the operator', 'To degas it, because dissolved air dampens cavitation', 'To test the timer', 'It is not needed'], 1, 'Degassing removes dissolved air so cavitation is stronger and more even.'], ['Where should parts go during cleaning?', ['Directly on the tank floor', 'In the basket, kept apart', 'Stacked in one pile', 'Taped to the wall'], 1, 'Parts on the floor can damage the transducers and shield each other from cavitation.'], ['Can you clean with flammable solvents in a standard ultrasonic bath?', ['Yes, any solvent is fine', 'No, not in a standard bath', 'Only if the lid is on', 'Only at low power'], 1, 'Standard baths are not designed for flammable solvents. Check the manual for allowed liquids.'], ['Compared with higher frequencies, a lower frequency gives…', ['Smaller, gentler bubbles', 'Larger bubbles with a stronger collapse', 'No cavitation', 'Exactly the same effect'], 1, 'Lower frequency means fewer, larger bubbles with more forceful collapse, suited to robust parts.']] }
  ];
  var R = get('lz-academy', {}) || {};
  if (typeof R !== 'object') R = {};
  function save(){ put('lz-academy', R); }
  function passed(id){ return R[id] && R[id].best >= PASS; }

  function mods(){
    var done = M.filter(function(m){ return passed(m.id); }).length;
    $('acDoneN').textContent = done;
    var sc = M.filter(function(m){ return R[m.id]; }).map(function(m){ return R[m.id].best; });
    $('acScore').textContent = sc.length ? Math.round(sc.reduce(function(a, b){ return a + b; }, 0) / sc.length) + '%' : '–';
    $('acMods').innerHTML = M.map(function(m, i){
      var r = R[m.id], st = passed(m.id) ? 'Passed · ' + r.best + '%' : r ? 'Best ' + r.best + '% · retake' : m.mins + ' min · ' + m.Q.length + ' questions';
      return '<article class="ac-m' + (passed(m.id) ? ' ok' : '') + '"><div class="ac-mi"><img src="' + m.img + '" alt=""></div><div class="ac-mb"><span class="mono">MODULE 0' + (i + 1) + '</span><h3>' + m.t + '</h3><p>' + m.s + '</p><div class="ac-mf"><small>' + st + '</small><button type="button" class="ac-a' + (passed(m.id) ? '' : ' ac-pri') + '" data-go="' + m.id + '">' + (passed(m.id) ? 'Review' : r ? 'Try again' : 'Start') + '</button></div></div><div class="ac-mp"><i style="width:' + (r ? r.best : 0) + '%"></i></div></article>';
    }).join('');
  }
  $('acMods').addEventListener('click', function(e){ var b = e.target.closest('[data-go]'); if (b) start(b.dataset.go); });

  var cur = null;
  function start(id){
    var m = M.filter(function(x){ return x.id === id; })[0];
    cur = { m: m, step: 0, ans: [], phase: 'learn' };
    $('learn').hidden = false; render(); if (LZ.lenis && LZ.lenis.resize) LZ.lenis.resize(); if (window.ScrollTrigger) ScrollTrigger.refresh();
    var y = $('learn'); if (LZ.lenis) LZ.lenis.scrollTo(y, { offset: -90, duration: reduce ? 0 : 1.2 }); else y.scrollIntoView();
  }
  function bar(){ var tot = cur.m.L.length + cur.m.Q.length, at = cur.phase === 'learn' ? cur.step : cur.m.L.length + cur.step; if (cur.phase === 'done') at = tot; return '<div class="ac-pb"><i style="width:' + (at / tot * 100) + '%"></i></div>'; }
  function head(){ return '<div class="ac-ph"><div><span class="mono">' + cur.m.t.toUpperCase() + '</span><b>' + (cur.phase === 'learn' ? 'Lesson ' + (cur.step + 1) + ' of ' + cur.m.L.length : cur.phase === 'quiz' ? 'Question ' + (cur.step + 1) + ' of ' + cur.m.Q.length : 'Result') + '</b></div><button type="button" class="ac-x" data-close aria-label="Close module">×</button></div>' + bar(); }
  function render(){
    var p = $('acPlayer'), h = head();
    if (cur.phase === 'learn') {
      var L = cur.m.L[cur.step];
      h += '<div class="ac-lesson" style="view-transition-name:ac-body"><div class="ac-li"><img src="' + cur.m.img + '" alt=""></div><div><h3>' + L[0] + '</h3><p>' + L[1] + '</p></div></div><div class="ac-nav">' + (cur.step ? '<button type="button" class="ac-a" data-prev>Back</button>' : '<span></span>') + '<button type="button" class="ac-a ac-pri" data-next>' + (cur.step === cur.m.L.length - 1 ? 'Start the quiz' : 'Next') + '</button></div>';
    } else if (cur.phase === 'quiz') {
      var Q = cur.m.Q[cur.step], a = cur.ans[cur.step];
      h += '<div class="ac-q" style="view-transition-name:ac-body"><h3 id="acQh">' + esc(Q[0]) + '</h3><div class="ac-opts" role="radiogroup" aria-labelledby="acQh">' + Q[1].map(function(o, i){
        var cls = a == null ? '' : i === Q[2] ? ' right' : i === a ? ' wrong' : ' dim';
        return '<button type="button" role="radio" aria-checked="' + (a === i) + '" class="ac-o' + cls + '" data-o="' + i + '"' + (a != null ? ' disabled' : '') + '><i>' + 'ABCD'[i] + '</i><span>' + esc(o) + '</span></button>';
      }).join('') + '</div>' + (a != null ? '<p class="ac-why ' + (a === Q[2] ? 'ok' : 'no') + '" role="status"><b>' + (a === Q[2] ? 'Correct.' : 'Not quite.') + '</b> ' + esc(Q[3]) + '</p>' : '') + '</div><div class="ac-nav"><span></span><button type="button" class="ac-a ac-pri" data-next' + (a == null ? ' disabled' : '') + '>' + (cur.step === cur.m.Q.length - 1 ? 'See result' : 'Next question') + '</button></div>';
    } else {
      var right = cur.ans.filter(function(a, i){ return a === cur.m.Q[i][2]; }).length, pct = Math.round(right / cur.m.Q.length * 100), ok = pct >= PASS;
      h += '<div class="ac-res" style="view-transition-name:ac-body"><div class="ac-ring ' + (ok ? 'ok' : '') + '"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="tr"/><circle cx="60" cy="60" r="52" class="br" style="stroke-dashoffset:' + (326.7 * (1 - pct / 100)) + '"/></svg><b>' + pct + '%</b></div><div><h3>' + (ok ? 'Module passed.' : 'Almost there.') + '</h3><p>' + right + ' of ' + cur.m.Q.length + ' correct. ' + (ok ? 'This module now counts towards your certificate.' : 'You need ' + PASS + '% to pass. Review the lessons and try again.') + '</p><div class="ac-ra">' + (ok ? '' : '<button type="button" class="ac-a ac-pri" data-retry>Try again</button>') + '<button type="button" class="ac-a' + (ok ? ' ac-pri' : '') + '" data-close>' + (ok ? 'Back to modules' : 'Close') + '</button>' + (ok && M.every(function(m){ return passed(m.id); }) ? '<a class="ac-a" href="#certificate">Get certificate</a>' : '') + '</div></div></div>';
    }
    p.innerHTML = h;
    var f = p.querySelector(cur.phase === 'quiz' && cur.ans[cur.step] == null ? '.ac-o' : '[data-next], [data-retry], [data-close]'); if (f && document.activeElement && document.activeElement.closest && document.activeElement.closest('#acPlayer')) f.focus();
  }
  $('acPlayer').addEventListener('click', function(e){
    var t = e.target.closest('button'); if (!t || !cur) return;
    if (t.hasAttribute('data-close')) { $('learn').hidden = true; cur = null; mods(); if (LZ.lenis && LZ.lenis.resize) LZ.lenis.resize(); if (window.ScrollTrigger) ScrollTrigger.refresh(); var y = $('modules'); if (LZ.lenis) LZ.lenis.scrollTo(y, { offset: -60, duration: reduce ? 0 : 1 }); return; }
    if (t.hasAttribute('data-retry')) { vt(function(){ cur.phase = 'quiz'; cur.step = 0; cur.ans = []; render(); }); return; }
    if (t.dataset.o != null) { cur.ans[cur.step] = +t.dataset.o; render(); var n = $('acPlayer').querySelector('[data-next]'); if (n) n.focus(); return; }
    if (t.hasAttribute('data-prev')) { vt(function(){ cur.step--; render(); }); return; }
    if (t.hasAttribute('data-next')) {
      vt(function(){
        if (cur.phase === 'learn') { if (cur.step < cur.m.L.length - 1) cur.step++; else { cur.phase = 'quiz'; cur.step = 0; } }
        else if (cur.phase === 'quiz') { if (cur.step < cur.m.Q.length - 1) cur.step++; else finish(); }
        render();
      });
    }
  });
  function finish(){
    var right = cur.ans.filter(function(a, i){ return a === cur.m.Q[i][2]; }).length, pct = Math.round(right / cur.m.Q.length * 100), id = cur.m.id;
    var was = passed(id);
    R[id] = { best: Math.max(pct, R[id] ? R[id].best : 0), at: new Date().toISOString().slice(0, 10) };
    save(); cur.phase = 'done'; mods(); paper();
    if (!was && pct >= PASS) toast(cur.m.t + ' passed');
  }
  document.addEventListener('keydown', function(e){
    if (!cur || cur.phase !== 'quiz' || cur.ans[cur.step] != null) return;
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    var k = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 }[e.key.toLowerCase()];
    if (k != null && k < cur.m.Q[cur.step][1].length) { var b = $('acPlayer').querySelector('[data-o="' + k + '"]'); if (b) b.click(); }
  });

  var P = get('lz-academy-name', {}) || {};
  $('acName').value = P.n || ''; $('acOrg').value = P.o || '';
  ['acName', 'acOrg'].forEach(function(id){ $(id).addEventListener('input', function(){ P = { n: $('acName').value.trim(), o: $('acOrg').value.trim() }; put('lz-academy-name', P); paper(); }); });
  function code(){ var s = (P.n || '') + '|' + M.map(function(m){ return R[m.id] ? R[m.id].best + R[m.id].at : ''; }).join('|'), h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return 'LZA-' + (h >>> 0).toString(36).toUpperCase().padStart(7, '0').slice(0, 7); }
  function paper(){
    var all = M.every(function(m){ return passed(m.id); }), nm = (P.n || '').trim();
    var date = all ? M.map(function(m){ return R[m.id].at; }).sort().pop() : '';
    $('acPaper').classList.toggle('locked', !all);
    $('acPaper').innerHTML = '<div class="ac-pt"><img src="assets/img/laboze-logo.png" alt="Laboze"><span>ACADEMY</span></div><p class="ac-pk">Certificate of completion</p><p class="ac-pa">This certifies that</p><b class="ac-pn">' + esc(nm || 'Your name') + '</b>' + (P.o ? '<p class="ac-po">' + esc(P.o) + '</p>' : '') + '<p class="ac-pa">has completed the online training</p><p class="ac-pc">Bench instruments: safe and effective use</p><div class="ac-pm">' + M.map(function(m){ return '<div><span>' + m.t + '</span><b>' + (R[m.id] ? R[m.id].best + '%' : '—') + '</b></div>'; }).join('') + '</div><div class="ac-pf"><div><span>Date</span><b>' + (date ? new Date(date + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '—') + '</b></div><div class="ac-ps"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="none" stroke="#7018a0" stroke-width="2" stroke-dasharray="3 5"/><circle cx="60" cy="60" r="44" fill="none" stroke="#f86018" stroke-width="1.2"/><text x="60" y="64" text-anchor="middle" fill="#7018a0" font-size="11" font-family="Geist Mono, monospace" letter-spacing="2">PASSED</text></svg></div><div><span>Reference</span><b>' + (all ? code() : '—') + '</b></div></div><p class="ac-pfine">Online training certificate of completion. Not an accredited qualification.</p>';
    $('acPrint').disabled = !(all && nm); $('acLock').textContent = !all ? 'Complete all three modules to unlock' : !nm ? 'Add your name to print' : 'Ready to print';
    $('acLock').classList.toggle('ready', all && !!nm);
    var cn = document.querySelector('.ac-cn'); if (cn) cn.textContent = nm || 'Your name here';
  }
  function printBox(on){ var b = $('acPrintBox'); if (b) b.remove(); document.body.classList.toggle('ac-printing', on); if (on) { b = document.createElement('div'); b.id = 'acPrintBox'; b.appendChild($('acPaper').cloneNode(true)).removeAttribute('id'); document.body.appendChild(b); } }
  addEventListener('afterprint', function(){ printBox(false); });
  $('acPrint').addEventListener('click', function(){ printBox(true); window.print(); setTimeout(function(){ if (!matchMedia('print').matches) printBox(false); }, 1000); });

  var c3 = $('acC3'), ci = c3.querySelector('.ac-ci');
  if (!reduce && matchMedia('(hover:hover)').matches) addEventListener('pointermove', function(e){ var r = c3.getBoundingClientRect(), x = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width - 0.5)), y = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height - 0.5)); ci.style.transform = 'rotateX(' + (6 - y * 12) + 'deg) rotateY(' + (-12 + x * 20) + 'deg)'; ci.style.setProperty('--gx', (50 + x * 60) + '%'); });
  else ci.style.transform = 'none';

  mods(); paper();
  if (gsap && !reduce) { gsap.from('.ac-t span, .ac-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, delay: 0.2 }); gsap.from('.ac-cert3', { y: 60, opacity: 0, duration: 1.5, ease: 'expo.out', delay: 0.35 }); }
})();
