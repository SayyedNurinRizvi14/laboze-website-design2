(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function go(sel){ var t = document.querySelector(sel); if (!t) return; if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -90, duration: 1.6 }); else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }

  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){ var h = a.getAttribute('href'); if (h.length > 1 && document.querySelector(h)) { e.preventDefault(); go(h); } });
  });

  var vid = document.querySelector('#crVid video');
  if (vid) {
    if (reduce) { vid.removeAttribute('autoplay'); vid.pause(); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting && !reduce) { var p = vid.play(); if (p && p.catch) p.catch(function(){}); } else vid.pause(); }); }).observe(vid);
  }

  document.querySelectorAll('[data-apply]').forEach(function(b){
    b.addEventListener('click', function(){
      var sel = document.querySelector('#apF select[name="area"]');
      if (sel) { sel.value = b.dataset.apply; }
      go('#apply');
      setTimeout(function(){ var n = document.querySelector('#apF input[name="name"]'); if (n) try { n.focus({ preventScroll: true }); } catch (e) {} }, 1600);
    });
  });

  var roF = $('roF');
  if (roF) {
    var saved = get('lz-role-alert', null);
    if (saved) { $('roE').value = saved.email || ''; (saved.areas || []).forEach(function(a){ var i = roF.querySelector('input[value="' + a + '"]'); if (i) i.checked = true; }); }
    roF.addEventListener('submit', function(e){
      e.preventDefault();
      var em = $('roE').value.trim(), areas = [].map.call(roF.querySelectorAll('input[name="ra"]:checked'), function(i){ return i.value; });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { $('roOk').textContent = 'Please enter a valid email address.'; $('roE').setAttribute('aria-invalid', 'true'); $('roE').focus(); return; }
      $('roE').removeAttribute('aria-invalid');
      put('lz-role-alert', { email: em, areas: areas, date: new Date().toISOString() });
      $('roOk').textContent = 'Done. We will email ' + em + (areas.length ? ' about roles in ' + areas.join(', ') + '.' : ' when new roles open.');
      var sc = S(); if (sc) sc.pulse();
    });
  }

  var apF = $('apF'), drop = $('drop'), cv = $('cv'), file = null;
  function setFile(f){
    file = null; drop.classList.remove('ok', 'bad');
    if (!f) { $('dropT').textContent = 'Drop your CV here or browse'; $('dropS').textContent = 'PDF or Word, up to 5 MB'; return; }
    var okType = /\.(pdf|doc|docx)$/i.test(f.name), okSize = f.size <= 5 * 1024 * 1024;
    if (!okType || !okSize) { drop.classList.add('bad'); $('dropT').textContent = f.name; $('dropS').textContent = !okType ? 'Please choose a PDF or Word file.' : 'This file is larger than 5 MB.'; return; }
    file = f; drop.classList.add('ok');
    $('dropT').textContent = f.name; $('dropS').textContent = (f.size / 1024 / 1024).toFixed(2) + ' MB, ready to send';
  }
  if (apF) {
    cv.addEventListener('change', function(){ setFile(cv.files[0]); });
    ['dragenter', 'dragover'].forEach(function(ev){ drop.addEventListener(ev, function(e){ e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function(ev){ drop.addEventListener(ev, function(e){ e.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function(e){ var f = e.dataTransfer && e.dataTransfer.files[0]; if (f) { try { var dt = new DataTransfer(); dt.items.add(f); cv.files = dt.files; } catch (x) {} setFile(f); } });
    apF.addEventListener('input', function(e){ if (e.target.getAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid'); });
    apF.addEventListener('submit', function(e){
      e.preventDefault();
      var f = apF.elements, bad = [], err = $('apErr');
      if (!f.name.value.trim()) bad.push(f.name);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) bad.push(f.email);
      if (!f.area.value) bad.push(f.area);
      if (f.link.value.trim() && !/^https?:\/\/\S+\.\S+/.test(f.link.value.trim())) bad.push(f.link);
      bad.forEach(function(i){ i.setAttribute('aria-invalid', 'true'); });
      if (bad.length) { err.textContent = 'Please check the highlighted fields.'; bad[0].focus(); return; }
      if (!file) { err.textContent = 'Please attach your CV as a PDF or Word file up to 5 MB.'; drop.classList.add('bad'); cv.focus(); return; }
      if (!f.consent.checked) { err.textContent = 'Please confirm that we may store your application.'; f.consent.focus(); return; }
      err.textContent = '';
      var ref = 'LBZ-C-' + Date.now().toString(36).toUpperCase().slice(-5);
      var rec = { ref: ref, name: f.name.value.trim(), email: f.email.value.trim(), area: f.area.value, cv: file.name, date: new Date().toISOString() };
      var h = get('lz-applications', []); h.unshift(rec); put('lz-applications', h.slice(0, 10));
      apF.innerHTML = '<div class="cn-done"><span class="eq-tick"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><p class="mono">Application ready</p><h2>Thank you, ' + esc(rec.name.split(' ')[0]) + '.</h2><p>Your application for ' + esc(rec.area) + ' has been prepared for our team.</p>' +
        '<div class="cn-sum"><div><span>Reference</span><b>' + esc(ref) + '</b></div><div><span>Area</span><b>' + esc(rec.area) + '</b></div><div><span>CV</span><b>' + esc(rec.cv) + '</b></div></div>' +
        '<div class="hero-c" style="justify-content:center"><a class="btn ghost" href="aboutus.html">About Laboze</a><a class="btn ghost" href="index.html">Back to home</a></div></div>';
      var sc = S(); if (sc) sc.pulse();
      if (gsap && !reduce) gsap.from('.cn-done > *', { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06 });
    });
  }

  if (gsap && ST && !reduce) {
    gsap.fromTo('#crVid', { clipPath: 'inset(18% 12% 18% 12% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 40px)', duration: 1.8, ease: 'expo.inOut', delay: 0.3 });
    gsap.to('#crVid video', { scale: 1, ease: 'none', scrollTrigger: { trigger: '.cr-hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo('.pr', { y: 90, opacity: 0, rotateX: -14 }, { y: 0, opacity: 1, rotateX: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1, clearProps: 'transform', scrollTrigger: { trigger: '.pr-g', start: 'top 85%', once: true } });
    gsap.utils.toArray('.mos figure').forEach(function(f, i){
      gsap.fromTo(f, { y: 80 + i * 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.mos', start: 'top 88%', once: true }, delay: i * 0.08 });
      gsap.fromTo(f.querySelector('img'), { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.fromTo('.ar', { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.ar-l', start: 'top 85%', once: true } });
    gsap.fromTo('.hp li', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.hp', start: 'top 85%', once: true } });
    gsap.to('#hpLine', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.hp', start: 'top 80%', end: 'bottom 40%', scrub: true } });
    gsap.fromTo('.ro', { y: 60, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.ro', start: 'top 88%', once: true } });
  }
})();
