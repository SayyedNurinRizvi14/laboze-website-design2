(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  function $(id){ return document.getElementById(id); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function sget(k, d){ try { var v = JSON.parse(sessionStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function toast(t){ var e = $('adToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2400); }
  var EM = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!$('maName')) return;
  var P = JSON.parse($('prodData').textContent), byCode = {}; P.forEach(function(p){ byCode[p.code] = p; });
  var ART = JSON.parse($('blData').textContent);
  function codeOf(e){ var m = String(e).match(/([A-Z]{2,}-\d{3})\s*$/); return m ? m[1] : null; }
  function prod(e){ return byCode[codeOf(e)] || { name: String(e), code: '', img: '' }; }
  function fmtD(iso){ try { return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
  function units(r){ return (r.items || []).reduce(function(s, e){ return s + ((r.qty || {})[e] || 1); }, 0); }

  (function(){ var su = sget('lz-signup', null), v = sget('lz-verified', null);
    if (su && v && v.purpose === 'signup') { put('lz-profile', su.profile); var tm = get('lz-team', []); (su.team || []).forEach(function(e){ if (!tm.some(function(t){ return t.e === e; })) tm.push({ n: e.split('@')[0], e: e, r: 'Requester', date: new Date().toISOString() }); }); put('lz-team', tm); if (su.news) put('lz-newsletter', { email: su.profile.email, topics: ['Guides', 'Maintenance', 'Applications', 'Lab life'], date: new Date().toISOString() }); try { sessionStorage.removeItem('lz-signup'); } catch (e) {} } })();
  var D = {};
  function load(){
    D.hist = get('lz-enquiry-history', []);
    D.last = get('lz-last-enquiry', null);
    if (D.last && !D.hist.some(function(h){ return h.ref === D.last.ref; })) D.hist.unshift(D.last);
    D.enq = get('lz-enquiry', []); D.qty = get('lz-enquiry-qty', {});
    D.cmp = get('lz-compare', []); D.read = get('lz-read-history', []);
    D.notes = get('lz-notes', {}); D.lists = get('lz-lists', []); D.team = get('lz-team', []); D.sites = get('lz-sites', []);
    D.msgs = get('lz-messages', []);
    var ver = sget('lz-verified', null), pf = get('lz-profile', null);
    if (!pf) { pf = {}; var src = D.last || D.hist[0] || {}; ['name', 'org', 'email', 'phone', 'city', 'lab'].forEach(function(k){ if (src[k]) pf[k] = src[k]; }); if (!pf.email && ver && ver.email) pf.email = ver.email; }
    D.pf = pf;
  }
  load();

  function greet(){
    var h = new Date().getHours(), g = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    var first = (D.pf.name || '').trim().split(' ')[0];
    $('maHi').textContent = g + (D.pf.org ? ' · ' + D.pf.org : '');
    $('maName').textContent = first ? 'Hello, ' + first + '.' : 'Your lab console';
    var ini = (D.pf.name || D.pf.email || 'L').trim().split(/\s+/).map(function(w){ return w[0]; }).join('').slice(0, 2).toUpperCase();
    $('maIni').textContent = ini;
    var f = ['name', 'org', 'email', 'city', 'lab'], done = f.filter(function(k){ return D.pf[k]; }).length, pct = Math.round(done / f.length * 100);
    $('maPct').textContent = pct + '%';
    $('maAvRing').style.strokeDashoffset = 289 * (1 - pct / 100);
    if (new URLSearchParams(location.search).get('welcome')) { $('maSub').textContent = 'Welcome to Laboze. Your email is confirmed.'; setTimeout(function(){ var sc = S(); if (sc) { sc.pulse(); if (sc.spinBy) sc.spinBy(1); } }, 1200); }
  }

  function countUp(el, v){ if (gsap && !reduce) gsap.fromTo({ n: 0 }, { n: 0 }, { n: v, duration: 1.2, ease: 'power3.out', onUpdate: function(){ el.textContent = Math.round(this.targets()[0].n); } }); else el.textContent = v; }
  function overview(){
    var eu = D.enq.reduce(function(s, e){ return s + (D.qty[e] || 1); }, 0);
    var c = { req: D.hist.length, enq: D.enq.length, cmp: D.cmp.length, read: D.read.length };
    $$('[data-c]').forEach(function(b){ countUp(b, c[b.dataset.c]); });
    $('enqU').textContent = eu ? eu + ' unit' + (eu === 1 ? '' : 's') : 'Empty';
    var nNotes = Object.keys(D.notes).reduce(function(s, k){ return s + (D.notes[k] || []).length; }, 0);
    $('readN').textContent = nNotes ? nNotes + ' note' + (nNotes === 1 ? '' : 's') + ' saved' : 'of ' + ART.length + ' guides';
    var months = [0, 0, 0, 0, 0, 0], now = new Date();
    D.hist.forEach(function(h){ var d = new Date(h.date), m = (now.getFullYear() - d.getFullYear()) * 12 + now.getMonth() - d.getMonth(); if (m >= 0 && m < 6) months[5 - m]++; });
    var mx = Math.max.apply(null, months) || 1;
    $('spReq').innerHTML = months.map(function(v){ return '<span style="height:' + Math.max(3, v / mx * 24) + 'px" title="' + v + '"></span>'; }).join('');

    var R = [
      ['Complete your profile', ['name', 'email', 'org'].every(function(k){ return D.pf[k]; }), '#profile'],
      ['Build an enquiry list', D.enq.length > 0 || D.hist.length > 0, 'allproduct.html'],
      ['Compare at least two models', D.cmp.length >= 2, 'compare.html'],
      ['Add a teammate', D.team.length > 0, '#team'],
      ['Save a lab site', D.sites.length > 0, '#team'],
      ['Send your first request', D.hist.length > 0, 'checkout.html']
    ];
    var ok = R.filter(function(r){ return r[1]; }).length, pct = Math.round(ok / R.length * 100);
    $('rdyL').innerHTML = R.map(function(r){ return '<li class="' + (r[1] ? 'ok' : '') + '">' + r[0] + (r[1] ? '' : '<a href="' + r[2] + '"' + (r[2][0] === '#' ? ' data-go="' + r[2].slice(1) + '"' : '') + '>Do it</a>') + '</li>'; }).join('');
    $('rdyN').textContent = pct + '%';
    setTimeout(function(){ $('rdyR').style.strokeDashoffset = 326.7 * (1 - pct / 100); }, 300);

    var nx = [];
    if (D.enq.length) { var p0 = prod(D.enq[0]); nx.push('<a class="nx-i" href="checkout.html"><img src="' + esc(p0.img) + '" alt=""><div><strong>Your enquiry list</strong><span>' + D.enq.length + ' instrument' + (D.enq.length === 1 ? '' : 's') + ' waiting to be sent</span></div><span class="go">Send it</span></a>'); }
    if (D.cmp.length) { var p1 = byCode[D.cmp[0]] || {}; nx.push('<a class="nx-i" href="compare.html?p=' + D.cmp.join(',') + '"><img src="' + esc(p1.img || '') + '" alt=""><div><strong>Comparison</strong><span>' + D.cmp.map(function(c){ return (byCode[c] || { name: c }).name; }).join(' vs ') + '</span></div><span class="go">Open</span></a>'); }
    var unread = ART.filter(function(a){ return D.read.indexOf(a.s) < 0; })[0];
    if (unread) nx.push('<a class="nx-i" href="blogdetails.html?a=' + unread.s + '"><img src="' + esc(unread.img) + '" alt=""><div><strong>' + esc(unread.t) + '</strong><span>' + unread.r + ' min read · ' + esc(unread.c) + '</span></div><span class="go">Read</span></a>');
    $('maNext').innerHTML = nx.join('') || '<div class="ma-empty">Nothing in progress. <a href="allproduct.html">Browse products</a> to start a list.</div>';

    var act = [];
    D.hist.forEach(function(h){ act.push([h.date, 'Request <b>' + esc(h.ref) + '</b> prepared for ' + units(h) + ' unit' + (units(h) === 1 ? '' : 's')]); });
    D.msgs.forEach(function(m){ act.push([m.date, 'Message sent: <b>' + esc(m.topic || 'Enquiry') + '</b>']); });
    D.lists.forEach(function(l){ act.push([l.date, 'Saved list <b>' + esc(l.name) + '</b>']); });
    D.team.forEach(function(t){ act.push([t.date, 'Added <b>' + esc(t.n) + '</b> to your team']); });
    act.sort(function(a, b){ return new Date(b[0]) - new Date(a[0]); });
    $('maAct').innerHTML = act.slice(0, 6).map(function(a){ return '<li><time>' + fmtD(a[0]) + '</time>' + a[1] + '</li>'; }).join('') || '<li>No activity yet on this device.</li>';
  }

  function reorder(items, qty, label){
    var cur = get('lz-enquiry', []), q = get('lz-enquiry-qty', {});
    items.forEach(function(e){ if (cur.indexOf(e) < 0) cur.push(e); q[e] = (qty || {})[e] || q[e] || 1; });
    put('lz-enquiry', cur); put('lz-enquiry-qty', q);
    var b = $('enqCount'); if (b) b.textContent = cur.length;
    toast(label + ' added to your enquiry list'); var sc = S(); if (sc) sc.pulse();
    load(); counts();
  }
  function requests(){
    var q = ($('rqQ').value || '').toLowerCase().trim();
    var L = D.hist.filter(function(h){ return !q || (h.ref + ' ' + (h.items || []).join(' ')).toLowerCase().indexOf(q) > -1; });
    if (!D.hist.length) { $('rqL').innerHTML = '<div class="ma-empty">No requests from this device yet. When you send an enquiry or a quote request, it appears here so you can send it again later. <a href="checkout.html">Start a request</a></div>'; return; }
    if (!L.length) { $('rqL').innerHTML = '<div class="ma-empty">No request matches “' + esc(q) + '”.</div>'; return; }
    $('rqL').innerHTML = L.map(function(h, i){
      var it = h.items || [];
      return '<article class="rq" data-ref="' + esc(h.ref) + '"><div class="rq-h"><div class="rq-stk">' + it.slice(0, 4).map(function(e){ return '<img src="' + esc(prod(e).img) + '" alt="">'; }).join('') + '</div><div><strong>' + esc(h.ref) + '</strong><span>' + fmtD(h.date) + ' · ' + it.length + ' instrument' + (it.length === 1 ? '' : 's') + ', ' + units(h) + ' unit' + (units(h) === 1 ? '' : 's') + (h.when ? ' · ' + esc(h.when) : '') + '</span></div><span class="rq-st">Prepared on this device</span></div>' +
        '<div class="rq-b"><button type="button" class="pri" data-a="again">Request again</button><button type="button" data-a="det" aria-expanded="false">Details</button><a href="orderdetails.html?ref=' + encodeURIComponent(h.ref) + '">Full view</a></div>' +
        '<div class="rq-d" hidden><table>' + it.map(function(e){ return '<tr><td>' + esc(prod(e).name) + ' <span class="mono">' + esc(prod(e).code) + '</span></td><td>&times;' + ((h.qty || {})[e] || 1) + '</td></tr>'; }).join('') + '</table>' + ((h.extra && h.extra.length) ? '<p>Also asked for: ' + esc(h.extra.join(', ')) + '</p>' : '') + (h.cc && h.cc.length ? '<p>Copied: ' + esc(h.cc.join(', ')) + '</p>' : '') + '</div></article>';
    }).join('');
  }
  $('rqQ').addEventListener('input', requests);
  $('rqL').addEventListener('click', function(e){
    var b = e.target.closest('button[data-a]'); if (!b) return;
    var art = b.closest('.rq'), h = D.hist.filter(function(x){ return x.ref === art.dataset.ref; })[0];
    if (b.dataset.a === 'again') reorder(h.items || [], h.qty, (h.items || []).length + ' instrument' + ((h.items || []).length === 1 ? '' : 's'));
    if (b.dataset.a === 'det') { var d = art.querySelector('.rq-d'); d.hidden = !d.hidden; b.setAttribute('aria-expanded', !d.hidden); if (!d.hidden && gsap && !reduce) gsap.from(d, { height: 0, opacity: 0, duration: 0.5, ease: 'expo.out', clearProps: 'all' }); }
  });

  function lists(){
    $('lsHint').textContent = D.enq.length ? 'Your current list has ' + D.enq.length + ' instrument' + (D.enq.length === 1 ? '' : 's') + '.' : 'Your enquiry list is empty. Add instruments first, then save them here.';
    $('lsL').innerHTML = D.lists.map(function(l, i){
      return '<article class="lc" data-i="' + i + '"><h3>' + esc(l.name) + '</h3><span>' + l.items.length + ' instrument' + (l.items.length === 1 ? '' : 's') + ' · saved ' + fmtD(l.date) + '</span><ul>' + l.items.slice(0, 4).map(function(e){ return '<li><span>' + esc(prod(e).name) + '</span><em>&times;' + ((l.qty || {})[e] || 1) + '</em></li>'; }).join('') + (l.items.length > 4 ? '<li><span>and ' + (l.items.length - 4) + ' more</span></li>' : '') + '</ul><div class="rq-b"><button type="button" class="pri" data-a="use">Add to enquiry</button><button type="button" data-a="share">Team link</button><button type="button" data-a="del">Delete</button></div></article>';
    }).join('') || '<div class="ma-empty">No saved lists yet.</div>';
  }
  $('lsF').addEventListener('submit', function(e){
    e.preventDefault(); var n = $('lsName').value.trim();
    if (!D.enq.length) { toast('Add instruments to your enquiry list first'); return; }
    if (!n) { $('lsName').focus(); toast('Give the list a name'); return; }
    D.lists.unshift({ name: n, items: D.enq.slice(), qty: Object.assign({}, D.qty), date: new Date().toISOString() }); put('lz-lists', D.lists);
    $('lsName').value = ''; lists(); counts(); toast('List saved');
    var f = $('lsL').firstElementChild; if (f && gsap && !reduce) gsap.from(f, { scale: 0.9, opacity: 0, duration: 0.7, ease: 'back.out(1.6)' });
  });
  $('lsL').addEventListener('click', function(e){
    var b = e.target.closest('button[data-a]'); if (!b) return;
    var i = +b.closest('.lc').dataset.i, l = D.lists[i];
    if (b.dataset.a === 'use') reorder(l.items, l.qty, l.name);
    if (b.dataset.a === 'del') { D.lists.splice(i, 1); put('lz-lists', D.lists); lists(); counts(); toast('List deleted'); }
    if (b.dataset.a === 'share') {
      var url = location.href.replace(/myaccount\.html.*$/, 'checkout.html') + '#d=' + btoa(unescape(encodeURIComponent(JSON.stringify({ d: {}, l: l.items, q: l.qty }))));
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function(){ toast('Team link copied. It opens a quote request with this list.'); });
    }
  });

  var GR = ['linear-gradient(140deg,#7018a0,#c48bff)', 'linear-gradient(140deg,#f86018,#ffb48c)', 'linear-gradient(140deg,#4b1670,#f86018)', 'linear-gradient(140deg,#a33ad6,#ff7a3d)'];
  function team(){
    $('tmL').innerHTML = D.team.map(function(t, i){ var ini = t.n.split(/\s+/).map(function(w){ return w[0]; }).join('').slice(0, 2).toUpperCase(); return '<li data-i="' + i + '"><span class="av" style="background:' + GR[i % 4] + '">' + esc(ini) + '</span><div><strong>' + esc(t.n) + '</strong><span>' + esc(t.e) + '</span></div><select aria-label="Role for ' + esc(t.n) + '">' + ['Requester', 'Approver', 'Viewer'].map(function(r){ return '<option' + (r === t.r ? ' selected' : '') + '>' + r + '</option>'; }).join('') + '</select><button type="button" data-a="inv">Invite</button><button type="button" class="x" data-a="del" aria-label="Remove ' + esc(t.n) + '">Remove</button></li>'; }).join('') || '<li class="ma-empty" style="display:block">No teammates yet.</li>';
    $('stL').innerHTML = D.sites.map(function(s, i){ return '<li data-i="' + i + '"><span class="av" aria-hidden="true" style="display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,.08)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffb48c" stroke-width="2"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg></span><div><strong>' + esc(s.n) + '</strong><span>' + esc([s.b, s.c].filter(Boolean).join(' · ')) + '</span></div><button type="button" class="x" data-a="del">Remove</button></li>'; }).join('');
  }
  $('tmF').addEventListener('submit', function(e){
    e.preventDefault(); var f = this.elements, n = f.n.value.trim(), em = f.e.value.trim();
    [f.n, f.e].forEach(function(x){ x.removeAttribute('aria-invalid'); });
    if (!n || !EM.test(em)) { (n ? f.e : f.n).setAttribute('aria-invalid', 'true'); $('tmErr').textContent = 'Add a name and a valid email.'; (n ? f.e : f.n).focus(); return; }
    if (D.team.some(function(t){ return t.e.toLowerCase() === em.toLowerCase(); })) { $('tmErr').textContent = 'That person is already on your team.'; return; }
    $('tmErr').textContent = ''; D.team.push({ n: n, e: em, r: f.r.value, date: new Date().toISOString() }); put('lz-team', D.team);
    this.reset(); team(); counts(); toast(n + ' added as ' + D.team[D.team.length - 1].r);
    var li = $('tmL').lastElementChild; if (li && gsap && !reduce) gsap.from(li, { x: -30, opacity: 0, duration: 0.6, ease: 'expo.out' });
  });
  $('tmL').addEventListener('change', function(e){ if (e.target.tagName === 'SELECT') { var i = +e.target.closest('li').dataset.i; D.team[i].r = e.target.value; put('lz-team', D.team); toast('Role updated'); } });
  $('tmL').addEventListener('click', function(e){
    var b = e.target.closest('button[data-a]'); if (!b) return; var i = +b.closest('li').dataset.i, t = D.team[i];
    if (b.dataset.a === 'del') { D.team.splice(i, 1); put('lz-team', D.team); team(); counts(); }
    if (b.dataset.a === 'inv') location.href = 'mailto:' + encodeURIComponent(t.e) + '?subject=' + encodeURIComponent('Join me on Laboze') + '&body=' + encodeURIComponent('Hi ' + t.n.split(' ')[0] + ',\n\nI am planning lab equipment with Laboze and added you as ' + t.r.toLowerCase() + '. You can see the range here: ' + location.href.replace(/myaccount\.html.*$/, 'index.html') + '\n\n' + (D.pf.name || ''));
  });
  $('stF').addEventListener('submit', function(e){
    e.preventDefault(); var f = this.elements;
    if (!f.n.value.trim()) { f.n.setAttribute('aria-invalid', 'true'); f.n.focus(); return; }
    f.n.removeAttribute('aria-invalid');
    D.sites.push({ n: f.n.value.trim(), b: f.b.value.trim(), c: f.c.value.trim(), date: new Date().toISOString() }); put('lz-sites', D.sites);
    this.reset(); team(); overview(); toast('Site saved');
  });
  $('stL').addEventListener('click', function(e){ var b = e.target.closest('button[data-a]'); if (!b) return; D.sites.splice(+b.closest('li').dataset.i, 1); put('lz-sites', D.sites); team(); });

  var pf = $('pfF');
  function profile(){ ['name', 'org', 'email', 'phone', 'city', 'lab'].forEach(function(k){ pf.elements[k].value = D.pf[k] || ''; }); }
  pf.addEventListener('submit', function(e){
    e.preventDefault(); var em = pf.elements.email;
    if (em.value.trim() && !EM.test(em.value.trim())) { em.setAttribute('aria-invalid', 'true'); em.focus(); $('pfSaved').textContent = 'Please check the email address.'; return; }
    em.removeAttribute('aria-invalid');
    ['name', 'org', 'email', 'phone', 'city', 'lab'].forEach(function(k){ D.pf[k] = pf.elements[k].value.trim(); });
    put('lz-profile', D.pf); var dr = get('lz-checkout-draft', {}); ['name', 'org', 'email', 'phone', 'city'].forEach(function(k){ if (!dr[k] && D.pf[k]) dr[k] = D.pf[k]; }); if (!dr.lab && D.pf.lab) dr.lab = D.pf.lab; put('lz-checkout-draft', dr);
    $('pfSaved').textContent = 'Saved. Your next quote request is filled in for you.'; greet(); overview(); toast('Profile saved');
    var sc = S(); if (sc) sc.pulse();
  });

  $('maClear').addEventListener('click', function(){ $('maConfirm').hidden = false; $('maClearNo').focus(); });
  $('maClearNo').addEventListener('click', function(){ $('maConfirm').hidden = true; $('maClear').focus(); });
  $('maClearYes').addEventListener('click', function(){
    Object.keys(localStorage).filter(function(k){ return k.indexOf('lz-') === 0; }).forEach(function(k){ localStorage.removeItem(k); });
    ['lz-otp', 'lz-otp-demo', 'lz-verified'].forEach(function(k){ sessionStorage.removeItem(k); });
    $('maConfirm').hidden = true; load(); renderAll(); toast('Saved data cleared from this browser');
  });
  $('maOut').addEventListener('click', function(){ ['lz-otp', 'lz-otp-demo', 'lz-verified'].forEach(function(k){ sessionStorage.removeItem(k); }); toast('Signed out on this device'); setTimeout(function(){ location.href = 'index.html'; }, 900); });

  function counts(){ var n = { requests: D.hist.length, lists: D.lists.length, team: D.team.length }; $$('[data-n]').forEach(function(e){ e.textContent = n[e.dataset.n] || ''; }); }

  var tabs = $$('.ma-nav a[data-t]'), cur = null;
  function tab(t, focus){
    if (!$('p-' + t)) t = 'overview';
    if (t === cur) return; cur = t;
    tabs.forEach(function(a){ a.setAttribute('aria-selected', a.dataset.t === t); a.tabIndex = a.dataset.t === t ? 0 : -1; });
    $$('.ma-p').forEach(function(p){ p.hidden = p.id !== 'p-' + t; });
    if (t === 'overview') { overview(); setTimeout(function(){ window.dispatchEvent(new Event('lz:tab')); }, 30); }
    if (gsap && !reduce) gsap.fromTo($$('#p-' + t + ' > *, #p-' + t + ' .mt'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out', stagger: 0.03, clearProps: 'transform,opacity' });
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search + '#' + t);
    if (focus) { var g = document.querySelector('.ma-g'); if (LZ.lenis) LZ.lenis.scrollTo(g, { offset: -110, duration: 1 }); }
    if (ST) ST.refresh();
  }
  tabs.forEach(function(a, i){
    a.addEventListener('click', function(e){ e.preventDefault(); tab(a.dataset.t, true); });
    a.addEventListener('keydown', function(e){ if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); var n = tabs[(i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); tab(n.dataset.t); } });
  });
  document.addEventListener('click', function(e){ var g = e.target.closest('[data-go]'); if (g && g.closest('#main')) { e.preventDefault(); tab(g.dataset.go, true); } });


  (function v3d(){
    var K = window.THREEKIT, host = $('v3'), cv = $('v3c');
    if (!K || !host) { if (host) host.closest('.mt').hidden = true; return; }
    var T = K.THREE, ren;
    try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { host.closest('.mt').hidden = true; return; }
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); ren.outputColorSpace = T.SRGBColorSpace; ren.toneMapping = T.ACESFilmicToneMapping;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 2, 0.1, 100);
    cam.position.set(0, 1.5, 9.5); cam.lookAt(0, 0.3, 0);
    var pm = new T.PMREMGenerator(ren); scene.environment = pm.fromScene(new K.RoomEnvironment(), 0.04).texture;
    scene.add(new T.AmbientLight(0xffffff, 0.4));
    var kl = new T.PointLight(0xc48bff, 30, 20); kl.position.set(-4, 4, 4); scene.add(kl);
    var fl = new T.PointLight(0xff7a3d, 30, 20); fl.position.set(4, 1, 3); scene.add(fl);
    var base = new T.Mesh(new T.CylinderGeometry(3.6, 3.9, 0.22, 96), new T.MeshPhysicalMaterial({ color: 0x141218, metalness: 0.7, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 }));
    base.position.y = -1.25; scene.add(base);
    var ring = new T.Mesh(new T.TorusGeometry(3.75, 0.012, 12, 200), new T.MeshStandardMaterial({ color: 0xb9b9c4, metalness: 1, roughness: 0.25 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = -1.13; scene.add(ring);
    var ring2 = new T.Mesh(new T.TorusGeometry(2.2, 0.008, 12, 160), new T.MeshBasicMaterial({ color: 0xff7a3d, transparent: true, opacity: 0.5 }));
    ring2.rotation.x = Math.PI / 2; ring2.position.y = -1.13; scene.add(ring2);
    var codes = D.enq.map(codeOf).concat(D.cmp).filter(function(c, i, a){ return c && byCode[c] && a.indexOf(c) === i; });
    var mine = codes.length;
    P.forEach(function(p){ if (codes.length < 6 && codes.indexOf(p.code) < 0) codes.push(p.code); });
    codes = codes.slice(0, Math.max(5, Math.min(8, codes.length)));
    $('v3S').textContent = mine ? 'Your list and comparisons, plus a few suggestions. Drag to turn, click to open.' : 'A few instruments to start with. Drag to turn, click to open.';
    var grp = new T.Group(); scene.add(grp);
    var cards = [], R = 2.9, N = codes.length;
    function cardTex(p, own){
      var c = document.createElement('canvas'); c.width = 512; c.height = 640; var x = c.getContext('2d');
      function rr(X, Y, w, h, r){ x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
      var g = x.createLinearGradient(0, 0, 512, 640); g.addColorStop(0, own ? '#8a8a96' : '#4a4752'); g.addColorStop(1, own ? '#f86018' : '#2a2830');
      rr(0, 0, 512, 640, 48); x.fillStyle = g; x.fill();
      rr(4, 4, 504, 632, 44); x.fillStyle = '#141218'; x.fill(); rr(20, 20, 472, 430, 30); x.fillStyle = '#ffffff'; x.fill();
      x.fillStyle = '#efedf3'; x.font = '600 30px Inter, system-ui, sans-serif'; x.textAlign = 'left';
      var words = p.name.split(' '), line = '', y = 548, lines = [];
      words.forEach(function(w){ var t = line ? line + ' ' + w : w; if (x.measureText(t).width > 430) { lines.push(line); line = w; } else line = t; }); lines.push(line);
      lines.slice(0, 2).forEach(function(l, i){ x.fillText(l, 40, y + i * 36); });
      x.fillStyle = own ? '#ff8a52' : '#8f8a98'; x.font = '500 20px ui-monospace, monospace'; x.fillText((own ? 'IN YOUR LIST · ' : '') + p.code, 40, 500);
      var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
      var im = new Image(); if (location.protocol === 'file:') return tex; im.onload = function(){ var s = Math.min(400 / im.width, 380 / im.height), w = im.width * s, h = im.height * s; x.drawImage(im, (512 - w) / 2, 40 + (400 - h) / 2, w, h); tex.needsUpdate = true; }; im.src = p.img;
      return tex;
    }
    codes.forEach(function(c, i){
      var p = byCode[c], own = i < mine;
      var m = new T.Mesh(new T.PlaneGeometry(1.5, 1.875), new T.MeshStandardMaterial({ map: cardTex(p, own), roughness: 0.45, metalness: 0.05, side: T.DoubleSide, transparent: true }));
      var a = i / N * Math.PI * 2; m.position.set(Math.sin(a) * R, 0.1, Math.cos(a) * R); m.userData = { code: c, a: a, own: own, name: p.name };
      grp.add(m); cards.push(m);
      var sh = new T.Mesh(new T.CircleGeometry(0.6, 32), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 })); sh.rotation.x = -Math.PI / 2; sh.position.set(m.position.x, -1.12, m.position.z); grp.add(sh);
    });
    var rot = 0, vel = reduce ? 0 : 0.0035, drag = null, moved = 0, vis = true, hov = null;
    var ray = new T.Raycaster(), mv = new T.Vector2();
    function pick(e){ var r = cv.getBoundingClientRect(); mv.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mv, cam); var h = ray.intersectObjects(cards)[0]; return h && h.object; }
    host.addEventListener('pointerdown', function(e){ drag = e.clientX; moved = 0; });
    addEventListener('pointermove', function(e){ if (drag != null) { var dx = e.clientX - drag; moved += Math.abs(dx); vel = dx * 0.0008; rot += dx * 0.006; drag = e.clientX; } else if (e.target === cv) { hov = pick(e); cv.style.cursor = hov ? 'pointer' : 'grab'; } });
    addEventListener('pointerup', function(e){ if (drag != null && moved < 6 && e.target === cv) { var o = pick(e); if (o) location.href = 'description.html?c=' + o.userData.code; } drag = null; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; }).observe(host);
    function size(){ var w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 600 ? 44 : 32; cam.updateProjectionMatrix(); }
    size(); addEventListener('resize', size);
    var t0 = performance.now(), lastFront = null;
    (function loop(now){
      requestAnimationFrame(loop);
      if (!vis || host.closest('.ma-p').hidden) return;
      if (!host.clientWidth) return;
      if (cv.width < 10) size();
      var t = (now - t0) / 1000;
      if (drag == null) { vel += ((reduce ? 0 : 0.0035) - vel) * 0.02; rot += vel; }
      grp.rotation.y = rot;
      var front = null, fz = -9;
      cards.forEach(function(m, i){
        var wz = Math.cos(m.userData.a + rot);
        m.lookAt(cam.position.x, m.position.y, cam.position.z + 10);
        m.rotation.y -= rot;
        var tgt = (m === hov ? 0.45 : 0) + Math.sin(t * 1.4 + i) * 0.06 + (wz > 0.9 ? 0.18 : 0);
        m.position.y += (0.1 + tgt - m.position.y) * 0.08;
        var s = m === hov ? 1.08 : 1; m.scale.x += (s - m.scale.x) * 0.1; m.scale.y = m.scale.x;
        if (wz > fz) { fz = wz; front = m; }
      });
      if (front && front !== lastFront) { lastFront = front; $('v3L').innerHTML = '<span>' + (front.userData.own ? 'In your list' : 'Suggested') + '</span>' + esc(front.userData.name); }

      ren.render(scene, cam);
    })(performance.now());
    window.addEventListener('lz:tab', size);
  })();

  function renderAll(){ greet(); overview(); requests(); lists(); team(); profile(); counts(); }
  renderAll();
  tab((location.hash || '#overview').slice(1));
  if (gsap && !reduce) {
    gsap.from('.ma-ban', { y: 40, opacity: 0, duration: 1.3, ease: 'expo.out', delay: 0.2 });
    gsap.fromTo('.ma-ban > img', { scale: 1.25 }, { scale: 1.08, duration: 2.4, ease: 'expo.out' });
  }
})();
