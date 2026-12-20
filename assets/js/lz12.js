(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  var form = document.getElementById('cnForm'); if (!form) return;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var HELP = {
    quote: 'Tell us which instruments you need and how many. You can include your whole enquiry list.',
    advice: 'Describe your application, sample volumes and any space or budget limits. We will recommend suitable models.',
    catalog: 'Choose the catalog you need and we will send the PDF to your email.',
    support: 'Share the product, the model code and what you need help with.',
    partner: 'Tell us about your institution, distribution network or project.'
  };
  var tps = [].slice.call(document.querySelectorAll('.tp')), topic = 'quote';
  function setTopic(t, focus){
    topic = t;
    tps.forEach(function(b){ var on = b.dataset.t === t; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    $('cnHelp').textContent = HELP[t];
    document.querySelectorAll('.cn-dyn').forEach(function(d){ d.hidden = d.dataset.for.split(' ').indexOf(t) < 0; });
    if ($('cnAttach').dataset.for === 'quote') $('cnAttach').hidden = t !== 'quote' || !get('lz-enquiry', []).length;
    if (gsap && !reduce) gsap.fromTo('#cnHelp', { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
  }
  tps.forEach(function(b, i){
    b.addEventListener('click', function(){ setTopic(b.dataset.t); var sc = S(); if (sc) sc.pulse(); });
    b.addEventListener('keydown', function(e){
      var n = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? i + 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? i - 1 : null;
      if (n === null) return; e.preventDefault(); setTopic(tps[(n + tps.length) % tps.length].dataset.t, true);
    });
  });

  var list = get('lz-enquiry', []), qty = get('lz-enquiry-qty', {});
  $('cnAttN').textContent = list.length;
  $('cnAttL').innerHTML = list.map(function(x){ return '<li>' + (qty[x] && qty[x] > 1 ? qty[x] + ' &times; ' : '') + esc(x) + '</li>'; }).join('');

  var qs = new URLSearchParams(location.search), f = form.elements;
  if (qs.get('catalog')) { setTopic('catalog'); f.catalog.value = qs.get('catalog'); }
  else if (qs.get('product')) {
    setTopic('advice');
    var prod = qs.get('product').toUpperCase(), opt = [].filter.call(document.querySelectorAll('#prodList option'), function(o){ return o.value.indexOf(prod) >= 0; })[0];
    f.product.value = opt ? opt.value : prod;
  } else setTopic('quote');

  var draft = get('lz-contact-draft', {});
  ['name', 'org', 'email', 'phone'].forEach(function(k){ if (draft[k] && !f[k].value) f[k].value = draft[k]; });
  form.addEventListener('input', function(e){
    if (['name', 'org', 'email', 'phone'].indexOf(e.target.name) >= 0) { draft[e.target.name] = e.target.value; put('lz-contact-draft', draft); }
    if (e.target.name === 'msg') $('cnCc').textContent = e.target.value.length + ' / 1200';
    if (e.target.getAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid');
  });

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var bad = [];
    if (!f.name.value.trim()) bad.push(f.name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) bad.push(f.email);
    if (f.cemail.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.cemail.value.trim())) bad.push(f.cemail);
    if (f.msg.value.trim().length < 5) bad.push(f.msg);
    var err = $('cnErr');
    if (bad.length) { bad.forEach(function(i){ i.setAttribute('aria-invalid', 'true'); }); err.textContent = 'Please check the highlighted fields.'; bad[0].focus(); return; }
    if (!f.consent.checked) { err.textContent = 'Please confirm that we may contact you about this request.'; f.consent.focus(); return; }
    err.textContent = '';
    var label = tps.filter(function(b){ return b.dataset.t === topic; })[0].querySelector('b').textContent;
    var ref = 'LBZ-' + Date.now().toString(36).toUpperCase().slice(-6);
    var rec = { ref: ref, topic: label, name: f.name.value.trim(), org: f.org.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(),
      product: topic === 'catalog' ? '' : f.product.value.trim(), qty: f.qty.value, catalog: topic === 'catalog' ? f.catalog.options[f.catalog.selectedIndex].text : '',
      items: topic === 'quote' && f.attach && f.attach.checked ? list : [], msg: f.msg.value.trim(), pref: f.pref.value, colleague: f.cemail.value.trim(), date: new Date().toISOString() };
    var h = get('lz-messages', []); h.unshift(rec); put('lz-messages', h.slice(0, 20));
    var rows = [['Reference', ref], ['Topic', label], ['Reply by', rec.pref]];
    if (rec.product) rows.push(['Product', rec.product + (rec.qty > 1 ? ' (x' + rec.qty + ')' : '')]);
    if (rec.catalog) rows.push(['Catalog', rec.catalog]);
    if (rec.items.length) rows.push(['Enquiry list', rec.items.length + ' items']);
    if (rec.colleague) rows.push(['Colleague in copy', rec.colleague]);
    form.innerHTML = '<div class="cn-done"><span class="eq-tick"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><p class="mono">Message ready</p><h2>Thank you, ' + esc(rec.name.split(' ')[0]) + '.</h2><p>Your request has been prepared for our team. Keep your reference number for any follow-up.</p>' +
      '<div class="cn-sum">' + rows.map(function(r){ return '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div>' +
      '<div class="hero-c" style="justify-content:center"><a class="btn ghost" href="allproduct.html">Browse products</a><a class="btn ghost" href="index.html">Back to home</a></div></div>';
    var sc = S(); if (sc) sc.pulse();
    if (gsap && !reduce) gsap.from('.cn-done > *', { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06 });
    var t = form; if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -110, duration: 1.2 });
  });

  if (gsap && window.ScrollTrigger && !reduce) {
    gsap.fromTo('.tp', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.07, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.tps', start: 'top 85%', once: true } });
    gsap.from('.cn-form, .cn-side > *', { y: 70, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.cn-grid', start: 'top 85%' } });
    gsap.from('.tl li', { x: -30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.tl', start: 'top 85%' } });
  }
})();
