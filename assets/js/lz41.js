(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('pnToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2600); }
  function go(t){ if (!t) return; if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -80, duration: 1.3 }); else t.scrollIntoView({ behavior: 'smooth' }); }

  var F = $('pnF'), step = 0, panes = F.querySelectorAll('.pn-p'), dots = $('pnProg').children;
  var TYPES = { dist: 'Distributor', svc: 'Service partner', inst: 'Institutional reseller' };
  function vals(n){ return [].map.call(F.querySelectorAll('input[name=' + n + ']:checked'), function(x){ return x.value; }); }
  function tsum(){
    var v = vals('terr'), by = {};
    F.querySelectorAll('input[name=terr]:checked').forEach(function(x){ (by[x.dataset.r] = by[x.dataset.r] || []).push(x.value); });
    $('pnTsum').textContent = v.length ? v.length + ' selected · ' + Object.keys(by).map(function(r){ return r + ' (' + by[r].length + ')'; }).join(', ') : 'None selected';
    document.querySelectorAll('.pn-all').forEach(function(b){ var all = F.querySelectorAll('input[name=terr][data-r="' + b.dataset.r + '"]'), on = [].filter.call(all, function(x){ return x.checked; }).length; b.textContent = on === all.length ? 'Clear' : 'Select all'; });
  }
  F.addEventListener('change', function(e){ if (e.target.name === 'terr') tsum(); if (e.target.name) save(); });
  document.querySelectorAll('.pn-all').forEach(function(b){ b.addEventListener('click', function(){ var all = F.querySelectorAll('input[name=terr][data-r="' + b.dataset.r + '"]'), on = [].every.call(all, function(x){ return x.checked; }); all.forEach(function(x){ x.checked = !on; }); tsum(); save(); }); });

  function show(n){
    step = n;
    panes.forEach(function(p, i){ p.hidden = i !== n; });
    [].forEach.call(dots, function(d, i){ d.classList.toggle('on', i === n); d.classList.toggle('ok', i < n); });
    $('pnBack').disabled = n === 0;
    $('pnNext').firstChild.nodeValue = n === 3 ? 'Submit application ' : 'Continue ';
    $('pnMsg').textContent = '';
    if (n === 3) review();
  }
  function need(names){
    var bad = null;
    names.forEach(function(k){ var el = F[k], v = el.value.trim(), ok = v && (k !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) && (k !== 'phone' || v.replace(/\D/g, '').length >= 8); el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !bad) bad = el; });
    if (bad) { $('pnMsg').textContent = 'Please check the highlighted fields.'; bad.focus(); }
    return !bad;
  }
  function review(){
    var t = (document.querySelector('input[name=ptype]:checked') || {}).value, rows = [
      ['Partner type', TYPES[t]], ['Company', F.company.value + (F.web.value ? ' · ' + F.web.value : '')], ['Contact', F.name.value + (F.role.value ? ', ' + F.role.value : '')], ['Email and phone', F.email.value + ' · ' + F.phone.value], ['City', F.city.value],
      ['Experience', vals('yrs')[0] + ' years · team of ' + vals('team')[0]], ['Customers', vals('cust').join(', ') || 'Not given'], ['Can offer', vals('cap').join(', ') || 'Not given'], ['Territory', vals('terr').join(', ')]
    ];
    $('pnRev').innerHTML = rows.map(function(r){ return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '<dt></dt><dd><button type="button" class="pn-a" data-edit>Edit details</button></dd>';
  }
  $('pnRev').addEventListener('click', function(e){ if (e.target.closest('[data-edit]')) show(0); });
  $('pnBack').addEventListener('click', function(){ if (step > 0) show(step - 1); });
  $('pnNext').addEventListener('click', function(){
    if (step === 0 && !need(['company', 'name', 'email', 'phone', 'city'])) return;
    if (step === 1 && !vals('cust').length) { $('pnMsg').textContent = 'Choose at least one type of customer.'; return; }
    if (step === 2 && !vals('terr').length) { $('pnMsg').textContent = 'Choose at least one region you cover.'; return; }
    if (step < 3) { show(step + 1); go($('apply')); return; }
    if (!F.ok.checked) { $('pnMsg').textContent = 'Please accept the privacy note.'; F.ok.focus(); return; }
    var ref = 'PTN-' + Date.now().toString(36).toUpperCase().slice(-6), t = document.querySelector('input[name=ptype]:checked').value;
    var rec = { ref: ref, type: TYPES[t], company: F.company.value.trim(), web: F.web.value.trim(), name: F.name.value.trim(), role: F.role.value.trim(), email: F.email.value.trim(), phone: F.phone.value.trim(), city: F.city.value.trim(), tax: F.tax.value.trim(), yrs: vals('yrs')[0], team: vals('team')[0], cust: vals('cust'), cap: vals('cap'), brands: F.brands.value.trim(), terr: vals('terr'), at: new Date().toISOString() };
    var l = get('lz-partner-apps', []); l.unshift(rec); put('lz-partner-apps', l.slice(0, 10)); try { localStorage.removeItem('lz-partner-draft'); } catch (x) {}
    panes.forEach(function(p){ p.hidden = true; }); F.querySelector('.pn-nav').hidden = true; $('pnProg').hidden = true;
    var d = $('pnDone'); d.hidden = false;
    d.innerHTML = '<b>Thank you, ' + esc(rec.name.split(' ')[0]) + '.</b><p>Your application as a ' + esc(rec.type.toLowerCase()) + ' for ' + rec.terr.length + ' region' + (rec.terr.length === 1 ? '' : 's') + ' is ready for our partner team. They reply to ' + esc(rec.email) + '.</p><span>' + ref + '</span><p>Saved on this device. Applications reach the team once the website is connected.</p>';
    toast('Application ' + ref + ' saved'); var s = window.LZ4 && window.LZ4.scene; if (s && s.gather) s.gather();
  });

  function save(){
    var d = {}; [].forEach.call(F.elements, function(el){ if (!el.name || el.name === 'ok') return; if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked) (d[el.name] = d[el.name] || []).push(el.value); } else d[el.name] = el.value; });
    put('lz-partner-draft', d);
  }
  F.addEventListener('input', function(e){ if (e.target.name) save(); });
  var dr = get('lz-partner-draft', null);
  if (dr) [].forEach.call(F.elements, function(el){ if (!el.name || !(el.name in dr)) return; if (el.type === 'checkbox' || el.type === 'radio') el.checked = dr[el.name].indexOf(el.value) > -1; else el.value = dr[el.name]; });
  tsum();

  $('pnTypes').addEventListener('change', function(e){ if (e.target.name === 'ptype') toast(TYPES[e.target.value] + ' selected'); });
  document.querySelectorAll('a[data-scroll]').forEach(function(a){ a.addEventListener('click', function(e){ var t = document.querySelector(a.getAttribute('href')); if (!t) return; e.preventDefault(); go(t); }); });

  if (gsap && !reduce) {
    gsap.from('.pn-t span, .pn-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.2 });
    gsap.from('.pn-sub, .pn-cta, .pn-film', { y: 30, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.45 });
    var rv = function(sel, trig){ var t = document.querySelector(trig); if (!t || !('IntersectionObserver' in window)) return; var o = new IntersectionObserver(function(en){ if (!en[0].isIntersecting) return; o.disconnect(); gsap.from(sel, { y: 36, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08 }); }, { rootMargin: '0px 0px -12% 0px' }); o.observe(t); };
    rv('.pn-tc', '.pn-tg'); rv('.pn-steps li', '.pn-steps');
    if (ST) gsap.to('.pn-film video', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.pn-film', start: 'top bottom', end: 'bottom top', scrub: true } });
  }
})();
