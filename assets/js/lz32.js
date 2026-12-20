(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('adToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  if (!$('tqT')) return;
  var P = JSON.parse($('prodData').textContent), byCode = {}; P.forEach(function(p, i){ p.f = i < 4 ? 'shaker' : i < 8 ? 'stirrer' : 'ultrasonic'; byCode[p.code] = p; });
  var ART = JSON.parse($('blData').textContent);
  function codeOf(e){ var m = String(e).match(/([A-Z]{2,}-\d{3})\s*$/); return m ? m[1] : null; }
  function prod(e){ return byCode[codeOf(e)] || { name: String(e), code: '', img: '', f: '' }; }
  var hist = get('lz-enquiry-history', []), ref = new URLSearchParams(location.search).get('ref');
  var R = (ref && hist.filter(function(h){ return h.ref === ref; })[0]) || get('lz-last-enquiry', null) || hist[0] || null;

  var first = R && R.name ? R.name.trim().split(' ')[0] : '';
  $('tqT').innerHTML = first ? 'Thank you,<br><em>' + esc(first) + '.</em>' : 'Thank <em>you.</em>';
  if (R) {
    var items = R.items || [], qty = R.qty || {}, units = items.reduce(function(s, e){ return s + (qty[e] || 1); }, 0);
    $('tqP').textContent = 'Your request for ' + units + ' unit' + (units === 1 ? '' : 's') + ' has been prepared for our team' + (R.email ? '. We will reply to ' + R.email + '.' : '.');
    $('tqRef').hidden = false; $('tqRefV').textContent = R.ref;
    var d = new Date(R.date);
    $('tqS1').textContent = 'Reference ' + R.ref + ', ' + d.toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '. A copy is saved on this device.';
    $('tqRc').innerHTML = '<p class="mono">Your request</p><h3>' + esc(R.ref) + '</h3><span class="tq-dt">' + d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) + (R.org ? ' · ' + esc(R.org) : '') + '</span><hr><ul>' +
      items.map(function(e){ var p = prod(e); return '<li>' + (p.img ? '<img src="' + esc(p.img) + '" alt="">' : '') + '<span>' + esc(p.name) + '</span><em>×' + (qty[e] || 1) + '</em></li>'; }).join('') +
      '</ul><div class="tq-tot"><span>' + items.length + ' instrument' + (items.length === 1 ? '' : 's') + '</span><b>' + units + ' unit' + (units === 1 ? '' : 's') + '</b></div>' +
      ((R.extra && R.extra.length) || R.when ? '<div class="tq-tags">' + (R.when ? '<span>' + esc(R.when) + '</span>' : '') + (R.extra || []).map(function(x){ return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '');
  } else {
    $('tqP').textContent = 'Thank you for getting in touch with Laboze.';
    $('tqRc').innerHTML = '<p class="mono">No request on this device</p><h3>Nothing to show yet</h3><p class="tq-none">When you send an enquiry or a quote request from this browser, its summary appears here. <a href="allproduct.html">Browse products</a></p>';
    $$('.tq-acts .tq-a').forEach(function(a){ a.hidden = true; });
  }
  $('tqCopy').addEventListener('click', function(){ if (navigator.clipboard && R) navigator.clipboard.writeText(R.ref).then(function(){ toast('Reference copied'); }); });

  var days = 5;
  $$('.tq-days button').forEach(function(b){ b.addEventListener('click', function(){ days = +b.dataset.d; $$('.tq-days button').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); }); });
  function pad(n){ return String(n).padStart(2, '0'); }
  function icsDate(dt){ return dt.getUTCFullYear() + pad(dt.getUTCMonth() + 1) + pad(dt.getUTCDate()) + 'T' + pad(dt.getUTCHours()) + pad(dt.getUTCMinutes()) + '00Z'; }
  $('tqIcs').addEventListener('click', function(){
    if (!R) return;
    var s = new Date(); s.setDate(s.getDate() + days); s.setHours(10, 0, 0, 0); var e = new Date(s.getTime() + 15 * 60000);
    var desc = 'Follow up on Laboze request ' + R.ref + ' (' + (R.items || []).map(function(x){ return prod(x).name; }).join(', ') + '). Contact: ' + location.origin + location.pathname.replace(/[^/]*$/, '') + 'contactus.html';
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Laboze//Request reminder//EN', 'BEGIN:VEVENT', 'UID:' + R.ref + '-' + Date.now() + '@laboze', 'DTSTAMP:' + icsDate(new Date()), 'DTSTART:' + icsDate(s), 'DTEND:' + icsDate(e), 'SUMMARY:Follow up on Laboze request ' + R.ref, 'DESCRIPTION:' + desc.replace(/[,;]/g, '\\$&'), 'BEGIN:VALARM', 'TRIGGER:-PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Laboze follow-up', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'laboze-' + R.ref + '-reminder.ics'; document.body.appendChild(a); a.click(); a.remove();
    toast('Reminder for ' + s.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' }) + ' downloaded. Open it to add to your calendar.');
  });
  function summary(){ if (!R) return ''; return 'Laboze request ' + R.ref + '\n' + (R.items || []).map(function(e){ return '- ' + prod(e).name + ' x' + ((R.qty || {})[e] || 1); }).join('\n') + (R.when ? '\nNeeded: ' + R.when : '') + (R.extra && R.extra.length ? '\nAlso quote: ' + R.extra.join(', ') : ''); }
  $('tqShare').addEventListener('click', function(){ if (navigator.clipboard) navigator.clipboard.writeText(summary()).then(function(){ toast('Summary copied. Paste it to your team.'); }); });
  $('tqMail').addEventListener('click', function(e){ e.preventDefault(); location.href = 'mailto:' + ((R && R.cc) || []).join(',') + '?subject=' + encodeURIComponent('Laboze request ' + (R ? R.ref : '')) + '&body=' + encodeURIComponent(summary()); });

  var fb = get('lz-feedback', {}), key = R ? R.ref : 'general';
  function setFace(v, msg){ $$('.tq-faces button').forEach(function(b){ b.setAttribute('aria-checked', b.dataset.v === v); }); if (msg) $('tqFbt').textContent = msg; }
  if (fb[key]) setFace(fb[key], 'Thanks, your answer is saved.');
  $$('.tq-faces button').forEach(function(b){ b.addEventListener('click', function(){ fb[key] = b.dataset.v; put('lz-feedback', fb); setFace(b.dataset.v, +b.dataset.v <= 2 ? 'Thanks. Tell us what was hard on the contact page.' : 'Thank you, that helps.'); var sc = S(); if (sc) sc.pulse(); }); });

  var fams = R ? (R.items || []).map(function(e){ return prod(e).f; }) : [];
  var map = { shaker: ['choose-laboratory-shaker', 'temperature-controlled-shaking'], stirrer: ['magnetic-vs-hotplate-stirrer'], ultrasonic: ['ultrasonic-cleaner-care', 'degassing-with-ultrasound', 'glassware-in-the-bath'] };
  var picks = []; fams.forEach(function(f){ (map[f] || []).forEach(function(s){ if (picks.indexOf(s) < 0) picks.push(s); }); });
  ['organised-lab-bench', 'equipping-a-teaching-lab'].concat(ART.map(function(a){ return a.s; })).forEach(function(s){ if (picks.indexOf(s) < 0) picks.push(s); });
  $('tqReads').innerHTML = picks.slice(0, 3).map(function(s){ var a = ART.filter(function(x){ return x.s === s; })[0]; if (!a) return ''; return '<a class="tq-rd" href="blogdetails.html?a=' + a.s + '"><img src="' + esc(a.img) + '" alt="" loading="lazy"><div><span class="mono">' + esc(a.c) + ' · ' + a.r + ' min</span><h3>' + esc(a.t) + '</h3></div></a>'; }).join('');

  var sc0 = S();
  setTimeout(function(){ var sc = S(); if (sc) { sc.pulse(); if (sc.gather) sc.gather(); } }, 1400);
  if (gsap && !reduce) {
    gsap.to('.tq-ring2', { strokeDashoffset: 0, duration: 1.1, ease: 'power3.inOut', delay: 0.3 });
    gsap.to('.tq-tick', { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out', delay: 1.2 });
    gsap.from('.tq-check', { scale: 0.6, opacity: 0, duration: 0.9, ease: 'back.out(1.8)', delay: 0.1 });
    gsap.from('.tq-k, .tq-t, .tq-p, .tq-ref', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, delay: 0.9 });
    if (ST) {
      ST.create({ trigger: '#tqSteps', start: 'top 75%', once: true, onEnter: function(){ $('tqSteps').style.setProperty('--p', '12%'); } });
      gsap.from('#tqSteps li, .tq-a, .tq-side > *', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '#next', start: 'top 80%', once: true } });
      var rds = document.querySelectorAll('.tq-rd'), rdw = document.querySelector('.tq-reads');
      if (rdw && 'IntersectionObserver' in window) { gsap.set(rds, { y: 40, opacity: 0 }); var rio = new IntersectionObserver(function(es){ if (!es[0].isIntersecting) return; rio.disconnect(); gsap.to(rds, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.08, clearProps: 'transform,opacity' }); }, { rootMargin: '0px 0px -10% 0px' }); rio.observe(rdw); }
    }
  } else { $$('.tq-ring2,.tq-tick').forEach(function(p){ p.style.strokeDashoffset = 0; }); $('tqSteps').style.setProperty('--p', '12%'); }
})();
