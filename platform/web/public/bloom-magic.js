/* ═══ BLOOM — site-wide micro-interactions ═══
   Spotlight glow on cards, magnetic primary buttons with a shine sweep,
   click ripples and word-by-word headline reveals. All skipped under
   prefers-reduced-motion and on touch-only devices where they add nothing. */
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var CARDS = '.feat,.plan,.unic,.facc,.tcard,.pk-cat,.pk-svc,.pk-pack,.jr-st,.post,.card,.pb-opt,.uni';

  /* spotlight */
  if (fine) document.addEventListener('pointermove', function(e){
    var c = e.target.closest && e.target.closest(CARDS); if (!c) return;
    if (!c.__mg){ c.__mg = 1; c.classList.add('mg'); if (getComputedStyle(c).position === 'static') c.style.position = 'relative'; var g = document.createElement('span'); g.className = 'mg-glow'; g.setAttribute('aria-hidden', 'true'); c.appendChild(g); }
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive:true });

  /* magnetic + shine */
  function mag(b){
    if (b.__mag) return; b.__mag = 1; b.classList.add('mgb');
    var s = document.createElement('span'); s.className = 'mg-shine'; s.setAttribute('aria-hidden', 'true'); b.appendChild(s);
    if (!fine) return;
    b.addEventListener('pointermove', function(e){ var r = b.getBoundingClientRect();
      b.style.translate = ((e.clientX - r.left - r.width / 2) * .18) + 'px ' + ((e.clientY - r.top - r.height / 2) * .28) + 'px'; });
    b.addEventListener('pointerleave', function(){ b.style.translate = ''; });
  }
  document.querySelectorAll('.btn-lg,.btn-p:not(.btn-sm)').forEach(mag);

  /* ripple */
  document.addEventListener('pointerdown', function(e){
    var b = e.target.closest && e.target.closest('.btn'); if (!b) return;
    var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, s = document.createElement('span');
    s.className = 'mg-rip'; s.style.width = s.style.height = d + 'px';
    s.style.left = (e.clientX - r.left - d / 2) + 'px'; s.style.top = (e.clientY - r.top - d / 2) + 'px';
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.style.overflow = 'hidden'; b.appendChild(s); setTimeout(function(){ s.remove(); }, 650);
  });

  /* headline word reveal */
  if (document.documentElement.classList.contains('js-reveal') || 'IntersectionObserver' in window){
    var i = 0;
    function wrap(node){
      Array.prototype.slice.call(node.childNodes).forEach(function(n){
        if (n.nodeType === 3){
          var f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function(w){
            if (!w) return;
            if (/^\s+$/.test(w)){ f.appendChild(document.createTextNode(w)); return; }
            var s = document.createElement('span'); s.className = 'mg-w'; s.style.setProperty('--i', i++); s.textContent = w; f.appendChild(s);
          });
          n.parentNode.replaceChild(f, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') wrap(n);
      });
    }
    document.querySelectorAll('.head.rv h2, .band.rv h2').forEach(function(h){ i = 0; wrap(h); h.classList.add('mg-words'); });
  }
})();
