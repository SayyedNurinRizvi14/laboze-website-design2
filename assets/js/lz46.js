(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('wrToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2600); }
  function iso(d){ return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function long(d){ return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); }
  var MONTHS = 12;
  var PROD = []; try { PROD = JSON.parse($('prodData').textContent); } catch (e) {}
  function prod(c){ return PROD.filter(function(p){ return p.code === c; })[0] || PROD[0]; }
  var F = $('wrF'), card = $('wrCard');
  $('wrItem').innerHTML = PROD.map(function(p){ return '<option value="' + p.code + '">' + esc(p.name) + ' · ' + p.code + '</option>'; }).join('');
  var last = get('lz-last-enquiry', null), prof = get('lz-profile', {});
  if (last && last.items && last.items[0]) { var m = String(last.items[0]).match(/BZ[A-Z]+-\d{3}/); if (m) F.item.value = m[0]; F.ref.value = last.ref || ''; }
  if (prof.name) F.name.value = prof.name; if (prof.email) F.email.value = prof.email; if (prof.org) F.org.value = prof.org;
  if (last && !F.name.value && last.name) F.name.value = last.name; if (last && !F.email.value && last.email) F.email.value = last.email; if (last && !F.org.value && last.org) F.org.value = last.org;
  F.inst.max = iso(new Date());
  function until(v){ if (!v) return null; var d = new Date(v + 'T12:00'); d.setMonth(d.getMonth() + MONTHS); return d; }
  function preview(){
    var p = prod(F.item.value);
    $('wrImg').src = p.img; $('wrImg').alt = p.name; $('wrName').textContent = p.name;
    $('wrSer').textContent = F.serial.value.trim().toUpperCase() || '—';
    var u = until(F.inst.value); $('wrUntil').textContent = u ? long(u) : '—';
    $('wrOwner').textContent = F.org.value.trim() || F.name.value.trim() || '—';
  }
  F.addEventListener('input', function(e){ if (e.target.name === 'serial') e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9\-\/]/g, ''); if (card.classList.contains('on')) { card.classList.remove('on'); $('wrState').textContent = 'Preview'; $('wrId').textContent = 'WRN-······'; $('wrActs').hidden = true; F.querySelector('button[type=submit]').disabled = false; } preview(); });
  F.addEventListener('change', preview);
  $('wrWhere').addEventListener('click', function(){ var t = $('wrTip'); t.hidden = !t.hidden; this.setAttribute('aria-expanded', !t.hidden); });

  var stage = $('wrStage');
  if (!reduce && matchMedia('(pointer:fine)').matches) {
    stage.addEventListener('pointermove', function(e){ var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; card.style.setProperty('--ry', ((x - 0.5) * 24) + 'deg'); card.style.setProperty('--rx', ((0.5 - y) * 18) + 'deg'); card.style.setProperty('--sx', (x * 100) + '%'); card.style.setProperty('--sy', (y * 100) + '%'); });
    stage.addEventListener('pointerleave', function(){ card.style.removeProperty('--ry'); card.style.removeProperty('--rx'); });
  }

  F.addEventListener('submit', function(e){
    e.preventDefault();
    var bad = null, msg = $('wrMsg');
    ['serial', 'inst', 'name', 'email', 'org'].forEach(function(k){ var el = F[k], v = el.value.trim(), ok = v && (k !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) && (k !== 'serial' || v.length >= 4) && (k !== 'inst' || new Date(v + 'T12:00') <= new Date()); el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !bad) bad = el; });
    if (bad) { msg.textContent = bad.name === 'inst' && bad.value ? 'Installation date cannot be in the future.' : bad.name === 'serial' && bad.value ? 'Serial numbers have at least 4 characters.' : 'Please fill the highlighted fields.'; bad.focus(); return; }
    var list = get('lz-registered', []), ser = F.serial.value.trim().toUpperCase();
    if (list.some(function(x){ return x.serial === ser && x.code === F.item.value; })) { msg.textContent = 'This instrument is already registered on this device.'; return; }
    msg.textContent = '';
    var id = 'WRN-' + Date.now().toString(36).toUpperCase().slice(-6);
    var rec = { id: id, code: F.item.value, serial: ser, inst: F.inst.value, ref: F.ref.value.trim().toUpperCase(), name: F.name.value.trim(), email: F.email.value.trim(), org: F.org.value.trim(), remind: F.remind.checked, at: new Date().toISOString() };
    list.unshift(rec); put('lz-registered', list);
    var sp = get('lz-service-plan', null); if (sp && !sp.some(function(x){ return x.code === rec.code && x.date === rec.inst; })) { sp.push({ code: rec.code, date: rec.inst }); put('lz-service-plan', sp); }
    card.classList.add('on'); $('wrState').textContent = 'Registered'; $('wrId').textContent = id; $('wrActs').hidden = false;
    F.querySelector('button[type=submit]').disabled = true;
    if (gsap && !reduce) gsap.fromTo(card, { rotateY: -200 }, { rotateY: 0, duration: 1.4, ease: 'expo.out', clearProps: 'transform' });
    toast('Registered · ' + id); mine();
    var s = window.LZ4 && window.LZ4.scene; if (s && s.pulse) s.pulse();
  });
  $('wrPrint').addEventListener('click', function(){ window.print(); });
  $('wrSvc').addEventListener('click', function(){ location.href = 'service.html#book'; });

  function mine(){
    var l = get('lz-registered', []), now = Date.now(), active = 0;
    $('wrList').innerHTML = l.map(function(x, i){
      var p = prod(x.code), a = new Date(x.inst + 'T12:00'), u = until(x.inst), f = Math.max(0, Math.min(1, (u - now) / (u - a))), left = Math.ceil((u - now) / (30.44 * 864e5));
      if (f > 0) active++;
      return '<div class="wr-it' + (f > 0 ? '' : ' end') + '"><img src="' + esc(p.img) + '" alt=""><div><b>' + esc(p.name) + '</b><span class="mono">S/N ' + esc(x.serial) + ' · ' + esc(x.id) + '</span></div><div class="wr-bar"><i style="width:' + (f * 100) + '%"></i></div><p><span>' + (f > 0 ? left + ' month' + (left === 1 ? '' : 's') + ' left · until ' + long(u) : 'Standard cover ended ' + long(u)) + '</span><button type="button" data-i="' + i + '">Remove</button></p></div>';
    }).join('');
    if (!l.length) {
      var gd = new Date(now - 120 * 864e5), gi = gd.toISOString().slice(0, 10), gp = prod('BZDS-502'), gu = until(gi), gf = Math.max(0, Math.min(1, (gu - now) / (gu - gd))), gl = Math.ceil((gu - now) / (30.44 * 864e5));
      $('wrList').innerHTML = '<div class="wr-it wr-gh" aria-hidden="true"><img src="' + esc(gp.img) + '" alt=""><div><b>' + esc(gp.name) + '</b><span class="mono">Example · S/N DS502-24-0001</span></div><div class="wr-bar"><i style="width:' + (gf * 100) + '%"></i></div><p><span>' + gl + ' months left · until ' + long(gu) + '</span></p></div>';
    }
    $('wrEmpty').hidden = l.length > 0;
    $('wrSum').textContent = l.length ? l.length + ' registered · ' + active + ' under standard cover' : '';
  }
  $('wrList').addEventListener('click', function(e){ var b = e.target.closest('button[data-i]'); if (!b) return; var l = get('lz-registered', []); l.splice(+b.dataset.i, 1); put('lz-registered', l); mine(); toast('Removed from this device'); });
  preview(); mine();
  if (gsap && !reduce) {
    gsap.from('.wr-t span, .wr-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.2 });
    gsap.from('.wr-sub, .wr-f', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.45 });
    gsap.from(card, { y: 60, rotateX: 40, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.4, clearProps: 'transform,opacity' });
  }
})();
