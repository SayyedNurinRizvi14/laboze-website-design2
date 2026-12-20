(function(){
  var LZ = window.LZ || {}, reduce = !!LZ.reduce, gsap = window.gsap;
  function $(id){ return document.getElementById(id); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(t){ var e = $('tgToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2300); }
  var P = []; try { P = JSON.parse($('prodData').textContent); } catch (e) {}
  function prod(c){ return P.filter(function(p){ return p.code === c; })[0] || P[0]; }
  function fmt(d){ if (!d) return ''; var x = new Date(d + 'T00:00:00'); return isNaN(x) ? '' : x.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }

  function enc(o){ var j = JSON.stringify(o), b = btoa(unescape(encodeURIComponent(j))); return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function dec(s){ try { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); } catch (e) { return null; } }
  var BASE = location.href.split('?')[0].split('#')[0];
  function pack(t){ var o = { c: t.code, s: t.ser }; if (t.asset) o.a = t.asset; if (t.loc) o.l = t.loc; if (t.own) o.o = t.own; if (t.inst) o.i = t.inst; if (t.next) o.n = t.next; return BASE + '?p=' + enc(o); }

  function qrSvg(text){
    if (!window.qrcode) return '';
    var q = qrcode(0, 'M'); q.addData(text); q.make();
    var n = q.getModuleCount(), d = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
    return '<svg viewBox="-1 -1 ' + (n + 2) + ' ' + (n + 2) + '" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect x="-1" y="-1" width="' + (n + 2) + '" height="' + (n + 2) + '" fill="#fff"/><path d="' + d + '" fill="#130c18"/></svg>';
  }
  function label(t){
    var p = prod(t.code), dark = t.style !== 'light';
    var meta = [t.ser ? 'S/N ' + t.ser : 'S/N —', t.asset ? 'ID ' + t.asset : '', t.loc || '', t.next ? 'SERVICE ' + fmt(t.next).toUpperCase() : ''].filter(Boolean).slice(0, 3);
    return '<div class="tg-label ' + (dark ? 'dark' : 'light') + '"><div class="lt"><div class="lg"><img src="assets/img/' + (dark ? 'laboze-logo-light.png' : 'laboze-logo.png') + '" alt="Laboze"></div><div class="ln">' + esc(p.name) + '</div><div class="lc">' + esc(p.code) + '</div><div class="lm">' + meta.map(function(m){ return '<span>' + esc(m) + '</span>'; }).join('') + '</div></div><div class="lq">' + qrSvg(pack(t)) + '</div></div>';
  }

  var q = new URLSearchParams(location.search).get('p');
  if (q) {
    var o = dec(q);
    if (o && o.c) {
      var p = prod(o.c); document.body.classList.add('has-pass'); $('passport').hidden = false;
      document.title = p.name + ' · ' + (o.s || '') + ' | Laboze';
      $('ppImg').src = p.img; $('ppImg').alt = p.name; $('ppCode').textContent = p.code; $('ppName').textContent = p.name;
      var due = o.n && new Date(o.n + 'T00:00:00') < new Date();
      var rows = [['Serial number', o.s], ['Asset ID', o.a], ['Location', o.l], ['Responsible', o.o], ['Installed', fmt(o.i)], ['Next service', o.n ? fmt(o.n) + (due ? ' · overdue' : '') : '']].filter(function(r){ return r[1]; });
      p.spec.forEach(function(s){ rows.push(s); });
      $('ppDl').innerHTML = rows.map(function(r){ return '<div' + (r[0] === 'Next service' && due ? ' class="due"' : '') + '><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
      $('ppAct').innerHTML = '<a class="tg-a tg-pri" href="service.html">Book service</a><a class="tg-a" href="safety.html">Safety checklist</a><a class="tg-a" href="resources.html?doc=' + encodeURIComponent(p.code) + '">Manual &amp; datasheet</a><a class="tg-a" href="description.html?c=' + encodeURIComponent(p.code) + '">Product page</a><a class="tg-a" href="contactus.html">Report a problem</a>';
      if (gsap && !reduce) gsap.from('.tg-pimg, .tg-pg > div:last-child', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12 });
      return;
    }
  }

  $('tgCode').innerHTML = P.map(function(p){ return '<option value="' + p.code + '">' + esc(p.name) + ' · ' + p.code + '</option>'; }).join('');
  $('tgCode').value = 'BZHS-601';
  var style = 'dark';
  var F = { code: $('tgCode'), ser: $('tgSer'), asset: $('tgAsset'), loc: $('tgLoc'), own: $('tgOwn'), inst: $('tgInst'), next: $('tgNext') };
  function cur(){ var t = { style: style }; Object.keys(F).forEach(function(key){ t[key] = F[key].value.trim(); }); t.ser = t.ser.toUpperCase(); t.asset = t.asset.toUpperCase(); return t; }
  var live = $('tgLive');
  function render(){ var t = cur(); if (!t.ser) t.ser = 'HS601-24-00123'; live.outerHTML = label(t).replace('<div class="tg-label', '<div id="tgLive" class="tg-label'); live = $('tgLive'); }
  var rt; Object.keys(F).forEach(function(key){ F[key].addEventListener('input', function(){ clearTimeout(rt); rt = setTimeout(render, 120); F[key].classList.remove('bad'); }); });
  $('tgStyle').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; style = b.dataset.v; [].forEach.call(this.children, function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); render(); });
  render();
  $('tgHeroTag').innerHTML = label({ code: 'BZHS-601', ser: 'HS601-24-00123', asset: 'QC-LAB-014', loc: 'QC Lab, Bench 3', style: 'dark' });
  var hw = $('tgHowTag'); if (hw) hw.innerHTML = label({ code: 'BZHS-601', ser: 'HS601-24-00123', asset: 'QC-LAB-014', loc: 'QC Lab, Bench 3', style: 'dark' });

  var S = get('lz-tags', []);
  var GHOST = [{ code: 'BZHS-601', ser: 'HS601-24-00123', asset: 'QC-LAB-014', loc: 'QC Lab, Bench 3', next: '2027-03-01', style: 'dark' }, { code: 'BZUC-603', ser: 'UC603-25-0007', loc: 'Wash room', next: '2027-01-15', style: 'light' }, { code: 'BZSK-501', ser: 'SK501-24-0081', asset: 'MICRO-07', loc: 'Micro Lab', style: 'dark' }, { code: 'BZMS-501', ser: 'MS501-23-0042', loc: 'Teaching lab', next: '2026-12-20', style: 'light' }];
  function sheet(){
    var ghost = !S.length;
    $('tgN').textContent = S.length; $('tgEmpty').hidden = true;
    document.querySelector('.tg-a4').classList.toggle('is-ghost', ghost);
    $('tgGrid').innerHTML = ghost ? GHOST.map(function(t){ return '<div class="tg-it tg-gh" aria-hidden="true">' + label(t) + '</div>'; }).join('') + '<p class="tg-ghn"><b>Sample sheet.</b> Add your first label above and these examples disappear.</p>' : S.map(function(t, i){ return '<div class="tg-it">' + label(t) + '<button type="button" class="tg-x" data-i="' + i + '" aria-label="Remove label">×</button></div>'; }).join('');
  }
  $('tgGrid').addEventListener('click', function(e){ var b = e.target.closest('.tg-x'); if (!b) return; S.splice(+b.dataset.i, 1); put('lz-tags', S); sheet(); });
  $('tgF').addEventListener('submit', function(e){
    e.preventDefault(); var t = cur(), err = '';
    if (!t.ser) { err = 'Add the serial number from the instrument rating plate.'; F.ser.classList.add('bad'); F.ser.focus(); }
    else if (S.some(function(x){ return x.code === t.code && x.ser === t.ser; })) err = 'That instrument is already on the sheet.';
    $('tgErr').textContent = err; if (err) return;
    S.push(t); put('lz-tags', S); sheet(); toast('Label added · ' + S.length + ' on sheet');
    F.ser.value = ''; F.asset.value = ''; render();
  });
  $('tgImport').addEventListener('click', function(){
    var R = get('lz-registered', []), n = 0;
    R.forEach(function(r){ if (!r.code || !r.serial) return; if (S.some(function(x){ return x.code === r.code && x.ser === r.serial; })) return; S.push({ code: r.code, ser: r.serial, asset: '', loc: r.org || '', own: r.name || '', inst: r.inst || '', next: '', style: style }); n++; });
    put('lz-tags', S); sheet();
    toast(R.length ? n + ' instrument' + (n === 1 ? '' : 's') + ' imported' : 'No registered instruments in this browser yet');
  });
  $('tgClr').addEventListener('click', function(){ if (!S.length) return; S = []; put('lz-tags', S); sheet(); toast('Sheet cleared'); });
  $('tgPrint').addEventListener('click', function(){ if (!S.length) { toast('Add a label first'); return; } window.print(); });
  $('tgCsv').addEventListener('click', function(){
    if (!S.length) { toast('Add a label first'); return; }
    var rows = [['Model', 'Name', 'Serial', 'Asset ID', 'Location', 'Responsible', 'Installed', 'Next service', 'Passport link']].concat(S.map(function(t){ return [t.code, prod(t.code).name, t.ser, t.asset, t.loc, t.own, t.inst, t.next, pack(t)]; }));
    var csv = rows.map(function(r){ return r.map(function(v){ v = String(v || ''); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = 'laboze-instrument-inventory.csv'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });
  sheet();
  if (gsap && !reduce) { gsap.from('.tg-t span, .tg-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, delay: 0.2 }); gsap.from('.tg-hv', { y: 60, opacity: 0, duration: 1.5, ease: 'expo.out', delay: 0.35 }); }
})();
