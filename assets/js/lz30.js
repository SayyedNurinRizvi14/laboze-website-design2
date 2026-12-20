(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('adToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  if (!$('sbData')) return;
  var DATA = JSON.parse($('sbData').textContent), SUB = DATA.sub, FN = DATA.fam;
  var P = JSON.parse($('prodData').textContent), byCode = {}; P.forEach(function(p){ byCode[p.code] = p; });
  var q = new URLSearchParams(location.search);
  var sub = SUB.filter(function(s){ return s.id === q.get('s'); })[0] || SUB[0];

  var UNITS = {
    rpm: { n: 'Speed', u: 'rpm', ex: 'Speed is how fast the platform or stir bar turns, in revolutions per minute.' },
    l: { n: 'Volume', u: 'L', ex: 'Volume is the largest amount of liquid or chamber space listed for the model.' },
    c: { n: 'Temperature', u: '°C', ex: 'Temperature is the range the chamber or plate can hold.' },
    w: { n: 'Power', u: 'W', ex: 'Power is the listed ultrasonic or heating power. Higher power usually means stronger cleaning or faster heating.' },
    khz: { n: 'Frequency', u: 'kHz', ex: 'Frequency is how often the ultrasonic transducers vibrate. 40 kHz is common for general cleaning.' },
    mm: { n: 'Size', u: 'mm', ex: 'Size is the listed orbit diameter, amplitude or stir bar length.' }
  };
  function parse(p){
    var out = {};
    p.spec.forEach(function(s){
      var v = s[1].replace(/,/g, ''), m = v.match(/(rpm|kHz|W|L|mm|°C)\s*$/i); if (!m) return;
      var u = m[1].toLowerCase().replace('°c', 'c'); var ns = (v.match(/\d+(\.\d+)?/g) || []).map(Number); if (!ns.length) return;
      if (/±|accuracy|resolution/i.test(s[0] + v)) return;
      if (!out[u]) out[u] = { min: Math.min.apply(null, ns), max: Math.max.apply(null, ns), label: s[0], text: s[1], range: ns.length > 1 };
    });
    return out;
  }
  var models = sub.p.map(function(c){ var p = byCode[c]; return p ? { p: p, s: parse(p) } : null; }).filter(Boolean);
  var axes = Object.keys(UNITS).filter(function(u){ return models.some(function(m){ return m.s[u]; }); });
  var axis = axes[0], need = null, view = get('lz-sub-view', 'cards'), cmp = get('lz-compare', []), sortK = null, sortDir = 1;

  document.title = sub.n + ' | Laboze';
  $('sbCrumb').textContent = sub.n; $('sbFamL').textContent = FN[sub.f]; $('sbFamL').href = 'category.html?f=' + sub.f;
  var w = sub.n.split(' '); $('sbT').innerHTML = esc(w.slice(0, -1).join(' ')) + ' <em>' + esc(w.slice(-1)[0]) + '</em>';
  $('sbD').textContent = sub.d;
  $('sbMeta').innerHTML = '<span>' + models.length + ' model' + (models.length === 1 ? '' : 's') + '</span>' + axes.map(function(u){ return '<span>' + UNITS[u].n + '</span>'; }).join('');
  var vid = $('sbVid'); vid.src = sub.v + '.mp4'; vid.poster = sub.v + '.webp'; if (reduce) vid.removeAttribute('autoplay');
  $('sbSw').innerHTML = '<p>' + esc(FN[sub.f]) + '</p>' + SUB.filter(function(s){ return s.f === sub.f; }).map(function(s){ return '<a href="subcategory.html?s=' + s.id + '"' + (s.id === sub.id ? ' aria-current="page"' : '') + '>' + esc(s.n) + '<em>' + s.p.length + '</em></a>'; }).join('') +
    '<p>Other families</p>' + SUB.filter(function(s){ return s.f !== sub.f; }).map(function(s){ return '<a href="subcategory.html?s=' + s.id + '">' + esc(s.n) + '<em>' + s.p.length + '</em></a>'; }).join('');
  $('sbLt').textContent = models.length + ' model' + (models.length === 1 ? '' : 's') + ' in ' + sub.n.toLowerCase();

  function scale(){
    var lo = Infinity, hi = -Infinity; models.forEach(function(m){ var r = m.s[axis]; if (r) { lo = Math.min(lo, r.min); hi = Math.max(hi, r.max); } });
    if (!isFinite(lo)) { lo = 0; hi = 1; }
    var span = hi - lo || hi || 1, pad = span * 0.12; lo = Math.max(0, lo - pad); hi = hi + pad;
    var step = Math.pow(10, Math.floor(Math.log10((hi - lo) / 4))); var nice = [1, 2, 2.5, 5, 10].map(function(k){ return k * step; }).filter(function(s){ return (hi - lo) / s <= 6; })[0] || step * 10;
    lo = Math.floor(lo / nice) * nice; hi = Math.ceil(hi / nice) * nice;
    return { lo: lo, hi: hi, step: nice };
  }
  var SC;
  function pct(v){ return (v - SC.lo) / (SC.hi - SC.lo) * 100; }
  function fits(m){ if (need == null) return null; var r = m.s[axis]; if (!r) return false; return r.range ? need >= r.min && need <= r.max : (axis === 'khz' ? need === r.max : need <= r.max); }
  function chart(){
    SC = scale(); var U = UNITS[axis];
    $('sbAxes').innerHTML = axes.length > 1 ? axes.map(function(u){ return '<button role="tab" data-u="' + u + '" aria-selected="' + (u === axis) + '">' + UNITS[u].n + '</button>'; }).join('') : '';
    $('sbAxes').hidden = axes.length < 2;
    $('sbNeedL').textContent = 'I need ' + U.n.toLowerCase(); $('sbUnit').textContent = U.u; $('sbExplain').textContent = U.ex;
    var gh = ''; for (var v = SC.lo; v <= SC.hi + 1e-9; v += SC.step) { var x = pct(v); gh += '<i style="left:' + x + '%"></i><b style="left:' + x + '%">' + (+v.toFixed(2)) + '</b>'; }
    $('sbGrid').innerHTML = gh;
    $('sbRows').innerHTML = models.map(function(m){ var r = m.s[axis], f = fits(m);
      var bar = r ? '<span class="sb-bar' + (r.range ? '' : ' pt') + '" style="left:' + pct(r.min) + '%;width:' + (r.range ? Math.max(1.5, pct(r.max) - pct(r.min)) : 0) + '%"><em>' + esc(r.text) + '</em></span>' : '';
      return '<div class="sb-row' + (r ? '' : ' na') + (f === true ? ' fit' : f === false ? ' miss' : '') + '"><a href="description.html?c=' + m.p.code + '"><img src="' + esc(m.p.img) + '" alt=""><span>' + esc(m.p.name) + '</span></a><div class="sb-track">' + bar + '</div></div>'; }).join('');
    var line = $('sbLine');
    if (need == null) { line.hidden = true; $('sbRes').textContent = 'Click or drag on the chart, or type a value above.'; }
    else {
      var tr = $('sbRows').querySelector('.sb-track'), pl = $('sbPlot').getBoundingClientRect(), tb = tr.getBoundingClientRect();
      line.hidden = false; line.style.left = (tb.left - pl.left + tb.width * Math.max(0, Math.min(100, pct(need))) / 100) + 'px'; $('sbLineV').textContent = need + ' ' + U.u;
      var n = models.filter(function(m){ return fits(m); }).length;
      $('sbRes').innerHTML = n ? '<b>' + n + ' of ' + models.length + '</b> model' + (models.length === 1 ? '' : 's') + ' list a ' + U.n.toLowerCase() + ' that covers ' + need + ' ' + U.u + '.' : 'No model in this subcategory lists ' + need + ' ' + U.u + '. Try <a href="searchproduct.html?q=' + encodeURIComponent(need + ' ' + U.u) + '">searching all products</a> or <a href="contactus.html?topic=product">ask our team</a>.';
    }
    var tr0 = $('sbRows').querySelector('.sb-track'), pl0 = $('sbPlot').getBoundingClientRect();
    if (tr0) { $('sbGrid').style.left = (tr0.getBoundingClientRect().left - pl0.left) + 'px'; $('sbGrid').style.right = (pl0.right - tr0.getBoundingClientRect().right) + 'px'; }
    list();
  }
  $('sbAxes').addEventListener('click', function(e){ var b = e.target.closest('button[data-u]'); if (!b) return; axis = b.dataset.u; need = null; $('sbNeedIn').value = ''; chart(); });
  var drag = false;
  function fromX(e){ var tr = $('sbRows').querySelector('.sb-track').getBoundingClientRect(), p = Math.max(0, Math.min(1, (e.clientX - tr.left) / tr.width)), v = SC.lo + p * (SC.hi - SC.lo); var st = SC.step / 10; return +(Math.round(v / st) * st).toFixed(2); }
  $('sbPlot').addEventListener('pointerdown', function(e){ if (e.target.closest('a')) return; drag = true; need = fromX(e); $('sbNeedIn').value = need; chart(); this.setPointerCapture(e.pointerId); });
  $('sbPlot').addEventListener('pointermove', function(e){ if (!drag) return; need = fromX(e); $('sbNeedIn').value = need; chart(); });
  $('sbPlot').addEventListener('pointerup', function(){ if (drag) { drag = false; var sc = S(); if (sc) sc.pulse(); } });
  $('sbNeedIn').addEventListener('input', function(){ var v = parseFloat(this.value); need = isFinite(v) ? v : null; chart(); });
  $('sbClear').addEventListener('click', function(){ need = null; $('sbNeedIn').value = ''; chart(); });
  addEventListener('resize', chart);

  function cols(){ var c = []; models.forEach(function(m){ m.p.spec.forEach(function(s){ if (c.indexOf(s[0]) < 0) c.push(s[0]); }); }); return c.slice(0, 5); }
  function list(){
    var M = models.slice();
    if (sortK) M.sort(function(a, b){ function v(m){ if (sortK === 'name') return m.p.name; var s = m.p.spec.filter(function(x){ return x[0] === sortK; })[0]; if (!s) return null; var n = parseFloat(s[1].replace(/[^\d.]/g, '')); return isFinite(n) ? n : s[1]; } var x = v(a), y = v(b); if (x == null) return 1; if (y == null) return -1; return (x > y ? 1 : x < y ? -1 : 0) * sortDir; });
    $$('.sb-view button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.v === view); });
    if (view === 'table') {
      var C = cols();
      $('sbOut').innerHTML = '<div class="sb-tw"><table class="sb-tbl"><thead><tr><th data-k="name"' + (sortK === 'name' ? ' aria-sort="' + (sortDir > 0 ? 'ascending' : 'descending') + '"' : '') + '>Model <span>' + (sortK === 'name' ? (sortDir > 0 ? '↑' : '↓') : '') + '</span></th>' + C.map(function(c){ return '<th data-k="' + esc(c) + '"' + (sortK === c ? ' aria-sort="' + (sortDir > 0 ? 'ascending' : 'descending') + '"' : '') + '>' + esc(c) + ' <span>' + (sortK === c ? (sortDir > 0 ? '↑' : '↓') : '') + '</span></th>'; }).join('') + '<th>Compare</th></tr></thead><tbody>' +
        M.map(function(m){ var f = fits(m), on = cmp.indexOf(m.p.code) > -1; return '<tr class="' + (f === true ? 'fit' : f === false ? 'miss' : '') + '"><td><a href="description.html?c=' + m.p.code + '"><img src="' + esc(m.p.img) + '" alt=""><span>' + esc(m.p.name) + '<br><small class="mono">' + m.p.code + '</small></span></a></td>' + C.map(function(c){ var s = m.p.spec.filter(function(x){ return x[0] === c; })[0]; return '<td>' + (s ? esc(s[1]) : '<span class="dash">—</span>') + '</td>'; }).join('') + '<td><div class="sb-acts"><button type="button" data-cmp="' + m.p.code + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + (on ? 'Added' : 'Add') + '</button></div></td></tr>'; }).join('') + '</tbody></table></div>';
    } else {
      $('sbOut').innerHTML = '<div class="sb-cards">' + M.map(function(m){ var f = fits(m), on = cmp.indexOf(m.p.code) > -1; return '<article class="sb-card' + (f === true ? ' fit' : f === false ? ' miss' : '') + '"><a class="sb-ci" href="description.html?c=' + m.p.code + '"><img src="' + esc(m.p.img) + '" alt="' + esc(m.p.name) + '">' + (f === true ? '<span class="fitb">Covers ' + need + ' ' + UNITS[axis].u + '</span>' : '') + '</a><div class="sb-cb"><h3>' + esc(m.p.name) + '</h3><span class="mono">' + m.p.code + '</span><dl>' + m.p.spec.map(function(s){ return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl><div class="sb-acts"><a href="description.html?c=' + m.p.code + '">Details</a><button type="button" data-cmp="' + m.p.code + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + (on ? 'Comparing' : 'Compare') + '</button></div></div></article>'; }).join('') + '</div>';
    }
    tray();
  }
  $('sbOut').addEventListener('click', function(e){
    var th = e.target.closest('th[data-k]'); if (th) { if (sortK === th.dataset.k) sortDir *= -1; else { sortK = th.dataset.k; sortDir = 1; } list(); return; }
    var b = e.target.closest('button[data-cmp]'); if (!b) return; var c = b.dataset.cmp, i = cmp.indexOf(c);
    if (i > -1) cmp.splice(i, 1); else { if (cmp.length >= 3) { toast('You can compare up to 3 models'); return; } cmp.push(c); }
    put('lz-compare', cmp); list();
  });
  $$('.sb-view button').forEach(function(b){ b.addEventListener('click', function(){ view = b.dataset.v; put('lz-sub-view', view); list(); }); });
  function tray(){ var t = $('sbTray'); t.hidden = !cmp.length; $('sbTrayT').textContent = cmp.length + ' of 3 selected to compare'; $('sbTrayGo').href = 'compare.html?p=' + cmp.join(','); }
  $('sbTrayX').addEventListener('click', function(){ cmp = []; put('lz-compare', cmp); list(); });

  chart();
  if (gsap && !reduce) {
    gsap.from('.sb-t, .sb-d, .sb-meta', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: 0.2 });
    gsap.from('.sb-sw', { x: 40, opacity: 0, duration: 1.2, ease: 'expo.out', delay: 0.4 });
    var ch = $('sbChart');
    if (ch && 'IntersectionObserver' in window) {
      var bars = ch.querySelectorAll('.sb-bar'); gsap.set(bars, { scaleX: 0, transformOrigin: '0 50%' });
      var io = new IntersectionObserver(function(es){ if (!es[0].isIntersecting) return; io.disconnect(); gsap.to(ch.querySelectorAll('.sb-bar'), { scaleX: 1, duration: 1.2, ease: 'expo.out', stagger: 0.1 }); }, { rootMargin: '0px 0px -15% 0px' });
      io.observe(ch);
    }
  }
})();
