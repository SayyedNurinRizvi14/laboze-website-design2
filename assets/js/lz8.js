(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var S = function(){ return window.LZ4 && window.LZ4.scene; };
  var KEY = 'lz-enquiry';
  var dataEl = document.getElementById('prodData');
  var body = document.getElementById('idxBody'), none = document.getElementById('idxNone'), q = document.getElementById('idxQ');
  if (!dataEl || !body) return;
  var P = JSON.parse(dataEl.textContent), filter = 'all';

  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hl(text, term){
    var t = esc(text); if (!term) return t;
    var i = String(text).toLowerCase().indexOf(term);
    if (i < 0) return t;
    return esc(String(text).slice(0, i)) + '<mark>' + esc(String(text).slice(i, i + term.length)) + '</mark>' + esc(String(text).slice(i + term.length));
  }
  function list(){ try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function keyOf(p){ return p.name + ' ' + p.code; }

  function render(anim){
    var term = (q.value || '').trim().toLowerCase(), l = list();
    var rows = P.filter(function(p){
      if (filter !== 'all' && p.name.indexOf(filter) < 0) return false;
      if (!term) return true;
      var hay = (p.name + ' ' + p.code + ' ' + p.spec.map(function(s){ return s.join(' '); }).join(' ')).toLowerCase();
      return hay.indexOf(term) >= 0;
    });
    body.innerHTML = rows.map(function(p){
      var on = l.indexOf(keyOf(p)) >= 0;
      return '<div class="idx-r" role="row">' +
        '<span class="idx-m" role="cell"><img src="' + esc(p.img) + '" alt="" loading="lazy"><a href="description.html?c=' + encodeURIComponent(p.code) + '">' + hl(p.name, term) + '</a></span>' +
        '<span class="idx-c" role="cell">' + hl(p.code, term) + '</span>' +
        '<span class="idx-sp" role="cell">' + p.spec.map(function(s){ return '<span>' + esc(s[0]) + ': <b>' + hl(s[1], term) + '</b></span>'; }).join('') + '</span>' +
        '<span role="cell" style="justify-self:end"><button type="button" class="idx-add' + (on ? ' on' : '') + '" data-c="' + esc(p.code) + '" aria-pressed="' + on + '">' + (on ? 'In enquiry' : 'Add to enquiry') + '</button></span></div>';
    }).join('');
    none.hidden = rows.length > 0;
    if (anim && gsap && !reduce) gsap.fromTo(body.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.03 });
  }

  body.addEventListener('click', function(e){
    var b = e.target.closest('.idx-add'); if (!b) return;
    var p = P.filter(function(x){ return x.code === b.dataset.c; })[0]; if (!p) return;
    var l = list(), k = keyOf(p);
    if (l.indexOf(k) >= 0) l = l.filter(function(x){ return x !== k; }); else { l.push(k); var sc = S(); if (sc) sc.pulse(); }
    try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (x) {}
    var badge = document.getElementById('enqCount'); if (badge) badge.textContent = l.length || '';
    render(false);
  });
  var tmr;
  q.addEventListener('input', function(){ clearTimeout(tmr); tmr = setTimeout(function(){ render(false); }, 120); });
  document.querySelectorAll('.idx .tabs button').forEach(function(t){
    t.addEventListener('click', function(){
      filter = t.dataset.f;
      document.querySelectorAll('.idx .tabs button').forEach(function(x){ x.setAttribute('aria-selected', x === t); });
      render(true);
    });
  });
  render(false);

  if (gsap && ST && !reduce) {
    gsap.from('.bk', { y: 120, rotateX: -20, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.bk-g', start: 'top 82%' } });
    gsap.from('.idx-t', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.idx-t', start: 'top 88%' } });
    if (window.matchMedia('(hover: hover)').matches) {
      document.querySelectorAll('.bk-3d').forEach(function(b){
        b.addEventListener('pointermove', function(e){
          var r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          b.style.transform = 'rotateY(' + (x * 12).toFixed(2) + 'deg) rotateX(' + (-y * 10).toFixed(2) + 'deg)';
        });
        b.addEventListener('pointerleave', function(){ b.style.transform = ''; });
      });
    }
  }
})();
