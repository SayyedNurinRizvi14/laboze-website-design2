(function(){
  var LZ = window.LZ || {}, reduce = !!LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var P = []; try { P = JSON.parse($('prodData').textContent); } catch (e) {}
  var FAM = { shaker: { n: 'Laboratory shakers', re: /^BZ(DS|SS|DTS|SK)-/, img: 'assets/img/products/bzss-501.webp', d: 'Orbital, linear, 3D and temperature-controlled shakers.' }, stirrer: { n: 'Stirrers', re: /^BZ(HMS|LM|HS|MS)-/, img: 'assets/img/products/bzhs-601.webp', d: 'Magnetic and hotplate stirrers up to 20 L.' }, ultrasonic: { n: 'Ultrasonic cleaners', re: /^BZ(UC|UM|MU|MTU)-/, img: 'assets/img/products/bzuc-603.webp', d: 'Benchtop and multi-tank ultrasonic cleaning.' } };
  var q = new URLSearchParams(location.search), cat = q.get('c') || 'all';
  if (cat !== 'all' && cat !== 'mine' && !FAM[cat]) cat = 'all';
  var mine = cat === 'mine' ? String(q.get('p') || '').split(',') : [];
  var L = P.filter(function(p){ return cat === 'all' ? true : cat === 'mine' ? mine.indexOf(p.code) >= 0 : FAM[cat].re.test(p.code); });
  function fam(code){ for (var k in FAM) if (FAM[k].re.test(code)) return k; return ''; }
  var title = cat === 'all' ? 'Complete catalog' : cat === 'mine' ? 'My catalog' : FAM[cat].n;
  $('cxCount').textContent = L.length + (L.length === 1 ? ' model' : ' models') + ' in ' + title.toLowerCase() + '. Open any one in the book above, or add it straight to your enquiry.';
  var ENQ = get('lz-enquiry', []); if (!Array.isArray(ENQ)) ENQ = [];
  $('cxGrid').innerHTML = L.map(function(p, i){
    var inE = ENQ.indexOf(p.code) >= 0;
    return '<article class="cx-c" style="--d:' + (i % 4) * 0.06 + 's"><div class="cx-im"><img src="' + esc(p.img) + '" alt="" loading="lazy"><span class="mono">' + esc(p.code) + '</span></div><div class="cx-b"><h3>' + esc(p.name) + '</h3><dl>' + p.spec.map(function(s){ return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl><div class="cx-ac"><button type="button" class="cx-a" data-open="' + esc(p.code) + '">Open page</button><button type="button" class="cx-a' + (inE ? ' on' : ' cx-pri') + '" data-enq="' + esc(p.code) + '">' + (inE ? 'In enquiry ✓' : 'Add to enquiry') + '</button><a class="cx-l" href="description.html?c=' + encodeURIComponent(p.code) + '">Details →</a></div></div></article>';
  }).join('') || '<p class="cx-none">No models in this catalog yet. <a href="allcatalog.html">Browse catalogs</a></p>';
  $('cxGrid').addEventListener('click', function(e){
    var o = e.target.closest('[data-open]');
    if (o) { var f = $('cbFind'); if (f) { f.value = o.dataset.open; f.dispatchEvent(new Event('change', { bubbles: true })); } var y = $('hero'); if (LZ.lenis) LZ.lenis.scrollTo(y, { duration: reduce ? 0 : 1.2 }); else y.scrollIntoView(); return; }
    var b = e.target.closest('[data-enq]'); if (!b) return;
    var l = get('lz-enquiry', []); if (!Array.isArray(l)) l = []; var c = b.dataset.enq, k = l.indexOf(c);
    if (k < 0) l.push(c); else l.splice(k, 1); put('lz-enquiry', l);
    b.classList.toggle('on', k < 0); b.classList.toggle('cx-pri', k >= 0); b.textContent = k < 0 ? 'In enquiry ✓' : 'Add to enquiry';
    var n = $('enqCount'); if (n) { n.textContent = l.length || ''; n.hidden = !l.length; }
  });
  var cols = L.slice(0, 12);
  $('cxTable').innerHTML = '<thead><tr><th scope="col">Model</th><th scope="col">Family</th><th scope="col">Key specification</th><th scope="col">Second</th><th scope="col">Third</th></tr></thead><tbody>' + cols.map(function(p){ var f = fam(p.code); return '<tr><th scope="row"><span class="cx-ti"><img src="' + esc(p.img) + '" alt=""></span><span><b>' + esc(p.name) + '</b><small>' + esc(p.code) + '</small></span></th><td>' + (f ? FAM[f].n : '') + '</td>' + [0, 1, 2].map(function(k){ var s = p.spec[k]; return '<td>' + (s ? '<small>' + esc(s[0]) + '</small>' + esc(s[1]) : '—') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  var cats = [['all', 'Complete catalog', 'Every Laboze model in one book.', 'assets/img/products/bzmtu-501.webp', P.length]].concat(Object.keys(FAM).map(function(k){ return [k, FAM[k].n, FAM[k].d, FAM[k].img, P.filter(function(p){ return FAM[k].re.test(p.code); }).length]; })).filter(function(c){ return c[0] !== cat; });
  $('cxCats').innerHTML = cats.map(function(c){ return '<a class="cx-cat" href="singlecatalog.html?c=' + c[0] + '"><span class="cx-cv"><img src="' + c[3] + '" alt=""></span><span><span class="mono">' + c[4] + ' models</span><b>' + c[1] + '</b><small>' + c[2] + '</small></span><i>→</i></a>'; }).join('');
})();
