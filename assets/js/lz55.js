(function(){
  var LZ = window.LZ || {}, reduce = !!LZ.reduce, gsap = window.gsap;
  function $(id){ return document.getElementById(id); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(t){ var e = $('thToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2300); }
  function vt(fn){ if (document.startViewTransition && !reduce) document.startViewTransition(fn); else fn(); }
  function uid(){ return 'k' + Math.random().toString(36).slice(2, 9); }
  var P = []; try { P = JSON.parse($('prodData').textContent); } catch (e) {}
  var H0 = 8, H1 = 21, SLOT = 0.5;
  var COL = ['#7a2bb0', '#e2551c', '#2f7d6b', '#3b5bd6', '#b0306e', '#8a6a1f', '#4b8fb8', '#6c47d9'];
    var RX = { id: /^[\w-]{1,24}$/, c: /^#[0-9a-f]{3,8}$/i, d: /^\d{4}-\d{2}-\d{2}$/ };
  var CODES = P.map(function(p){ return p.code; });
  function norm(o){
    o = o && typeof o === 'object' ? o : {};
    var seen = {};
    function okid(x){ return typeof x === 'string' && RX.id.test(x) && !seen[x] && (seen[x] = 1); }
    var m = (Array.isArray(o.m) ? o.m : []).filter(function(x){ return x && okid(x.id) && typeof x.n === 'string' && x.n.trim(); }).slice(0, 60).map(function(x, i){ return { id: x.id, n: x.n.trim().slice(0, 40), r: typeof x.r === 'string' ? x.r.slice(0, 30) : 'Scientist', c: RX.c.test(x.c || '') ? x.c : COL[i % COL.length] }; });
    var ids = {}; m.forEach(function(x){ ids[x.id] = 1; });
    var b = (Array.isArray(o.b) ? o.b : []).filter(function(x){ return x && okid(x.id) && CODES.indexOf(x.i) >= 0 && ids[x.w] && RX.d.test(x.d || '') && typeof x.s === 'number' && typeof x.e === 'number' && x.s >= H0 && x.e <= H1 && x.s < x.e; }).slice(0, 2000).map(function(x){ return { id: x.id, i: x.i, w: x.w, d: x.d, s: x.s, e: x.e }; });
    var t = (Array.isArray(o.t) ? o.t : []).filter(function(x){ return x && okid(x.id) && typeof x.x === 'string' && x.x.trim() && ['todo', 'doing', 'done'].indexOf(x.s) >= 0; }).slice(0, 500).map(function(x){ return { id: x.id, x: x.x.trim().slice(0, 120), a: ids[x.a] ? x.a : '', due: RX.d.test(x.due || '') ? x.due : '', s: x.s }; });
    return { m: m, b: b, t: t, inst: CODES.indexOf(o.inst) >= 0 ? o.inst : 'BZHS-601', demo: !!o.demo };
  }
  var S; try { S = norm(get('lz-team', null)); } catch (e) { S = norm(null); }
  function save(){ put('lz-team', S); }
  function mem(id){ return S.m.filter(function(m){ return m.id === id; })[0]; }
  function ini(n){ return n.split(/\s+/).filter(Boolean).slice(0, 2).map(function(w){ return w[0]; }).join('').toUpperCase(); }
  function av(m){ return m ? '<span class="th-av" style="background:' + m.c + '">' + esc(ini(m.n)) + '</span>' : '<span class="th-av" style="background:#333">?</span>'; }
  function pname(c){ var p = P.filter(function(x){ return x.code === c; })[0]; return p ? p.name : c; }
  function ymd(d){ return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function hm(h){ var x = Math.floor(h), mm = Math.round((h - x) * 60); return String(x).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); }
  function monday(d){ var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); var k = (x.getDay() + 6) % 7; x.setDate(x.getDate() - k); return x; }
  var wk = monday(new Date());

  function people(){
    $('thN').textContent = S.m.length;
    $('thPpl').innerHTML = S.m.length ? S.m.map(function(m){
      var nb = S.b.filter(function(b){ return b.w === m.id && b.d >= ymd(new Date()); }).length, nt = S.t.filter(function(t){ return t.a === m.id && t.s !== 'done'; }).length;
      return '<div class="th-pc" style="view-transition-name:pc-' + esc(m.id) + '">' + av(m) + '<div><b>' + esc(m.n) + '</b><small>' + esc(m.r) + '</small><i>' + nb + ' booking' + (nb === 1 ? '' : 's') + ' · ' + nt + ' open task' + (nt === 1 ? '' : 's') + '</i></div><button type="button" class="th-x" data-rm="' + esc(m.id) + '" aria-label="Remove ' + esc(m.n) + '">×</button></div>';
    }).join('') : '<div class="th-empty">Add the people who share your lab, or load the sample team below.</div>';
    var opts = S.m.map(function(m){ return '<option value="' + esc(m.id) + '">' + esc(m.n) + '</option>'; }).join('');
    var w = $('thWho').value, a = $('thTWho').value;
    $('thWho').innerHTML = opts || '<option value="">Add a person first</option>'; $('thTWho').innerHTML = '<option value="">Unassigned</option>' + opts;
    if (w && mem(w)) $('thWho').value = w; if (a && mem(a)) $('thTWho').value = a;
  }
  $('thAddM').addEventListener('submit', function(e){
    e.preventDefault(); var n = $('thMName').value.trim(); if (!n) return;
    S.m.push({ id: uid(), n: n, r: $('thMRole').value, c: COL[S.m.length % COL.length] }); save(); vt(all);
    $('thMName').value = ''; toast(n + ' added to the team');
  });
  $('thPpl').addEventListener('click', function(e){
    var b = e.target.closest('[data-rm]'); if (!b) return; var m = mem(b.dataset.rm);
    ask('Remove ' + m.n + '?', 'Their bookings are removed and their tasks become unassigned.', 'Remove', function(){ vt(function(){ S.m = S.m.filter(function(x){ return x.id !== m.id; }); S.b = S.b.filter(function(x){ return x.w !== m.id; }); S.t.forEach(function(t){ if (t.a === m.id) t.a = ''; }); save(); all(); }); });
  });

  var pop = $('thPop');
  function ask(t, d, ok, fn){
    if (!pop.showPopover) { if (confirm(t + '\n\n' + d)) fn(); return; }
    pop.innerHTML = '<b>' + esc(t) + '</b><p>' + esc(d) + '</p><div><button type="button" class="th-a th-pri" data-ok>' + esc(ok) + '</button><button type="button" class="th-a" data-no>Cancel</button></div>';
    pop.querySelector('[data-ok]').onclick = function(){ close(); fn(); }; pop.querySelector('[data-no]').onclick = close;
    pop.showPopover(); pop.querySelector('[data-no]').focus();
    function close(){ if (pop.hidePopover) pop.hidePopover(); }
  }

  $('thInst').innerHTML = P.map(function(p){ return '<option value="' + p.code + '">' + esc(p.name) + '</option>'; }).join('');
  $('thInst').value = S.inst;
  $('thInst').addEventListener('change', function(){ S.inst = this.value; save(); cal(); });
  $('thPrevW').addEventListener('click', function(){ wk.setDate(wk.getDate() - 7); vt(function(){ cal(); kbForm(); }); });
  $('thNextW').addEventListener('click', function(){ wk.setDate(wk.getDate() + 7); vt(function(){ cal(); kbForm(); }); });
  var rows = (H1 - H0) / SLOT, RH = 38;
  function cal(){
    var g = $('thGrid'), today = ymd(new Date()), inst = $('thInst').value, end = new Date(wk); end.setDate(end.getDate() + 6);
    $('thWeek').textContent = wk.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' – ' + end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    var h = '<div></div>';
    for (var i = 0; i < 7; i++) { var d = new Date(wk); d.setDate(d.getDate() + i); h += '<div class="th-dh' + (ymd(d) === today ? ' today' : '') + '">' + d.toLocaleDateString('en-GB', { weekday: 'short' }) + '<b>' + d.getDate() + '</b></div>'; }
    h += '<div class="th-hrs" style="--rows:' + rows + '">'; for (var r = 0; r < rows; r++) h += '<span>' + (r % 2 ? '' : hm(H0 + r * SLOT)) + '</span>'; h += '</div>';
    for (i = 0; i < 7; i++) {
      d = new Date(wk); d.setDate(d.getDate() + i); var ds = ymd(d);
      h += '<div class="th-col' + (ds < today ? ' past' : '') + (ds === today ? ' tcol' : '') + '" data-d="' + ds + '" style="--rows:' + rows + '">';
      for (r = 0; r < rows; r++) h += '<i></i>';
      S.b.filter(function(b){ return b.d === ds; }).forEach(function(b){
        var m = mem(b.w), mine = b.i === inst;
        h += '<' + (mine ? 'button type="button"' : 'div aria-hidden="true"') + ' class="th-ev' + (mine ? '' : ' other') + '" data-id="' + esc(b.id) + '" aria-label="' + (mine ? esc('Cancel booking: ' + (m ? m.n : '') + ', ' + hm(b.s) + ' to ' + hm(b.e)) : '') + '" style="top:' + ((b.s - H0) / SLOT * RH) + 'px;height:' + ((b.e - b.s) / SLOT * RH - 3) + 'px;background:' + (m ? m.c : '#444') + ';view-transition-name:ev-' + esc(b.id) + '" title="' + esc(pname(b.i)) + '"><b>' + (mine ? esc(m ? m.n : 'Booked') : esc(pname(b.i))) + '</b><small>' + hm(b.s) + '–' + hm(b.e) + '</small></' + (mine ? 'button' : 'div') + '>';
      });
      if (ds === today) { var n = new Date(), nh = n.getHours() + n.getMinutes() / 60; if (nh >= H0 && nh <= H1) h += '<div class="th-now-line" style="top:' + ((nh - H0) / SLOT * RH) + 'px"></div>'; }
      h += '</div>';
    }
    g.innerHTML = h; g.style.setProperty('--rh', RH + 'px');
  }
  function clash(ds, s, e, inst, skip){ return S.b.some(function(b){ return b.id !== skip && b.d === ds && b.i === inst && s < b.e && e > b.s; }); }
  var drag = null;
  function slotAt(col, y){ var r = col.getBoundingClientRect(); return Math.max(0, Math.min(rows, Math.round((y - r.top) / RH))); }
  function cancelB(ev){
      var b = S.b.filter(function(x){ return x.id === ev.dataset.id; })[0], m = mem(b.w);
      ask('Cancel this booking?', pname(b.i) + ' · ' + (m ? m.n : '') + ' · ' + new Date(b.d + 'T00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' }) + ' ' + hm(b.s) + '–' + hm(b.e), 'Cancel booking', function(){ vt(function(){ S.b = S.b.filter(function(x){ return x.id !== b.id; }); save(); all(); }); toast('Booking cancelled'); });
  }
  $('thGrid').addEventListener('click', function(e){ var ev = e.target.closest('button.th-ev'); if (ev) cancelB(ev); });
  $('thGrid').addEventListener('pointerdown', function(e){
    if (e.button !== 0 || e.target.closest('.th-ev')) return;
    var col = e.target.closest('.th-col'); if (!col || col.classList.contains('past')) return;
    if (!$('thWho').value) { msg('Add a person to the team first, then book.', true); return; }
    var touch = e.pointerType === 'touch';
    if (!touch) { e.preventDefault(); col.setPointerCapture(e.pointerId); }
    var s0 = Math.min(rows - 1, Math.floor((e.clientY - col.getBoundingClientRect().top) / RH));
    var gh = document.createElement('div'); gh.className = 'th-ghost'; col.appendChild(gh);
    drag = { col: col, a: s0, lo: s0, hi: touch ? Math.min(rows, s0 + 2) : s0 + 1, gh: gh, touch: touch }; paint();
  });
  function paint(){ var a = drag.lo, b = drag.hi; drag.s = H0 + a * SLOT; drag.e = H0 + b * SLOT; drag.gh.style.top = (a * RH) + 'px'; drag.gh.style.height = ((b - a) * RH - 3) + 'px'; var bad = clash(drag.col.dataset.d, drag.s, drag.e, $('thInst').value); drag.gh.classList.toggle('bad', bad); msg(bad ? 'That overlaps an existing booking for this instrument.' : hm(drag.s) + ' – ' + hm(drag.e) + ' · release to book', bad); }
  $('thGrid').addEventListener('pointermove', function(e){ if (!drag || drag.touch) return; var s = slotAt(drag.col, e.clientY); if (s > drag.a) { drag.lo = drag.a; drag.hi = s; } else { drag.lo = Math.max(0, s); drag.hi = drag.a + 1; } paint(); });
  function end(){
    if (!drag) return; var d = drag; drag = null; d.gh.remove();
    var ds = d.col.dataset.d, inst = $('thInst').value;
    book(ds, d.s, d.e);
  }
  function book(ds, s0, e0){
    var inst = $('thInst').value, now = new Date(), w = $('thWho').value;
    if (!w || !mem(w)) { msg('Add a person to the team first, then book.', true); return false; }
    if (ds < ymd(now) || (ds === ymd(now) && s0 < now.getHours() + now.getMinutes() / 60)) { msg('That time has already passed.', true); return false; }
    if (!(s0 < e0)) { msg('The end time must be after the start time.', true); return false; }
    if (clash(ds, s0, e0, inst)) { msg('That overlaps an existing booking for this instrument.', true); return false; }
    S.b.push({ id: uid(), i: inst, w: w, d: ds, s: s0, e: e0 }); save(); vt(all);
    msg('Booked ' + pname(inst) + ' for ' + mem(w).n + ', ' + hm(s0) + '–' + hm(e0) + '.', false); toast('Booking saved'); return true;
  }
  function kbForm(){
    var o = '';
    for (var i = 0; i < 7; i++) { var d = new Date(wk); d.setDate(d.getDate() + i); o += '<option value="' + ymd(d) + '">' + d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + '</option>'; }
    var kd = $('thKDay'), keep = kd.value; kd.innerHTML = o; if (keep && kd.querySelector('option[value="' + keep + '"]')) kd.value = keep; else { var t = ymd(new Date()); if (kd.querySelector('option[value="' + t + '"]')) kd.value = t; }
    if (!$('thKS').options.length) { var hs = ''; for (var h = H0; h <= H1; h += SLOT) hs += '<option value="' + h + '">' + hm(h) + '</option>'; $('thKS').innerHTML = hs; $('thKE').innerHTML = hs; $('thKS').value = '10'; $('thKE').value = '11'; }
  }
  $('thKF').addEventListener('submit', function(e){ e.preventDefault(); book($('thKDay').value, +$('thKS').value, +$('thKE').value); });
  $('thGrid').addEventListener('pointerup', end); $('thGrid').addEventListener('pointercancel', function(){ if (drag) { drag.gh.remove(); drag = null; } });
  function msg(t, bad){ var e = $('thBMsg'); e.textContent = t; e.classList.toggle('bad', !!bad); }
  $('thIcs').addEventListener('click', function(){
    var a = ymd(wk), z = new Date(wk); z.setDate(z.getDate() + 7); var zb = ymd(z), list = S.b.filter(function(b){ return b.d >= a && b.d < zb; });
    if (!list.length) { toast('No bookings this week'); return; }
    function dt(d, h){ return d.replace(/-/g, '') + 'T' + hm(h).replace(':', '') + '00'; }
    var now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    function tx(v){ return String(v).replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n'); }
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Laboze//Lab team hub//EN'].concat(list.map(function(b){ var m = mem(b.w); return ['BEGIN:VEVENT', 'UID:' + b.id + '@laboze-team', 'DTSTAMP:' + now, 'DTSTART:' + dt(b.d, b.s), 'DTEND:' + dt(b.d, b.e), 'SUMMARY:' + tx(pname(b.i) + ' · ' + (m ? m.n : '')), 'END:VEVENT'].join('\r\n'); }), ['END:VCALENDAR']).join('\r\n');
    dl(new Blob([ics], { type: 'text/calendar' }), 'laboze-bookings-' + a + '.ics'); toast(list.length + ' bookings exported');
  });

  var ST = [['todo', 'To do'], ['doing', 'In progress'], ['done', 'Done']];
  function board(){
    var today = ymd(new Date());
    $('thBoard').innerHTML = ST.map(function(c, ci){
      var L = S.t.filter(function(t){ return t.s === c[0]; });
      return '<div class="th-colb" data-s="' + c[0] + '"><div class="th-colh"><b>' + c[1] + '</b><span>' + L.length + '</span></div><div class="th-cards">' + L.map(function(t){
        var m = mem(t.a);
        return '<div class="th-card" draggable="true" data-id="' + esc(t.id) + '" style="view-transition-name:tk-' + esc(t.id) + '"><p>' + esc(t.x) + '</p><div class="th-cm">' + av(m) + '<span>' + (m ? esc(m.n) : 'Unassigned') + '</span>' + (t.due ? '<span class="due' + (t.due < today && t.s !== 'done' ? ' late' : '') + '">' + new Date(t.due + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</span>' : '') + '</div><div class="th-mv">' + (ci > 0 ? '<button type="button" data-mv="' + ST[ci - 1][0] + '">← ' + ST[ci - 1][1] + '</button>' : '') + (ci < 2 ? '<button type="button" data-mv="' + ST[ci + 1][0] + '">' + ST[ci + 1][1] + ' →</button>' : '') + '</div><button type="button" class="th-x" data-del aria-label="Delete task">×</button></div>';
      }).join('') + '</div></div>';
    }).join('');
  }
  $('thAddT').addEventListener('submit', function(e){
    e.preventDefault(); var x = $('thTTitle').value.trim(); if (!x) return;
    S.t.unshift({ id: uid(), x: x, a: $('thTWho').value, due: $('thTDue').value, s: 'todo' }); save(); vt(all);
    $('thTTitle').value = ''; toast('Task added');
  });
  function move(id, s){ var t = S.t.filter(function(x){ return x.id === id; })[0]; if (!t || t.s === s) return; t.s = s; save(); vt(all); if (s === 'done') toast('Nice, task done'); }
  $('thBoard').addEventListener('click', function(e){
    var c = e.target.closest('.th-card'); if (!c) return;
    var mv = e.target.closest('[data-mv]'); if (mv) { move(c.dataset.id, mv.dataset.mv); return; }
    if (e.target.closest('[data-del]')) vt(function(){ S.t = S.t.filter(function(t){ return t.id !== c.dataset.id; }); save(); all(); });
  });
  var dragId = null;
  $('thBoard').addEventListener('dragstart', function(e){ var c = e.target.closest('.th-card'); if (!c) return; dragId = c.dataset.id; c.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch (x) {} });
  $('thBoard').addEventListener('dragend', function(e){ dragId = null; var c = e.target.closest('.th-card'); if (c) c.classList.remove('drag'); [].forEach.call(document.querySelectorAll('.th-colb.over'), function(x){ x.classList.remove('over'); }); });
  $('thBoard').addEventListener('dragover', function(e){ var col = e.target.closest('.th-colb'); if (!col || !dragId) return; e.preventDefault(); [].forEach.call(document.querySelectorAll('.th-colb'), function(x){ x.classList.toggle('over', x === col); }); });
  $('thBoard').addEventListener('drop', function(e){ var col = e.target.closest('.th-colb'); if (!col || !dragId) return; e.preventDefault(); var id = dragId; dragId = null; move(id, col.dataset.s); });

  function today(){
    var n = new Date(), ds = ymd(n), nh = n.getHours() + n.getMinutes() / 60;
    $('thClock').textContent = n.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    var L = S.b.filter(function(b){ return b.d === ds && b.e > nh; }).sort(function(a, b){ return a.s - b.s; }).slice(0, 5);
    $('thToday').innerHTML = L.length ? L.map(function(b){ var m = mem(b.w), live = b.s <= nh && b.e > nh; return '<li class="' + (live ? 'live' : '') + '">' + av(m) + '<div><b>' + esc(pname(b.i)) + '</b><small>' + (m ? esc(m.n) : '') + (live ? ' · in use now' : '') + '</small></div><time>' + hm(b.s) + '–' + hm(b.e) + '</time></li>'; }).join('') : '<li class="th-none">Nothing else booked today. <a href="#book" style="color:#c48bff">Book a slot</a></li>';
  }
  var lastDay = ymd(new Date());
  setInterval(function(){ today(); var d = ymd(new Date()); if (d !== lastDay) { lastDay = d; cal(); } }, 30000);

  function dl(blob, name){ var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  $('thExp').addEventListener('click', function(){ dl(new Blob([JSON.stringify({ app: 'laboze-team-hub', v: 1, at: new Date().toISOString(), data: S }, null, 2)], { type: 'application/json' }), 'laboze-team-hub.json'); toast('Team file downloaded'); });
  $('thImp').addEventListener('change', function(){
    var f = this.files[0]; if (!f) return; var r = new FileReader(); var inp = this;
    r.onload = function(){ try { var o = JSON.parse(r.result); if (o.app !== 'laboze-team-hub' || !o.data || !Array.isArray(o.data.m)) throw 0; S = norm(o.data); save(); vt(all); toast('Team file imported'); } catch (e) { toast('That file is not a Laboze team file'); } inp.value = ''; };
    r.readAsText(f);
  });
  $('thWipe').addEventListener('click', function(){ ask('Clear the whole hub?', 'People, bookings and tasks are removed from this browser. Export a team file first if you need a copy.', 'Clear hub', function(){ S = { m: [], b: [], t: [] }; save(); vt(all); toast('Hub cleared'); }); });
  $('thDemo').addEventListener('click', function(){
    function go(){ S = sample(); save(); vt(all); toast('Sample team loaded'); }
    if (S.m.length && !S.demo) ask('Replace your hub with the sample team?', 'Your current people, bookings and tasks will be replaced.', 'Load sample', go); else go();
  });
  function sample(){
      var ids = [uid(), uid(), uid(), uid()], d0 = new Date(), dd = function(k){ var x = new Date(d0); x.setDate(x.getDate() + k); return ymd(x); };
      var nh = Math.min(17, Math.max(9, Math.ceil((d0.getHours() + d0.getMinutes() / 60) * 2) / 2));
      return { demo: true, inst: 'BZHS-601', m: [{ id: ids[0], n: 'Asha Verma', r: 'Lab manager', c: COL[0] }, { id: ids[1], n: 'Rohan Iyer', r: 'Scientist', c: COL[1] }, { id: ids[2], n: 'Meera Khan', r: 'QC analyst', c: COL[2] }, { id: ids[3], n: 'Dev Patel', r: 'Technician', c: COL[3] }],
        b: [{ id: uid(), i: 'BZHS-601', w: ids[1], d: dd(0), s: nh, e: nh + 1.5 }, { id: uid(), i: 'BZUC-603', w: ids[3], d: dd(0), s: nh + 1, e: nh + 2 }, { id: uid(), i: 'BZHS-601', w: ids[2], d: dd(1), s: 10, e: 12 }, { id: uid(), i: 'BZSK-501', w: ids[0], d: dd(1), s: 14, e: 16.5 }, { id: uid(), i: 'BZHS-601', w: ids[0], d: dd(2), s: 9, e: 10.5 }],
        t: [{ id: uid(), x: 'Calibrate stirrer speed on BZHS-601', a: ids[3], due: dd(2), s: 'todo' }, { id: uid(), x: 'Prepare buffer for Thursday run', a: ids[1], due: dd(3), s: 'doing' }, { id: uid(), x: 'Print asset tags for new instruments', a: ids[0], due: dd(-1), s: 'todo' }, { id: uid(), x: 'Degas ultrasonic bath', a: ids[2], due: dd(0), s: 'done' }] };
  }
  var hasKey = false; try { hasKey = localStorage.getItem('lz-team') != null; } catch (e) {}
  if (!hasKey && !S.m.length && !S.b.length && !S.t.length) S = sample();
  $('thPvKeep').addEventListener('click', function(){ S.demo = false; save(); all(); toast('The sample team is now yours to edit'); });
  $('thPvClear').addEventListener('click', function(){ S = { m: [], b: [], t: [], inst: S.inst, demo: false }; save(); vt(all); toast('Hub cleared, start with your own team'); });

  function all(){ $('thInst').value = S.inst; $('thPv').hidden = !S.demo; people(); cal(); kbForm(); board(); today(); }
  all();
  if (gsap && !reduce) { gsap.from('.th-t span, .th-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, delay: 0.2 }); gsap.from('.th-now', { y: 50, opacity: 0, duration: 1.4, ease: 'expo.out', delay: 0.4 }); }
})();
