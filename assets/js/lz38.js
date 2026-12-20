(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('svcToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2600); }
  function pad(n){ return String(n).padStart(2, '0'); }
  function iso(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function nice(d){ return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
  function ics(events, name){
    var f = function(d){ return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + '00Z'; };
    var out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Laboze//Service//EN'];
    events.forEach(function(e, i){ out.push('BEGIN:VEVENT', 'UID:' + name + '-' + i + '@laboze', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(e.s), 'DTEND:' + f(e.e), 'SUMMARY:' + e.t, 'DESCRIPTION:' + (e.d || ''), 'END:VEVENT'); });
    out.push('END:VCALENDAR');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out.join('\r\n')], { type: 'text/calendar' })); a.download = name + '.ics'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  var PROD = []; try { PROD = JSON.parse($('prodData').textContent); } catch (e) {}
  var opts = PROD.map(function(p){ return '<option value="' + p.code + '">' + esc(p.name) + ' · ' + p.code + '</option>'; }).join('');
  $('svcItem').innerHTML = opts; $('svcPItem').innerHTML = opts;
  var hist = get('lz-enquiry-history', []), last = get('lz-last-enquiry', null), owned = [];
  (last ? [last] : []).concat(hist).forEach(function(r){ (r && r.items || []).forEach(function(i){ var m = String(i).match(/BZ[A-Z]+-\d{3}/); if (m && owned.indexOf(m[0]) < 0) owned.push(m[0]); }); });
  if (owned[0]) $('svcItem').value = owned[0];

  var F = $('svcF'), issue = F.querySelector('.svc-issue'), typeLis = $('svcTypes').children, plan = '';
  function kind(){
    var k = (F.querySelector('input[name=kind]:checked') || {}).value;
    issue.hidden = k !== 'Repair';
    var names = ['Installation', 'Preventive maintenance', 'Repair', 'Calibration', 'Training'];
    [].forEach.call(typeLis, function(li, i){ li.classList.toggle('on', names[i] === k); });
  }
  $('svcKind').addEventListener('change', kind); kind();

  var today = new Date(); today.setHours(0, 0, 0, 0);
  var minD = new Date(today), n = 2; while (n > 0) { minD.setDate(minD.getDate() + 1); if (minD.getDay() % 6) n--; }
  var maxD = new Date(today); maxD.setMonth(maxD.getMonth() + 3);
  var view = new Date(minD.getFullYear(), minD.getMonth(), 1), pick = null;
  function cal(){
    $('svcMon').textContent = view.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    var html = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(function(d){ return '<span>' + d + '</span>'; }).join('');
    var first = (view.getDay() + 6) % 7, days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    for (var i = 0; i < first; i++) html += '<span></span>';
    for (var d = 1; d <= days; d++) {
      var dt = new Date(view.getFullYear(), view.getMonth(), d), off = dt < minD || dt > maxD || dt.getDay() % 6 === 0;
      html += '<button type="button" data-d="' + iso(dt) + '"' + (off ? ' disabled' : '') + ' aria-pressed="' + (pick && iso(pick) === iso(dt) ? 'true' : 'false') + '" aria-label="' + nice(dt) + '">' + d + '</button>';
    }
    $('svcDays').innerHTML = html;
    $('svcPrev').disabled = view <= new Date(minD.getFullYear(), minD.getMonth(), 1);
    $('svcNext').disabled = new Date(view.getFullYear(), view.getMonth() + 1, 1) > maxD;
  }
  $('svcPrev').addEventListener('click', function(){ view.setMonth(view.getMonth() - 1); cal(); });
  $('svcNext').addEventListener('click', function(){ view.setMonth(view.getMonth() + 1); cal(); });
  $('svcDays').addEventListener('click', function(e){ var b = e.target.closest('button[data-d]'); if (!b || b.disabled) return; pick = new Date(b.dataset.d + 'T00:00'); cal(); });
  cal();

  F.addEventListener('submit', function(e){
    e.preventDefault();
    var bad = null, msg = $('svcMsg');
    ['name', 'email', 'site'].forEach(function(k){ var el = F[k], v = el.value.trim(), ok = v && (k !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)); el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !bad) bad = el; });
    var k = F.querySelector('input[name=kind]:checked').value;
    if (k === 'Repair' && !F.issue.value.trim() && !bad) { bad = F.issue; F.issue.setAttribute('aria-invalid', 'true'); }
    if (bad) { msg.textContent = 'Please fill the highlighted fields.'; bad.focus(); return; }
    if (!pick) { msg.textContent = 'Choose a date in the calendar.'; return; }
    msg.textContent = '';
    var slot = F.querySelector('input[name=slot]:checked').value, tk = 'SRV-' + Date.now().toString(36).toUpperCase().slice(-6), p = PROD.filter(function(x){ return x.code === F.item.value; })[0] || {};
    var rec = { ticket: tk, item: F.item.value, serial: F.serial.value.trim(), kind: k, issue: F.issue.value.trim(), date: iso(pick), slot: slot, plan: plan, name: F.name.value.trim(), email: F.email.value.trim(), phone: F.phone.value.trim(), site: F.site.value.trim(), at: new Date().toISOString() };
    var l = get('lz-service', []); l.unshift(rec); put('lz-service', l.slice(0, 20));
    var dn = $('svcDone'); dn.hidden = false;
    dn.innerHTML = '<b>Visit requested</b><p>' + esc(k) + ' for ' + esc(p.name || rec.item) + ' on ' + nice(pick) + ', ' + slot.toLowerCase() + '. We confirm the engineer and time by email.</p><span class="tk">' + tk + '</span><button type="button" class="svc-a" id="svcAddCal">Add to calendar</button><p>Saved on this device. Requests reach the service team once the website is connected.</p>';
    $('svcAddCal').addEventListener('click', function(){ var s = new Date(pick); s.setHours(slot === 'Morning' ? 9 : 13); var e2 = new Date(s); e2.setHours(s.getHours() + 3); ics([{ s: s, e: e2, t: 'Laboze ' + k + ' · ' + (p.name || rec.item), d: 'Ticket ' + tk + ' at ' + rec.site }], 'laboze-' + tk); });
    F.querySelector('button[type=submit]').disabled = true;
    toast('Visit requested · ' + tk);
    var sc = window.LZ4 && window.LZ4.scene; if (sc && sc.pulse) sc.pulse();
  });

  [].forEach.call(document.querySelectorAll('.svc-pick'), function(b){
    b.addEventListener('click', function(){
      plan = b.dataset.plan; F.querySelector('input[name=kind][value="Preventive maintenance"]').checked = true; kind();
      toast(plan + ' plan noted. Add the details to book the first visit.');
      var t = $('book'); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -90, duration: 1.3 }); else t.scrollIntoView({ behavior: 'smooth' });
    });
  });

  var HELP = [
    [['Will not switch on', ['Check the socket with another device and that the plug is fully in.', 'Look for a fuse holder near the power inlet. Replace only with the rated fuse shown on the label.', 'If it still does not start, book a repair and note the model and serial number.']],
     ['Platform wobbles or walks', ['Place it on a level, solid bench away from other vibrating equipment.', 'Check that the load is centred and within the rated capacity.', 'Lower the speed, then increase in steps. If it still walks, book a service visit.']],
     ['Speed is not steady', ['Make sure the flasks or racks are clamped and balanced.', 'Let it run for a few minutes at a medium speed to settle.', 'If the reading keeps jumping, book a calibration check.']]],
    [['Stir bar spins out', ['Start at a low speed and raise it slowly.', 'Use a stir bar that suits the vessel and liquid volume.', 'Centre the vessel on the plate. Very thick liquids may need a stronger stirrer.']],
     ['Plate does not heat', ['Check the heater is switched on and the set temperature is above the room temperature.', 'Many models stop heating after an over-temperature cut-out. Switch off, let it cool, then restart.', 'If it still does not heat, book a repair.']],
     ['Temperature reads wrong', ['Make sure the probe is in the liquid, not touching the vessel wall.', 'Compare with a separate thermometer.', 'If the difference stays, book a calibration visit.']]],
    [['Weak cleaning', ['Fill to the marked level. Too little or too much water reduces cleaning.', 'Degas fresh water by running the bath empty of items for a few minutes.', 'Use a suitable cleaning solution and do not let parts touch the tank bottom.']],
     ['Loud or uneven noise', ['Check the water level and remove items touching the tank.', 'Use the basket instead of placing items on the tank floor.', 'If the noise continues, stop using it and book a repair.']],
     ['Heater not warming', ['Check the heater switch and set temperature.', 'Allow time; larger tanks warm slowly.', 'If there is no change after the expected time, book a repair.']]]
  ];
  var fam = 0, sym = 0;
  function help(){
    [].forEach.call($('svcFam').children, function(b, i){ b.setAttribute('aria-pressed', i === fam ? 'true' : 'false'); });
    $('svcSym').innerHTML = HELP[fam].map(function(s, i){ return '<button type="button" data-s="' + i + '" aria-pressed="' + (i === sym) + '">' + s[0] + '</button>'; }).join('');
    var s = HELP[fam][sym];
    $('svcAns').innerHTML = '<h3>' + s[0] + '</h3><ol>' + s[1].map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ol><button type="button" class="svc-a" id="svcStill">Still not right? Book a visit</button>';
    $('svcStill').addEventListener('click', function(){ F.querySelector('input[name=kind][value=Repair]').checked = true; kind(); F.issue.value = s[0]; var t = $('book'); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -90, duration: 1.3 }); else t.scrollIntoView(); });
    if (gsap && !reduce) gsap.from('#svcAns li', { x: 16, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'expo.out' });
  }
  $('svcFam').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; fam = +b.dataset.f; sym = 0; help(); });
  $('svcSym').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; sym = +b.dataset.s; help(); });
  help();

  var PM = 6, CAL = 12;
  var planL = get('lz-service-plan', null);
  var pdemo = false;
  if (!planL && !owned.length) { pdemo = true; owned = ['BZHS-601', 'BZUC-603', 'BZDS-502']; }
  if (!planL) { planL = owned.slice(0, 3).map(function(c, i){ var d = new Date(today); d.setMonth(d.getMonth() - (2 + i * 3)); return { code: c, date: iso(d) }; }); }
  $('svcPDate').value = iso(today);
  var m0 = new Date(today.getFullYear(), today.getMonth(), 1);
  function due(r){
    var a = new Date(r.date + 'T00:00'), out = [];
    for (var k = 1; k < 60; k++) { var d = new Date(a); d.setMonth(d.getMonth() + k * PM); if (d >= m0) { var idx = (d.getFullYear() - m0.getFullYear()) * 12 + d.getMonth() - m0.getMonth(); if (idx > 11) break; out.push({ i: idx, d: d, cal: (k * PM) % CAL === 0 }); } }
    return out;
  }
  function sched(){
    var hdr = '<span></span>'; for (var i = 0; i < 12; i++) { var d = new Date(m0); d.setMonth(d.getMonth() + i); hdr += '<span>' + d.toLocaleDateString(undefined, { month: 'short' }) + '</span>'; }
    $('svcMonths').innerHTML = hdr;
    $('svcRows').innerHTML = planL.map(function(r, j){
      var p = PROD.filter(function(x){ return x.code === r.code; })[0] || { name: r.code }, ds = due(r), cells = '';
      for (var i = 0; i < 12; i++) { var hit = ds.filter(function(x){ return x.i === i; })[0]; cells += '<span>' + (hit ? '<i class="' + (hit.cal ? 'cal' : '') + '" title="' + (hit.cal ? 'Preventive visit and calibration' : 'Preventive visit') + ' · ' + nice(hit.d) + '"></i>' : '') + '</span>'; }
      return '<div class="svc-r"><b>' + esc(p.name) + '<button type="button" data-j="' + j + '" aria-label="Remove">×</button></b>' + cells + '</div>';
    }).join('');
    $('svcEmpty').hidden = planL.length > 0 && !pdemo;
    $('svcEmpty').innerHTML = pdemo ? '<b>Example plan.</b> Add your own instrument and installation date below and this example clears.' : 'No instruments yet.';
    if (!pdemo) put('lz-service-plan', planL);
  }
  $('svcRows').addEventListener('click', function(e){ var b = e.target.closest('button[data-j]'); if (!b) return; if (pdemo) { pdemo = false; planL = []; } else planL.splice(+b.dataset.j, 1); sched(); });
  $('svcPAdd').addEventListener('click', function(){ if (!$('svcPDate').value) { toast('Add the installation date'); return; } if (pdemo) { pdemo = false; planL = []; } planL.push({ code: $('svcPItem').value, date: $('svcPDate').value }); sched(); toast('Added to your plan'); });
  $('svcIcs').addEventListener('click', function(){
    var ev = [];
    planL.forEach(function(r){ var p = PROD.filter(function(x){ return x.code === r.code; })[0] || { name: r.code }; due(r).forEach(function(x){ var s = new Date(x.d); s.setHours(10); var e2 = new Date(s); e2.setHours(11); ev.push({ s: s, e: e2, t: (x.cal ? 'Preventive visit and calibration · ' : 'Preventive visit · ') + p.name, d: 'Book through the Laboze service page.' }); }); });
    if (!ev.length) { toast('Add an instrument first'); return; }
    ics(ev, 'laboze-maintenance-plan'); toast(ev.length + ' dates added to your downloads');
  });
  sched();

  [].forEach.call(document.querySelectorAll('a[data-scroll]'), function(a){ a.addEventListener('click', function(e){ var t = document.querySelector(a.getAttribute('href')); if (!t) return; e.preventDefault(); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -90, duration: 1.3 }); else t.scrollIntoView({ behavior: 'smooth' }); }); });

  if (gsap && !reduce) {
    gsap.from('.svc-hc > *', { y: 30, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.2 });
    gsap.from('.svc-facts div', { y: 20, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, delay: 0.6 });
    if (ST) {
      gsap.to('.svc-film video', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.svc-film', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.from('.svc-plan', { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.svc-pg', start: 'top 86%', once: true } });
    }
  }
})();
