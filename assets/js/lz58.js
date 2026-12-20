(function(){
  var LZ = window.LZ || {}, reduce = !!LZ.reduce, gsap = window.gsap;
  function $(id){ return document.getElementById(id); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function arr(v){ return Array.isArray(v) ? v : []; }
  var P = []; try { P = JSON.parse($('prodData').textContent); } catch (e) {}
  function pn(c){ var p = P.filter(function(x){ return x.code === c; })[0]; return p ? p.name : c; }
  function ymd(d){ return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function day(s){ var d = new Date(String(s).slice(0, 10) + 'T00:00'); return isNaN(d) ? null : d; }
  function add(d, n){ var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function addM(d, n){ var x = new Date(d); x.setMonth(x.getMonth() + n); return x; }
  function fd(d, o){ return d.toLocaleDateString('en-GB', o || { day: 'numeric', month: 'short' }); }
  var T0 = new Date(); T0.setHours(0, 0, 0, 0); var TODAY = ymd(T0);
  function diff(a, b){ return Math.round((a - b) / 864e5); }
  var ICON = { good: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>', warning: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2l6.5 11.5h-13z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 6.5v3.2M8 11.6v.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>', critical: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 4.8v3.8M8 10.9v.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' };
  function chip(st, label){ return '<span class="db-st ' + st + '">' + ICON[st] + label + '</span>'; }

  function load(){
    var team = get('lz-team', {}) || {};
    return { m: arr(team.m), b: arr(team.b), t: arr(team.t), reg: arr(get('lz-registered', [])), plan: arr(get('lz-service-plan', [])), tags: arr(get('lz-tags', [])), acad: get('lz-academy', {}) || {}, safe: arr(get('lz-safety-log', [])), enq: arr(get('lz-enquiry-history', [])), demos: arr(get('lz-demos', [])), svc: arr(get('lz-service', [])), ret: arr(get('lz-returns', [])) };
  }
  function empty(D){ return !D.b.length && !D.t.length && !D.reg.length && !D.plan.length && !D.tags.length && !Object.keys(D.acad).length && !D.safe.length && !D.enq.length && !D.demos.length && !D.svc.length && !D.ret.length; }
  function sample(){
    var I = ['BZHS-601', 'BZSK-501', 'BZUC-603', 'BZMS-501', 'BZDS-502'], b = [], seed = 7;
    function rnd(){ seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var k = -88; k <= 7; k++) { var d = add(T0, k), wd = d.getDay(); if (wd === 0) continue; var n = wd === 6 ? 1 : 2 + Math.floor(rnd() * 3); for (var j = 0; j < n; j++) { var i = I[Math.min(4, Math.floor(Math.pow(rnd(), 1.6) * 5))], s = 9 + Math.floor(rnd() * 16) / 2, e = Math.min(20, s + 0.5 + Math.floor(rnd() * 6) / 2); b.push({ i: i, w: 'x', d: ymd(d), s: s, e: e }); } }
    return { sample: true, m: [{ id: 'x', n: 'Sample' }], b: b,
      t: [{ x: 'Calibrate stirrer speed on BZHS-601', s: 'todo', due: ymd(add(T0, 2)) }, { x: 'Print asset tags for new instruments', s: 'todo', due: ymd(add(T0, -1)) }, { x: 'Order spare stir bars', s: 'todo', due: ymd(add(T0, 6)) }, { x: 'Prepare buffer for Thursday run', s: 'doing', due: ymd(add(T0, 3)) }, { x: 'Validate shaker temperature', s: 'doing', due: '' }, { x: 'Degas ultrasonic bath', s: 'done' }, { x: 'Update safety signage', s: 'done' }, { x: 'Install new benches', s: 'done' }, { x: 'Train new technician', s: 'done' }],
      reg: [{ code: 'BZHS-601', serial: 'HS601-24-00123', inst: ymd(addM(T0, -11)) }, { code: 'BZSK-501', serial: 'SK501-24-0081', inst: ymd(addM(T0, -6)) }, { code: 'BZUC-603', serial: 'UC603-25-0007', inst: ymd(add(addM(T0, -5), -10)) }, { code: 'BZMS-501', serial: 'MS501-23-0042', inst: ymd(add(addM(T0, -24), -9)) }],
      plan: [], tags: [{ code: 'BZDS-502', ser: 'DS502-25-0110', next: ymd(add(T0, 58)) }],
      acad: { shake: { best: 100, at: ymd(add(T0, -12)) }, stir: { best: 50, at: ymd(add(T0, -3)) } },
      safe: [{ f: 'stirrer', by: 'Dev', at: add(T0, -2).toISOString() }, { f: 'shaker', by: 'Meera', at: add(T0, -5).toISOString() }, { f: 'ultrasonic', by: 'Asha', at: add(T0, -11).toISOString() }],
      enq: [{ ref: 'LBZ-24817', items: ['BZHS-601', 'BZMS-501'], date: add(T0, -4).toISOString() }], demos: [{ ref: 'DMO-3K7Q2', models: ['BZUC-603'], start: add(T0, 3).toISOString(), at: add(T0, -1).toISOString() }], svc: [{ ticket: 'SRV-58213', item: 'BZSK-501', date: ymd(add(T0, 9)), at: add(T0, -6).toISOString() }], ret: [] };
  }

  var RANGE = 30, D;
  function hrs(b){ var s = +b.s, e = +b.e; return isFinite(s) && isFinite(e) && e > s ? e - s : 0; }
  function inRange(b, a, z){ return b.d >= a && b.d <= z; }
  function services(){
    var map = {};
    function put(code, ser, next, src){ if (!code || !next) return; var k = code + '|' + (ser || ''); if (!map[k] || next < map[k].next) map[k] = { code: code, ser: ser || '', next: next, src: src }; }
    D.reg.forEach(function(r){ var d = day(r.inst || r.at); if (!d) return; var n = addM(d, 6); while (diff(n, T0) < -60) n = addM(n, 6); put(r.code, r.serial, n, 'Registered'); });
    D.plan.forEach(function(r){ var d = day(r.date); if (!d) return; var n = addM(d, 6); while (diff(n, T0) < -60) n = addM(n, 6); if (!D.reg.some(function(x){ return x.code === r.code; })) put(r.code, '', n, 'Service plan'); });
    D.tags.forEach(function(t){ var d = day(t.next); if (d) put(t.code, t.ser, d, 'Asset tag'); });
    return Object.keys(map).map(function(k){ var x = map[k], dd = diff(x.next, T0); x.days = dd; x.st = dd < 0 ? 'critical' : dd <= 30 ? 'warning' : 'good'; return x; }).sort(function(a, b){ return a.next - b.next; });
  }
  var MODS = [['shake', 'Shakers'], ['stir', 'Magnetic stirrers'], ['sonic', 'Ultrasonic cleaners']];
  var FAM = { shaker: 'Shaker', stirrer: 'Stirrer', ultrasonic: 'Ultrasonic' };

  function render(){
    D = load(); var demo = empty(D); if (demo) D = sample();
    $('dbDemo').hidden = !demo; $('dbDemoNote').hidden = !demo;
    $('dbDate').textContent = T0.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var a = ymd(add(T0, -(RANGE - 1))), pa = ymd(add(T0, -(2 * RANGE - 1))), pz = ymd(add(T0, -RANGE));
    var used = D.b.filter(function(b){ return inRange(b, a, TODAY); }), prev = D.b.filter(function(b){ return inRange(b, pa, pz); });
    var H = used.reduce(function(s, b){ return s + hrs(b); }, 0), HP = prev.reduce(function(s, b){ return s + hrs(b); }, 0);
    var SV = services(), soon = SV.filter(function(x){ return x.st !== 'good'; });
    var passed = MODS.filter(function(m){ return D.acad[m[0]] && D.acad[m[0]].best >= 75; }).length;
    var open = D.t.filter(function(t){ return t.s !== 'done'; }), late = open.filter(function(t){ return t.due && t.due < TODAY; });
    var reqs = D.enq.length + D.demos.length + D.svc.length + D.ret.length;
    var inst = {}; D.reg.forEach(function(r){ inst[r.code + r.serial] = 1; }); D.tags.forEach(function(t){ inst[t.code + t.ser] = 1; }); D.plan.forEach(function(p){ inst[p.code] = 1; }); var nInst = Object.keys(inst).length || Object.keys(used.reduce(function(o, b){ o[b.i] = 1; return o; }, {})).length;
    var lastSafe = D.safe.map(function(s){ return new Date(s.at); }).filter(function(d){ return !isNaN(d); }).sort(function(x, y){ return y - x; })[0], sinceSafe = lastSafe ? diff(T0, new Date(lastSafe.getFullYear(), lastSafe.getMonth(), lastSafe.getDate())) : null;
    var delta = HP ? Math.round((H - HP) / HP * 100) : null;
    function kpi(v, l, sub, href){ return '<a class="db-kp" href="' + href + '"><b>' + v + '</b><span>' + l + '</span>' + (sub ? '<small>' + sub + '</small>' : '') + '</a>'; }
    $('dbKpi').innerHTML = kpi(nInst, 'Instruments', 'registered or tagged', 'register.html') + kpi(fmtH(H), 'Hours booked', delta == null ? 'last ' + RANGE + ' days' : (delta >= 0 ? '▲ ' : '▼ ') + Math.abs(delta) + '% vs previous ' + RANGE + ' days', 'teamhub.html#book') + kpi(soon.length, 'Service due', 'within 30 days or overdue', 'service.html') + kpi(passed + '<i>/3</i>', 'Training passed', 'Academy modules', 'academy.html') + kpi(open.length, 'Open tasks', late.length ? late.length + ' overdue' : 'none overdue', 'teamhub.html#tasks') + kpi(reqs, 'Requests', 'quotes, demos, service, returns', 'track.html');
    var AL = [];
    SV.filter(function(x){ return x.st === 'critical'; }).forEach(function(x){ AL.push(['critical', 'Overdue', pn(x.code) + (x.ser ? ' · ' + x.ser : '') + ' service was due ' + fd(x.next), 'service.html']); });
    SV.filter(function(x){ return x.st === 'warning'; }).slice(0, 2).forEach(function(x){ AL.push(['warning', 'Due soon', pn(x.code) + ' service ' + (x.days === 0 ? 'is due today' : 'in ' + x.days + (x.days === 1 ? ' day' : ' days')), 'service.html']); });
    if (late.length) AL.push(['critical', 'Late', late.length + (late.length === 1 ? ' task is' : ' tasks are') + ' past due', 'teamhub.html#tasks']);
    if (sinceSafe == null || sinceSafe > 7) AL.push(['warning', 'Safety', sinceSafe == null ? 'No pre-use check recorded yet' : 'Last pre-use check was ' + sinceSafe + ' days ago', 'safety.html']);
    if (passed < 3) AL.push(['warning', 'Training', (3 - passed) + ' Academy ' + (3 - passed === 1 ? 'module' : 'modules') + ' still to pass', 'academy.html']);
    $('dbAlerts').innerHTML = AL.length ? AL.slice(0, 5).map(function(x){ return '<a role="listitem" class="db-al" href="' + x[3] + '">' + chip(x[0], x[1]) + '<span>' + esc(x[2]) + '</span><i aria-hidden="true">→</i></a>'; }).join('') : '<p class="db-ok" role="listitem">' + chip('good', 'All clear') + '<span>Nothing needs attention right now.</span></p>';

    usage(used); days(); svc(SV); tasks(); train(); safety(sinceSafe); feed();
    window.__DB = { H: H, SV: SV, used: used };
  }
  function fmtH(h){ return (Math.round(h * 10) / 10).toString().replace(/\.0$/, ''); }

  var tip = $('dbTip');
  function showTip(e, html){ tip.innerHTML = html; tip.hidden = false; var r = tip.getBoundingClientRect(), x = e.clientX + 14, y = e.clientY - r.height - 12; if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 14; if (y < 8) y = e.clientY + 16; tip.style.left = x + 'px'; tip.style.top = y + 'px'; }
  function hideTip(){ tip.hidden = true; }
  function bindTips(root){
    root.addEventListener('pointermove', function(e){ var t = e.target.closest('[data-tip]'); if (t) showTip(e, t.getAttribute('data-tip')); else hideTip(); });
    root.addEventListener('pointerleave', hideTip);
    root.addEventListener('focusin', function(e){ var t = e.target.closest('[data-tip]'); if (!t) return; var r = t.getBoundingClientRect(); showTip({ clientX: r.left + r.width / 2, clientY: r.top }, t.getAttribute('data-tip')); });
    root.addEventListener('focusout', hideTip);
  }
  function table(id, head, rows){ $(id).innerHTML = '<table><thead><tr>' + head.map(function(h){ return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function(r){ return '<tr>' + r.map(function(c){ return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; }

  function usage(used){
    var by = {}; used.forEach(function(b){ by[b.i] = (by[b.i] || 0) + hrs(b); });
    var L = Object.keys(by).map(function(k){ return [k, by[k]]; }).sort(function(x, y){ return y[1] - x[1]; }).slice(0, 7);
    var tot = Object.keys(by).reduce(function(s, k){ return s + by[k]; }, 0), mx = L.length ? L[0][1] : 1;
    $('dbUse').innerHTML = L.length ? '<div class="db-bars">' + L.map(function(x){ var pct = x[1] / mx * 100; return '<div class="db-br" tabindex="0" data-tip="<b>' + esc(pn(x[0])) + '</b><span>' + fmtH(x[1]) + ' h · ' + Math.round(x[1] / tot * 100) + '% of booked time</span>"><span class="db-bn">' + esc(pn(x[0])) + '</span><span class="db-bt"><i style="width:' + Math.max(2, pct) + '%"></i></span><b>' + fmtH(x[1]) + ' h</b></div>'; }).join('') + '</div><p class="db-sum"><b>' + fmtH(tot) + ' h</b> booked across ' + Object.keys(by).length + (Object.keys(by).length === 1 ? ' instrument' : ' instruments') + ' in the last ' + RANGE + ' days' + (Object.keys(by).length > 7 ? ' · top 7 shown' : '') + '</p>' : '<p class="db-none">No bookings in the last ' + RANGE + ' days. <a href="teamhub.html#book">Book an instrument</a></p>';
    table('dbUseT', ['Instrument', 'Code', 'Hours', 'Share'], L.map(function(x){ return [esc(pn(x[0])), x[0], fmtH(x[1]), Math.round(x[1] / tot * 100) + '%']; }));
  }
  function days(){
    var n = RANGE, fut = 7, cols = [];
    for (var k = -(n - 1); k <= fut; k++) { var d = add(T0, k), ds = ymd(d), h = D.b.filter(function(b){ return b.d === ds; }).reduce(function(s, b){ return s + hrs(b); }, 0); cols.push({ d: d, ds: ds, h: h, f: k > 0, t: k === 0 }); }
    var mx = Math.max(4, Math.ceil(Math.max.apply(null, cols.map(function(c){ return c.h; })) / 2) * 2), W = 640, Hh = 210, pl = 30, pb = 26, pt = 10, cw = (W - pl) / cols.length, bw = Math.max(2, Math.min(18, cw - 2));
    function y(v){ return pt + (Hh - pt - pb) * (1 - v / mx); }
    var g = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" class="db-svg" role="img" aria-label="Booked hours per day"><defs><pattern id="dbHatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#6a4a8c"/><line x1="0" y1="0" x2="0" y2="5" stroke="#8a6aac" stroke-width="2"/></pattern></defs>';
    [0, mx / 2, mx].forEach(function(v){ g += '<line x1="' + pl + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '" class="gl"/><text x="' + (pl - 6) + '" y="' + (y(v) + 3.5) + '" class="ax" text-anchor="end">' + v + '</text>'; });
    var step = cols.length > 40 ? 14 : cols.length > 20 ? 7 : 1;
    cols.forEach(function(c, i){
      var x = pl + i * cw + (cw - bw) / 2, top = y(c.h), hgt = Math.max(0, y(0) - top), r = Math.min(4, bw / 2, hgt);
      if (c.h > 0) g += '<path d="M' + x + ',' + y(0) + 'V' + (top + r) + 'q0,-' + r + ' ' + r + ',-' + r + 'h' + (bw - 2 * r) + 'q' + r + ',0 ' + r + ',' + r + 'V' + y(0) + 'z" fill="' + (c.f ? 'url(#dbHatch)' : '#b07ef0') + '"/>';
      if (c.t) g += '<line x1="' + (pl + i * cw + cw / 2) + '" x2="' + (pl + i * cw + cw / 2) + '" y1="' + pt + '" y2="' + y(0) + '" class="today"/><text x="' + (pl + i * cw + cw / 2) + '" y="' + (pt + 8) + '" class="ax tl" text-anchor="middle">Today</text>';
      if ((cols.length - 1 - i - fut) % step === 0 || i === cols.length - 1) g += '<text x="' + (pl + i * cw + cw / 2) + '" y="' + (Hh - 8) + '" class="ax" text-anchor="middle">' + (step >= 7 ? fd(c.d) : c.d.toLocaleDateString('en-GB', { weekday: 'narrow' })) + '</text>';
      g += '<rect x="' + (pl + i * cw) + '" y="' + pt + '" width="' + cw + '" height="' + (Hh - pt - pb) + '" class="hit" tabindex="-1" data-tip="<b>' + fd(c.d, { weekday: 'short', day: 'numeric', month: 'short' }) + '</b><span>' + fmtH(c.h) + ' h ' + (c.f ? 'scheduled' : 'booked') + '</span>"/>';
    });
    g += '<line x1="' + pl + '" x2="' + W + '" y1="' + y(0) + '" y2="' + y(0) + '" class="bl"/></svg>';
    $('dbDays').innerHTML = g;
    $('dbDaysLg').innerHTML = '<span><i class="sw past"></i>Booked</span><span><i class="sw fut"></i>Scheduled, next 7 days</span>';
    table('dbDaysT', ['Date', 'Hours', 'Type'], cols.filter(function(c){ return c.h > 0; }).map(function(c){ return [fd(c.d, { weekday: 'short', day: 'numeric', month: 'short' }), fmtH(c.h), c.f ? 'Scheduled' : 'Booked']; }));
  }
  function svc(SV){
    var lab = { critical: 'Overdue', warning: 'Due soon', good: 'Scheduled' };
    $('dbSvc').innerHTML = SV.length ? SV.slice(0, 6).map(function(x){ return '<li><div><b>' + esc(pn(x.code)) + '</b><small>' + esc(x.ser || x.code) + ' · ' + x.src + '</small></div><div class="db-sr">' + chip(x.st, lab[x.st]) + '<time>' + fd(x.next, { day: 'numeric', month: 'short', year: 'numeric' }) + '</time></div></li>'; }).join('') : '<li class="db-none">Register an instrument to see its service dates. <a href="register.html">Register</a></li>';
  }
  function tasks(){
    var C = [['todo', 'To do', '#338ced'], ['doing', 'In progress', '#e76624'], ['done', 'Done', '#00a888']], n = C.map(function(c){ return D.t.filter(function(t){ return t.s === c[0]; }).length; }), tot = n.reduce(function(a, b){ return a + b; }, 0);
    if (!tot) { $('dbTasks').innerHTML = '<p class="db-none">No tasks yet. <a href="teamhub.html#tasks">Add one</a></p>'; return; }
    var seg = C.map(function(c, i){ return n[i] ? '<i style="flex:' + n[i] + ';background:' + c[2] + '" tabindex="0" data-tip="<b>' + c[1] + '</b><span>' + n[i] + ' of ' + tot + ' tasks</span>"></i>' : ''; }).join('');
    var lg = C.map(function(c, i){ return '<span><i class="sw" style="background:' + c[2] + '"></i>' + c[1] + ' <b>' + n[i] + '</b></span>'; }).join('');
    var open = D.t.filter(function(t){ return t.s !== 'done'; }).sort(function(a, b){ return (a.due || '9') < (b.due || '9') ? -1 : 1; }).slice(0, 3);
    $('dbTasks').innerHTML = '<div class="db-hero"><b>' + Math.round(n[2] / tot * 100) + '%</b><span>done · ' + tot + ' tasks</span></div><div class="db-seg">' + seg + '</div><div class="db-lg">' + lg + '</div><ul class="db-mini">' + open.map(function(t){ var late = t.due && t.due < TODAY; return '<li><span>' + esc(t.x) + '</span>' + (late ? chip('critical', 'Late') : t.due ? '<time>' + fd(day(t.due)) + '</time>' : '') + '</li>'; }).join('') + '</ul>';
  }
  function train(){
    $('dbTrain').innerHTML = MODS.map(function(m){ var r = D.acad[m[0]], v = r ? r.best : 0, ok = v >= 75; return '<div class="db-mt"><span class="db-mn">' + m[1] + '</span><span class="db-mb" tabindex="0" data-tip="<b>' + m[1] + '</b><span>' + (r ? 'Best score ' + v + '%' : 'Not started') + ' · pass mark 75%</span>"><i style="width:' + Math.max(v ? 2 : 0, v) + '%"></i><em style="left:75%"></em></span><b>' + (r ? v + '%' : '—') + '</b>' + (ok ? chip('good', 'Passed') : r ? chip('warning', 'Retake') : '<span class="db-st none">Not started</span>') + '</div>'; }).join('');
  }
  function safety(since){
    var last = {}; D.safe.forEach(function(s){ var d = new Date(s.at); if (!isNaN(d) && (!last[s.f] || d > last[s.f].d)) last[s.f] = { d: d, by: s.by }; });
    var st = since == null ? 'warning' : since > 7 ? 'warning' : 'good';
    $('dbSafe').innerHTML = '<div class="db-hero"><b>' + (since == null ? '—' : since) + '</b><span>' + (since == null ? 'no checks recorded' : since === 1 ? 'day since the last check' : 'days since the last check') + '</span>' + chip(st, st === 'good' ? 'On track' : 'Check due') + '</div><ul class="db-mini">' + Object.keys(FAM).map(function(f){ var l = last[f]; return '<li><span>' + FAM[f] + '</span>' + (l ? '<time>' + fd(l.d) + ' · ' + esc(l.by || '') + '</time>' : '<time>Not yet</time>') + '</li>'; }).join('') + '</ul>';
  }
  function feed(){
    var F = [];
    D.enq.forEach(function(e){ F.push({ t: new Date(e.date || e.at), k: 'Quote request', r: e.ref, s: arr(e.items).length + ' item' + (arr(e.items).length === 1 ? '' : 's') }); });
    D.demos.forEach(function(e){ F.push({ t: new Date(e.at), k: 'Demo booked', r: e.ref, s: e.start ? 'for ' + fd(new Date(e.start)) : '' }); });
    D.svc.forEach(function(e){ F.push({ t: new Date(e.at), k: 'Service visit', r: e.ticket, s: pn(e.item) + (e.date ? ' · ' + fd(day(e.date)) : '') }); });
    D.ret.forEach(function(e){ F.push({ t: new Date(e.at), k: 'Return', r: e.rma, s: pn(e.item) }); });
    F = F.filter(function(x){ return !isNaN(x.t); }).sort(function(a, b){ return b.t - a.t; }).slice(0, 6);
    $('dbFeed').innerHTML = F.length ? F.map(function(x){ return '<li><span class="db-fd"></span><div><b>' + x.k + '</b><small>' + esc(x.s) + '</small></div><div class="db-fr"><a href="track.html?ref=' + encodeURIComponent(x.r || '') + '">' + esc(x.r || '') + '</a><time>' + fd(x.t) + '</time></div></li>'; }).join('') : '<li class="db-none">No requests yet. <a href="bulk.html">Request a quote</a></li>';
  }

  document.querySelector('.db-rng').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; RANGE = +b.dataset.r; [].forEach.call(this.children, function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); if (document.startViewTransition && !reduce) document.startViewTransition(render); else render(); });
  document.addEventListener('click', function(e){ var b = e.target.closest('.db-tg'); if (!b) return; var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); var id = b.dataset.tbl; $('db' + id).hidden = on; $('db' + id + 'T').hidden = !on; if (id === 'Days') $('dbDaysLg').hidden = on; b.textContent = on ? 'Chart' : 'Table'; });
  bindTips($('overview'));
  $('dbPrint').addEventListener('click', function(){ window.print(); });
  $('dbCsv').addEventListener('click', function(){
    var R = [['Section', 'Item', 'Value', 'Detail']], X = window.__DB;
    R.push(['Summary', 'Period', 'Last ' + RANGE + ' days', ymd(add(T0, -(RANGE - 1))) + ' to ' + TODAY]);
    R.push(['Summary', 'Hours booked', fmtH(X.H), '']);
    var by = {}; X.used.forEach(function(b){ by[b.i] = (by[b.i] || 0) + hrs(b); }); Object.keys(by).forEach(function(k){ R.push(['Usage', pn(k), fmtH(by[k]), k]); });
    X.SV.forEach(function(s){ R.push(['Service', pn(s.code), ymd(s.next), (s.ser || '') + ' ' + ({ critical: 'Overdue', warning: 'Due soon', good: 'Scheduled' })[s.st]]); });
    MODS.forEach(function(m){ var r = D.acad[m[0]]; R.push(['Training', m[1], r ? r.best + '%' : 'Not started', '']); });
    D.t.forEach(function(t){ R.push(['Task', t.x, t.s, t.due || '']); });
    var csv = R.map(function(r){ return r.map(function(v){ v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = 'laboze-lab-dashboard-' + TODAY + '.csv'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });
  addEventListener('storage', function(e){ if (e.key && /^lz-/.test(e.key)) render(); });
  render();
  if (gsap && !reduce) { gsap.from('.db-t, .db-ha', { y: 30, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.15 }); gsap.from('.db-kp', { y: 24, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05, delay: 0.35 }); }
})();
