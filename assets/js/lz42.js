(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('ltToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  function num(v){ if (v === '' || v == null) return null; var n = parseFloat(v); return isFinite(n) ? n : NaN; }
  function fmt(n){ if (!isFinite(n)) return '—'; var a = Math.abs(n); if (a !== 0 && (a < 1e-3 || a >= 1e7)) return n.toExponential(3).replace('e', ' × 10^'); var d = a >= 100 ? 1 : a >= 10 ? 2 : a >= 1 ? 3 : 4; return (+n.toFixed(d)).toLocaleString(undefined, { maximumFractionDigits: d }); }
  var CU = [[1, 'M'], [1e-3, 'mM'], [1e-6, 'µM'], [1e-9, 'nM']], VU = [[1, 'L'], [1e-3, 'mL'], [1e-6, 'µL']], MU = [[1, 'g'], [1e-3, 'mg'], [1e-6, 'µg']];
  function best(v, U){ for (var i = 0; i < U.length; i++) if (Math.abs(v) >= U[i][0] * 0.999) return [v / U[i][0], U[i][1]]; var l = U[U.length - 1]; return [v / l[0], l[1]]; }
  function bf(v, U){ var b = best(v, U); return fmt(b[0]) + ' ' + b[1]; }
  function lbl(sel){ return sel.options[sel.selectedIndex].text; }

  var last = {};
  var CALC = {
    dilution: function(f){
      var k = ['c1', 'v1', 'c2', 'v2'], v = {}, empty = [];
      k.forEach(function(n){ var x = num(f[n].value); f[n].parentNode.classList.remove('solve'); f[n].placeholder = ''; if (x === null) empty.push(n); else v[n] = x * +f[n + 'u'].value; });
      if (empty.length !== 1) return { err: empty.length ? 'Leave exactly one field empty to solve for it.' : 'Clear one field to choose what to solve.' };
      var s = empty[0], r;
      if (k.some(function(n){ return n !== s && !(v[n] > 0); })) return { err: 'Use numbers above zero.' };
      if (s === 'v1') r = v.c2 * v.v2 / v.c1; if (s === 'c1') r = v.c2 * v.v2 / v.v1; if (s === 'c2') r = v.c1 * v.v1 / v.v2; if (s === 'v2') r = v.c1 * v.v1 / v.c2;
      f[s].parentNode.classList.add('solve'); f[s].placeholder = 'solving';
      var isV = s[0] === 'v', U = isV ? VU : CU, out = bf(r, U), lab = { c1: 'Stock concentration', v1: 'Stock volume', c2: 'Final concentration', v2: 'Final volume' }[s];
      if (!isV && s === 'c2' && v.c1 < r) return { err: 'Final concentration cannot be above the stock.' };
      var work = 'C₁V₁ = C₂V₂ → ' + lab + ' = ' + out;
      if (s === 'v1') { var dil = v.v2 - r; if (dil < 0) return { err: 'Stock is weaker than the target. Use a stronger stock.' }; work += '<br>Take ' + bf(r, VU) + ' of stock and add ' + bf(dil, VU) + ' of diluent to make ' + bf(v.v2, VU) + '.'; }
      return { label: lab, value: out, work: work };
    },
    molarity: function(f){
      var mw = num(f.mw.value), m = num(f.m.value), v = num(f.v.value);
      if (!(mw > 0) || !(m > 0) || !(v > 0)) return { err: 'Enter molecular weight, concentration and volume.' };
      var g = mw * m * +f.mu.value * v * +f.vu.value;
      return { label: 'Weigh out', value: bf(g, MU), work: 'mass = ' + fmt(m) + ' ' + lbl(f.mu) + ' × ' + fmt(v) + ' ' + lbl(f.vu) + ' × ' + fmt(mw) + ' g/mol = ' + bf(g, MU) + '<br>Dissolve, then make up to ' + fmt(v) + ' ' + lbl(f.vu) + ' with solvent.' };
    },
    serial: function(f){
      var c = num(f.sc.value), d = num(f.sf.value), n = Math.round(num(f.sn.value)), V = num(f.sv.value);
      if (!(c > 0) || !(d > 1) || !(n >= 1 && n <= 20) || !(V > 0)) return { err: 'Use a factor above 1, between 1 and 20 steps, and a volume above zero.' };
      var t = V / d, dil = V - t, rows = '', tubes = '';
      for (var i = 1; i <= n; i++) { rows += '<tr><td>Tube ' + i + '</td><td>' + fmt(c / Math.pow(d, i)) + '</td><td>1:' + fmt(Math.pow(d, i)) + '</td></tr>'; tubes += '<i style="--o:' + Math.max(0.08, 1 - i / (n + 1)).toFixed(2) + '"></i>'; }
      return { label: 'Each step', value: fmt(t) + ' <small>µL into ' + fmt(dil) + ' µL</small>', plain: fmt(t) + ' µL into ' + fmt(dil) + ' µL', work: 'Transfer ' + fmt(t) + ' µL from the previous tube into ' + fmt(dil) + ' µL of diluent, mix, repeat. Final tube is 1:' + fmt(Math.pow(d, n)) + '.', extra: '<div class="lt-tube" aria-hidden="true">' + tubes + '</div><table class="lt-tbl"><thead><tr><th>Tube</th><th>Concentration</th><th>Dilution</th></tr></thead><tbody>' + rows + '</tbody></table>' };
    },
    percent: function(f){
      var p = num(f.pp.value), v = num(f.pv.value), t = (f.querySelector('input[name=pt]:checked') || {}).value;
      if (!(p > 0) || !(v > 0)) return { err: 'Enter a percent and a volume.' };
      if (t === 'vv' && p > 100) return { err: 'v/v cannot be above 100%.' };
      var ml = v * +f.pvu.value * 1000, amt = p / 100 * ml;
      return t === 'wv' ? { label: 'Weigh out', value: bf(amt, MU), work: p + '% w/v = ' + p + ' g per 100 mL → ' + fmt(p) + ' ÷ 100 × ' + fmt(ml) + ' mL = ' + bf(amt, MU) + '<br>Dissolve and make up to ' + fmt(v) + ' ' + lbl(f.pvu) + '.' } : { label: 'Measure out', value: bf(amt / 1000, VU), work: p + '% v/v → ' + bf(amt / 1000, VU) + ' of liquid, made up to ' + fmt(v) + ' ' + lbl(f.pvu) + '.' };
    },
    rcf: function(f){
      var r = num(f.rr.value), x = num(f.rx.value), m = (f.querySelector('input[name=rm]:checked') || {}).value;
      if (!(r > 0) || !(x > 0)) return { err: 'Enter the rotor radius and a speed above zero.' };
      if (m === 'toRcf') { var g = 1.118e-5 * r * x * x; return { label: 'Relative centrifugal force', value: fmt(g) + ' <small>× g</small>', plain: fmt(g) + ' × g', work: 'RCF = 1.118 × 10⁻⁵ × ' + fmt(r) + ' cm × ' + fmt(x) + '² = ' + fmt(g) + ' × g' }; }
      var rpm = Math.sqrt(x / (1.118e-5 * r)); return { label: 'Speed', value: fmt(rpm) + ' <small>rpm</small>', plain: fmt(rpm) + ' rpm', work: 'rpm = √(' + fmt(x) + ' ÷ (1.118 × 10⁻⁵ × ' + fmt(r) + ' cm)) = ' + fmt(rpm) + ' rpm' };
    },
    temp: function(f, src){
      var c = num(f.tc.value), F = num(f.tf.value), K = num(f.tk.value);
      if (src === 'tf' && F !== null) c = (F - 32) * 5 / 9; else if (src === 'tk' && K !== null) c = K - 273.15;
      if (c === null || !isFinite(c)) return { err: 'Type a temperature in any field.' };
      if (c < -273.15) return { err: 'That is below absolute zero.' };
      if (src !== 'tc') f.tc.value = +c.toFixed(2); if (src !== 'tf') f.tf.value = +(c * 9 / 5 + 32).toFixed(2); if (src !== 'tk') f.tk.value = +(c + 273.15).toFixed(2);
      return { label: 'Equals', value: fmt(c) + ' °C', work: fmt(c) + ' °C = ' + fmt(c * 9 / 5 + 32) + ' °F = ' + fmt(c + 273.15) + ' K' };
    }
  };
  var NAMES = { dilution: 'Dilution', molarity: 'Molarity', serial: 'Serial dilution', percent: 'Percent solution', rcf: 'RPM and RCF', temp: 'Temperature' };

  function run(panel, src){
    var t = panel.dataset.t, f = panel.querySelector('form'), r = CALC[t](f, src), o = panel.querySelector('.lt-out');
    last[t] = r;
    if (r.err) { o.innerHTML = '<p class="lt-err">' + r.err + '</p>'; return; }
    o.innerHTML = '<div class="lt-res"><div><p class="mono">' + esc(r.label) + '</p><p class="lt-big">' + r.value + '</p></div><div class="lt-acts"><button type="button" class="lt-a" data-copy>Copy</button><button type="button" class="lt-a" data-save>Save</button></div></div><p class="lt-work">' + r.work + '</p>' + (r.extra || '');
    put('lz-tools-' + t, [].reduce.call(f.elements, function(a, el){ if (el.name) a[el.name] = el.type === 'radio' ? (el.checked ? el.value : a[el.name]) : el.value; return a; }, {}));
  }
  var panels = [].slice.call(document.querySelectorAll('.lt-panel'));
  panels.forEach(function(p){
    var f = p.querySelector('form'), saved = get('lz-tools-' + p.dataset.t, null), def = {};
    [].forEach.call(f.elements, function(el){ if (el.name) def[el.name] = el.type === 'radio' ? (el.checked ? el.value : def[el.name]) : el.value; });
    if (saved) [].forEach.call(f.elements, function(el){ if (!el.name || !(el.name in saved)) return; if (el.type === 'radio') el.checked = el.value === saved[el.name]; else el.value = saved[el.name]; });
    f.addEventListener('input', function(e){ if (e.target.name === 'preset') { if (e.target.value) f.mw.value = e.target.value; } run(p, e.target.name); });
    f.addEventListener('change', function(e){ if (e.target.name === 'preset' && e.target.value) f.mw.value = e.target.value; run(p, e.target.name); });
    p.querySelector('.lt-reset').addEventListener('click', function(){ [].forEach.call(f.elements, function(el){ if (!el.name) return; if (el.type === 'radio') el.checked = el.value === def[el.name]; else el.value = def[el.name]; }); run(p, 'tc'); toast('Reset'); });
    p.querySelector('.lt-out').addEventListener('click', function(e){
      var r = last[p.dataset.t]; if (!r || r.err) return;
      var text = NAMES[p.dataset.t] + ': ' + r.label + ' ' + (r.plain || r.value).replace(/<[^>]+>/g, '') + ' — ' + r.work.replace(/<br>/g, ' ').replace(/<[^>]+>/g, '');
      if (e.target.closest('[data-copy]')) (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function(){ toast('Copied'); }, function(){ window.prompt('Copy', text); });
      if (e.target.closest('[data-save]')) { var l = get('lz-tools-saved', []); l.unshift({ t: p.dataset.t, label: r.label, v: (r.plain || r.value).replace(/<[^>]+>/g, ''), w: r.work.replace(/<br>/g, ' · ').replace(/<[^>]+>/g, ''), at: new Date().toISOString() }); put('lz-tools-saved', l.slice(0, 50)); hist(); toast('Saved to your notebook'); }
    });
    run(p, 'tc');
  });

  var nav = $('ltNav');
  function pick(t, focus){
    [].forEach.call(nav.children, function(b){ b.setAttribute('aria-selected', b.dataset.t === t ? 'true' : 'false'); b.tabIndex = b.dataset.t === t ? 0 : -1; });
    panels.forEach(function(p){ p.hidden = p.dataset.t !== t; });
    try { history.replaceState(null, '', location.pathname + '?tool=' + t); } catch (e) {}
    if (focus) { var i = document.querySelector('.lt-panel[data-t="' + t + '"] input'); if (i) i.focus({ preventScroll: true }); }
  }
  nav.addEventListener('click', function(e){ var b = e.target.closest('button'); if (b) pick(b.dataset.t, true); });
  nav.addEventListener('keydown', function(e){ var bs = [].slice.call(nav.children), i = bs.indexOf(document.activeElement); if (i < 0) return; if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); var n = bs[(i + 1) % bs.length]; n.focus(); pick(n.dataset.t); } if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); var pv = bs[(i - 1 + bs.length) % bs.length]; pv.focus(); pick(pv.dataset.t); } });
  var q = new URLSearchParams(location.search).get('tool'); pick(CALC[q] ? q : 'dilution');

  function hist(){
    var l = get('lz-tools-saved', []);
    $('ltList').innerHTML = l.map(function(x, i){ return '<li><span class="mono">' + NAMES[x.t] + '</span><div><b>' + esc(x.v) + '</b><br><span>' + esc(x.w) + '</span></div><span>' + new Date(x.at).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</span><button type="button" data-i="' + i + '" aria-label="Delete">×</button></li>'; }).join('');
    if (!l.length) $('ltList').innerHTML = [['dilution', '5 mL', 'Take 5 mL of stock and add 45 mL of diluent to make 50 mL.'], ['molarity', '5.844 g', 'Dissolve 5.844 g of NaCl (58.44 g/mol) to make 100 mL at 1 M.'], ['rcf', '1,681 × g', '4,000 rpm at a 9.4 cm radius.']].map(function(x){ return '<li class="lt-gh" aria-hidden="true"><span class="mono">' + NAMES[x[0]] + '</span><div><b>' + x[1] + '</b><br><span>' + x[2] + '</span></div><span>Example</span></li>'; }).join('');
    $('ltEmpty').hidden = false;
    $('ltEmpty').innerHTML = l.length ? '' : '<b>Examples.</b> Press Save on any result and it is kept here, on this device only.';
    if (l.length) $('ltEmpty').hidden = true;
  }
  $('ltList').addEventListener('click', function(e){ var b = e.target.closest('button[data-i]'); if (!b) return; var l = get('lz-tools-saved', []); l.splice(+b.dataset.i, 1); put('lz-tools-saved', l); hist(); });
  $('ltClear').addEventListener('click', function(){ put('lz-tools-saved', []); hist(); toast('Notebook cleared'); });
  $('ltCsv').addEventListener('click', function(){
    var l = get('lz-tools-saved', []); if (!l.length) { toast('Nothing saved yet'); return; }
    var q2 = function(s){ return '"' + String(s).replace(/"/g, '""') + '"'; };
    var csv = 'calculator,result,working,saved\n' + l.map(function(x){ return [NAMES[x.t], x.v, x.w, x.at].map(q2).join(','); }).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = 'laboze-lab-notebook.csv'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 400);
  });
  hist();

  if (gsap && !reduce) {
    gsap.from('.lt-t span, .lt-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.2 });
    gsap.from('.lt-sub', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', delay: 0.45 });
  }
})();
