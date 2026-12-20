(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  var dataEl = document.getElementById('prodData'); if (!dataEl) return;
  var P = JSON.parse(dataEl.textContent);
  var EKEY = 'lz-enquiry', CKEY = 'lz-compare', VKEY = 'lz-votes', NKEY = 'lz-team-note';
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function by(c){ return P.filter(function(x){ return x.code === c; })[0]; }
  function famOf(p){ return /Shaker/.test(p.name) ? 'Laboratory Shaker' : /Stirrer/.test(p.name) ? 'Stirrer' : 'Ultrasonic Cleaner'; }
  function keyOf(p){ return p.name + ' ' + p.code; }
  function badge(){ var b = document.getElementById('enqCount'); if (b) b.textContent = get(EKEY, []).length || ''; }

  var fromUrl = (new URLSearchParams(location.search).get('p') || '').toUpperCase().split(',').filter(by);
  var start = (fromUrl.length ? fromUrl : get(CKEY, []).filter(by)).slice(0, 3);
  var slots = [start[0] || null, start[1] || null, start[2] || null];
  function save(){ put(CKEY, slots.filter(Boolean)); }
  function sel(){ return slots.filter(Boolean).map(by); }
  save();

  function num(v){
    var m = String(v).replace(/,/g, '').match(/(-?\d+(?:\.\d+)?)(?:\s*[–—~-]\s*(-?\d+(?:\.\d+)?))?\s*([A-Za-z°%][A-Za-z°%\/]*)?/);
    if (!m) return null;
    var n = parseFloat(m[2] || m[1]); if (isNaN(n)) return null;
    return { n: n, u: (m[3] || '').toLowerCase() };
  }

  var grid = $('cpGrid'), empty = $('cpEmpty'), optDiff = $('optDiff'), optHide = $('optHide');

  function headCell(c, i){
    if (!c) return '<div class="cp-h cp-slot" role="columnheader"><button type="button" class="cp-addb" data-pick="' + i + '"><span class="cp-plus" aria-hidden="true">+</span><b>Add a product</b><span class="mono">Slot ' + (i + 1) + ' of 3</span></button></div>';
    var p = by(c), inE = get(EKEY, []).indexOf(keyOf(p)) >= 0;
    return '<div class="cp-h" role="columnheader" data-c="' + esc(c) + '">' +
      '<div class="cp-img"><img src="' + esc(p.img) + '" alt="" loading="lazy"><button type="button" class="cp-rm" data-rm="' + i + '" aria-label="Remove ' + esc(p.name) + '"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<p class="mono">' + esc(p.code) + '</p><h3><a href="description.html?c=' + encodeURIComponent(p.code) + '">' + esc(p.name) + '</a></h3>' +
      '<div class="cp-hb"><button type="button" class="pc-q' + (inE ? ' on' : '') + '" data-enq="' + esc(c) + '">' + (inE ? 'In enquiry' : 'Add to enquiry') + '</button><button type="button" class="pc-c" data-pick="' + i + '">Replace</button></div></div>';
  }

  function render(anim){
    var s = sel();
    $('cpCnt').textContent = s.length + ' of 3 selected';
    empty.hidden = s.length > 0; $('cpScroll').hidden = s.length === 0;
    var labels = [];
    s.forEach(function(p){ p.spec.forEach(function(sp){ if (labels.indexOf(sp[0]) < 0) labels.push(sp[0]); }); });
    var rows = [['Category', function(p){ return famOf(p); }], ['Model code', function(p){ return p.code; }]].concat(labels.map(function(l){
      return [l, function(p){ var f = p.spec.filter(function(x){ return x[0] === l; })[0]; return f ? f[1] : null; }];
    }));
    var html = '<div class="cp-row cp-head" role="row"><div class="cp-l" role="rowheader"><p class="mono">Products</p><b>' + s.length + ' selected</b></div>' + slots.map(headCell).join('') + '</div>';
    rows.forEach(function(r, ri){
      var vals = slots.map(function(c){ return c ? r[1](by(c)) : undefined; });
      var filled = vals.filter(function(v){ return v !== undefined; });
      var have = filled.filter(function(v){ return v !== null; });
      var differs = ri !== 1 && (have.length > 1 && have.some(function(v){ return v !== have[0]; }) || (have.length && have.length < filled.length));
      var shared = filled.length > 0 && have.length === filled.length;
      if (optHide.checked && !shared) return;
      var nums = vals.map(function(v){ return v ? num(v) : null; });
      var units = nums.filter(Boolean).map(function(n){ return n.u; });
      var comparable = ri > 1 && nums.filter(Boolean).length > 1 && units.every(function(u){ return u === units[0]; });
      var max = comparable ? Math.max.apply(null, nums.filter(Boolean).map(function(n){ return n.n; })) : 0;
      html += '<div class="cp-row' + (differs ? ' is-diff' : '') + '" role="row"><div class="cp-l" role="rowheader">' + esc(r[0]) + (differs ? '<span class="cp-dot" title="Values differ"></span>' : '') + '</div>' +
        vals.map(function(v, i){
          if (v === undefined) return '<div class="cp-v cp-na" role="cell"></div>';
          if (v === null) return '<div class="cp-v cp-none" role="cell"><span>Not listed</span></div>';
          var bar = '', top = '';
          if (comparable && nums[i]) {
            var pct = max > 0 ? Math.max(6, Math.round(nums[i].n / max * 100)) : 0;
            bar = '<span class="cp-meter" aria-hidden="true"><i style="--w:' + pct + '%"></i></span>';
            if (nums[i].n === max && nums.filter(function(n){ return n && n.n === max; }).length === 1) top = '<em class="cp-top">Highest</em>';
          }
          return '<div class="cp-v" role="cell"><b>' + esc(v) + '</b>' + top + bar + '</div>';
        }).join('') + '</div>';
    });
    grid.innerHTML = html;
    grid.classList.toggle('show-diff', optDiff.checked);
    if (anim && gsap && !reduce) {
      gsap.fromTo(grid.querySelectorAll('.cp-h'), { y: 40, opacity: 0, rotateX: -12 }, { y: 0, opacity: 1, rotateX: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08 });
      gsap.fromTo(grid.querySelectorAll('.cp-row:not(.cp-head)'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out', stagger: 0.025, delay: 0.15 });
    }
    requestAnimationFrame(function(){ grid.querySelectorAll('.cp-meter i').forEach(function(i){ i.classList.add('on'); }); });
    votes(); others(); badge();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  grid.addEventListener('click', function(e){
    var rm = e.target.closest('[data-rm]'), en = e.target.closest('[data-enq]');
    if (rm) { slots[+rm.dataset.rm] = null; compact(); save(); render(true); return; }
    if (en) {
      var p = by(en.dataset.enq), l = get(EKEY, []), k = keyOf(p);
      if (l.indexOf(k) < 0) { l.push(k); var sc = S(); if (sc) sc.pulse(); } else l = l.filter(function(x){ return x !== k; });
      put(EKEY, l); render(false);
    }
  });
  function compact(){ var f = slots.filter(Boolean); slots = [f[0] || null, f[1] || null, f[2] || null]; }
  optDiff.addEventListener('change', function(){ grid.classList.toggle('show-diff', optDiff.checked); });
  optHide.addEventListener('change', function(){ render(true); });

  var pick = $('pick'), pickL = $('pickL'), pickQ = $('pickQ'), target = 0, last = null;
  function fillPick(){
    var t = pickQ.value.trim().toLowerCase(), groups = {};
    P.forEach(function(p){
      if (t && (p.name + ' ' + p.code).toLowerCase().indexOf(t) < 0) return;
      (groups[famOf(p)] = groups[famOf(p)] || []).push(p);
    });
    var ks = Object.keys(groups);
    pickL.innerHTML = ks.length ? ks.map(function(g){
      return '<p class="mono pk-g">' + esc(g) + 's</p>' + groups[g].map(function(p){
        var used = slots.indexOf(p.code) >= 0;
        return '<button type="button" class="pk-it" data-c="' + esc(p.code) + '"' + (used ? ' disabled' : '') + '><img src="' + esc(p.img) + '" alt=""><span><span class="mono">' + esc(p.code) + '</span><b>' + esc(p.name) + '</b></span><em>' + (used ? 'Selected' : 'Add') + '</em></button>';
      }).join('');
    }).join('') : '<p class="pk-none">No products found.</p>';
  }
  function openPick(i){
    target = i; last = document.activeElement; pickQ.value = ''; fillPick();
    if (pick.showModal) pick.showModal(); else pick.setAttribute('open', '');
    if (LZ.lenis) LZ.lenis.stop();
    setTimeout(function(){ pickQ.focus(); }, 50);
    if (gsap && !reduce) gsap.fromTo('.pk-in', { y: 40, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out' });
  }
  function closePick(){ if (pick.close) pick.close(); else pick.removeAttribute('open'); }
  pick.addEventListener('close', function(){ if (LZ.lenis) LZ.lenis.start(); if (last) try { last.focus({ preventScroll: true }); } catch (e) {} });
  pick.addEventListener('click', function(e){ if (e.target === pick) closePick(); });
  $('pickX').addEventListener('click', closePick);
  pickQ.addEventListener('input', fillPick);
  pickL.addEventListener('click', function(e){
    var b = e.target.closest('.pk-it'); if (!b || b.disabled) return;
    var i = target; if (i == null || i > 2) i = slots.indexOf(null);
    if (i < 0) i = 2;
    slots[i] = b.dataset.c; compact(); save(); closePick(); render(true);
    var sc = S(); if (sc) sc.pulse();
  });
  document.addEventListener('click', function(e){ var b = e.target.closest('[data-pick]'); if (b) openPick(+b.dataset.pick); });

  function others(){
    var s = sel(), fams = s.map(famOf);
    var list = P.filter(function(p){ return slots.indexOf(p.code) < 0; });
    list.sort(function(a, b){ return (fams.indexOf(famOf(b)) >= 0) - (fams.indexOf(famOf(a)) >= 0); });
    var full = slots.indexOf(null) < 0;
    $('ocG').innerHTML = list.slice(0, 4).map(function(p){
      return '<article class="rc glass oc"><span class="rc-img"><img src="' + esc(p.img) + '" alt="" loading="lazy"></span><span class="mono">' + esc(p.code) + '</span><b>' + esc(p.name) + '</b><span class="rc-s">' + esc(p.spec[0][0]) + ': ' + esc(p.spec[0][1]) + '</span>' +
        '<button type="button" class="pc-q oc-add" data-oc="' + esc(p.code) + '"' + (full ? ' disabled title="Remove a product first"' : '') + '>' + (full ? 'Comparison full' : 'Add to compare') + '</button></article>';
    }).join('');
  }
  $('ocG').addEventListener('click', function(e){
    var b = e.target.closest('[data-oc]'); if (!b || b.disabled) return;
    var i = slots.indexOf(null); if (i < 0) return;
    slots[i] = b.dataset.oc; save(); render(true);
    var t = $('compare'); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -40, duration: 1.4 }); else t.scrollIntoView({ behavior: 'smooth' });
  });

  function votes(){
    var s = sel(), v = get(VKEY, {}), tot = s.reduce(function(a, p){ return a + (v[p.code] || 0); }, 0);
    var best = s.reduce(function(a, p){ return (v[p.code] || 0) > (a ? v[a.code] || 0 : 0) ? p : a; }, null);
    $('tdOpts').innerHTML = s.length ? s.map(function(p){
      var n = v[p.code] || 0, pct = tot ? Math.round(n / tot * 100) : 0, lead = best && best.code === p.code && n > 0;
      return '<div class="vo' + (lead ? ' lead' : '') + '"><img src="' + esc(p.img) + '" alt=""><div class="vo-t"><b>' + esc(p.name) + '</b><span class="vo-bar"><i style="width:' + pct + '%"></i></span><span class="mono">' + n + ' vote' + (n === 1 ? '' : 's') + (tot ? ' &middot; ' + pct + '%' : '') + (lead ? ' &middot; Team favourite' : '') + '</span></div><button type="button" class="vo-b" data-v="' + esc(p.code) + '" aria-label="Vote for ' + esc(p.name) + '">+1</button></div>';
    }).join('') : '<p class="td-hint">Add products to the comparison to start a team vote.</p>';
  }
  $('tdOpts').addEventListener('click', function(e){
    var b = e.target.closest('[data-v]'); if (!b) return;
    var v = get(VKEY, {}); v[b.dataset.v] = (v[b.dataset.v] || 0) + 1; put(VKEY, v); votes();
    if (gsap && !reduce) gsap.fromTo(b, { scale: 1.3 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
  });
  $('tdReset').addEventListener('click', function(){ put(VKEY, {}); votes(); });

  var note = get(NKEY, { name: '', note: '' });
  $('tdName').value = note.name || ''; $('tdNote').value = note.note || '';
  function saveNote(){ put(NKEY, { name: $('tdName').value, note: $('tdNote').value }); }
  $('tdName').addEventListener('input', saveNote); $('tdNote').addEventListener('input', saveNote);

  function link(){ return location.href.split('#')[0].replace(/\?.*$/, '') + '?p=' + slots.filter(Boolean).join(','); }
  function summary(){
    var s = sel(), v = get(VKEY, {});
    var t = 'Laboze product comparison\n\n' + s.map(function(p, i){
      return (i + 1) + '. ' + p.name + ' (' + p.code + ')\n' + p.spec.map(function(x){ return '   - ' + x[0] + ': ' + x[1]; }).join('\n');
    }).join('\n\n');
    var tv = s.filter(function(p){ return v[p.code]; });
    if (tv.length) t += '\n\nTeam votes:\n' + s.map(function(p){ return '   - ' + p.name + ': ' + (v[p.code] || 0); }).join('\n');
    if ($('tdNote').value.trim()) t += '\n\nNotes' + ($('tdName').value.trim() ? ' from ' + $('tdName').value.trim() : '') + ':\n' + $('tdNote').value.trim();
    return t + '\n\nView the comparison: ' + link();
  }
  function flash(el, msg){ el.textContent = msg; if (gsap && !reduce) gsap.fromTo(el, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }); }
  function copy(text, ok){
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, function(){ prompt('Copy this', text); });
    else prompt('Copy this', text);
  }
  $('tdMail').addEventListener('click', function(e){
    e.preventDefault();
    if (!sel().length) { flash($('tdOk'), 'Add products to the comparison first.'); return; }
    var subj = 'Laboze comparison: ' + sel().map(function(p){ return p.code; }).join(' vs ');
    window.location.href = 'mailto:?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(summary());
  });
  $('tdCopy').addEventListener('click', function(){
    if (!sel().length) { flash($('tdOk'), 'Add products to the comparison first.'); return; }
    copy(summary(), function(){ flash($('tdOk'), 'Summary copied. Paste it into an email or chat.'); });
  });
  $('cpShare').addEventListener('click', function(){
    var sp = $('cpShare').querySelector('span');
    copy(link(), function(){ sp.textContent = 'Link copied'; setTimeout(function(){ sp.textContent = 'Copy link'; }, 2000); });
  });
  (function quick(){
    var Q = [['Shakers', ['BZDS-502', 'BZSK-501', 'BZSS-501']], ['Stirrers', ['BZHS-601', 'BZMS-501', 'BZLM-501']], ['Ultrasonic cleaners', ['BZUM-501', 'BZUC-603', 'BZMU-501']]], box = $('cpQs'); if (!box) return;
    var by = {}; P.forEach(function(p){ by[p.code] = p; });
    box.innerHTML = Q.map(function(q, i){ return '<button type="button" class="cp-q" data-q="' + i + '"><span class="cp-qi">' + q[1].map(function(c){ return '<img src="' + esc(by[c].img) + '" alt="">'; }).join('') + '</span><b>' + q[0] + '</b><span>' + q[1].map(function(c){ return esc(by[c].name); }).join(' · ') + '</span></button>'; }).join('');
    box.addEventListener('click', function(e){ var b = e.target.closest('[data-q]'); if (!b) return; var c = Q[+b.getAttribute('data-q')][1]; slots = [c[0], c[1], c[2]]; save(); render(true); if (typeof others === 'function') others(); var sc = $('cpScroll'); if (sc && LZ.lenis) LZ.lenis.scrollTo(sc, { offset: -140 }); });
  })();
  $('cpClear').addEventListener('click', function(){ slots = [null, null, null]; save(); render(true); });
  $('cpAllEnq').addEventListener('click', function(){
    var s = sel(); if (!s.length) { flash($('cpOk'), 'Add products to the comparison first.'); return; }
    var l = get(EKEY, []); s.forEach(function(p){ if (l.indexOf(keyOf(p)) < 0) l.push(keyOf(p)); }); put(EKEY, l);
    $('cpOk').innerHTML = s.length + ' product' + (s.length === 1 ? '' : 's') + ' added. <a href="addtocart.html">View enquiry list</a>';
    var sc = S(); if (sc) sc.pulse(); render(false);
  });

  $('cpPrint').addEventListener('click', function(){
    var s = sel(); if (!s.length) return;
    var labels = []; s.forEach(function(p){ p.spec.forEach(function(x){ if (labels.indexOf(x[0]) < 0) labels.push(x[0]); }); });
    var cell = function(p, l){ var f = p.spec.filter(function(x){ return x[0] === l; })[0]; return f ? esc(f[1]) : '&mdash;'; };
    $('printSheet').innerHTML = '<header><img src="assets/img/laboze-logo.png" alt="Laboze"><p>Product comparison<br>' + new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }) + '</p></header>' +
      '<table class="pc-t"><thead><tr><th></th>' + s.map(function(p){ return '<th><img src="' + esc(p.img) + '" alt=""><span>' + esc(p.code) + '</span>' + esc(p.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      '<tr><th>Category</th>' + s.map(function(p){ return '<td>' + esc(famOf(p)) + '</td>'; }).join('') + '</tr>' +
      labels.map(function(l){ return '<tr><th>' + esc(l) + '</th>' + s.map(function(p){ return '<td>' + cell(p, l) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' +
      ($('tdNote').value.trim() ? '<div class="ps-note"><b>Team notes</b><p>' + esc($('tdNote').value.trim()) + '</p></div>' : '') +
      '<footer>For quotations and documentation, contact the Laboze team.</footer>';
    var imgs = [].slice.call($('printSheet').querySelectorAll('img')), left = imgs.length;
    var go = function(){ if (--left <= 0) setTimeout(function(){ window.print(); }, 80); };
    imgs.forEach(function(i){ if (i.complete) go(); else { i.onload = go; i.onerror = go; } });
  });

  render(false);
  if (gsap && window.ScrollTrigger && !reduce) {
    gsap.from('.cp-steps > div', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.1, delay: 0.7 });
    gsap.from('.cp-bar', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.cp-bar', start: 'top 90%' } });
    gsap.from('.td-vote, .td-notes', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.td-grid', start: 'top 85%' } });
  }
})();
