(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  var dataEl = document.getElementById('prodData'); if (!dataEl) return;
  var P = JSON.parse(dataEl.textContent);
  var EKEY = 'lz-enquiry', CKEY = 'lz-compare';
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function by(c){ return P.filter(function(x){ return x.code === c; })[0]; }
  function keyOf(p){ return p.name + ' ' + p.code; }
  function badge(){ var b = document.getElementById('enqCount'); if (b) b.textContent = get(EKEY, []).length || ''; }

  var F = {
    shaker: {
      name: 'Laboratory Shakers', t1: 'Laboratory', t2: 'shakers.', match: /Shaker/, video: 'sh', cap: 'Tube rotator in motion',
      p: 'Controlled, repeatable motion for culturing, mixing, extraction and staining, from compact tube rotators to temperature-controlled incubator shakers.',
      types: 'Each model is built for a different kind of motion. Pick the one that matches your samples.',
      q: [
        ['What will you shake most often?', [['small', 'Tubes and small flasks'], ['large', 'Large flasks or many samples'], ['gel', 'Gels and membranes']]],
        ['Do you need temperature control?', [['temp', 'Yes, controlled temperature'], ['notemp', 'No, room temperature is fine']]],
        ['What matters most?', [['digital', 'Precise digital control'], ['simple', 'Simple everyday use'], ['gentle', 'Gentle 3D motion']]]
      ],
      score: { 'BZDS-502': { gel: 2, gentle: 3, small: 1, notemp: 1 }, 'BZSS-501': { small: 2, simple: 3, notemp: 1 }, 'BZDTS-501': { large: 3, temp: 4, digital: 1 }, 'BZSK-501': { small: 1, large: 1, digital: 3, notemp: 1 } }
    },
    stirrer: {
      name: 'Stirrers', t1: 'Magnetic', t2: 'stirrers.', match: /Stirrer/, video: 'st', cap: 'Magnetic stirring',
      p: 'Clean, steady magnetic stirring for solution preparation, media and titration, with hotplate models for heating and stirring in one step.',
      types: 'From compact stirrers to large-capacity and hotplate models.',
      q: [
        ['How much do you usually stir?', [['small', 'Small volumes'], ['mid', 'Up to 10 L'], ['big', 'Around 20 L']]],
        ['Do you need heating while stirring?', [['heat', 'Yes, heat and stir'], ['noheat', 'No heating needed']]],
        ['How do you prefer to control it?', [['digital', 'Digital control panel'], ['simple', 'Simple knob control']]]
      ],
      score: { 'BZHMS-501': { big: 3, heat: 3, mid: 1 }, 'BZLM-501': { mid: 3, noheat: 2, digital: 1 }, 'BZHS-601': { heat: 3, digital: 3, small: 1 }, 'BZMS-501': { small: 2, mid: 1, simple: 3, noheat: 2 } }
    },
    ultrasonic: {
      name: 'Ultrasonic Cleaners', t1: 'Ultrasonic', t2: 'cleaners.', match: /Ultrasonic/, video: 'us', cap: 'Bubbles at work',
      p: 'Ultrasonic cleaning for glassware, instruments and parts, plus degassing and dissolving samples, from mini units to multi-tank systems.',
      types: 'Choose by what you clean and how your cleaning workflow runs.',
      q: [
        ['What will you clean most?', [['small', 'Small items and pipettes'], ['glass', 'Glassware and instruments'], ['large', 'Large parts or batches']]],
        ['Do you need a heated bath?', [['heat', 'Yes, heated cleaning'], ['noheat', 'No heating needed']]],
        ['How does your workflow run?', [['single', 'Clean in one tank'], ['multi', 'Clean, rinse and dry in steps']]]
      ],
      score: { 'BZUM-501': { small: 3, noheat: 1, single: 2 }, 'BZMU-501': { glass: 3, heat: 3, single: 1 }, 'BZUC-603': { glass: 2, large: 1, single: 2, noheat: 1 }, 'BZMTU-501': { large: 3, heat: 2, multi: 4 } }
    }
  };
  var ORDER = ['shaker', 'stirrer', 'ultrasonic'];
  var fam = (new URLSearchParams(location.search).get('f') || 'shaker').toLowerCase(); if (!F[fam]) fam = 'shaker';
  var ans = [];

  function items(){ return P.filter(function(p){ return F[fam].match.test(p.name); }); }
  function maxL(list){
    var m = 0; list.forEach(function(p){ p.spec.forEach(function(s){ if (/volume|capacity/i.test(s[0])) { var x = String(s[1]).match(/([\d.]+)\s*L\b/); if (x) m = Math.max(m, parseFloat(x[1])); } }); });
    return m;
  }

  function card(p){
    var inE = get(EKEY, []).indexOf(keyOf(p)) >= 0;
    return '<article class="pc ap-c"><a class="pc-img ap-img" href="description.html?c=' + encodeURIComponent(p.code) + '"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy"></a>' +
      '<div class="pc-b"><p class="mono">' + esc(p.code) + '</p><h3><a href="description.html?c=' + encodeURIComponent(p.code) + '">' + esc(p.name) + '</a></h3><ul>' +
      p.spec.map(function(s){ return '<li><span>' + esc(s[0]) + '</span><b>' + esc(s[1]) + '</b></li>'; }).join('') + '</ul>' +
      '<div class="pc-a"><button type="button" class="pc-q' + (inE ? ' on' : '') + '" data-enq="' + esc(p.code) + '">' + (inE ? 'In enquiry' : 'Add to enquiry') + '</button><a class="pc-c" href="description.html?c=' + encodeURIComponent(p.code) + '">Details</a></div></div></article>';
  }

  function render(anim){
    var f = F[fam], list = items();
    document.title = f.name + ' | Laboze';
    $('cgCrumb').textContent = f.name;
    $('cgT1').textContent = f.t1; $('cgT2').textContent = f.t2; $('cgT').setAttribute('aria-label', f.name);
    $('cgP').textContent = f.p;
    var ml = maxL(list);
    $('cgStats').innerHTML = '<div><b>' + list.length + '</b><span class="mono">Models</span></div>' + (ml ? '<div><b>' + ml + ' L</b><span class="mono">Largest capacity</span></div>' : '') + '<div><b>3</b><span class="mono">Question selector</span></div>';
    document.querySelectorAll('.cg-sw button').forEach(function(b){ var on = b.dataset.f === fam; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    var v = $('cgV');
    if (v.dataset.k !== f.video) {
      v.dataset.k = f.video; v.poster = 'assets/video/cat/' + f.video + '.webp'; v.src = 'assets/video/cat/' + f.video + '.mp4';
      if (!reduce) { var pr = v.play(); if (pr && pr.catch) pr.catch(function(){}); }
    }
    $('cgVc').textContent = f.cap;
    $('typesP').textContent = f.types;
    $('tyG').innerHTML = list.map(function(p, i){
      return '<a class="ty glass" href="description.html?c=' + encodeURIComponent(p.code) + '"><span class="mono">0' + (i + 1) + '</span><span class="ty-img"><img src="' + esc(p.img) + '" alt="" loading="lazy"></span><b>' + esc(p.name.replace(/ (Shaker|Stirrer|Ultrasonic Cleaner|Ultrasonic Cleaning System)$/, '')) + '</b><em>' + esc(p.spec[0][0]) + ': ' + esc(p.spec[0][1]) + '</em><span class="ty-go" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M7 17L17 7M9 7h8v8"/></svg></span></a>';
    }).join('');
    $('mdK').textContent = 'All ' + list.length + ' models';
    $('cgList').innerHTML = list.map(card).join('');
    $('omG').innerHTML = ORDER.filter(function(k){ return k !== fam; }).map(function(k){
      var o = F[k], n = P.filter(function(p){ return o.match.test(p.name); }).length;
      return '<a class="om" href="category.html?f=' + k + '" data-f="' + k + '"><video muted loop playsinline preload="none" poster="assets/video/cat/' + o.video + '.webp" src="assets/video/cat/' + o.video + '.mp4"></video><div class="om-tx"><span class="mono">' + n + ' models</span><h3>' + esc(o.name) + '</h3><span class="om-go">Explore <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></div></a>';
    }).join('');
    document.querySelectorAll('.om').forEach(function(a){
      var vv = a.querySelector('video');
      a.addEventListener('pointerenter', function(){ if (!reduce) { var p = vv.play(); if (p && p.catch) p.catch(function(){}); } });
      a.addEventListener('pointerleave', function(){ vv.pause(); });
      a.addEventListener('click', function(e){ if (e.metaKey || e.ctrlKey) return; e.preventDefault(); switchTo(a.dataset.f, true); });
    });
    ans = []; quiz();
    badge();
    if (anim && gsap && !reduce) {
      gsap.fromTo('#cgT .rv-w', { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 });
      gsap.fromTo('#cgP, #cgStats > div', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.05, delay: 0.15 });
      gsap.fromTo('#cgVid', { clipPath: 'inset(12% 10% 12% 10% round 36px)' }, { clipPath: 'inset(0% 0% 0% 0% round 36px)', duration: 1.3, ease: 'expo.inOut' });
      gsap.fromTo('.ty, #cgList > *', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.05 });
    }
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  function switchTo(k, scrollTop){
    if (!F[k] || k === fam) { if (scrollTop) top(); return; }
    fam = k;
    try { history.replaceState(null, '', location.pathname + '?f=' + k); } catch (e) {}
    var sc = S(); if (sc) sc.pulse();
    if (scrollTop) top();
    render(true);
  }
  function top(){ if (LZ.lenis) LZ.lenis.scrollTo(0, { duration: 1.4 }); else window.scrollTo({ top: 0, behavior: 'smooth' }); }
  var tabs = [].slice.call(document.querySelectorAll('.cg-sw button'));
  tabs.forEach(function(b, i){
    b.addEventListener('click', function(){ switchTo(b.dataset.f); });
    b.addEventListener('keydown', function(e){
      var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
      if (n === null) return; e.preventDefault(); var t = tabs[(n + tabs.length) % tabs.length]; t.focus(); switchTo(t.dataset.f);
    });
  });

  function quiz(){
    var f = F[fam], r = $('gdR'), step = ans.length;
    $('gdProg').style.transform = 'scaleX(' + (step / f.q.length) + ')';
    if (step < f.q.length) {
      $('gdStep').textContent = 'Question ' + (step + 1) + ' of ' + f.q.length;
      var q = f.q[step];
      r.innerHTML = '<h3 class="gd-q">' + esc(q[0]) + '</h3><div class="gd-o">' + q[1].map(function(o, i){ return '<button type="button" class="gd-b" data-a="' + o[0] + '"><span class="mono">' + String.fromCharCode(65 + i) + '</span>' + esc(o[1]) + '</button>'; }).join('') + '</div>' +
        (step ? '<button type="button" class="gd-back" id="gdBack">Back</button>' : '');
      if (gsap && !reduce) gsap.fromTo(r.children, { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.05 });
      return;
    }
    $('gdStep').textContent = 'Your match';
    var list = items().map(function(p){
      var sc = f.score[p.code] || {}, s = 0, why = [];
      ans.forEach(function(a, qi){ if (sc[a]) { s += sc[a]; why.push(f.q[qi][1].filter(function(o){ return o[0] === a; })[0][1]); } });
      return { p: p, s: s, why: why };
    }).sort(function(a, b){ return b.s - a.s; });
    var best = list[0], next = list[1];
    var inE = get(EKEY, []).indexOf(keyOf(best.p)) >= 0;
    r.innerHTML = '<div class="gd-res"><div class="gd-img"><img src="' + esc(best.p.img) + '" alt=""></div><div><p class="mono">Suggested match</p><h3>' + esc(best.p.name) + '</h3><p class="mono gd-c">' + esc(best.p.code) + '</p>' +
      (best.why.length ? '<ul class="gd-why">' + best.why.map(function(w){ return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="gd-a"><button type="button" class="btn neon" id="gdEnq">' + (inE ? 'In enquiry' : 'Add to enquiry') + '</button><a class="btn ghost" href="description.html?c=' + encodeURIComponent(best.p.code) + '">View details</a></div>' +
      (next ? '<p class="gd-alt">Also worth a look: <a href="description.html?c=' + encodeURIComponent(next.p.code) + '">' + esc(next.p.name) + '</a>. <button type="button" class="gd-cmp" id="gdCmp">Compare both</button></p>' : '') +
      '<p class="gd-note">Based on the specifications listed for each model. Our specialists can confirm the right choice for your application.</p>' +
      '<button type="button" class="gd-back" id="gdAgain">Start again</button></div></div>';
    if (gsap && !reduce) gsap.fromTo('.gd-res > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.08 });
    var sc = S(); if (sc) sc.pulse();
    $('gdEnq').addEventListener('click', function(){
      var l = get(EKEY, []), k = keyOf(best.p); if (l.indexOf(k) < 0) l.push(k); put(EKEY, l); this.textContent = 'In enquiry'; badge(); render(false);
    });
    $('gdAgain').addEventListener('click', function(){ ans = []; quiz(); });
    var c = $('gdCmp'); if (c) c.addEventListener('click', function(){ put(CKEY, [best.p.code, next.p.code]); location.href = 'compare.html?p=' + best.p.code + ',' + next.p.code; });
  }
  $('gdR').addEventListener('click', function(e){
    var b = e.target.closest('.gd-b'); if (b) { ans.push(b.dataset.a); quiz(); return; }
    if (e.target.id === 'gdBack') { ans.pop(); quiz(); }
  });

  $('cgList').addEventListener('click', function(e){
    var b = e.target.closest('[data-enq]'); if (!b) return;
    var p = by(b.dataset.enq), l = get(EKEY, []), k = keyOf(p);
    if (l.indexOf(k) < 0) { l.push(k); var sc = S(); if (sc) sc.pulse(); } else l = l.filter(function(x){ return x !== k; });
    put(EKEY, l); b.classList.toggle('on'); b.textContent = l.indexOf(k) >= 0 ? 'In enquiry' : 'Add to enquiry'; badge();
  });

  render(false);
  if (gsap && window.ScrollTrigger && !reduce) {
    gsap.fromTo('.gd', { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.gd', start: 'top 88%', once: true } });
    gsap.fromTo('.om', { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '#omG', start: 'top 88%', once: true } });
  }
})();
