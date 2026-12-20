(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  var dataEl = document.getElementById('prodData'); if (!dataEl) return;
  var P = JSON.parse(dataEl.textContent);
  var EKEY = 'lz-enquiry', QKEY = 'lz-enquiry-qty', CKEY = 'lz-compare', RKEY = 'lz-recent';
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function famOf(p){ return /Shaker/.test(p.name) ? 'Shaker' : /Stirrer/.test(p.name) ? 'Stirrer' : 'Ultrasonic'; }

  var FAM = {
    Shaker: {
      label: 'Laboratory Shaker', plural: 'Laboratory Shakers',
      sub: 'Consistent, controllable motion for mixing, culturing and extraction.',
      ov: 'Steady motion, <em>every run.</em>',
      ovp: 'Laboratory shakers keep samples moving at a controlled speed so that mixing, aeration and extraction stay consistent from one run to the next. The specifications below show the motion, range and controls of this model.',
      apps: [['Cell & microbial culture', 'Gentle, continuous agitation for flasks and tubes during incubation.'], ['Sample mixing', 'Even mixing of solutions, reagents and suspensions.'], ['Extraction & dissolution', 'Repeatable shaking for extraction and dissolving solids.'], ['Staining & washing', 'Uniform motion for gels, membranes and washing steps.']]
    },
    Stirrer: {
      label: 'Stirrer', plural: 'Stirrers',
      sub: 'Reliable magnetic stirring for solution preparation and everyday bench work.',
      ov: 'Smooth stirring, <em>no splashing.</em>',
      ovp: 'Magnetic stirrers mix liquids with a stir bar driven from below, keeping the vessel sealed from moving parts and the bench clean. The specifications below show the capacity, speed and plate details of this model.',
      apps: [['Solution preparation', 'Dissolving and mixing reagents, buffers and standards.'], ['Media preparation', 'Preparing culture media and stock solutions in larger volumes.'], ['Heating & dissolving', 'Combined heating and stirring on hotplate models.'], ['Titration support', 'Steady stirring while adding reagents during titration.']]
    },
    Ultrasonic: {
      label: 'Ultrasonic Cleaner', plural: 'Ultrasonic Cleaners',
      sub: 'Ultrasonic cleaning for glassware, instruments, parts and sample preparation.',
      ov: 'Deep clean, <em>without scrubbing.</em>',
      ovp: 'Ultrasonic cleaners use high-frequency sound waves in liquid to remove contamination from surfaces that brushes cannot reach. The specifications below show the tank, power and controls of this model.',
      apps: [['Glassware & instruments', 'Cleaning pipettes, glassware and small instruments.'], ['Degassing liquids', 'Removing dissolved gases from solvents and mobile phases.'], ['Sample dissolution', 'Speeding up dissolving and dispersing samples.'], ['Parts cleaning', 'Removing residue from components and tools.']]
    }
  };
  var FAQ = [
    ['How do I get a price for this model?', 'Add it to your enquiry list with the quantity you need and send the list from the Enquiry page. Our team replies with a clear, itemised quotation.'],
    ['Can I request several products in one quotation?', 'Yes. Add every instrument you need to the enquiry list and send them together as one request.'],
    ['Which accessories or vessels are compatible?', 'Compatibility depends on the model and your application. Ask a specialist and we will confirm the right accessories before you order.'],
    ['Is documentation available?', 'Specifications are listed on this page and you can print a spec sheet. For model-specific documentation, request it together with your quotation.']
  ];

  var code = (new URLSearchParams(location.search).get('c') || '').toUpperCase();
  var p = P.filter(function(x){ return x.code === code; })[0] || P.filter(function(x){ return x.code === 'BZHS-601'; })[0] || P[0];
  var fam = famOf(p), F = FAM[fam], key = p.name + ' ' + p.code;

  document.title = p.name + ' ' + p.code + ' | Laboze';
  var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', p.name + ' (' + p.code + ') from Laboze. ' + F.sub);
  $('pdFamL').textContent = F.plural; $('pdCrumb').textContent = p.name;
  $('pdTag').textContent = F.label;
  $('pdImg').src = p.img; $('pdImg').alt = p.name;
  $('pdCode').textContent = p.code;
  $('pdName').textContent = p.name;
  $('pdSub').textContent = F.sub;
  $('pdKeys').innerHTML = p.spec.map(function(s){ return '<div class="pk"><span class="mono">' + esc(s[0]) + '</span><b>' + esc(s[1]) + '</b></div>'; }).join('');
  $('pdQuote').href = 'contactus.html?product=' + encodeURIComponent(p.code);

  $('ovT').innerHTML = F.ov; $('ovP').textContent = F.ovp;
  $('ovHl').innerHTML = p.spec.map(function(s, i){ return '<div class="hl glass"><span class="hl-n">0' + (i + 1) + '</span><p class="mono">' + esc(s[0]) + '</p><b>' + esc(s[1]) + '</b></div>'; }).join('');
  var rows = [['Model', p.name], ['Model code', p.code], ['Category', F.label]].concat(p.spec);
  $('spT').innerHTML = rows.map(function(r){ return '<div class="sp-r"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('');
  $('apG').innerHTML = F.apps.map(function(a, i){ return '<article class="apc glass"><span class="mono">0' + (i + 1) + '</span><h3>' + esc(a[0]) + '</h3><p>' + esc(a[1]) + '</p></article>'; }).join('');
  $('fq').innerHTML = FAQ.map(function(f, i){ return '<details class="fq-i"' + (i === 0 ? ' open' : '') + '><summary>' + esc(f[0]) + '<span class="fq-ic" aria-hidden="true"></span></summary><p>' + esc(f[1]) + '</p></details>'; }).join('');

  $('barImg').src = p.img; $('barC').textContent = p.code; $('barN').textContent = p.name;

  var qty = Math.max(1, get(QKEY, {})[key] || 1);
  function setQ(v){ qty = Math.max(1, Math.min(99, v)); $('pdQty').textContent = qty; }
  setQ(qty);
  $('pdMinus').addEventListener('click', function(){ setQ(qty - 1); });
  $('pdPlus').addEventListener('click', function(){ setQ(qty + 1); });
  function inList(){ return get(EKEY, []).indexOf(key) >= 0; }
  function syncAdd(){
    var on = inList(), t = on ? 'Update enquiry' : 'Add to enquiry';
    $('pdAdd').firstChild.nodeValue = t + ' ';
    $('barAdd').textContent = on ? 'In enquiry' : 'Add to enquiry';
    var b = document.getElementById('enqCount'); if (b) b.textContent = get(EKEY, []).length || '';
  }
  function add(){
    var l = get(EKEY, []), q = get(QKEY, {}), was = l.indexOf(key) >= 0;
    if (!was) l.push(key);
    q[key] = qty; put(EKEY, l); put(QKEY, q);
    $('pdOk').innerHTML = (was ? 'Quantity updated to ' : 'Added ') + (was ? qty : qty + ' &times; ' + esc(p.name)) + '. <a href="addtocart.html">View enquiry list</a>';
    if (gsap && !reduce) gsap.fromTo('#pdOk', { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
    var sc = S(); if (sc) sc.pulse();
    syncAdd();
  }
  $('pdAdd').addEventListener('click', add);
  $('barAdd').addEventListener('click', add);
  syncAdd();

  function syncCmp(){
    var on = get(CKEY, []).indexOf(p.code) >= 0, b = $('pdCmp');
    b.setAttribute('aria-pressed', on); b.classList.toggle('on', on);
    b.querySelector('span').textContent = on ? 'In compare' : 'Add to compare';
  }
  $('pdCmp').addEventListener('click', function(){
    var l = get(CKEY, []), i = l.indexOf(p.code);
    if (i >= 0) l.splice(i, 1);
    else { if (l.length >= 3) l.shift(); l.push(p.code); }
    put(CKEY, l); syncCmp();
    var n = l.length;
    $('pdOk').innerHTML = i >= 0 ? 'Removed from compare.' : (n >= 2 ? n + ' products ready to compare. <a href="compare.html">Compare now</a>' : 'Added to compare. Choose one more product to compare.');
  });
  syncCmp();

  $('pdShare').addEventListener('click', function(){
    var url = location.href.split('#')[0].replace(/\?.*$/, '') + '?c=' + encodeURIComponent(p.code), sp = $('pdShare').querySelector('span');
    var done = function(){ sp.textContent = 'Link copied'; setTimeout(function(){ sp.textContent = 'Copy link'; }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function(){ prompt('Copy this link', url); });
    else prompt('Copy this link', url);
  });

  $('pdPrint').addEventListener('click', function(){
    var d = new Date();
    $('printSheet').innerHTML = '<header><img src="assets/img/laboze-logo.png" alt="Laboze"><p>Product specification sheet<br>' + d.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }) + '</p></header>' +
      '<div class="ps-top"><img src="' + esc(p.img) + '" alt=""><div><p class="ps-c">' + esc(p.code) + '</p><h1>' + esc(p.name) + '</h1><p>' + esc(F.label) + '</p><p>' + esc(F.sub) + '</p></div></div>' +
      '<table>' + rows.map(function(r){ return '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>' +
      '<footer>For quotations and documentation, contact the Laboze team.</footer>';
    var img = $('printSheet').querySelector('.ps-top img');
    var go = function(){ window.print(); };
    if (img.complete) setTimeout(go, 80); else { img.onload = go; img.onerror = go; }
  });

  var stage = $('pdStage'), lens = $('pdLens'), pimg = $('pdImg');
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    lens.style.backgroundImage = 'url("' + p.img + '")';
    stage.addEventListener('pointerenter', function(){ stage.classList.add('zoom'); });
    stage.addEventListener('pointerleave', function(){ stage.classList.remove('zoom'); pimg.style.transform = ''; });
    stage.addEventListener('pointermove', function(e){
      var r = pimg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      var sr = stage.getBoundingClientRect(), Z = 2.4;
      lens.style.left = (e.clientX - sr.left) + 'px'; lens.style.top = (e.clientY - sr.top) + 'px';
      lens.style.backgroundSize = (r.width * Z) + 'px ' + (r.height * Z) + 'px';
      lens.style.backgroundPosition = (-(x * r.width * Z) + 90) + 'px ' + (-(y * r.height * Z) + 90) + 'px';
      lens.style.opacity = (x >= 0 && x <= 1 && y >= 0 && y <= 1) ? 1 : 0;
      if (!reduce) pimg.style.transform = 'perspective(900px) rotateY(' + ((x - 0.5) * 8).toFixed(2) + 'deg) rotateX(' + (-(y - 0.5) * 8).toFixed(2) + 'deg)';
    });
  }

  var tabs = [].slice.call(document.querySelectorAll('.pd-tabs [role="tab"]')), ind = $('pdInd');
  function moveInd(t){ ind.style.width = t.offsetWidth + 'px'; ind.style.transform = 'translateX(' + t.offsetLeft + 'px)'; }
  function selectTab(t, focus){
    tabs.forEach(function(x){
      var on = x === t, pn = $(x.getAttribute('aria-controls'));
      x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      pn.hidden = !on; pn.classList.toggle('on', on);
    });
    if (focus) t.focus();
    moveInd(t);
    var pn = $(t.getAttribute('aria-controls'));
    if (gsap && !reduce) gsap.fromTo(pn.querySelectorAll('.hl,.sp-r,.apc,.fq-i,.ov-g h2,.ov-g .lead'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out', stagger: 0.04 });
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }
  tabs.forEach(function(t, i){
    t.addEventListener('click', function(){ selectTab(t); });
    t.addEventListener('keydown', function(e){
      var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
      if (n === null) return; e.preventDefault(); selectTab(tabs[(n + tabs.length) % tabs.length], true);
    });
  });
  requestAnimationFrame(function(){ moveInd(tabs[0]); });
  window.addEventListener('resize', function(){ moveInd(tabs.filter(function(t){ return t.getAttribute('aria-selected') === 'true'; })[0]); });
  if (document.fonts) document.fonts.ready.then(function(){ moveInd(tabs.filter(function(t){ return t.getAttribute('aria-selected') === 'true'; })[0]); });

  function mini(x){
    return '<a class="rc glass" href="description.html?c=' + encodeURIComponent(x.code) + '"><span class="rc-img"><img src="' + esc(x.img) + '" alt="" loading="lazy"></span><span class="mono">' + esc(x.code) + '</span><b>' + esc(x.name) + '</b><span class="rc-s">' + esc(x.spec[0][0]) + ': ' + esc(x.spec[0][1]) + '</span></a>';
  }
  var rel = P.filter(function(x){ return x.code !== p.code && famOf(x) === fam; }).concat(P.filter(function(x){ return famOf(x) !== fam; }));
  var relT = $('relT'); relT.innerHTML = rel.map(mini).join('');
  function step(d){ var c = relT.querySelector('.rc'); var w = c ? c.offsetWidth + 18 : 300; relT.scrollBy({ left: d * w * 2, behavior: reduce ? 'auto' : 'smooth' }); }
  $('relPrev').addEventListener('click', function(){ step(-1); });
  $('relNext').addEventListener('click', function(){ step(1); });
  relT.addEventListener('wheel', function(e){ if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation(); }, { passive: true });

  var rec = get(RKEY, []).filter(function(c){ return c !== p.code; });
  var recP = rec.map(function(c){ return P.filter(function(x){ return x.code === c; })[0]; }).filter(Boolean).slice(0, 4);
  if (recP.length) { $('rvWrap').hidden = false; $('rvRow').innerHTML = recP.map(mini).join(''); }
  put(RKEY, [p.code].concat(rec).slice(0, 8));

  var bar = $('pdBar'), buy = document.querySelector('.pd-buy');
  var pastBuy = false, atFoot = false;
  function barSet(){ var show = pastBuy && !atFoot; bar.classList.toggle('on', show); bar.setAttribute('aria-hidden', !show); $('barAdd').tabIndex = show ? 0 : -1; }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function(es){ pastBuy = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; barSet(); }).observe(buy);
    var ft = document.querySelector('.ftr'); if (ft) new IntersectionObserver(function(es){ atFoot = es[0].isIntersecting; barSet(); }).observe(ft);
  }

  if (gsap && window.ScrollTrigger && !reduce) {
    gsap.from('.pd-trust > div', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.6 });
    gsap.from('.pk', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.06, delay: 0.5 });
    gsap.from('.rc', { x: 80, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: '#relT', start: 'top 85%' } });
  }
})();
