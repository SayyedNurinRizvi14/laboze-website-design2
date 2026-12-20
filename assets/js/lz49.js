(function(){
  var gsap = window.gsap, LZ = window.LZ || {};
  function $(id){ return document.getElementById(id); }
  function toast(t){ var e = $('uxToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  var P = {}; try { P = JSON.parse(localStorage.getItem('lz-prefs')) || {}; } catch (e) {}
  var sysReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('uxSys').textContent = 'Device says: ' + (sysReduce ? 'reduce' : 'full');
  var dc = document.documentElement.classList;
  function save(){ try { localStorage.setItem('lz-prefs', JSON.stringify(P)); } catch (e) {} }
  function reduceNow(){ return P.motion === 'reduce' || (P.motion !== 'full' && sysReduce); }
  function apply(msg){
    dc.toggle('pf-reduce', reduceNow()); dc.toggle('pf-calm', !!P.calm); dc.toggle('pf-contrast', !!P.contrast); dc.toggle('pf-noparticles', P.particles === false); dc.toggle('pf-links', !!P.links);
    if (LZ.lenis) { if (reduceNow()) LZ.lenis.stop(); else LZ.lenis.start(); }
    if (msg) toast(msg);
  }
  function sync(){
    var m = P.motion || 'system';
    [].forEach.call(document.querySelectorAll('input[name=motion]'), function(r){ r.checked = r.value === m; });
    [].forEach.call(document.querySelectorAll('.ux-sw input'), function(c){ var k = c.dataset.k; c.checked = k === 'particles' ? P.particles !== false : !!P[k]; });
  }
  document.addEventListener('change', function(e){
    var t = e.target;
    if (t.name === 'motion') { if (t.value === 'system') delete P.motion; else P.motion = t.value; save(); apply(t.value === 'reduce' ? 'Motion reduced on every page' : t.value === 'full' ? 'Full motion on' : 'Following your device'); if (t.value !== 'reduce' && LZ.lenis === null) toast('Reload the page to turn smooth scrolling back on'); }
    if (t.dataset && t.dataset.k) { var k = t.dataset.k; if (k === 'particles') { if (t.checked) delete P.particles; else P.particles = false; } else { if (t.checked) P[k] = true; else delete P[k]; } save(); apply('Saved for the whole site'); }
  });
  $('uxReset').addEventListener('click', function(){ P = {}; save(); sync(); apply('Back to defaults'); });

  var GROUPS = [['Enquiries and requests', /^lz-(enquiry|last-enquiry|bulk|demos|service|returns|doc-requests|partner|track)/], ['Saved items', /^lz-(compare|lists|mycatalog|tools|registered|safety|finder|help|rs-|read|notes|checklists|searches|terms|faq|sub-view)/], ['Account and settings', /^lz-(profile|team|sites|signin|prefs|feedback|checkout)/]];
  function keys(){ var out = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^lz-/.test(k)) out.push(k); } return out; }
  function store(){
    var ks = keys();
    $('uxStore').innerHTML = GROUPS.map(function(g){ var n = ks.filter(function(k){ return g[1].test(k); }).length; return '<div><b>' + n + '</b><span>' + g[0] + '</span></div>'; }).join('');
  }
  $('uxExport').addEventListener('click', function(){
    var o = {}; keys().forEach(function(k){ var v = localStorage.getItem(k); try { o[k] = JSON.parse(v); } catch (e) { o[k] = v; } });
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ exported: new Date().toISOString(), data: o }, null, 2)], { type: 'application/json' })); a.download = 'laboze-my-data.json'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 400);
    toast(keys().length + ' items downloaded');
  });
  $('uxClear').addEventListener('click', function(){ $('uxConfirm').hidden = false; $('uxNo').focus(); });
  $('uxNo').addEventListener('click', function(){ $('uxConfirm').hidden = true; });
  $('uxYes').addEventListener('click', function(){ keys().forEach(function(k){ localStorage.removeItem(k); }); try { sessionStorage.clear(); } catch (e) {} P = {}; sync(); apply(); store(); $('uxConfirm').hidden = true; var c = $('enqCount'); if (c) c.hidden = true; toast('Everything cleared from this browser'); });
  sync(); store();
  if (gsap && !reduceNow()) { gsap.from('.ux-t span, .ux-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.2 }); gsap.from('.ux-sub', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', delay: 0.45 }); }
})();
