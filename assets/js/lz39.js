(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  function $(id){ return document.getElementById(id); }
  var imgs = [].slice.call(document.querySelectorAll('.ind-frame img')), panels = [].slice.call(document.querySelectorAll('.ind-panel')), cur = 0;
  function show(i){
    if (i === cur) return;
    imgs.forEach(function(im, j){ im.classList.remove('was'); if (j === cur) im.classList.add('was'); im.classList.toggle('on', j === i); });
    var prev = cur; cur = i;
    setTimeout(function(){ if (imgs[prev] && prev !== cur) imgs[prev].classList.remove('was'); }, 1200);
    $('indMn').textContent = '0' + (i + 1);
    $('indMt').innerHTML = panels[i].querySelector('h3').innerHTML;
    $('indPb').style.width = ((i + 1) / panels.length * 100) + '%';
    var s = window.LZ4 && window.LZ4.scene; if (s && s.pulse && !reduce) s.pulse();
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(en){ en.forEach(function(e){ if (e.isIntersecting) show(+e.target.dataset.i); }); }, { rootMargin: '-45% 0px -45% 0px' });
    panels.forEach(function(p){ io.observe(p); });
  }
  [].forEach.call(document.querySelectorAll('a[data-scroll]'), function(a){ a.addEventListener('click', function(e){ var t = document.querySelector(a.getAttribute('href')); if (!t) return; e.preventDefault(); if (LZ.lenis) LZ.lenis.scrollTo(t, { offset: -60, duration: 1.4 }); else t.scrollIntoView({ behavior: 'smooth' }); }); });
  if (gsap && !reduce) {
    gsap.from('.ind-t span, .ind-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.2 });
    gsap.from('.ind-sub, .ind-chips a', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.05, delay: 0.5 });
    if (ST) {
      panels.forEach(function(p){ gsap.from(p.querySelectorAll('h3, .ind-d, .ind-need li, .ind-p, .ind-cta'), { y: 26, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: p, start: 'top 75%', once: true } }); });
      gsap.from('.ind-mr', { x: -20, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: '.ind-mat', start: 'top 85%', once: true } });
    }
  }
})();
