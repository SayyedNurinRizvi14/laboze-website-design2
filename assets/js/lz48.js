(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('sfToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  var CL = {}; try { CL = JSON.parse($('sfData').textContent); } catch (e) {}
  var NM = { shaker: 'Shaker', stirrer: 'Stirrer', ultrasonic: 'Ultrasonic' };
  var fam = new URLSearchParams(location.search).get('f'); if (!CL[fam]) fam = 'shaker';
  var state = get('lz-safety-now', {}), arc = $('sfArc'), C = 2 * Math.PI * 84;
  arc.setAttribute('stroke-dasharray', C); arc.style.strokeDashoffset = C;
  var CK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><path d="M5 12l5 5 9-10"/></svg>';
  function list(){
    var s = state[fam] || [];
    $('sfList').innerHTML = CL[fam].map(function(t, i){ return '<li><label><input type="checkbox" data-i="' + i + '"' + (s[i] ? ' checked' : '') + '><span class="n">0' + (i + 1) + '</span><span class="bx">' + CK + '</span><span class="tx">' + esc(t) + '</span></label></li>'; }).join('');
    [].forEach.call($('sfTabs').children, function(b){ b.setAttribute('aria-selected', b.dataset.f === fam); });
    upd(false);
  }
  function upd(anim){
    var s = state[fam] || [], n = CL[fam].length, d = 0; for (var i = 0; i < n; i++) if (s[i]) d++;
    var p = Math.round(d / n * 100);
    $('sfPct').textContent = p + '%'; $('sfLbl').textContent = NM[fam] + ' check';
    arc.style.strokeDashoffset = C * (1 - d / n);
    var ok = d === n; $('sfState').textContent = ok ? 'Ready to run.' : d ? (n - d) + ' left to check.' : 'Tick each line before you start.';
    document.querySelector('.sf-ring').classList.toggle('ok', ok);
    $('sfSign').disabled = !ok;
    if (ok && anim && gsap && !reduce) gsap.fromTo('.sf-ring', { scale: 0.96 }, { scale: 1, duration: 0.8, ease: 'elastic.out(1,.5)' });
  }
  $('sfList').addEventListener('change', function(e){ var c = e.target; if (!c.dataset.i) return; state[fam] = state[fam] || []; state[fam][+c.dataset.i] = c.checked; put('lz-safety-now', state); upd(true); });
  $('sfTabs').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; fam = b.dataset.f; list(); try { history.replaceState(null, '', location.pathname + '?f=' + fam); } catch (x) {} });
  $('sfReset').addEventListener('click', function(){ state[fam] = []; put('lz-safety-now', state); list(); });
  $('sfPrint').addEventListener('click', function(){ window.print(); });
  var by = $('sfBy'); by.value = get('lz-safety-by', '') || (get('lz-profile', {}).name || '');
  function hist(){ var h = get('lz-safety-log', []); $('sfHist').innerHTML = h.slice(0, 8).map(function(x){ return '<li><span><b>' + NM[x.f] + '</b> · ' + esc(x.by) + '</span><span>' + new Date(x.at).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</span></li>'; }).join(''); }
  $('sfSign').addEventListener('click', function(){
    var who = by.value.trim(); if (!who) { by.focus(); toast('Add your name to sign off'); return; }
    put('lz-safety-by', who);
    var h = get('lz-safety-log', []); h.unshift({ f: fam, by: who, at: new Date().toISOString() }); put('lz-safety-log', h.slice(0, 50));
    state[fam] = []; put('lz-safety-now', state); list(); hist(); toast(NM[fam] + ' check signed off');
  });
  list(); hist();
  if (gsap && !reduce) {
    gsap.from('.sf-t span, .sf-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.2 });
    gsap.from('.sf-sub, .sf-ring', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.1, delay: 0.45 });
    if ('IntersectionObserver' in window) { var t = document.querySelector('.sf-hz'), o = new IntersectionObserver(function(en){ if (!en[0].isIntersecting) return; o.disconnect(); gsap.from('.sf-hc', { y: 30, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.07 }); gsap.from('.sf-ic', { scale: 0, rotate: -30, duration: 0.7, ease: 'back.out(2)', stagger: 0.07, delay: 0.15 }); }, { rootMargin: '0px 0px -12% 0px' }); o.observe(t); }
  }
})();
