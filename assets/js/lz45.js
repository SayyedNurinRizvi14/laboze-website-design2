(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var IDX = {}, PROD = []; try { IDX = JSON.parse($('hcIdx').textContent); PROD = JSON.parse($('prodData').textContent); } catch (e) {}
  var TOOLS = [['dilution', 'Dilution calculator', 'C1V1 = C2V2 dilution stock volume'], ['molarity', 'Molarity calculator', 'grams weigh molar mass mw'], ['serial', 'Serial dilution planner', 'serial dilution tubes factor'], ['percent', 'Percent solution calculator', 'w/v v/v percent'], ['rcf', 'RPM to RCF converter', 'rpm rcf g force centrifuge'], ['temp', 'Temperature converter', 'celsius fahrenheit kelvin']];
  var SYN = { price: 'quote cost rate', cost: 'price quote', invoice: 'bill gst tax payment', bill: 'invoice', delivery: 'shipping dispatch arrive transit', shipping: 'delivery', warranty: 'guarantee covered repair', guarantee: 'warranty', manual: 'document datasheet guide', broken: 'repair fault not working', repair: 'service fault', return: 'refund claim damaged', refund: 'return', login: 'sign in account password', password: 'sign in reset forgot', calibration: 'calibrate certificate service', demo: 'demonstration trial' };
  var docs = [];
  IDX.faq.forEach(function(f){ docs.push({ g: 'Answers', t: f.q, d: f.a, h: 'faq.html#' + f.id, k: (f.q + ' ' + f.a + ' ' + f.k).toLowerCase(), w: 3 }); });
  IDX.pages.forEach(function(p){ docs.push({ g: 'Pages', t: p.t, d: p.d, h: p.id + '.html', k: (p.t + ' ' + p.d).toLowerCase(), w: 1.5 }); });
  TOOLS.forEach(function(t){ docs.push({ g: 'Tools', t: t[1], d: 'Free calculator', h: 'tools.html?tool=' + t[0], k: (t[1] + ' ' + t[2]).toLowerCase(), w: 2 }); });
  PROD.forEach(function(p){ docs.push({ g: 'Products', t: p.name, d: p.code + ' · ' + p.spec.map(function(s){ return s[1]; }).join(' · '), h: 'description.html?c=' + p.code, k: (p.name + ' ' + p.code + ' ' + p.spec.map(function(s){ return s.join(' '); }).join(' ')).toLowerCase(), w: 2, code: p.code }); });
  var STOP = { how: 1, long: 1, what: 1, when: 1, where: 1, the: 1, is: 1, do: 1, does: 1, can: 1, my: 1, to: 1, for: 1, of: 1, and: 1, will: 1, it: 1, an: 1, in: 1, on: 1, get: 1, are: 1, you: 1, your: 1, take: 1, much: 1 };
  function expand(q){ var t0 = q.toLowerCase().split(/[^a-z0-9-]+/).filter(function(x){ return x.length > 1; }), t = t0.filter(function(x){ return !STOP[x]; }); if (!t.length) t = t0; t = t, out = []; t.forEach(function(x){ out.push([x]); if (SYN[x]) out[out.length - 1] = out[out.length - 1].concat(SYN[x].split(' ')); }); return out; }
  function hi(s, terms){ var r = esc(s); terms.forEach(function(t){ if (t.length < 3) return; r = r.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return r; }
  var q = $('hcQ'), res = $('hcRes'), T;
  function search(){
    var v = q.value.trim(); if (v.length < 2) { res.hidden = true; return; }
    var groups = expand(v), flat = [].concat.apply([], groups);
    var code = v.toUpperCase().match(/BZ[A-Z]+-\d{3}/);
    var hits = docs.map(function(d){ var s = 0, all = true; groups.forEach(function(g){ var m = 0; g.forEach(function(t, i){ if (d.k.indexOf(t) > -1) m = Math.max(m, i === 0 ? (d.t.toLowerCase().indexOf(t) > -1 ? 2 : 1) : 0.6); }); if (!m) all = false; s += m; }); if (code && d.code === code[0]) s += 10; return { d: d, s: all ? s * d.w : s * d.w * 0.3 }; }).filter(function(x){ return x.s > 0.5; }).sort(function(a, b){ return b.s - a.s; });
    if (code) docs.filter(function(d){ return d.code === code[0]; }).forEach(function(d){ hits.unshift({ d: { g: 'Documents', t: 'Datasheet · ' + d.t, d: 'Preview and print the datasheet', h: 'resources.html?doc=' + d.code }, s: 99 }); });
    var by = {}; hits.slice(0, 12).forEach(function(x){ (by[x.d.g] = by[x.d.g] || []).push(x.d); });
    var order = ['Documents', 'Answers', 'Products', 'Tools', 'Pages'];
    var html = order.filter(function(g){ return by[g]; }).map(function(g){ return '<div class="hc-rg"><span class="mono">' + g + '</span>' + by[g].slice(0, g === 'Answers' ? 4 : 3).map(function(d){ return '<a class="hc-ri" href="' + d.h + '"><b>' + hi(d.t, flat) + '</b><span>' + hi(d.d, flat) + '</span></a>'; }).join('') + '</div>'; }).join('');
    res.innerHTML = html || '<p class="hc-none">No answer yet for "' + esc(v) + '". <a href="contactus.html">Ask our team</a> and we will reply.</p>';
    res.hidden = false;
    var s = get('lz-help-searches', []); if (s[0] !== v) { s.unshift(v); put('lz-help-searches', s.slice(0, 10)); }
  }
  q.addEventListener('input', function(){ clearTimeout(T); T = setTimeout(search, 120); });
  q.addEventListener('keydown', function(e){ if (e.key === 'ArrowDown') { var f = res.querySelector('a'); if (f) { e.preventDefault(); f.focus(); } } if (e.key === 'Escape') { q.value = ''; res.hidden = true; } });
  res.addEventListener('keydown', function(e){ var a = [].slice.call(res.querySelectorAll('a')), i = a.indexOf(document.activeElement); if (e.key === 'ArrowDown' && i < a.length - 1) { e.preventDefault(); a[i + 1].focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? a[i - 1] : q).focus(); } });
  $('hcPop').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; q.value = b.textContent; search(); q.focus(); });
  addEventListener('keydown', function(e){ if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); } });

  function ago(d){ var m = (Date.now() - new Date(d)) / 6e4; if (m < 60) return Math.max(1, Math.round(m)) + ' min ago'; if (m < 1440) return Math.round(m / 60) + ' h ago'; var dd = Math.round(m / 1440); return dd + (dd === 1 ? ' day ago' : ' days ago'); }
  function pn(c){ var p = PROD.filter(function(x){ return x.code === c; })[0]; return p ? p.name : c; }
  var A = [];
  var hist = get('lz-enquiry-history', []), last = get('lz-last-enquiry', null), seen = {};
  (last ? [last] : []).concat(hist).forEach(function(r){ if (!r || !r.ref || seen[r.ref]) return; seen[r.ref] = 1; var h = (Date.now() - new Date(r.date)) / 36e5; A.push({ k: 'Quotes', tag: 'LBZ', t: (r.kind === 'bulk' ? 'Bulk request ' : 'Quote request ') + r.ref, s: (r.items || []).length + ' instrument' + ((r.items || []).length === 1 ? '' : 's') + ' · ' + ago(r.date), st: h >= 22 ? ['Quote sent', 'ok'] : h >= 2 ? ['Reviewed', 'go'] : ['Received', ''], h: 'track.html?ref=' + encodeURIComponent(r.ref), d: r.date }); });
  get('lz-service', []).forEach(function(r){ A.push({ k: 'Service', tag: 'SRV', t: r.kind + ' · ' + pn(r.item), s: r.ticket + ' · ' + new Date(r.date + 'T00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ', ' + r.slot.toLowerCase(), st: [new Date(r.date) < new Date() ? 'Visited' : 'Scheduled', new Date(r.date) < new Date() ? 'ok' : 'go'], h: 'service.html#book', d: r.at }); });
  get('lz-returns', []).forEach(function(r){ A.push({ k: 'Returns', tag: 'RTN', t: 'Return · ' + pn(r.item), s: r.rma + ' · ' + ago(r.at), st: ['Under review', 'go'], h: 'shipping.html#returns', d: r.at }); });
  get('lz-demos', []).forEach(function(r){ A.push({ k: 'Demos', tag: 'DMO', t: 'Demo · ' + r.models.map(pn).join(', '), s: r.ref + ' · ' + new Date(r.start).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), st: [new Date(r.start) < new Date() ? 'Done' : 'Upcoming', new Date(r.start) < new Date() ? 'ok' : 'go'], h: 'demo.html', d: r.at }); });
  get('lz-doc-requests', []).forEach(function(r){ A.push({ k: 'Documents', tag: 'DOC', t: r.doc + ' · ' + pn(r.item), s: ago(r.at), st: ['Requested', ''], h: 'resources.html#request', d: r.at }); });
  A.sort(function(a, b){ return new Date(b.d) - new Date(a.d); });
  var cats = ['All'].concat(['Quotes', 'Service', 'Returns', 'Demos', 'Documents'].filter(function(c){ return A.some(function(x){ return x.k === c; }); })), cur = 'All';
  function act(){
    $('hcAf').innerHTML = cats.map(function(c){ var n = c === 'All' ? A.length : A.filter(function(x){ return x.k === c; }).length; return '<button type="button" role="tab" aria-selected="' + (c === cur) + '" data-c="' + c + '">' + c + '<i>' + n + '</i></button>'; }).join('');
    var l = A.filter(function(x){ return cur === 'All' || x.k === cur; });
    $('hcAl').innerHTML = l.slice(0, 8).map(function(x){ return '<li><a href="' + x.h + '"><span class="ic2">' + x.tag + '</span><div><b>' + esc(x.t) + '</b><span>' + esc(x.s) + '</span></div><em class="' + x.st[1] + '">' + x.st[0] + '</em></a></li>'; }).join('');
    $('hcAe').hidden = A.length > 0; $('hcAf').hidden = !A.length;
  }
  $('hcAf').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; cur = b.dataset.c; act(); });
  act();

  var votes = get('lz-help-votes', {});
  $('hcQs').innerHTML = IDX.faq.slice(0, 8).map(function(f){ return '<details data-id="' + f.id + '"><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p><div class="hc-help">Was this helpful? <button type="button" data-v="y" aria-pressed="' + (votes[f.id] === 'y') + '">Yes</button><button type="button" data-v="n" aria-pressed="' + (votes[f.id] === 'n') + '">No</button></div></details>'; }).join('');
  $('hcQs').addEventListener('click', function(e){ var b = e.target.closest('button[data-v]'); if (!b) return; var d = b.closest('details'); votes[d.dataset.id] = b.dataset.v; put('lz-help-votes', votes); [].forEach.call(d.querySelectorAll('button[data-v]'), function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); if (b.dataset.v === 'n') d.querySelector('.hc-help').insertAdjacentHTML('beforeend', ' <a href="contactus.html" style="color:#c48bff">Ask our team</a>'); });

  var o = $('hcOpen'), now = new Date(), hr = now.getHours() + now.getMinutes() / 60, wd = now.getDay(), open = wd > 0 && wd < 6 && hr >= 9.5 && hr < 18;
  o.textContent = 'Based on draft hours: ' + (open ? 'likely open now' : 'likely closed now'); o.style.setProperty('--c', open ? '#3ddc84' : '#ff7a3d');

  if (gsap && !reduce) {
    gsap.from('.hc-t', { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', delay: 0.2 });
    gsap.from('.hc-search, .hc-pop', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.4 });
  }
})();
