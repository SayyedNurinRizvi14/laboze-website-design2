(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('rsToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2600); }
  var PROD = [], ART = []; try { PROD = JSON.parse($('prodData').textContent); ART = JSON.parse($('rsArt').textContent); } catch (e) {}
  var FAM = ['Laboratory shakers', 'Stirrers', 'Ultrasonic cleaners'];
  PROD.forEach(function(p, i){ p.fam = i < 4 ? 0 : i < 8 ? 1 : 2; });
  var items = [];
  PROD.forEach(function(p){ items.push({ type: 'Datasheet', fam: p.fam, t: p.name, s: p.code + ' · ' + FAM[p.fam], img: p.img, code: p.code, meta: 'PDF · 1 page', act: 'sheet', key: (p.name + ' ' + p.code + ' ' + FAM[p.fam] + ' ' + p.spec.map(function(r){ return r.join(' '); }).join(' ')).toLowerCase() }); });
  [['shaker', 0, 'Laboratory shakers catalogue', 'assets/img/products/bzds-502.webp'], ['stirrer', 1, 'Stirrers catalogue', 'assets/img/products/bzhs-601.webp'], ['ultrasonic', 2, 'Ultrasonic cleaners catalogue', 'assets/img/products/bzmu-501.webp'], ['all', -1, 'Complete product catalogue', 'assets/img/products/bzdts-501.webp']].forEach(function(c){ items.push({ type: 'Catalogue', fam: c[1], t: c[2], s: c[1] < 0 ? 'Every family, every model' : '4 models with full specifications', img: c[3], href: 'singlecatalog.html?c=' + c[0], meta: 'Interactive · printable', key: (c[2] + ' catalog catalogue ' + (FAM[c[1]] || 'all')).toLowerCase() }); });
  ART.forEach(function(a){ var k = (a.t + ' ' + a.x).toLowerCase(), f = /shak/.test(k) ? 0 : /stir/.test(k) ? 1 : /ultra|sonic|clean/.test(k) ? 2 : -1; items.push({ type: 'Guide', fam: f, t: a.t, s: a.x, img: a.img, cover: true, href: 'blogdetails.html?a=' + a.s, meta: a.r + ' min read', key: (k + ' guide ' + a.c).toLowerCase() }); });
  [['User manuals', 'Operation, safety and care for each model'], ['Calibration certificates', 'Issued per instrument after calibration'], ['Tender and compliance documents', 'For purchase committees and audits']].forEach(function(r){ items.push({ type: 'On request', fam: -1, t: r[0], s: r[1], img: 'assets/img/laboze-mark.png', meta: 'Sent by email', act: 'req', key: (r[0] + ' ' + r[1] + ' manual certificate tender').toLowerCase() }); });

  $('rsStats').innerHTML = [['Datasheet', 'Datasheets'], ['Catalogue', 'Catalogues'], ['Guide', 'Guides']].map(function(x){ return '<div><b>' + items.filter(function(i){ return i.type === x[0]; }).length + '</b><span>' + x[1] + '</span></div>'; }).join('');
  $('rsItem').innerHTML = PROD.map(function(p){ return '<option value="' + p.code + '">' + esc(p.name) + ' · ' + p.code + '</option>'; }).join('');

  var st = { q: '', t: '', f: '' };
  function render(){
    var q = st.q.trim().toLowerCase(), toks = q.split(/\s+/).filter(Boolean);
    var list = items.filter(function(i){ return (!st.t || i.type === st.t) && (st.f === '' || i.fam === +st.f || i.fam === -1 && i.type !== 'Datasheet') && toks.every(function(t){ return i.key.indexOf(t) > -1; }); });
    $('rsCount').innerHTML = '<b>' + list.length + '</b> of ' + items.length + ' documents';
    $('rsNone').hidden = list.length > 0;
    $('rsItems').innerHTML = list.map(function(i){
      var tag = '<span class="rs-tag' + (i.type === 'On request' ? ' req' : '') + '">' + i.type + '</span>';
      var ICO = { 'User manuals': '<path d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h9"/><path d="M9 8h5"/>', 'Calibration certificates': '<circle cx="12" cy="10" r="5"/><path d="m9.5 14.5-1.5 6 4-2 4 2-1.5-6"/><path d="m10 10 1.5 1.5L14.5 8.5"/>', 'Tender and compliance documents': '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v3h6V3"/><path d="m9 12 2 2 4-4"/><path d="M9 17h6"/>' };
      var inner = i.act === 'req' ? '<div class="rs-th rs-rq"><span class="rs-rqp"><i></i><i></i><i></i><i></i></span><span class="rs-rqi"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (ICO[i.t] || '') + '</svg></span>' + tag + '</div><div class="rs-cb"><div><b>' + esc(i.t) + '</b><span>' + esc(i.s) + '</span></div><div class="rs-cf"><span>' + esc(i.meta) + '</span><i>Request →</i></div></div>' : '<div class="rs-th"><img src="' + esc(i.img) + '" alt="" loading="lazy"' + (i.cover ? ' class="cov"' : '') + '>' + (i.type === 'Datasheet' ? '<span class="rs-sheet"></span>' : '') + tag + '</div><div class="rs-cb"><div><b>' + esc(i.t) + '</b><span>' + esc(i.s) + '</span></div><div class="rs-cf"><span>' + esc(i.meta) + '</span><i>' + (i.act === 'sheet' ? 'Preview' : i.act === 'req' ? 'Request' : 'Open') + ' →</i></div></div>';
      return i.href ? '<a class="rs-card" href="' + i.href + '">' + inner + '</a>' : '<button type="button" class="rs-card" data-act="' + i.act + '" data-code="' + (i.code || '') + '" data-t="' + esc(i.t) + '">' + inner + '</button>';
    }).join('');
    if (gsap && !reduce) gsap.from('#rsItems .rs-card', { y: 16, opacity: 0, duration: 0.5, stagger: 0.02, ease: 'expo.out', overwrite: true });
  }
  var qT; $('rsQ').addEventListener('input', function(){ clearTimeout(qT); var v = this.value; qT = setTimeout(function(){ st.q = v; render(); }, 120); });
  $('rsType').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; st.t = b.dataset.t; [].forEach.call(this.children, function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); render(); });
  $('rsFam').addEventListener('change', function(){ st.f = this.value; render(); });
  function view(list){ $('rsItems').classList.toggle('list', list); $('rsGrid').setAttribute('aria-pressed', !list); $('rsList').setAttribute('aria-pressed', list); put('lz-rs-view', list ? 'list' : 'grid'); }
  $('rsGrid').addEventListener('click', function(){ view(false); }); $('rsList').addEventListener('click', function(){ view(true); });
  if (get('lz-rs-view', '') === 'list') view(true);
  addEventListener('keydown', function(e){ if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('rsQ').focus(); } if (e.key === 'Escape' && !$('rsModal').hidden) close(); });

  var modal = $('rsModal'), cur = null, lastFocus = null; document.body.appendChild(modal); document.body.appendChild($('rsToast'));
  function sheet(code){
    var p = PROD.filter(function(x){ return x.code === code; })[0]; if (!p) return;
    cur = p; lastFocus = document.activeElement;
    $('rsSheet').innerHTML = '<article class="rs-doc"><div class="rs-dh"><img src="assets/img/laboze-logo.png" alt="Laboze"><span>PRODUCT DATASHEET</span></div><div class="rs-dt"><div><h2 id="rsSheetT">' + esc(p.name) + '</h2><span class="code">' + esc(p.code) + '</span><p>' + esc(p.name) + ' from the Laboze ' + FAM[p.fam].toLowerCase() + ' range, for research, testing and teaching laboratories. Contact our team for configuration, accessories and installation.</p></div><div class="rs-dimg"><img src="' + esc(p.img) + '" alt=""></div></div><div class="rs-dspec"><h3>Key specifications</h3><table>' + p.spec.map(function(r){ return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '<tr><td>Power supply</td><td><mark>[to be confirmed]</mark></td></tr><tr><td>Dimensions and weight</td><td><mark>[to be confirmed]</mark></td></tr></table></div><div class="rs-df"><span>Specifications may change without notice. Confirm with your quotation.</span><span>Laboze · <mark>[website]</mark></span></div></article>';
    modal.hidden = false; document.documentElement.style.overflow = 'hidden'; if (LZ.lenis) LZ.lenis.stop();
    modal.querySelector('.rs-x').focus();
    try { history.replaceState(null, '', location.pathname + '?doc=' + code); } catch (e) {}
    if (gsap && !reduce) { gsap.from('.rs-mbox', { y: 40, opacity: 0, scale: 0.97, duration: 0.6, ease: 'expo.out' }); gsap.from('.rs-doc', { y: 30, opacity: 0, duration: 0.8, ease: 'expo.out', delay: 0.1 }); }
  }
  function close(){ modal.hidden = true; document.documentElement.style.overflow = ''; if (LZ.lenis) LZ.lenis.start(); try { history.replaceState(null, '', location.pathname); } catch (e) {} if (lastFocus) lastFocus.focus(); }
  modal.addEventListener('click', function(e){ if (e.target.closest('[data-close]')) close(); });
  modal.addEventListener('keydown', function(e){ if (e.key !== 'Tab') return; var f = [].slice.call(modal.querySelectorAll('button')); if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } });
  $('rsPrint').addEventListener('click', function(){ document.body.classList.add('rs-printing'); setTimeout(function(){ window.print(); document.body.classList.remove('rs-printing'); }, 60); });
  $('rsCopy').addEventListener('click', function(){ var u = location.origin + location.pathname + '?doc=' + cur.code; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function(){ toast('Link copied'); }, function(){ window.prompt('Copy this link', u); }); });
  $('rsAdd').addEventListener('click', function(){ var l = get('lz-enquiry', []); if (l.indexOf(cur.code) < 0) { l.push(cur.code); put('lz-enquiry', l); toast(cur.name + ' added to your enquiry'); } else toast('Already in your enquiry'); var c = $('enqCount'); if (c) { c.textContent = l.length; c.hidden = false; } });

  $('rsItems').addEventListener('click', function(e){
    var b = e.target.closest('button.rs-card'); if (!b) return;
    if (b.dataset.act === 'sheet') sheet(b.dataset.code);
    else { var t = $('request'); var m = { 'User manuals': 'User manual', 'Calibration certificates': 'Calibration certificate', 'Tender and compliance documents': 'Tender or compliance documents' }[b.dataset.t]; if (m) $('rsF').doc.value = m; if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -80, duration: 1.3 }); else t.scrollIntoView({ behavior: 'smooth' }); setTimeout(function(){ $('rsF').email.focus({ preventScroll: true }); }, 900); }
  });

  $('rsF').addEventListener('submit', function(e){
    e.preventDefault();
    var f = this, v = f.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { f.email.setAttribute('aria-invalid', 'true'); $('rsMsg').textContent = 'Please enter a valid work email.'; f.email.focus(); return; }
    f.email.setAttribute('aria-invalid', 'false');
    var l = get('lz-doc-requests', []); l.unshift({ item: f.item.value, doc: f.doc.value, email: v, serial: f.serial.value.trim(), at: new Date().toISOString() }); put('lz-doc-requests', l.slice(0, 20));
    $('rsMsg').textContent = 'Request saved on this device. Our team receives it once the website is connected.';
    toast(f.doc.value + ' requested'); f.reset();
  });

  render();
  var d = new URLSearchParams(location.search).get('doc'); if (d) setTimeout(function(){ sheet(d.toUpperCase()); }, 400);
  if (gsap && !reduce) { gsap.from('.rs-t span, .rs-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.2 }); gsap.from('.rs-stats div, .rs-bar', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.07, delay: 0.45 }); }
})();
