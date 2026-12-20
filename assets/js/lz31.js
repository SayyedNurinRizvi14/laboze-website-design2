(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('adToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  var body = $('tcBody'); if (!body) return;
  var VER = JSON.parse($('tcV').textContent), C = $$('.tc-c'), idx = $$('#tcIdx a');
  function go(el){ if (LZ.lenis) LZ.lenis.scrollTo(el, { offset: -170, duration: 1.1 }); else el.scrollIntoView({ behavior: 'smooth' }); el.classList.add('flash'); setTimeout(function(){ el.classList.remove('flash'); }, 1600); }
  idx.forEach(function(a){ a.addEventListener('click', function(e){ e.preventDefault(); var t = $(a.dataset.s); go(t); history.replaceState(null, '', '#' + t.id); }); });

  var st = get('lz-terms', {}), seen = $('tcSeen');
  if (st.ver && st.ver !== VER) { seen.hidden = false; seen.classList.add('upd'); seen.textContent = 'Updated since your last visit'; st.read = []; }
  else if (st.done && st.ver === VER) { seen.hidden = false; seen.textContent = 'You have read this version'; }
  st.ver = VER; st.read = st.read || []; put('lz-terms', st);

  function spy(){
    var r = body.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * 0.5 - r.top) / r.height)); $('tcBar').style.transform = 'scaleX(' + p + ')';
    var on = C[0].id; C.forEach(function(c){ var b = c.getBoundingClientRect(); if (b.top < innerHeight * 0.45) on = c.id; if (b.bottom < innerHeight * 0.6 && st.read.indexOf(c.id) < 0) { st.read.push(c.id); put('lz-terms', st); } });
    C.forEach(function(c){ c.classList.toggle('on', c.id === on); });
    idx.forEach(function(a){ a.classList.toggle('on', a.dataset.s === on); a.classList.toggle('read', st.read.indexOf(a.dataset.s) > -1); });
    if (st.read.length >= C.length && !st.done) { st.done = true; put('lz-terms', st); $('tcEndH').textContent = 'You have read every clause.'; seen.hidden = false; seen.classList.remove('upd'); seen.textContent = 'You have read this version'; }
  }
  if (LZ.lenis) LZ.lenis.on('scroll', spy); addEventListener('scroll', spy, { passive: true });

  $$('.tc-mode button').forEach(function(b){ b.addEventListener('click', function(){ body.dataset.m = b.dataset.m; $$('.tc-mode button').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); put('lz-terms-mode', b.dataset.m); if (ST) ST.refresh(); }); });
  var m0 = get('lz-terms-mode', 'both'); var b0 = document.querySelector('.tc-mode button[data-m="' + m0 + '"]'); if (b0) b0.click();

  var orig = C.map(function(c){ return [c.querySelector('.tc-plain').innerHTML, c.querySelector('.tc-legal').innerHTML]; }), tmr;
  function mark(html, q){ if (!q) return html; var re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'); return html.replace(/>([^<]+)</g, function(m, t){ return '>' + t.replace(re, '<mark class="hit">$1</mark>') + '<'; }); }
  $('tcQ').addEventListener('input', function(){ var q = this.value.trim(); clearTimeout(tmr); tmr = setTimeout(function(){
    var n = 0, first = null;
    C.forEach(function(c, i){ var a = mark(orig[i][0], q.length > 1 ? q : ''), b = mark(orig[i][1], q.length > 1 ? q : ''); c.querySelector('.tc-plain').innerHTML = a; c.querySelector('.tc-legal').innerHTML = b; var k = (a + b).split('class="hit"').length - 1; n += k; c.classList.toggle('nohit', q.length > 1 && !k); if (k && !first) first = c; });
    $('tcHits').textContent = q.length > 1 ? n + ' found' : ''; if (first) go(first);
  }, 220); });
  body.addEventListener('click', function(e){ var b = e.target.closest('button[data-a="link"]'); if (!b) return; var id = b.closest('.tc-c').id, u = location.href.split('#')[0] + '#' + id; if (navigator.clipboard) navigator.clipboard.writeText(u).then(function(){ toast('Link to this clause copied'); }); });
  $('tcPrint').addEventListener('click', function(){ window.print(); });
  if (location.hash && $(location.hash.slice(1))) setTimeout(function(){ go($(location.hash.slice(1))); }, 800);

  if (gsap && !reduce) {
    gsap.to('.sl-s', { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', delay: 0.4 });
    gsap.to('.sl-k', { strokeDashoffset: 0, duration: 0.6, ease: 'power2.out', delay: 2 });
    gsap.from('.tc-t, .tc-sub, .tc-meta', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: 0.2 });
    if (ST) C.forEach(function(c){ gsap.from(c.children, { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: c, start: 'top 88%', once: true } }); });
  } else { $$('.sl-s,.sl-k').forEach(function(p){ p.style.strokeDashoffset = 0; }); }
  spy();
})();
