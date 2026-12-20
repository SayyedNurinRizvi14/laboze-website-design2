(function(){
  var gsap = window.gsap, ST = window.ScrollTrigger, LZ = window.LZ || {}, reduce = LZ.reduce;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var list = document.getElementById('svList'), fl = document.getElementById('svFloat');
  if (list && fl && fine && !reduce) {
    var img = fl.querySelector('img'), x = 0, y = 0, cx = 0, cy = 0, on = false;
    list.querySelectorAll('.sv').forEach(function(li){
      li.addEventListener('pointerenter', function(){ img.src = li.dataset.img; fl.classList.add('on'); on = true; });
      li.addEventListener('pointerleave', function(){ fl.classList.remove('on'); on = false; });
    });
    window.addEventListener('pointermove', function(e){ x = e.clientX; y = e.clientY; }, { passive: true });
    (function loop(){
      var px = cx; cx += (x - cx) * 0.14; cy += (y - cy) * 0.14;
      var rot = Math.max(-12, Math.min(12, (cx - px) * 0.6));
      fl.style.transform = 'translate(' + (cx + 40).toFixed(1) + 'px,' + (cy - 100).toFixed(1) + 'px) rotate(' + rot.toFixed(2) + 'deg) scale(' + (on ? 1 : 0.7) + ')';
      requestAnimationFrame(loop);
    })();
  }

  if (gsap && ST && !reduce) {
    gsap.utils.toArray('.pil-c').forEach(function(c, i){
      gsap.from(c, { y: 120, rotateX: -18, opacity: 0, duration: 1.4, ease: 'expo.out', delay: i * 0.1, scrollTrigger: { trigger: '.pil-g', start: 'top 82%' } });
    });
    gsap.utils.toArray('.sv').forEach(function(li){
      gsap.from(li, { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: li, start: 'top 90%' } });
    });
    var cards = gsap.utils.toArray('.st-c');
    cards.forEach(function(c, i){
      if (i === cards.length - 1) return;
      gsap.to(c, { scale: 0.9 - (cards.length - 2 - i) * 0.03, opacity: 0.45, filter: 'blur(2px)', ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 85%', end: 'top 20%', scrub: true } });
    });
    gsap.utils.toArray('.st-big').forEach(function(b){
      gsap.fromTo(b, { yPercent: 30, rotate: -8 }, { yPercent: -10, rotate: 0, ease: 'none', scrollTrigger: { trigger: b.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }
})();
