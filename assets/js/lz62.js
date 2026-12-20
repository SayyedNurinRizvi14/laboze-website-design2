(function(){
  var LZ = window.LZ || {}, reduce = !!LZ.reduce, gsap = window.gsap;
  var cards = [].slice.call(document.querySelectorAll('.xp-c'));
  cards.forEach(function(c){
    var k = c.dataset.k, n = +c.dataset.n, img = c.querySelector('.xp-scr img'), bar = c.querySelector('.xp-sb i'), scr = c.querySelector('.xp-scr'), cur = 0, auto = null, frames = [];
    for (var i = 0; i < n; i++) { var im = new Image(); im.decoding = 'async'; frames.push('assets/img/explained/' + k + '-' + i + '.webp'); im.src = frames[i]; }
    function show(f){ f = Math.max(0, Math.min(n - 1, f)); if (f === cur) return; cur = f; img.src = frames[f]; bar.style.width = (f / (n - 1) * 100) + '%'; }
    function at(x){ var r = scr.getBoundingClientRect(); return Math.round(Math.max(0, Math.min(1, (x - r.left) / r.width)) * (n - 1)); }
    scr.addEventListener('pointermove', function(e){ if (e.pointerType === 'touch') return; stop(); c.classList.add('used'); show(at(e.clientX)); });
    scr.addEventListener('pointerleave', function(){ if (!reduce) start(); });
    c.addEventListener('focus', function(){ if (!reduce) start(); });
    function start(){ if (auto || reduce) return; auto = setInterval(function(){ show((cur + 1) % n); if (cur === 0) bar.style.width = '0%'; }, 900); }
    function stop(){ if (auto) { clearInterval(auto); auto = null; } }
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) start(); else stop(); }); }, { threshold: 0.15 }).observe(c);
    c.addEventListener('keydown', function(e){ if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); stop(); show(cur + (e.key === 'ArrowRight' ? 1 : -1)); } });
  });
  var st = document.getElementById('xpStack');
  if (st && !reduce && matchMedia('(hover:hover)').matches) {
    var ims = st.querySelectorAll('img'), base = ['rotateY(-16deg) rotateZ(3deg) translateZ(-60px)', 'rotateY(-14deg) rotateZ(-4deg) translateZ(-20px)', 'rotateY(-12deg) rotateZ(1deg) translateZ(30px)'];
    addEventListener('pointermove', function(e){ var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5; [].forEach.call(ims, function(im, i){ var d = (i + 1) * 10; im.style.transform = 'translate(' + (x * d) + 'px,' + (y * d) + 'px) ' + base[i]; }); });
  }
  if (gsap && !reduce) { gsap.from('.xp-t span, .xp-t em, .xp-sub', { y: 50, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1, delay: 0.2 }); gsap.from('#xpStack', { y: 80, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.3 }); }
})();
