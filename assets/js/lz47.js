(function(){
  var gsap = window.gsap, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function slug(t){ return t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function toast(t){ var e = $('gsToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2200); }
  function go(el, off){ if (!el) return; if (LZ.lenis) LZ.lenis.scrollTo(el, { offset: off || -170, duration: 1.1 }); else el.scrollIntoView({ behavior: 'smooth' }); }
  var T = []; try { T = JSON.parse($('gsData').textContent); } catch (e) {}
  T.sort(function(a, b){ return a.t.localeCompare(b.t); });
  var cats = ['All'].concat(T.map(function(t){ return t.c; }).filter(function(c, i, a){ return a.indexOf(c) === i; }).sort()), cat = 'All', q = '';
  $('gsCats').innerHTML = cats.map(function(c){ return '<button type="button" data-c="' + c + '" aria-pressed="' + (c === 'All') + '">' + c + '</button>'; }).join('');
  function hi(s){ if (q.length < 2) return esc(s); return esc(s).replace(new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }
  function render(){
    var l = T.filter(function(t){ return (cat === 'All' || t.c === cat) && (!q || (t.t + ' ' + t.d + ' ' + t.c).toLowerCase().indexOf(q.toLowerCase()) > -1); });
    var by = {}; l.forEach(function(t){ var k = t.t[0].toUpperCase(); (by[k] = by[k] || []).push(t); });
    $('gsList').innerHTML = Object.keys(by).sort().map(function(k){
      return '<div class="gs-sec" id="l-' + k + '"><div class="gs-l"><b>' + k + '</b><i></i></div>' + by[k].map(function(t){
        var id = slug(t.t);
        return '<article class="gs-e" id="' + id + '"><div><h3><a href="#' + id + '">' + hi(t.t) + '</a><button type="button" class="gs-cp" data-id="' + id + '" aria-label="Copy link to ' + esc(t.t) + '">#</button></h3><span class="mono">' + esc(t.c) + '</span></div><div><p>' + hi(t.d) + '</p><div class="gs-x">' + (t.r.length ? '<span>See also</span>' + t.r.map(function(r){ return '<button type="button" data-go="' + slug(r) + '">' + esc(r) + '</button>'; }).join('') : '') + (t.h ? '<a href="' + t.h + '">' + (t.h.indexOf('tools') === 0 ? 'Open calculator' : t.h.indexOf('description') === 0 ? 'See instrument' : 'Explore') + ' →</a>' : '') + '</div></div></article>';
      }).join('') + '</div>';
    }).join('');
    $('gsNone').hidden = l.length > 0;
    $('gsAz').innerHTML = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function(k){ return '<a href="#l-' + k + '"' + (by[k] ? ' class="has"' : '') + '>' + k + '</a>'; }).join('');
    spy();
  }
  var io;
  function spy(){
    if (io) io.disconnect(); if (!('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(function(en){ en.forEach(function(e){ if (e.isIntersecting) { var k = e.target.id.slice(2); [].forEach.call($('gsAz').children, function(a){ a.classList.toggle('on', a.textContent === k); }); } }); }, { rootMargin: '-35% 0px -60% 0px' });
    document.querySelectorAll('.gs-sec').forEach(function(s){ io.observe(s); });
  }
  function flash(id){ var e = $(id); if (!e) { cat = 'All'; q = ''; $('gsQ').value = ''; [].forEach.call($('gsCats').children, function(b){ b.setAttribute('aria-pressed', b.dataset.c === 'All'); }); render(); e = $(id); } if (!e) return; go(e); e.classList.add('flash'); setTimeout(function(){ e.classList.remove('flash'); }, 1600); try { history.replaceState(null, '', '#' + id); } catch (x) {} }
  var qt; $('gsQ').addEventListener('input', function(){ clearTimeout(qt); var v = this.value.trim(); qt = setTimeout(function(){ q = v; render(); }, 100); });
  $('gsCats').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; cat = b.dataset.c; [].forEach.call(this.children, function(x){ x.setAttribute('aria-pressed', x === b); }); render(); });
  $('gsAz').addEventListener('click', function(e){ var a = e.target.closest('a.has'); if (!a) return; e.preventDefault(); go(document.querySelector(a.getAttribute('href')), -160); });
  $('gsList').addEventListener('click', function(e){
    var g = e.target.closest('button[data-go]'); if (g) { flash(g.dataset.go); return; }
    var c = e.target.closest('.gs-cp'); if (c) { var u = location.origin + location.pathname + '#' + c.dataset.id; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function(){ toast('Link copied'); }, function(){ window.prompt('Copy', u); }); return; }
    var h = e.target.closest('h3 a'); if (h) { e.preventDefault(); flash(h.getAttribute('href').slice(1)); }
  });
  var day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), idx = day % T.length;
  function dayCard(i){ var t = T[i]; $('gsDay').innerHTML = '<span class="mono">Term of the day</span><b>' + esc(t.t) + '</b><i>' + esc(t.c) + '</i><p>' + esc(t.d) + '</p><button type="button" id="gsRead">Read in glossary</button> <button type="button" id="gsNext">Another term</button>'; $('gsRead').onclick = function(){ flash(slug(t.t)); }; $('gsNext').onclick = function(){ idx = (idx + 1) % T.length; dayCard(idx); if (gsap && !reduce) gsap.from('#gsDay > *', { y: 12, opacity: 0, duration: 0.5, stagger: 0.04, ease: 'expo.out' }); }; }
  dayCard(idx); render();
  addEventListener('keydown', function(e){ if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('gsQ').focus(); } });
  if (location.hash.length > 1) setTimeout(function(){ flash(location.hash.slice(1)); }, 500);
  if (gsap && !reduce) { gsap.from('.gs-t span, .gs-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.2 }); gsap.from('.gs-sub, .gs-day', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.1, delay: 0.45 }); }
})();
