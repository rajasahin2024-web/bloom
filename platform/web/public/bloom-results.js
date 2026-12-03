/* ═══ BLOOM — results page magic ═══ */
(function(){
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(s, r){ return (r || document).querySelector(s); }, $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ── confetti ── */
  function confetti(x, y, n){
    if (RM) return;
    var C = ['#5da35f','#a3d199','#f0a13a','#ef6a5a','#3899d4','#fde9cb'];
    for (var i = 0; i < (n || 60); i++){
      var p = document.createElement('i'); p.className = 'cf';
      var a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 260;
      p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.background = C[i % C.length];
      p.style.setProperty('--x', Math.cos(a) * v + 'px'); p.style.setProperty('--y', (Math.sin(a) * v + 220) + 'px'); p.style.setProperty('--r', (Math.random() * 900 - 450) + 'deg');
      p.style.animationDuration = (1.1 + Math.random() * .8) + 's';
      document.body.appendChild(p); setTimeout(function(el){ return function(){ el.remove(); }; }(p), 2000);
    }
  }

  /* ── split-flap departure board ── */
  var board = $('#fbRows');
  if (board){
    var CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.>· ';
    var W = [13, 11, 7, 8, 11, 10];
    var POOL = [
      ['PRIYA SHARMA','DELHI','6.0>7.5','IELTS','MANCHESTER','BOARDED'],['LI CHEN','SHANGHAI','6.5>7.5','IELTS','SYDNEY','BOARDED'],
      ['AISHA KHAN','LAHORE','6.0>7.5','IELTS','NHS · UK','REGISTERED'],['NGUYEN TRAN','HANOI','6.0>7.0','IELTS','DELFT','OFFER'],
      ['YUSUF DEMIR','ISTANBUL','5.5>7.0','IELTS GT','TORONTO','PR GRANTED'],['FATIMA AHMED','DHAKA','4.5>7.0','IELTS','LONDON','BOARDED'],
      ['DR S HADDAD','CAIRO','OET B','OET','GMC · UK','REGISTERED'],['RAHUL VERMA','PUNE','6.0>7.0','IELTS','DUBLIN','OFFER'],
      ['MEI WONG','SHANGHAI','58>79','PTE','MELBOURNE','VISA OK'],['OMAR FAROOQ','KARACHI','7.0','IELTS','TORONTO','ARRIVED'],
      ['LINH PHAM','HO CHI MINH','5.5>6.5','IELTS','AUCKLAND','OFFER'],['ANA REYES','MANILA','OET B','OET','NMC · UK','REGISTERED'],
      ['KARAN MEHTA','NAGPUR','88>104','TOEFL','BOSTON','BOARDED'],['SARA NASSER','MUSCAT','6.5>7.5','IELTS','MILAN','BOARDED']];
    var rows = [], pi = 0;
    var pad = function(s, n){ s = String(s).toUpperCase(); return (s + new Array(n + 1).join(' ')).slice(0, n); };
    function mkRow(){ var r = document.createElement('div'); r.className = 'fb-row';
      r.innerHTML = W.map(function(n, i){ return '<div class="fb-cell' + (i === 2 ? ' up' : i === 5 ? ' st' : '') + '">' + new Array(n + 1).join('<span class="fb-ch"> </span>') + '</div>'; }).join('');
      board.appendChild(r); return r; }
    function setRow(r, data){
      $$('.fb-cell', r).forEach(function(cell, ci){
        var target = pad(data[ci], W[ci]);
        $$('.fb-ch', cell).forEach(function(ch, k){
          var t = target[k]; if (ch.textContent === t) return;
          if (RM){ ch.textContent = t; return; }
          var spins = 3 + Math.floor(Math.random() * 7) + k % 4, s = 0;
          (function tick(){ ch.classList.remove('fl'); void ch.offsetWidth; ch.classList.add('fl');
            ch.textContent = ++s >= spins ? t : CH[Math.floor(Math.random() * CH.length)];
            if (s < spins) setTimeout(tick, 70); })();
        });
      });
    }
    for (var i = 0; i < 6; i++){ rows.push(mkRow()); }
    var fbEl = board.closest('.fb'), th = fbEl.querySelector('.fb-th');
    function fitBoard(){
      var cs = getComputedStyle(fbEl), avail = fbEl.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2, f = 13;
      fbEl.style.setProperty('--fbf', f + 'px');
      while (f > 8 && th.scrollWidth > avail){ f -= .25; fbEl.style.setProperty('--fbf', f + 'px'); }
    }
    fitBoard();
    if ('ResizeObserver' in window) new ResizeObserver(fitBoard).observe(fbEl); else addEventListener('resize', fitBoard);
    rows.forEach(function(r, i){ setTimeout(function(){ setRow(r, POOL[pi++ % POOL.length]); }, 300 + i * 260); });
    var ri = 0;
    setInterval(function(){ if (document.visibilityState !== 'visible') return; setRow(rows[ri++ % rows.length], POOL[pi++ % POOL.length]); }, 3200);
    var clk = $('#fbClock');
    if (clk) setInterval(function(){ clk.textContent = new Date().toLocaleTimeString('en-GB', { hour:'2-digit', minute:'2-digit', second:'2-digit' }); }, 1000);
  }

  /* ── sealed results ── */
  var STORY = {
    'Priya Sharma':{ from:'6.0', dest:'Manchester MSc', tease:'Sat IELTS twice. Writing stuck at 6.0 both times. Then her teacher spotted one pattern in her very first essay…',
      turn:'Her position drifted in every body paragraph. One structural fix in one essay — and Writing went from 6.0 to 7.0.' },
    'Li Chen':{ from:'6.5', dest:'UNSW Engineering', tease:'Understood every reading passage perfectly — and still never finished the paper. The problem was not his English…',
      turn:'He was reading, not locating. Skim-and-scan drills cut his time per passage from 24 to 17 minutes. Reading: 7.5.' },
    'Yusuf Demir':{ from:'5.5', dest:'Canada PR', tease:'Three attempts at self-study, no teacher, no plan, and a visa deadline. What changed was not the material…',
      turn:'He stopped deciding what to study each morning. 34 days on the plan without a break — mock scores rose every fortnight.' },
    'Aisha Khan':{ from:'6.0', dest:'NHS registration', tease:'Needed 7.0 in every band to work as a nurse in the UK. Speaking failed her twice — always at the same moment…',
      turn:'She was stopping at seventy seconds in Part 2. Four extension techniques later, Speaking came back at 7.5.' } };
  var certs = $$('.certs .cert');
  var opened = 0, total = certs.length;
  var prog = $('#rzProg');
  function updProg(){ if (!prog) return;
    prog.querySelector('b').textContent = opened + ' of ' + total;
    prog.querySelector('.bar i').style.width = (opened / total * 100) + '%';
    prog.querySelector('small').innerHTML = opened === total ? '<i class="fa-solid fa-unlock" style="color:var(--leaf-300);margin-right:6px"></i>All unlocked — <a href="login.html?mode=signup" style="color:var(--amber);font-weight:700">yours is next</a>' : opened ? 'Keep going — ' + (total - opened) + ' still sealed' : 'Every result hides a turning point'; }
  if (certs.length){
    var host = certs[0].parentElement; host.classList.add('sealed');
    certs.forEach(function(c, idx){
      var nm = ($('.cert-nm', c) || {}).textContent || '', st = STORY[nm] || { from:'—', dest:'', tease:'One change made the difference.', turn:'' };
      var score = ($('.cert-score', c) || {}).textContent || '';
      var org = ($('.cert-org', c) || {}).textContent || '';
      var wrap = document.createElement('div'); wrap.className = 'rs-wrap rv in';
      var flip = document.createElement('div'); flip.className = 'rs'; flip.tabIndex = 0; flip.setAttribute('role', 'button'); flip.setAttribute('aria-label', 'Reveal the result for ' + nm);
      flip.innerHTML = '<div class="rs-front" style="--g:' + (idx * 1.1) + 's"><div class="rs-seal"><i class="fa-solid fa-seedling"></i></div><div class="who">'
        + '<div class="k">' + org.split('·')[0].trim() + ' · sealed result</div><h4>' + nm + '</h4><div class="tease">' + st.tease + '</div>'
        + '<div class="from"><span>Started at</span><b>' + st.from + '</b><i class="fa-solid fa-arrow-right"></i><span class="rq">?</span></div></div>'
        + '<div class="tap"><i class="fa-solid fa-envelope-open-text"></i> Open the result</div></div>';
      c.classList.remove('rv'); c.classList.add('rs-back');
      if (st.turn){ var t = document.createElement('div'); t.className = 'turn'; t.innerHTML = '<b>The turning point</b>' + st.turn + (st.dest ? ' <span style="font-weight:700;color:var(--leaf-700)">→ ' + st.dest + '</span>' : ''); c.appendChild(t); }
      c.parentNode.insertBefore(wrap, c); wrap.appendChild(flip); flip.appendChild(c);
      c.dataset.final = score;
      function open(){
        if (flip.classList.contains('open')) return;
        flip.classList.add('open'); opened++; updProg();
        var sc = $('.cert-score', c), from = parseFloat(st.from) || 0, to = parseFloat(score) || 0, t0 = null;
        if (sc && from && !RM){ sc.textContent = from.toFixed(1);
          setTimeout(function(){ requestAnimationFrame(function f(t){ if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1100), v = from + (to - from) * (1 - Math.pow(1 - k, 3));
            sc.textContent = (Math.round(v * 2) / 2).toFixed(1); if (k < 1) requestAnimationFrame(f); else sc.textContent = score; }); }, 500); }
        $$('.cert-body .r b', c).forEach(function(b, i){ var v = b.textContent; if (!/^\d/.test(v) || RM) return; b.textContent = '·'; setTimeout(function(){ b.textContent = v; b.style.color = 'var(--leaf-700)'; }, 900 + i * 160); });
        setTimeout(function(){ var r = flip.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height * .3, opened === total ? 140 : 60); }, 650);
      }
      flip.addEventListener('click', open);
      flip.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(); } });
    });
    updProg();
  }

  /* ── odometer stats ── */
  $$('.odo-src').forEach(function(el){
    var txt = el.textContent.trim(); el.textContent = '';
    var odo = document.createElement('span'); odo.className = 'odo'; odo.setAttribute('aria-label', txt);
    txt.split('').forEach(function(ch, i){
      if (!/\d/.test(ch)){ var s = document.createElement('span'); s.textContent = ch; odo.appendChild(s); return; }
      var dg = document.createElement('span'); dg.className = 'dg'; dg.style.setProperty('--i', i);
      var html = ''; for (var k = 0; k <= 20 + +ch; k++) html += '<span>' + (k % 10) + '</span>';
      dg.innerHTML = html; dg.dataset.to = 20 + +ch; odo.appendChild(dg);
    });
    el.appendChild(odo);
    var go = function(){ $$('.dg', odo).forEach(function(d){ d.style.transform = 'translateY(-' + d.dataset.to + 'em)'; }); };
    if (RM || !('IntersectionObserver' in window)) go();
    else { var io = new IntersectionObserver(function(e){ if (e[0].isIntersecting){ go(); io.disconnect(); } }, { threshold:.5 }); io.observe(el); }
  });

  /* ── guess the band ── */
  var gb = $('#gb');
  if (gb){
    var R = [
      { q:'Nowadays, many people <mark class="bad">thinks</mark> that technology <mark class="bad">are</mark> making our lives <mark class="bad">more easier</mark> than before.', a:'5.5',
        why:'The meaning is clear, but three basic errors in one sentence — two agreement mistakes and a double comparative. At Band 5–5.5, errors are frequent but rarely stop the reader understanding.' },
      { q:'<mark class="good">Although</mark> remote work offers flexibility, it can <mark class="good">blur the boundary</mark> between professional and personal life, <mark class="good">which</mark> some employees find difficult to manage.', a:'7.5',
        why:'A complex sentence fully under control: a concessive opener, a precise collocation and a relative clause, with no errors. That is exactly what “a wide range of structures, the majority error-free” describes.' },
      { q:'In my opinion, the government should spend money on public transport because it is <mark class="bad">good for people</mark> and it is <mark class="bad">also good</mark> for the environment.', a:'6.0',
        why:'Error-free — so why only 6.0? The vocabulary is general and repeated (“good… also good”). Accurate but simple language caps Lexical Resource at around 6. One precise phrase would lift it.' } ];
    var OPTS = ['5.5','6.0','6.5','7.5'], ri2 = 0, right = 0, res = [];
    function paint(){
      var r = R[ri2]; gb.classList.remove('done');
      gb.innerHTML = '<div class="gb-card"><div class="k"><span>Round ' + (ri2 + 1) + ' of ' + R.length + ' · one sentence from a real script</span><span class="gb-dots">' + R.map(function(_, i){ return '<i class="' + (i < res.length ? (res[i] ? 'ok' : 'no') : i === ri2 ? 'on' : '') + '"></i>'; }).join('') + '</span></div>'
        + '<div class="gb-q">“' + r.q + '”</div><div style="font-size:12.5px;color:var(--ink-3);font-weight:700;margin-bottom:10px">What band does this sentence show?</div>'
        + '<div class="gb-opts">' + OPTS.map(function(o){ return '<button type="button" data-o="' + o + '">' + o + '</button>'; }).join('') + '</div></div>'
        + '<div class="gb-why"><div class="k">The examiner’s verdict</div><div class="locked"><div><i class="fa-solid fa-lock"></i><div style="margin-top:12px">Make your guess to unlock the explanation</div></div></div></div>';
    }
    gb.addEventListener('click', function(e){
      var b = e.target.closest('[data-o]'), nx = e.target.closest('[data-next]');
      if (nx){ ri2++; if (ri2 < R.length) paint(); else finish(); return; }
      if (!b || b.disabled) return;
      var r = R[ri2], ok = b.dataset.o === r.a; res.push(ok); if (ok) right++;
      gb.classList.add('done');
      $$('[data-o]', gb).forEach(function(x){ x.disabled = true; if (x.dataset.o === r.a) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      $('.gb-dots', gb).children[ri2].className = ok ? 'ok' : 'no';
      $('.gb-why', gb).innerHTML = '<div class="k">The examiner’s verdict</div><div class="ans"><b class="big">' + r.a + '</b><div style="font-weight:800;color:' + (ok ? 'var(--leaf-300)' : 'var(--amber)') + ';margin-top:6px">' + (ok ? 'Spot on — that is examiner thinking.' : 'Not quite — you said ' + b.dataset.o + '.') + '</div><p>' + r.why + '</p></div>'
        + '<div class="nx"><button type="button" class="btn btn-white" data-next>' + (ri2 < R.length - 1 ? 'Next sentence <i class="fa-solid fa-arrow-right"></i>' : 'See my score <i class="fa-solid fa-flag-checkered"></i>') + '</button></div>';
      if (ok){ var rc = b.getBoundingClientRect(); confetti(rc.left + rc.width / 2, rc.top, 36); }
    });
    function finish(){
      var msg = right === 3 ? 'Examiner-level. Now let’s see what <em>your</em> writing scores.' : right === 2 ? 'Sharp eye. Most candidates get one of these.' : 'Harder than it looks — which is exactly why marked feedback matters.';
      gb.innerHTML = '<div class="gb-card" style="grid-column:1/-1;text-align:center;padding:44px 28px"><div class="k" style="justify-content:center">Your score</div>'
        + '<div style="font-family:var(--display);font-size:76px;font-weight:800;letter-spacing:-3px;color:var(--leaf-700);line-height:1;margin:14px 0">' + right + '<span style="color:var(--ink-4);font-size:40px">/3</span></div>'
        + '<h3 style="font-size:22px;max-width:520px;margin:0 auto">' + msg + '</h3>'
        + '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:24px"><a class="btn btn-p btn-lg" href="login.html?mode=signup"><i class="fa-solid fa-seedling"></i> Get my real band — free</a><button type="button" class="btn btn-ghost btn-lg" id="gbAgain">Play again</button></div></div>';
      if (right >= 2){ var r = gb.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + 120, 120); }
      $('#gbAgain').onclick = function(){ ri2 = 0; right = 0; res = []; paint(); };
    }
    paint();
  }

  /* ── testimonial bands scramble in ── */
  var tl = $('#tList');
  if (tl && !RM && 'IntersectionObserver' in window){
    var io2 = new IntersectionObserver(function(es){ es.forEach(function(e){ if (!e.isIntersecting) return; io2.unobserve(e.target);
      var b = $('.jump .b', e.target); if (!b) return; var v = b.textContent, n = 0; b.classList.add('scr');
      var iv = setInterval(function(){ b.textContent = (4 + Math.random() * 5).toFixed(1); if (++n > 14){ clearInterval(iv); b.textContent = v; b.classList.remove('scr'); } }, 60); }); }, { threshold:.6 });
    setTimeout(function(){ $$('.tcard', tl).forEach(function(c){ io2.observe(c); }); }, 100);
  }
})();
