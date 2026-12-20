(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('adToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  var book = $('cbBook'); if (!book) return;
  var RAW = JSON.parse($('prodData').textContent);
  var FAM = {
    shaker: { n: 'Laboratory Shakers', s: 'Shakers', d: 'Orbital, circular, 3D and temperature-controlled shakers for mixing, culture work and gentle agitation.' },
    stirrer: { n: 'Magnetic Stirrers', s: 'Stirrers', d: 'Magnetic and hotplate stirrers for solution preparation, dissolving and heated mixing.' },
    ultrasonic: { n: 'Ultrasonic Cleaners', s: 'Ultrasonic', d: 'Ultrasonic baths and multi-tank systems for cleaning glassware, parts and degassing.' }
  };
  var P = RAW.map(function(p, i){ return Object.assign({ f: i < 4 ? 'shaker' : i < 8 ? 'stirrer' : 'ultrasonic' }, p); });
  var byCode = {}; P.forEach(function(p){ byCode[p.code] = p; });
  var qs = new URLSearchParams(location.search), cat = qs.get('c') || 'all', startPg = parseInt(qs.get('pg') || '0', 10) || 0;
  var mine = get('lz-mycatalog', []), enq = get('lz-enquiry', []);
  var shared = qs.get('p') ? qs.get('p').split(',').filter(function(c){ return byCode[c]; }) : null;
  if (cat === 'mine' && shared) { shared.forEach(function(c){ if (mine.indexOf(c) < 0) mine.push(c); }); }
  if (!FAM[cat] && cat !== 'all' && cat !== 'mine') cat = 'all';

  var PAGES = [], k = 0, L = 0, mob = matchMedia('(max-width:760px)'), mIdx = 0;
  function prodPage(p){
    var inE = enq.indexOf(p.name + ' ' + p.code) > -1, inM = mine.indexOf(p.code) > -1;
    return { type: 'pr', code: p.code, thumb: p.img, label: p.name, html: '<div class="pg pg-pr"><p class="pg-k">' + esc(FAM[p.f].s) + '</p><div class="cpi"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" draggable="false"></div><h3>' + esc(p.name) + '</h3><span class="pr-code">' + p.code + '</span><table>' + p.spec.map(function(s){ return '<tr><td>' + esc(s[0]) + '</td><td>' + esc(s[1]) + '</td></tr>'; }).join('') + '</table>' +
      '<div class="pr-act"><button type="button" data-a="enq" data-c="' + p.code + '" class="' + (inE ? 'on' : '') + '">' + (inE ? 'In enquiry' : 'Enquire') + '</button><button type="button" data-a="mine" data-c="' + p.code + '" class="mine' + (inM ? ' on' : '') + '">' + (inM ? 'In my catalog' : 'Add to my catalog') + '</button><a href="description.html?c=' + p.code + '">Details</a></div></div>' };
  }
  function build(){
    var fams = cat === 'all' ? ['shaker', 'stirrer', 'ultrasonic'] : cat === 'mine' ? null : [cat];
    var list = cat === 'mine' ? mine.map(function(c){ return byCode[c]; }).filter(Boolean) : P.filter(function(p){ return fams.indexOf(p.f) > -1; });
    var title = cat === 'all' ? 'Complete Catalog' : cat === 'mine' ? 'My Catalog' : FAM[cat].n;
    var hero = (list[0] || P[0]).img;
    var pages = [];
    pages.push({ type: 'cover', thumb: hero, dark: true, label: 'Cover', html: '<div class="pg pg-cover"><div><img class="cv-logo" src="assets/img/laboze-mark.png" alt=""><p class="pg-k" style="margin-top:18px">Laboze &middot; 2026</p><h2>' + esc(title.split(' ').slice(0, -1).join(' ') || title) + ' <em>' + esc(title.split(' ').slice(-1)[0]) + '</em></h2></div><div class="cv-img"><img src="' + esc(hero) + '" alt="" draggable="false"></div><div class="cv-f"><span>' + list.length + ' model' + (list.length === 1 ? '' : 's') + '</span><span>laboze</span></div></div>' });
    var intro = cat === 'mine' ? 'A custom catalog put together for your team. It contains only the instruments chosen for this project.' : (fams.length > 1 ? 'Every Laboze shaker, stirrer and ultrasonic cleaner in one place, grouped by family.' : FAM[cat].d);
    pages.push({ type: 'toc', label: 'Contents', html: '' });
    var tocAt = 1, entries = [];
    (fams || [null]).forEach(function(f){
      var items = f ? list.filter(function(p){ return p.f === f; }) : list;
      if (!items.length) return;
      if (fams && fams.length > 1) { pages.push({ type: 'div', dark: true, label: FAM[f].n, html: '<div class="pg pg-div"><p class="pg-k">Section</p><h3>' + esc(FAM[f].n) + '</h3><p>' + esc(FAM[f].d) + '</p></div>' }); }
      items.forEach(function(p){ entries.push([p.name, pages.length]); pages.push(prodPage(p)); });
    });
    if (pages.length % 2 === 0) pages.push({ type: 'blank', label: 'Notes', html: '<div class="pg pg-blank"><p class="pg-k">Notes</p></div>' });
    pages.push({ type: 'back', dark: true, label: 'Back cover', html: '<div class="pg pg-back"><p class="pg-k" style="color:#ffb48c">Next step</p><h3>Ready to plan<br>your lab?</h3><p>Send us your list and our team will reply with pricing and availability.</p><div><a href="checkout.html">Request a quote</a><a class="alt" href="contactus.html?catalog=' + encodeURIComponent(cat) + '">Request PDF</a></div></div>' });
    pages[tocAt].html = '<div class="pg pg-toc pg-intro"><p class="pg-k">Contents</p><h3>' + esc(title) + '</h3><p style="margin-top:8px">' + esc(intro) + '</p><ol>' + entries.map(function(e){ return '<li><button type="button" data-go="' + e[1] + '"><span>' + esc(e[0]) + '</span><i></i><span>' + String(e[1]).padStart(2, '0') + '</span></button></li>'; }).join('') + '</ol></div>';
    PAGES = pages; L = Math.ceil(PAGES.length / 2);
    $('cbTitle').innerHTML = esc(title.split(' ').slice(0, -1).join(' ')) + ' <em>' + esc(title.split(' ').slice(-1)[0]) + '</em>';
    $('cbCrumb').textContent = title;
    document.title = title + ' | Laboze';
    $('cbList').innerHTML = list.map(function(p){ return '<option value="' + esc(p.name) + '">'; }).join('');
  }
  function face(p, side, i){ return '<div class="cb-face ' + side + '">' + p.html + (i > 0 && i < PAGES.length - 1 && p.type !== 'div' ? '<span class="pg-n">' + String(i).padStart(2, '0') + '</span>' : '') + '</div>'; }
  function render(){
    if (mob.matches) { book.className = 'cb-book'; book.innerHTML = '<div class="cb-mpage">' + face(PAGES[mIdx], 'front', mIdx) + '</div>'; }
    else {
      var h = ''; for (var i = 0; i < L; i++) { var f = PAGES[2 * i], b = PAGES[2 * i + 1]; h += '<div class="cb-leaf" data-i="' + i + '">' + face(f, 'front', 2 * i) + (b ? face(b, 'back', 2 * i + 1) : '<div class="cb-face back"></div>') + '</div>'; }
      book.innerHTML = h; place(false);
    }
    $('cbThumbs').innerHTML = PAGES.map(function(p, i){ return '<button type="button" class="cb-th' + (p.dark ? ' dark' : '') + '" role="tab" data-go="' + i + '" aria-label="' + esc(p.label || 'Page ' + i) + '">' + (p.thumb ? '<img src="' + esc(p.thumb) + '" alt="" loading="lazy">' : '') + '<span>' + (i === 0 ? 'C' : i === PAGES.length - 1 ? 'B' : i) + '</span></button>'; }).join('');
    status();
  }
  var leaves = function(){ return $$('.cb-leaf', book); };
  function place(anim, turning){
    leaves().forEach(function(l, i){
      var flipped = i < k; l.style.transform = 'rotateY(' + (flipped ? -180 : 0) + 'deg)';
      l.style.zIndex = turning === i ? L + 10 : flipped ? i + 1 : L - i;
      l.classList.toggle('drag', !anim);
    });
    book.classList.toggle('closed', k === 0); book.classList.toggle('end', k === L);
    if (turning != null) setTimeout(function(){ var l = leaves()[turning]; if (l) l.style.zIndex = turning < k ? turning + 1 : L - turning; }, 900);
  }
  function curPage(){ return mob.matches ? mIdx : (k === 0 ? 0 : 2 * k - 1); }
  function status(){
    var t;
    if (mob.matches) t = mIdx === 0 ? 'Cover' : mIdx === PAGES.length - 1 ? 'Back cover' : 'Page ' + mIdx + ' of ' + (PAGES.length - 2);
    else t = k === 0 ? 'Cover' : k === L ? 'Back cover' : 'Pages ' + (2 * k - 1) + '–' + Math.min(2 * k, PAGES.length - 2) + ' of ' + (PAGES.length - 2);
    $('cbPg').textContent = t;
    var vis = mob.matches ? [mIdx] : [2 * k - 1, 2 * k];
    $$('.cb-th').forEach(function(b){ var on = vis.indexOf(+b.dataset.go) > -1; b.setAttribute('aria-selected', on); if (on && b.scrollIntoView && vis[vis.length - 1] === +b.dataset.go) { var th = $('cbThumbs'); th.scrollTo({ left: b.offsetLeft - th.clientWidth / 2, behavior: 'smooth' }); } });
    $('cbPrev').disabled = mob.matches ? mIdx === 0 : k === 0; $('cbNext').disabled = mob.matches ? mIdx === PAGES.length - 1 : k === L;
    history.replaceState(null, '', location.pathname + '?c=' + cat + (cat === 'mine' ? '&p=' + mine.join(',') : '') + (curPage() ? '&pg=' + curPage() : ''));
  }
  function go(dir){
    if (mob.matches) { var n = Math.max(0, Math.min(PAGES.length - 1, mIdx + dir)); if (n === mIdx) return; mIdx = n; render(); if (gsap && !reduce) gsap.from('.cb-mpage', { x: dir * 40, opacity: 0, duration: 0.45, ease: 'power3.out' }); return; }
    var nk = Math.max(0, Math.min(L, k + dir)); if (nk === k) return;
    var t = dir > 0 ? k : nk; k = nk; place(true, t); status(); sfx();
  }
  function goPage(i){
    i = Math.max(0, Math.min(PAGES.length - 1, i));
    if (mob.matches) { mIdx = i; render(); return; }
    var nk = i % 2 === 0 ? i / 2 : (i + 1) / 2; if (i === 0) nk = 0;
    var old = k; k = nk; place(true, nk > old ? old : nk); status();
  }
  function sfx(){ var sc = S(); if (sc && sc.spinBy) sc.spinBy(0.15); }

  var drag = null;
  book.addEventListener('pointerdown', function(e){
    if (mob.matches || e.target.closest('button, a, input')) return;
    var r = book.getBoundingClientRect(), mid = r.left + r.width / 2, right = e.clientX > mid;
    var i = right ? k : k - 1; if (i < 0 || i >= L) return;
    drag = { i: i, right: right, x0: e.clientX, w: r.width / 2, moved: 0, l: leaves()[i] };
    drag.l.classList.add('drag'); drag.l.style.zIndex = L + 10; book.setPointerCapture(e.pointerId);
  });
  book.addEventListener('pointermove', function(e){
    if (!drag) return; var dx = e.clientX - drag.x0; drag.moved = Math.max(drag.moved, Math.abs(dx));
    var a = drag.right ? Math.max(-180, Math.min(0, dx / drag.w * 180)) : Math.max(-180, Math.min(0, -180 + dx / drag.w * 180));
    drag.a = a; drag.l.style.transform = 'rotateY(' + a + 'deg)';
    var sh = (Math.sin(-a * Math.PI / 180) * 0.35).toFixed(3); $$('.cb-face', drag.l).forEach(function(f){ f.style.setProperty('--sh', sh); });
  });
  function endDrag(e){
    if (!drag) return; var d = drag; drag = null; d.l.classList.remove('drag'); $$('.cb-face', d.l).forEach(function(f){ f.style.setProperty('--sh', 0); });
    if (d.moved < 6) { go(d.right ? 1 : -1); return; }
    if (d.right && d.a < -70) { k = d.i + 1; } else if (!d.right && d.a > -110) { k = d.i; }
    place(true, d.i); status(); sfx();
  }
  book.addEventListener('pointerup', endDrag); book.addEventListener('pointercancel', endDrag);
  var sx = null;
  book.addEventListener('touchstart', function(e){ if (mob.matches) sx = e.touches[0].clientX; }, { passive: true });
  book.addEventListener('touchend', function(e){ if (mob.matches && sx != null) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); sx = null; } });
  $('cbPrev').addEventListener('click', function(){ go(-1); }); $('cbNext').addEventListener('click', function(){ go(1); });
  document.addEventListener('keydown', function(e){ if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); if (e.key === 'Home') goPage(0); if (e.key === 'End') goPage(PAGES.length - 1); });
  document.addEventListener('click', function(e){
    var g = e.target.closest('[data-go]'); if (g && (g.closest('#cbBook') || g.closest('#cbThumbs'))) { goPage(+g.dataset.go); return; }
    var b = e.target.closest('.pr-act button'); if (!b) return;
    var p = byCode[b.dataset.c];
    if (b.dataset.a === 'enq') { var key = p.name + ' ' + p.code, j = enq.indexOf(key); if (j > -1) enq.splice(j, 1); else enq.push(key); put('lz-enquiry', enq); var on = j < 0; $$('.pr-act button[data-a="enq"][data-c="' + p.code + '"]').forEach(function(x){ x.classList.toggle('on', on); x.textContent = on ? 'In enquiry' : 'Enquire'; }); var c = $('enqCount'); if (c) c.textContent = enq.length || ''; toast(on ? p.name + ' added to your enquiry list' : 'Removed from your enquiry list'); }
    if (b.dataset.a === 'mine') { var m = mine.indexOf(p.code); if (m > -1) mine.splice(m, 1); else mine.push(p.code); put('lz-mycatalog', mine); var on2 = m < 0; $$('.pr-act button[data-a="mine"][data-c="' + p.code + '"]').forEach(function(x){ x.classList.toggle('on', on2); x.textContent = on2 ? 'In my catalog' : 'Add to my catalog'; }); drawer(); toast(on2 ? 'Added to your catalog' : 'Removed from your catalog'); }
  });

  function drawer(){
    $('cbCount').textContent = mine.length;
    $('cbMine').innerHTML = mine.length ? mine.map(function(c){ var p = byCode[c]; return '<li><img src="' + esc(p.img) + '" alt=""><span>' + esc(p.name) + '</span><button type="button" data-rm="' + c + '" aria-label="Remove ' + esc(p.name) + '">&times;</button></li>'; }).join('') : '<li class="empty">No pages yet.</li>';
  }
  $('cbBuild').addEventListener('click', function(){ var d = $('cbDrawer'), open = d.hidden; d.hidden = !open; this.setAttribute('aria-pressed', open); if (open && gsap && !reduce) gsap.from(d, { x: 40, opacity: 0, duration: 0.5, ease: 'expo.out' }); });
  $('cbClose').addEventListener('click', function(){ $('cbDrawer').hidden = true; $('cbBuild').setAttribute('aria-pressed', 'false'); });
  $('cbMine').addEventListener('click', function(e){ var b = e.target.closest('button[data-rm]'); if (!b) return; mine.splice(mine.indexOf(b.dataset.rm), 1); put('lz-mycatalog', mine); drawer(); $$('.pr-act button[data-a="mine"][data-c="' + b.dataset.rm + '"]').forEach(function(x){ x.classList.remove('on'); x.textContent = 'Add to my catalog'; }); });
  $('cbMineClear').addEventListener('click', function(){ mine = []; put('lz-mycatalog', mine); drawer(); $$('.pr-act .mine').forEach(function(x){ x.classList.remove('on'); x.textContent = 'Add to my catalog'; }); });
  $('cbMineLink').addEventListener('click', function(){ if (!mine.length) { toast('Add a few pages first'); return; } var u = location.href.split('?')[0] + '?c=mine&p=' + mine.join(','); if (navigator.clipboard) navigator.clipboard.writeText(u).then(function(){ toast('Link copied. It opens a catalog with only these pages.'); }); });
  function printPages(pages){ $('cbPrintout').innerHTML = pages.map(function(p, i){ return '<div class="pp">' + face(p, 'front', i) + '</div>'; }).join(''); setTimeout(function(){ window.print(); }, 150); }
  $('cbMinePrint').addEventListener('click', function(){ if (!mine.length) { toast('Add a few pages first'); return; } var keep = cat; cat = 'mine'; build(); var pg = PAGES.slice(); cat = keep; build(); render(); place(false); printPages(pg); });
  $('cbPrint').addEventListener('click', function(){ printPages(PAGES); });
  $('cbShare').addEventListener('click', function(){ if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function(){ toast('Link to this page copied'); }); });
  $('cbZoom').addEventListener('click', function(){ var on = !book.classList.contains('zoom'); book.classList.toggle('zoom', on); this.setAttribute('aria-pressed', on); if (on) book.classList.remove('closed', 'end'); else place(true); });
  $('cbFull').addEventListener('click', function(){
    var el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().then(function(){ document.body.classList.add('cb-fs'); }).catch(function(){ document.body.classList.toggle('cb-fs'); });
    else if (document.fullscreenElement) document.exitFullscreen(); else document.body.classList.toggle('cb-fs');
  });
  document.addEventListener('fullscreenchange', function(){ if (!document.fullscreenElement) document.body.classList.remove('cb-fs'); });
  $('cbFind').addEventListener('change', function(){
    var q = this.value.trim().toLowerCase(); if (!q) return;
    var i = PAGES.findIndex(function(p){ return p.type === 'pr' && (p.label.toLowerCase().indexOf(q) > -1 || p.code.toLowerCase() === q); });
    if (i < 0) { toast('Not in this catalog. Try the Complete catalog.'); return; }
    goPage(i); this.value = ''; toast('Opened ' + PAGES[i].label);
  });
  $('cbFams').innerHTML = [['all', 'Complete'], ['shaker', 'Shakers'], ['stirrer', 'Stirrers'], ['ultrasonic', 'Ultrasonic']].concat(mine.length || cat === 'mine' ? [['mine', 'My catalog']] : []).map(function(f){ return '<a role="tab" href="singlecatalog.html?c=' + f[0] + (f[0] === 'mine' ? '&p=' + mine.join(',') : '') + '" aria-selected="' + (cat === f[0]) + '">' + f[1] + '</a>'; }).join('');
  mob.addEventListener && mob.addEventListener('change', function(){ var p = curPage(); render(); goPage(p); });

  build(); drawer();
  if (startPg) { if (mob.matches) mIdx = Math.min(startPg, PAGES.length - 1); else { k = startPg % 2 === 0 ? startPg / 2 : (startPg + 1) / 2; k = Math.min(k, L); } }
  render();
  if (!startPg && !reduce && !mob.matches) setTimeout(function(){ go(1); }, 1200);
  if (gsap && !reduce) gsap.from('.cb-book', { y: 60, rotateX: 18, opacity: 0, duration: 1.4, ease: 'expo.out', clearProps: 'transform,opacity' });
})();
