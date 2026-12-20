(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(t){ var e = $('dmToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  function pad(n){ return String(n).padStart(2, '0'); }
  var PROD = []; try { PROD = JSON.parse($('prodData').textContent); } catch (e) {}
  var F = $('dmF'), sel = [], day = null, slot = null;
  var pre = new URLSearchParams(location.search).get('p'), enq = get('lz-enquiry', []);
  if (pre) pre.split(',').forEach(function(c){ if (PROD.some(function(p){ return p.code === c; }) && sel.length < 3) sel.push(c); });
  if (!sel.length) enq.slice(0, 3).forEach(function(c){ if (PROD.some(function(p){ return p.code === c; })) sel.push(c); });

  function prods(){
    $('dmProds').innerHTML = PROD.map(function(p){ var on = sel.indexOf(p.code) > -1; return '<button type="button" class="dm-p" data-c="' + p.code + '" aria-pressed="' + on + '"' + (!on && sel.length >= 3 ? ' disabled' : '') + '><img src="' + esc(p.img) + '" alt="" loading="lazy"><b>' + esc(p.name) + '</b></button>'; }).join('');
    sum();
  }
  $('dmProds').addEventListener('click', function(e){ var b = e.target.closest('.dm-p'); if (!b || b.disabled) return; var c = b.dataset.c, i = sel.indexOf(c); if (i > -1) sel.splice(i, 1); else sel.push(c); prods(); });

  var today = new Date(); today.setHours(0, 0, 0, 0);
  var days = [], d = new Date(today), skip = 1;
  while (days.length < 10) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 === 0) continue; if (skip-- > 0) continue; days.push(new Date(d)); }
  var SL = ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];
  function busy(dt, s){ var h = (dt.getDate() * 7 + dt.getMonth() * 3 + parseInt(s, 10)) % 5; return h === 0; }
  function daysR(){
    $('dmDays').innerHTML = days.map(function(x, i){ var free = SL.filter(function(s){ return !busy(x, s); }).length; return '<button type="button" role="option" class="dm-d" data-i="' + i + '" aria-selected="' + (day && +day === +x) + '"><span>' + x.toLocaleDateString(undefined, { weekday: 'short' }) + '</span><b>' + x.getDate() + '</b><i>' + x.toLocaleDateString(undefined, { month: 'short' }) + ' · ' + free + ' free</i></button>'; }).join('');
  }
  function slotsR(){
    if (!day) { $('dmSlots').innerHTML = '<p class="dm-tz" style="grid-column:1/-1;margin:0">Pick a day to see times.</p>'; return; }
    $('dmSlots').innerHTML = SL.map(function(s){ var b = busy(day, s); return '<button type="button" role="option" class="dm-s" data-s="' + s + '"' + (b ? ' disabled aria-label="' + s + ' taken"' : '') + ' aria-selected="' + (slot === s) + '">' + s + '</button>'; }).join('');
  }
  $('dmDays').addEventListener('click', function(e){ var b = e.target.closest('.dm-d'); if (!b) return; day = days[+b.dataset.i]; if (slot && busy(day, slot)) slot = null; daysR(); slotsR(); sum(); });
  $('dmSlots').addEventListener('click', function(e){ var b = e.target.closest('.dm-s'); if (!b || b.disabled) return; slot = b.dataset.s; slotsR(); sum(); });
  var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
  $('dmTz').textContent = 'Times shown in your time zone' + (tz ? ' (' + tz + ')' : '') + '. Available times are a preview until booking is connected.';

  function mode(){ return (F.querySelector('input[name=mode]:checked') || {}).value; }
  function sum(){
    $('dmThumbs').innerHTML = [0, 1, 2].map(function(i){ var p = PROD.filter(function(x){ return x.code === sel[i]; })[0]; return p ? '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '">' : '<span>+</span>'; }).join('');
    var when = day ? day.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }) + (slot ? ', ' + slot : '') : '—';
    $('dmDl').innerHTML = '<dt>Models</dt><dd>' + (sel.length ? sel.map(function(c){ return esc((PROD.filter(function(p){ return p.code === c; })[0] || {}).name); }).join(', ') : 'Choose up to 3') + '</dd><dt>Format</dt><dd>' + esc(mode()) + '</dd><dt>When</dt><dd>' + esc(when) + '</dd><dt>Length</dt><dd>' + (30 + sel.length * 5) + ' minutes</dd>';
  }
  F.addEventListener('change', function(e){ if (e.target.name === 'mode') sum(); });

  F.addEventListener('submit', function(e){
    e.preventDefault();
    var msg = $('dmMsg');
    if (!sel.length) { msg.textContent = 'Choose at least one instrument.'; $('dmProds').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    if (!day || !slot) { msg.textContent = 'Pick a day and a time.'; $('dmDays').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    var bad = null; ['name', 'email', 'org'].forEach(function(k){ var el = F[k], v = el.value.trim(), ok = v && (k !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)); el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !bad) bad = el; });
    if (bad) { msg.textContent = 'Please fill the highlighted fields.'; bad.focus(); return; }
    msg.textContent = '';
    var ref = 'DMO-' + Date.now().toString(36).toUpperCase().slice(-6), start = new Date(day); start.setHours(parseInt(slot, 10), +slot.split(':')[1]);
    var len = 30 + sel.length * 5, end = new Date(start.getTime() + len * 6e4), names = sel.map(function(c){ return (PROD.filter(function(p){ return p.code === c; })[0] || {}).name; });
    var rec = { ref: ref, models: sel.slice(), mode: mode(), start: start.toISOString(), mins: len, name: F.name.value.trim(), email: F.email.value.trim(), org: F.org.value.trim(), ppl: F.ppl.value, focus: F.focus.value.trim(), at: new Date().toISOString() };
    var l = get('lz-demos', []); l.unshift(rec); put('lz-demos', l.slice(0, 10));
    var dn = $('dmDone'); dn.hidden = false;
    dn.innerHTML = '<b>Demo requested</b><p>' + esc(mode()) + ' on ' + start.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }) + ' at ' + slot + ' for ' + names.map(esc).join(', ') + '.</p><span class="tk">' + ref + '</span><br><button type="button" class="dm-a" id="dmIcs">Add to calendar</button> <button type="button" class="dm-a" id="dmShare">Invite colleagues</button><p>Saved on this device. We confirm by email once booking is connected.</p>';
    var f = function(x){ return x.getUTCFullYear() + pad(x.getUTCMonth() + 1) + pad(x.getUTCDate()) + 'T' + pad(x.getUTCHours()) + pad(x.getUTCMinutes()) + '00Z'; };
    $('dmIcs').addEventListener('click', function(){
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Laboze//Demo//EN', 'BEGIN:VEVENT', 'UID:' + ref + '@laboze', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(start), 'DTEND:' + f(end), 'SUMMARY:Laboze demo · ' + names.join(', '), 'DESCRIPTION:' + mode() + '. Reference ' + ref + '.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'laboze-demo-' + ref + '.ics'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 400);
    });
    $('dmShare').addEventListener('click', function(){
      var t = 'Join our Laboze demo: ' + names.join(', ') + ' — ' + start.toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' (' + mode() + '). Ref ' + ref;
      if (navigator.share) navigator.share({ title: 'Laboze demo', text: t }).catch(function(){}); else (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function(){ toast('Invite text copied'); }, function(){ window.prompt('Copy', t); });
    });
    F.querySelector('button[type=submit]').disabled = true;
    toast('Demo requested · ' + ref);
    if (window.innerWidth < 1100) dn.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var s = window.LZ4 && window.LZ4.scene; if (s && s.pulse) s.pulse();
  });

  prods(); daysR(); slotsR(); sum();
  if (gsap && !reduce) {
    gsap.from('.dm-t span, .dm-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.2 });
    gsap.from('.dm-sub, .dm-pts li, .dm-film', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.07, delay: 0.45 });
  }
})();
