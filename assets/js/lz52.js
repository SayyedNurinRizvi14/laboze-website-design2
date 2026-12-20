(function(){
  var LZ = window.LZ || {}, reduce = !!LZ.reduce, gsap = window.gsap;
  function $(id){ return document.getElementById(id); }
  function toast(t){ var e = $('mkToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function(){ e.classList.remove('on'); }, 2200); }
  function copy(t, msg){
    function ok(){ toast(msg || 'Copied ' + t); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, fb); else fb();
    function fb(){ var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); ok(); }
  }

  var plq = $('mkPlq'), pi = plq.querySelector('.mk-pi'), sheen = plq.querySelector('.mk-sheen');
  if (!reduce && matchMedia('(hover:hover)').matches) {
    addEventListener('pointermove', function(e){
      var r = plq.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      nx = Math.max(-1, Math.min(1, nx)); ny = Math.max(-1, Math.min(1, ny));
      pi.style.transform = 'rotateX(' + (8 - ny * 14) + 'deg) rotateY(' + (-14 + nx * 22) + 'deg)';
      sheen.style.setProperty('--sx', (nx * 60) + '%');
    });
  } else pi.style.transform = 'none';

  var LOGO = { ink: ['assets/img/laboze-logo-light.png', 'Light logo on dark'], white: ['assets/img/laboze-logo.png', 'Full-colour logo on white'], purple: ['assets/img/laboze-logo-light.png', 'Light logo on purple'], mist: ['assets/img/laboze-logo.png', 'Full-colour logo on mist'] };
  document.querySelector('.mk-bgs').addEventListener('click', function(e){
    var b = e.target.closest('button'); if (!b) return; var k = b.dataset.bg;
    [].forEach.call(this.children, function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    $('mkStage').dataset.bg = k; var im = $('mkLogo'); im.style.opacity = 0;
    setTimeout(function(){ im.src = LOGO[k][0]; im.style.opacity = 1; }, 180); $('mkNote').textContent = LOGO[k][1];
  });

  var C = [['Purple', '#7018A0', '#fff'], ['Orange', '#F86018', '#fff'], ['Ink', '#0B0710', '#fff'], ['White', '#FFFFFF', '#0B0710']];
  function rgb(h){ return [1, 3, 5].map(function(i){ return parseInt(h.substr(i, 2), 16); }); }
  function hsl(c){ var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
    return Math.round(h) + ' ' + Math.round(s * 100) + '% ' + Math.round(l * 100) + '%'; }
  function lum(c){ var a = c.map(function(v){ v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; }
  function ratio(a, b){ var x = lum(rgb(a)), y = lum(rgb(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  $('mkSw').innerHTML = C.map(function(c){
    var r = rgb(c[1]);
    return '<div class="mk-c"><div class="mk-cc" style="background:' + c[1] + ';color:' + c[2] + (c[0] === 'Ink' ? ';box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)' : '') + '">' + c[0] + '</div><div class="mk-cv"><button type="button" data-v="' + c[1] + '"><span>HEX</span>' + c[1] + '</button><button type="button" data-v="rgb(' + r.join(', ') + ')"><span>RGB</span>' + r.join(' ') + '</button><button type="button" data-v="hsl(' + hsl(r).replace(/ /g, ', ') + ')"><span>HSL</span>' + hsl(r) + '</button></div></div>';
  }).join('');
  $('mkSw').addEventListener('click', function(e){ var b = e.target.closest('button[data-v]'); if (b) copy(b.dataset.v); });
  var P = [['White', '#FFFFFF', 'Purple', '#7018A0'], ['White', '#FFFFFF', 'Ink', '#0B0710'], ['Orange', '#F86018', 'Ink', '#0B0710'], ['White', '#FFFFFF', 'Orange', '#F86018'], ['Purple', '#7018A0', 'White', '#FFFFFF'], ['Orange', '#F86018', 'Purple', '#7018A0']];
  $('mkMx').innerHTML = P.map(function(p){
    var r = ratio(p[1], p[3]), g = r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA large' : 'Avoid';
    return '<div class="mk-pair" style="background:' + p[3] + ';color:' + p[1] + (p[3] === '#0B0710' ? ';box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)' : '') + '"><span>' + p[0] + ' on ' + p[2] + '<small>' + r.toFixed(2) + ' : 1</small></span><i' + (g === 'Avoid' ? ' style="background:#b3261e"' : '') + '>' + g + '</i></div>';
  }).join('');

  var sps = document.querySelectorAll('[data-sp]');
  function typeSet(){ var t = $('mkTx').value || 'Laboze', s = +$('mkSz').value; [].forEach.call(sps, function(e){ e.textContent = t; e.style.fontSize = (innerWidth < 600 ? s * 0.72 : s) + 'px'; }); }
  $('mkTx').addEventListener('input', typeSet); $('mkSz').addEventListener('input', typeSet); addEventListener('resize', typeSet); typeSet();

  var prods = []; try { prods = JSON.parse($('prodData').textContent); } catch (e) {}
  $('mkPh').innerHTML = prods.map(function(p){ return '<a href="' + p.img + '" download="laboze-' + p.code.toLowerCase() + '.webp" title="' + p.name + '"><img src="' + p.img + '" alt="' + p.name + '" loading="lazy"><span>' + p.code + '<b>↓</b></span></a>'; }).join('');


  var CRC = (function(){ var t = [], c; for (var n = 0; n < 256; n++) { c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc(b){ var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files){
    var parts = [], cen = [], off = 0, enc = new TextEncoder();
    files.forEach(function(f){
      var nm = enc.encode(f.n), d = f.d, c = crc(d), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(8, 0, true); h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nm.length, true);
      parts.push(h.buffer, nm, d);
      var e = new DataView(new ArrayBuffer(46)); e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint32(16, c, true); e.setUint32(20, d.length, true); e.setUint32(24, d.length, true); e.setUint16(28, nm.length, true); e.setUint32(42, off, true);
      cen.push(e.buffer, nm); off += 30 + nm.length + d.length;
    });
    var cs = cen.reduce(function(a, b){ return a + b.byteLength; }, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cs, true); end.setUint32(16, off, true);
    return new Blob(parts.concat(cen, [end.buffer]), { type: 'application/zip' });
  }
  $('mkKit').addEventListener('click', function(){
    var b = this; if (b.disabled) return; b.disabled = true; var old = b.innerHTML; b.textContent = 'Preparing…';
    var list = [['logo/laboze-logo.png', 'assets/img/laboze-logo.png'], ['logo/laboze-logo-light.png', 'assets/img/laboze-logo-light.png'], ['logo/laboze-mark.png', 'assets/img/laboze-mark.png']].concat(prods.map(function(p){ return ['products/' + p.img.split('/').pop(), p.img]; }));
    Promise.all(list.map(function(l){ return fetch(l[1]).then(function(r){ if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function(a){ return { n: l[0], d: new Uint8Array(a) }; }); })).then(function(fs){
      fs.push({ n: 'colours.txt', d: new TextEncoder().encode('Laboze brand colours\r\n\r\n' + C.map(function(c){ return (c[0] + '        ').slice(0, 8) + c[1] + '  RGB ' + rgb(c[1]).join(' '); }).join('\r\n') + '\r\n\r\nTypefaces: Sora (display), Inter (text), Instrument Serif (accent), Geist Mono (labels)\r\n') });
      var a = document.createElement('a'); a.href = URL.createObjectURL(zip(fs)); a.download = 'laboze-brand-kit.zip'; document.body.appendChild(a); a.click();
      setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast('Brand kit downloaded');
    }).catch(function(){ toast('Download failed, please try again'); }).then(function(){ b.disabled = false; b.innerHTML = old; });
  });
  $('mkCopyBp').addEventListener('click', function(){ copy($('mkBp').textContent.replace(/\s+/g, ' ').trim(), 'Boilerplate copied'); });

  var rv = document.querySelectorAll('.mk-sh, .mk-lg, .mk-rules, .mk-ug, .mk-sw, .mk-ct, .mk-tt, .mk-tg, .mk-ph-g, .mk-pg');
  if ('IntersectionObserver' in window && !reduce) {
    [].forEach.call(rv, function(e){ e.classList.add('mk-rv'); });
    var ro = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    [].forEach.call(rv, function(e){ ro.observe(e); });
  }
  if (gsap && !reduce) { gsap.from('.mk-t span, .mk-t em', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.2 }); gsap.from('.mk-plq', { y: 60, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.35 }); }
})();
