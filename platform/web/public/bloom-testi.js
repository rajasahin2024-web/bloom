/* ═══ BLOOM — homepage scroll-driven testimonials (CMS: testimonials) ═══ */
(function(){
  var sec = document.querySelector('.tst'); if (!sec || typeof cms !== 'function') return;
  var esc = typeof cmsEsc === 'function' ? cmsEsc : function(s){ return String(s); };
  var T = (cms().testimonials || []).filter(function(t){ return t.status === 'published'; });
  if (!T.length){ sec.remove(); return; }
  var COL = ['#3899d4','#7a5cd6','#ef6a5a','#f0a13a','#3d8a73','#2f6b3a'];
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stage = sec.querySelector('.tst-stage');
  stage.innerHTML = T.map(function(t, i){
    var ini = t.name.split(' ').map(function(w){ return w[0]; }).join('').slice(0, 2);
    var words = esc(t.quote).split(/\s+/).map(function(w){ return '<span class="w">' + w + '</span>'; }).join(' ');
    return '<article class="tst-c" style="z-index:' + (i + 1) + '"><span class="out"><i class="fa-solid fa-plane-departure"></i>' + esc(t.outcome) + '</span><div class="qm">“</div><blockquote>' + words + '</blockquote>'
      + '<div class="who"><div class="av" style="background:' + COL[i % COL.length] + '">' + ini + '<image-slot id="tst-' + esc(t.id) + '" shape="circle" placeholder=""></image-slot></div><div class="nm"><b>' + esc(t.name) + '</b><span>' + esc(t.from) + '</span><div class="ver"><i class="fa-solid fa-circle-check"></i>Verified test result</div></div>'
      + '<div class="jp"><s>' + (+t.start).toFixed(1) + '</s><i class="fa-solid fa-arrow-right" style="font-size:11px;color:var(--ink-4)"></i><b>' + (+t.end).toFixed(1) + '</b></div></div></article>';
  }).join('');
  var cards = [].slice.call(stage.children), dots = sec.querySelector('.tst-dots'), band = sec.querySelector('.tst-band'), fr = sec.querySelector('.tst-meter .fr'), lad = sec.querySelector('.tst-ladder');
  dots.innerHTML = T.map(function(){ return '<i></i>'; }).join('');
  lad.innerHTML = [4,4.5,5,5.5,6,6.5,7,7.5,8,8.5,9].map(function(b, i){ return '<i data-b="' + b + '" style="height:' + (14 + i * 8.6) + '%"></i>'; }).join('');
  var wordsOf = cards.map(function(c){ return [].slice.call(c.querySelectorAll('.w')); });
  var N = T.length;
  function size(){ if (innerWidth <= 900){ sec.style.height = ''; return; } sec.style.height = (innerHeight * (N * .75 + 1)) + 'px'; upd(); }
  function upd(){
    if (innerWidth <= 900) return;
    var r = sec.getBoundingClientRect(), span = sec.offsetHeight - innerHeight, p = span > 0 ? Math.max(0, Math.min(1, -r.top / span)) : 0;
    var f = p * N, idx = Math.min(N - 1, Math.floor(f)), loc = Math.min(1, f - idx);
    cards.forEach(function(c, i){
      var d = i - idx;
      if (d > 0){ var k = d === 1 ? Math.max(0, (loc - .72) / .28) : 0; c.style.opacity = k ? 1 : 0; c.style.transform = 'translateY(' + (1 - k) * 110 + '%) rotate(' + (1 - k) * 6 + 'deg)'; }
      else if (d === 0){ var o = loc > .72 ? (loc - .72) / .28 : 0; c.style.opacity = 1; c.style.transform = 'translateY(' + (-o * 26) + 'px) scale(' + (1 - o * .06) + ')'; c.style.filter = 'brightness(' + (1 - o * .06) + ')'; }
      else { var q = Math.min(3, -d); c.style.opacity = q > 2 ? 0 : 1; c.style.transform = 'translateY(' + (-26 - q * 20) + 'px) scale(' + (.94 - q * .04) + ')'; c.style.filter = 'brightness(' + (.92 - q * .05) + ')'; }
    });
    var ws = wordsOf[idx], lit = RM ? ws.length : Math.ceil(ws.length * Math.min(1, loc / .6));
    ws.forEach(function(w, k){ w.classList.toggle('lit', k < lit); });
    wordsOf.forEach(function(arr, i){ if (i < idx) arr.forEach(function(w){ w.classList.add('lit'); }); });
    var t = T[idx], bp = Math.min(1, loc / .6), v = Math.round((t.start + (t.end - t.start) * bp) * 2) / 2;
    band.textContent = v.toFixed(1);
    fr.innerHTML = 'from ' + (+t.start).toFixed(1) + ' → <b>' + (+t.end).toFixed(1) + '</b> · ' + esc(t.name.split(' ')[0]);
    [].forEach.call(lad.children, function(b){ var bv = +b.dataset.b; b.classList.toggle('on', bv <= v && bv !== v); b.classList.toggle('top', bv === v); });
    [].forEach.call(dots.children, function(d, i){ d.className = i === idx ? 'on' : i < idx ? 'done' : ''; });
  }
  addEventListener('scroll', upd, { passive:true }); addEventListener('resize', size); size(); setTimeout(size, 500);
})();
