/* ═══ BLOOM — animated page heroes + homepage course rail ═══ */
(function(){
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(s, r){ return (r || document).querySelector(s); }, $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var C = typeof cms === 'function' ? cms() : {};
  var esc = typeof cmsEsc === 'function' ? cmsEsc : function(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); };
  var FX = {};
  var TONES = ['linear-gradient(150deg,#2f6b3a,#14351d)','linear-gradient(150deg,#2b7fb0,#164a6b)','linear-gradient(150deg,#c9781a,#7a4508)','linear-gradient(150deg,#c4513f,#6e2318)','linear-gradient(150deg,#6a4fc4,#33246e)','linear-gradient(150deg,#3d8a73,#173f33)'];
  var ICON = function(n){ n = (n || '').toLowerCase(); return /oet|medic/.test(n) ? 'fa-stethoscope' : /toefl/.test(n) ? 'fa-building-columns' : /pte/.test(n) ? 'fa-laptop' : /general|spoken/.test(n) ? 'fa-comments' : /duolingo/.test(n) ? 'fa-mobile-screen' : 'fa-seedling'; };
  function every(ms, fn, host){ setInterval(function(){ if (document.visibilityState !== 'visible') return; if (host && host.__off) return; fn(); }, ms); }
  function swap(el, html){ if (!el) return; el.classList.add('out'); setTimeout(function(){ el.innerHTML = html; el.classList.remove('out'); }, 330); }

  /* ── shared hero shell: stars + parallax ── */
  $$('.pgx').forEach(function(hx){
    if ('IntersectionObserver' in window) new IntersectionObserver(function(e){ hx.__off = !e[0].isIntersecting; }).observe(hx);
    var cv = $('canvas', hx), cx = cv && cv.getContext('2d'), st = [], W, H, mx = -999, my = -999;
    function size(){ var r = hx.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
      st = []; for (var i = 0, n = Math.round(W * H / 9500); i < n; i++) st.push({ x:Math.random() * W, y:Math.random() * H, r:Math.random() * 1.5 + .3, v:Math.random() * .22 + .05, t:Math.random() * 6.3, g:Math.random() < .12 }); }
    function draw(){ if (!hx.__off && document.visibilityState === 'visible'){ cx.clearRect(0, 0, W, H);
      st.forEach(function(s){ s.y -= s.v; s.t += .03; if (s.y < -4){ s.y = H + 4; s.x = Math.random() * W; }
        var dx = s.x - mx, dy = s.y - my, dd = dx * dx + dy * dy; if (dd < 12000){ var f = (12000 - dd) / 12000 * 1.3, q = Math.sqrt(dd + 1); s.x += dx / q * f; s.y += dy / q * f; }
        cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.283); cx.fillStyle = (s.g ? 'rgba(240,161,58,' : 'rgba(201,229,190,') + (.35 + Math.sin(s.t) * .3) + ')'; cx.fill(); }); }
      requestAnimationFrame(draw); }
    if (cx && !RM){ size(); addEventListener('resize', size); requestAnimationFrame(draw); }
    hx.addEventListener('pointermove', function(e){ var r = hx.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; if (RM) return;
      var px = mx / r.width - .5, py = my / r.height - .5;
      $$('.gx', hx).forEach(function(c, i){ var d = .5 + (i % 3) * .45; c.style.transform = 'translate3d(' + (-px * d * 34) + 'px,' + (-py * d * 26) + 'px,0) rotateY(' + (px * d * 8) + 'deg) rotateX(' + (-py * d * 6) + 'deg)'; }); });
    hx.addEventListener('pointerleave', function(){ mx = my = -999; $$('.gx', hx).forEach(function(c){ c.style.transition = 'transform .8s cubic-bezier(.2,.9,.3,1)'; c.style.transform = ''; setTimeout(function(){ c.style.transition = ''; }, 800); }); });
    $$('[data-to]', hx).forEach(function(el){ var to = parseFloat(el.dataset.to), dec = (el.dataset.to.split('.')[1] || '').length, suf = el.dataset.suf || '', pre = el.dataset.pre || '', t0;
      if (RM){ el.textContent = pre + to + suf; return; }
      setTimeout(function(){ requestAnimationFrame(function f(t){ t0 = t0 || t; var k = Math.min(1, (t - t0) / 1700), e = 1 - Math.pow(1 - k, 4); el.textContent = pre + (to * e).toFixed(dec) + suf; if (k < 1) requestAnimationFrame(f); }); }, 400); });
    setTimeout(function(){ var stage = $('.pgx-stage', hx); if (stage && FX[stage.dataset.fx]) FX[stage.dataset.fx](stage, hx); }, 0);
  });

  /* ── EXAMS ── */
  FX.exams = function(s, hx){
    var E = [
      { n:'IELTS', v:'7.5', p:.83, sk:[['Listening','8.0',89],['Reading','7.5',83],['Writing','7.0',78],['Speaking','7.0',78]], sc:'Band 0–9 · in half bands', c:'C1' },
      { n:'TOEFL', v:'102', p:.85, sk:[['Reading','27',90],['Listening','26',87],['Speaking','24',80],['Writing','25',83]], sc:'Score 0–120 · four sections of 30', c:'C1' },
      { n:'PTE', v:'79', p:.88, sk:[['Speaking','82',91],['Writing','78',87],['Reading','76',84],['Listening','80',89]], sc:'Score 10–90 · computer-marked in 48h', c:'C1' },
      { n:'OET', v:'B', p:.72, sk:[['Listening','380',76],['Reading','360',72],['Writing','350',70],['Speaking','390',78]], sc:'Grade A–E · 350+ for UK registration', c:'B2' },
      { n:'Duolingo', v:'135', p:.84, sk:[['Literacy','140',88],['Comprehension','135',84],['Conversation','125',78],['Production','120',75]], sc:'Score 10–160 · results in 48h', c:'C1' } ];
    s.innerHTML = '<div class="gx dk ex-gauge"><div class="ex-tabs">' + E.map(function(e, i){ return '<span class="' + (i ? '' : 'on') + '">' + e.n + '</span>'; }).join('') + '</div>'
      + '<div class="ex-dial"><div class="ctr"><svg viewBox="0 0 160 160"><defs><linearGradient id="exG" x1="0" x2="1"><stop offset="0" stop-color="#f0a13a"/><stop offset="1" stop-color="#7fba7c"/></linearGradient></defs><circle class="bg" cx="80" cy="80" r="70"/><circle class="fg" cx="80" cy="80" r="70" style="stroke-dashoffset:440"/></svg><b class="gx-swap" id="exV">—</b></div>'
      + '<div class="ex-sk gx-swap" id="exSk"></div></div><div class="ex-scale gx-swap" id="exSc"></div></div>'
      + '<div class="gx ex-timer"><div class="gx-k">Reading · Passage 3</div><div class="gx-big" id="exT">60:00</div><div style="font-size:11px;color:var(--ink-3);margin-top:4px">Questions 27–40</div></div>'
      + '<div class="gx ex-sheet"><div class="gx-row"><div class="gx-k" style="flex:1">Answer sheet</div><span class="gx-pill" id="exScore">0/8</span></div><div class="ex-bub">'
        + [1,2,3,4,5,6,7,8].map(function(q){ return '<span>' + q + '</span><i></i><i></i><i></i><i></i>'; }).join('') + '</div></div>'
      + '<div class="gx ex-cefr"><div class="gx-k">CEFR level</div><div class="gx-t" id="exC">C1 · Advanced</div><div class="ld">' + [18,30,42,56,70,86].map(function(h){ return '<i style="height:' + h + '%"></i>'; }).join('') + '</div><div class="lbs"><span>A1</span><span>A2</span><span>B1</span><span>B2</span><span>C1</span><span>C2</span></div></div>';
    var i = 0, fg = $('.fg', s);
    function show(){ var e = E[i];
      $$('.ex-tabs span', s).forEach(function(t, k){ t.classList.toggle('on', k === i); });
      fg.style.strokeDashoffset = 440 * (1 - e.p); swap($('#exV', s), e.v);
      swap($('#exSk', s), e.sk.map(function(k){ return '<div><div class="lb"><span>' + k[0] + '</span><span style="font-family:var(--mono)">' + k[1] + '</span></div><div class="gx-bar"><i style="width:0;background:linear-gradient(90deg,var(--leaf-500),var(--amber))" data-w="' + k[2] + '"></i></div></div>'; }).join(''));
      setTimeout(function(){ $$('#exSk i', s).forEach(function(b){ b.style.width = b.dataset.w + '%'; }); }, 420);
      swap($('#exSc', s), e.sc);
      var lv = ['A1','A2','B1','B2','C1','C2'].indexOf(e.c); $$('.ld i', s).forEach(function(b, k){ b.classList.toggle('on', k <= lv); });
      $('#exC', s).textContent = e.c + ' · ' + (e.c === 'C1' ? 'Advanced' : 'Upper-intermediate'); }
    setTimeout(show, 600); every(3400, function(){ i = (i + 1) % E.length; show(); }, hx);
    var sec = 3600; every(1000, function(){ sec = sec > 0 ? sec - 7 : 3600; $('#exT', s).textContent = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }, hx);
    var rows = $$('.ex-bub', s)[0], q = 0, ok = 0;
    every(700, function(){ var cells = $$('i', rows); if (q >= 8){ cells.forEach(function(c){ c.classList.remove('f'); }); q = 0; ok = 0; $('#exScore', s).textContent = '0/8'; return; }
      var pick = Math.floor(Math.random() * 4); cells[q * 4 + pick].classList.add('f'); if (Math.random() > .15) ok++; q++; $('#exScore', s).textContent = ok + '/8'; }, hx);
  };

  /* ── COURSES ── */
  FX.courses = function(s, hx){
    var L = (C.courses || []).filter(function(c){ return c.status === 'published'; }); if (!L.length) return;
    s.innerHTML = '<div class="co-deck">' + L.map(function(c, i){ return '<div class="co-card" style="background:' + TONES[i % TONES.length] + '"><div class="ic"><i class="fa-solid ' + ICON(c.name) + '"></i></div><h4>' + esc(c.name) + '</h4><p>' + esc(c.blurb) + '</p><div class="mt"><span>' + esc(c.level) + '</span><span>' + c.weeks + ' weeks</span><span>' + esc(c.tier) + '</span></div></div>'; }).join('') + '</div>'
      + '<div class="gx co-seats"><div class="gx-k">Autumn cohort · seats</div><div class="gx-row" style="margin-top:4px"><b class="gx-big" style="font-size:28px" id="coLeft">7</b><span style="font-size:11px;color:var(--ink-3)">of 16 left</span></div><div class="dots">' + new Array(17).join('<i></i>') + '</div></div>'
      + '<div class="gx co-cal"><div class="gx-k">Next intake starts in</div><div class="gx-row"><b class="gx-big" data-to="12">0</b><div style="font-size:12px;color:var(--ink-3);line-height:1.4">days<br><b style="color:var(--ink)">Placement test free</b></div></div></div>'
      + '<div class="gx co-price"><div class="gx-k">One-to-one tutoring</div><div class="gx-big gx-swap" id="coP">' + (typeof pkgMoney === 'function' ? pkgMoney(29) : '€29') + '</div><div style="font-size:11px;color:var(--ink-3)">per class, built your way</div></div>';
    var cards = $$('.co-card', s), top = 0, seats = $$('.co-seats .dots i', s), left = 7;
    function lay(){ cards.forEach(function(c, i){ var k = (i - top + cards.length) % cards.length;
      var slide = k === cards.length - 1 && cards.length > 4; c.style.zIndex = 10 - k; c.style.opacity = slide || k > 3 ? 0 : 1; c.style.filter = 'brightness(' + (1 - k * .12) + ')'; c.style.transform = slide ? 'translate(-30%,40px) rotate(-10deg) scale(.9)' : 'translate(' + k * 22 + 'px,' + k * -18 + 'px) scale(' + (1 - k * .06) + ') rotate(' + k * 2.5 + 'deg)';}); }
    function seat(){ seats.forEach(function(d, i){ d.classList.toggle('free', i >= 16 - left); }); $('#coLeft', s).textContent = left; }
    lay(); seat();
    every(2800, function(){ top = (top + 1) % cards.length; lay(); }, hx);
    every(3600, function(){ if (left <= 3) left = 8; left--; seat(); var d = seats[15 - left]; if (d){ d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop'); } }, hx);
    if (typeof pkgCfg === 'function'){ var P = pkgCfg(), ex = Object.keys(P.exams).filter(function(k){ return P.exams[k].on; }), pi = 0;
      every(3000, function(){ var e = P.exams[ex[pi++ % ex.length]], m = Math.min.apply(null, P.levels.map(function(l){ return l.mult; })), d = Math.max.apply(null, [0].concat(P.packs.map(function(p){ return p.disc; })));
        swap($('#coP', s), pkgMoney(Math.round(e.rate * m * (1 - d / 100))) + ' <span style="font-size:13px;color:var(--ink-4);letter-spacing:0">' + e.name + '</span>'); }, hx); }
  };

  /* ── STUDY ABROAD ── */
  FX.abroad = function(s, hx){
    var D = [['MAN','UNITED KINGDOM','Manchester','-12deg','#2f6b3a',[30,20]],['YYZ','CANADA','Toronto','9deg','#c4513f',[120,40]],['SYD','AUSTRALIA','Sydney','-6deg','#2b7fb0',[48,130]],
      ['MXP','ITALY','Milan','14deg','#6a4fc4',[128,150]],['DUB','IRELAND','Dublin','-18deg','#3d8a73',[40,220]],['AMS','NETHERLANDS','Delft','8deg','#c9781a',[120,230]]];
    var map = '<svg class="ab-map" viewBox="0 0 600 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
      + [['M430 330 Q330 120 210 140'],['M430 330 Q250 60 80 180'],['M430 330 Q540 380 560 470'],['M430 330 Q350 200 260 200']].map(function(p, i){ return '<path class="rt" id="abR' + i + '" d="' + p[0] + '"/>'; }).join('')
      + [[430,330,'IXU'],[210,140,'MAN'],[80,180,'YYZ'],[560,470,'SYD'],[260,200,'MXP']].map(function(c){ return '<circle class="city" cx="' + c[0] + '" cy="' + c[1] + '" r="3"/><circle class="ping" cx="' + c[0] + '" cy="' + c[1] + '" r="3"/><text x="' + (c[0] + 8) + '" y="' + (c[1] - 8) + '">' + c[2] + '</text>'; }).join('')
      + [0,1,2,3].map(function(i){ return '<g><path d="M9 0 L-5 -2.2 L-3 0 L-5 2.2 Z M2 0 L-2 -7 L-4 -7 L-1 0 L-4 7 L-2 7 Z" fill="#fff"/><animateMotion dur="' + (7 + i * 2) + 's" begin="-' + i * 2 + 's" repeatCount="indefinite" rotate="auto"><mpath href="#abR' + i + '"/></animateMotion></g>'; }).join('') + '</svg>';
    s.innerHTML = map + '<div class="gx ab-pass"><div class="gx-row"><i class="fa-solid fa-passport" style="color:var(--amber)"></i><div class="gx-k" style="color:var(--leaf-300)">Passport · visas</div></div><div class="pg">'
      + D.map(function(d){ return '<div class="ab-st' + (d[0] === 'MXP' || d[0] === 'AMS' ? ' sq' : '') + '" style="--r:' + d[3] + ';color:' + d[4] + ';border-color:' + d[4] + ';left:' + d[5][0] + 'px;top:' + d[5][1] + 'px"><div>' + d[1] + '<b>' + d[0] + '</b>ADMITTED</div></div>'; }).join('') + '</div></div>'
      + '<div class="gx ab-visa"><div class="gx-k">Student visa · ' + '<span id="abC">United Kingdom</span></div><div class="gx-t gx-swap" id="abU" style="margin-top:4px">MSc Data Science, Manchester</div><div class="ok"><i class="fa-solid fa-check"></i><span>Approved</span></div></div>'
      + '<div class="gx ab-tag"><div class="gx-k" style="padding-left:20px">Bag tag · Bloom student</div><div class="gx-big gx-swap" id="abT">IXU → MAN</div><div style="font-size:11px;font-weight:700;margin-top:6px">September intake</div></div>';
    var st = $$('.ab-st', s), i = 0, U = ['MSc Data Science, Manchester','MA Economics, Toronto','MEng Civil, Sydney','MSc Finance, Milan','MSc Computer Science, Dublin','MSc Engineering, Delft'];
    function stamp(){ if (i >= st.length){ st.forEach(function(x){ x.classList.remove('on'); }); i = 0; return; }
      st[i].classList.add('on'); swap($('#abU', s), U[i]); $('#abC', s).textContent = D[i][1].charAt(0) + D[i][1].slice(1).toLowerCase().replace(/ (\w)/g, function(m, c){ return ' ' + c.toUpperCase(); });
      swap($('#abT', s), 'IXU → ' + D[i][0]); i++; }
    setTimeout(stamp, 900); every(2200, stamp, hx);
  };

  /* ── MEDICAL ── */
  FX.medical = function(s, hx){
    var beat = '', x = 0; while (x < 700){ beat += (x ? ' L' : 'M') + x + ' 60 L' + (x + 40) + ' 60 L' + (x + 48) + ' 52 L' + (x + 56) + ' 60 L' + (x + 70) + ' 60 L' + (x + 76) + ' 70 L' + (x + 84) + ' 8 L' + (x + 92) + ' 96 L' + (x + 100) + ' 60 L' + (x + 118) + ' 60 L' + (x + 132) + ' 46 L' + (x + 148) + ' 60'; x += 175; }
    var grid = ''; for (var g = 0; g <= 700; g += 25) grid += 'M' + g + ' 0 V110 '; for (g = 0; g <= 110; g += 22) grid += 'M0 ' + g + ' H700 ';
    s.innerHTML = '<div class="gx dk md-mon"><div class="hd"><div><div class="gx-k">OET · clinical communication</div><div class="gx-t" style="margin-top:3px">Role-play 2 · post-operative patient</div></div><div class="bpm"><span id="mdB">72</span><small>BPM</small></div></div>'
      + '<svg class="md-ecg" viewBox="0 0 700 110" preserveAspectRatio="none"><path class="grid" d="' + grid + '"/><path d="' + beat + '"/></svg>'
      + '<div class="md-sub">' + [['Listening','A'],['Reading','B'],['Writing','B'],['Speaking','A']].map(function(k, i){ return '<div><b class="gx-swap" data-g="' + k[1] + '">–</b><span>' + k[0] + '</span></div>'; }).join('') + '</div></div>'
      + '<div class="gx md-letter"><div class="gx-k">Referral letter</div><div class="gx-t" style="margin-top:4px">Dear Dr Patel,</div>' + [92,100,84,96,70,88,54].map(function(w, i){ return '<span class="ln" style="--w:' + w + '%;--i:' + i + '"></span>'; }).join('') + '<div class="sig">— Nurse A. Khan, RN</div></div>'
      + '<div class="gx md-reg"><div class="gx-k">Registration unlocked</div><div class="gx-big gx-swap" id="mdR">GMC</div><div style="font-size:11px;color:var(--ink-3)" class="gx-swap" id="mdRs">General Medical Council · UK</div></div>';
    setTimeout(function(){ $$('[data-g]', s).forEach(function(b, i){ setTimeout(function(){ swap(b, b.dataset.g); }, i * 450); }); }, 1200);
    var R = [['GMC','General Medical Council · UK'],['NMC','Nursing & Midwifery Council · UK'],['AHPRA','Health Practitioner Agency · Australia'],['DHA','Dubai Health Authority · UAE'],['MCNZ','Medical Council · New Zealand']], ri = 0;
    every(2600, function(){ var r = R[++ri % R.length]; swap($('#mdR', s), r[0]); swap($('#mdRs', s), r[1]); }, hx);
    every(1600, function(){ $('#mdB', s).textContent = 68 + Math.floor(Math.random() * 9); }, hx);
  };

  /* ── BLOG ── */
  FX.blog = function(s, hx){
    var B = (C.blogs || []).filter(function(b){ return b.status === 'published'; }).slice(0, 4); if (!B.length) return;
    var CATI = { Strategy:'fa-chess', Reading:'fa-book-open', Speaking:'fa-microphone', Grammar:'fa-spell-check', 'Study abroad':'fa-plane', Medical:'fa-stethoscope', Listening:'fa-headphones', Writing:'fa-pen-nib' };
    var POS = [['4%','92px','-4deg'],['48%','76px','5deg'],['10%','262px','3deg'],['52%','250px','-3deg']];
    s.innerHTML = '<div class="gx bl-search"><i class="fa-solid fa-magnifying-glass s"></i><span class="q" id="blQ"></span><span class="gx-pill" id="blN">0 results</span></div>'
      + B.map(function(b, i){ return '<a class="gx bl-post" href="blog.html#' + esc(b.slug || b.id) + '" style="left:' + POS[i][0] + ';top:' + POS[i][1] + ';rotate:' + POS[i][2] + ';--d:' + (.3 + i * .2) + 's;z-index:' + (2 + i) + '"><div class="cv" style="background:' + TONES[i % TONES.length] + '"><span>' + esc(b.cat) + '</span><i class="fa-solid ' + (CATI[b.cat] || 'fa-feather') + '"></i></div><div class="bd"><b>' + esc(b.title) + '</b><small><span>' + esc(b.author) + '</span><span>' + b.read + ' min</span></small></div></a>'; }).join('')
      + '<div class="gx bl-ring"><div class="gx-k">Reading</div><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="32" stroke="var(--paper-2)"/><circle class="fg" cx="40" cy="40" r="32" style="stroke-dashoffset:201"/></svg><div class="gx-t" id="blP" style="margin-top:-52px;height:46px;font-family:var(--mono)">0%</div></div>';
    var Q = ['how to get band 7 in writing','true false not given','part 2 runs out of time','articles a an the'], CQ = ['Strategy','Reading','Speaking','Grammar'], qi = 0;
    function type(){ var q = Q[qi % Q.length], k = 0, el = $('#blQ', s);
      var iv = setInterval(function(){ el.textContent = q.slice(0, ++k); if (k >= q.length){ clearInterval(iv);
        var hit = $$('.bl-post', s).filter(function(p, i){ return B[i] && B[i].cat === CQ[qi % CQ.length]; });
        $$('.bl-post', s).forEach(function(p){ p.classList.toggle('hit', hit.indexOf(p) >= 0); });
        $('#blN', s).textContent = (hit.length || 1) + ' result' + (hit.length > 1 ? 's' : '');
        setTimeout(function(){ el.textContent = ''; qi++; type(); }, 2200); } }, 70); }
    setTimeout(type, 1000);
    var p = 0, fg = $('.bl-ring .fg', s); every(120, function(){ p = p >= 100 ? 0 : p + 1; fg.style.strokeDashoffset = 201 * (1 - p / 100); $('#blP', s).textContent = p + '%'; }, hx);
  };

  /* ── ABOUT ── */
  FX.about = function(s, hx){
    var P = [[14,70,'Muscat','2021'],[40,24,'Milan','2022'],[68,52,'Shanghai','2023'],[88,14,'Bengaluru','2025']];
    var d = 'M' + P.map(function(p){ return p[0] * 6 + ' ' + p[1] * 4; }).join(' L');
    s.innerHTML = '<svg class="ab-route" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="abtG" x1="0" x2="1"><stop offset="0" stop-color="#7fba7c"/><stop offset="1" stop-color="#f0a13a"/></linearGradient></defs><path class="ln" d="' + d + '"/><path class="lnf" id="abtL" d="' + d + '"/></svg>'
      + P.map(function(p, i){ return '<div class="abt-city" style="left:' + p[0] + '%;top:' + p[1] + '%"><div class="dot"></div><div class="lb">' + p[2] + '<small>' + p[3] + '</small></div></div>'; }).join('')
      + '<div class="abt-plane"><i class="fa-solid fa-plane"></i></div>'
      + '<div class="gx abt-card"><div class="gx-k">Where Bloom has taught</div><div class="gx-row" style="margin-top:4px"><b class="gx-big gx-swap" id="abtN">Muscat</b><span class="gx-pill" id="abtY">2021</span></div><div style="font-size:12px;color:var(--ink-3);margin-top:6px" class="gx-swap" id="abtS">The first classroom — twelve students and one whiteboard.</div></div>'
      + '<div class="gx abt-orb"><img src="assets/bloom-mark.png" alt=""><div class="ring">' + [['EM','#3899d4'],['JO','#7a5cd6'],['MC','#ef6a5a'],['AP','#f0a13a'],['RY','#3d8a73'],['SW','#2f6b3a']].map(function(a, i){ var an = i / 6 * 6.283; return '<i style="background:' + a[1] + ';left:' + (75 + Math.cos(an) * 62 - 14) + 'px;top:' + (75 + Math.sin(an) * 62 - 14) + 'px">' + a[0] + '</i>'; }).join('') + '</div></div>';
    var S = ['The first classroom — twelve students and one whiteboard.','A European base for university pathways and VAT-registered invoicing.','Our largest cohort of Chinese learners, taught online and in person.','Today’s head office, with the full examiner-led teaching team.'];
    var path = $('#abtL', s), len = path.getTotalLength(), plane = $('.abt-plane', s), cities = $$('.abt-city', s), t0 = null, DUR = 9000;
    path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
    var last = -1;
    function f(t){ if (!hx.__off && document.visibilityState === 'visible'){ t0 = t0 || t; var k = ((t - t0) % (DUR + 1600)) / DUR; k = Math.min(1, k);
      var e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, L = len * e, pt = path.getPointAtLength(L), pt2 = path.getPointAtLength(Math.min(len, L + 2));
      path.style.strokeDashoffset = len - L;
      var r = s.getBoundingClientRect(); plane.style.left = pt.x / 600 * r.width + 'px'; plane.style.top = pt.y / 400 * r.height + 'px';
      plane.style.transform = 'translate(-50%,-50%) rotate(' + Math.atan2((pt2.y - pt.y) * r.height / 400, (pt2.x - pt.x) * r.width / 600) + 'rad)';
      var idx = Math.min(3, Math.floor(e * 3 + .02)); if (e < .01) idx = 0;
      cities.forEach(function(c, i){ c.classList.toggle('on', i <= idx); });
      if (idx !== last){ last = idx; swap($('#abtN', s), P[idx][2]); $('#abtY', s).textContent = P[idx][3]; swap($('#abtS', s), S[idx]); } }
      requestAnimationFrame(f); }
    requestAnimationFrame(f);
  };

  /* ── CAREERS ── */
  FX.careers = function(s, hx){
    var Z = [['Chh. Sambhajinagar','Asia/Kolkata'],['Muscat','Asia/Muscat'],['Milan','Europe/Rome'],['Shanghai','Asia/Shanghai']];
    s.innerHTML = '<div class="gx dk cr-clocks">' + Z.map(function(z, i){ return '<div class="cr-clk"><svg viewBox="0 0 64 64"><circle class="face" cx="32" cy="32" r="29"/><line class="h" x1="32" y1="32" x2="32" y2="17" stroke-width="3.5"/><line class="m" x1="32" y1="32" x2="32" y2="10" stroke-width="2.5"/><line class="s" x1="32" y1="36" x2="32" y2="8" stroke-width="1.2"/><circle cx="32" cy="32" r="2.5" fill="#fff"/></svg><b>' + z[0] + '</b><span data-tz="' + z[1] + '">--:--</span></div>'; }).join('') + '</div>'
      + '<div class="gx cr-pipe"><div class="gx-row"><div class="gx-k" style="flex:1">Hiring pipeline · live</div><span class="gx-pill" id="crN">0 offers this month</span></div><div class="cr-lanes">' + ['Applied','Screening','Demo lesson','Offer'].map(function(l){ return '<div class="cr-lane"><div class="h">' + l + '</div></div>'; }).join('') + '</div></div>'
      + '<div class="gx cr-award"><div class="gx-k">Best Faculty · Q3</div><div class="tr"><i class="fa-solid fa-trophy"></i></div><div class="gx-t">+1.6 average band gain</div><div style="font-size:11px;color:var(--ink-3);margin-top:2px">Measured, not voted</div></div>'
      + '<div class="gx cr-hire"><div class="gx-k">We’re hiring</div><div class="gx-t gx-swap" id="crR" style="margin-top:4px">Writing examiner</div><div style="font-size:11.5px;color:var(--ink-3);margin-top:3px" class="gx-swap" id="crL">Hybrid · Milan</div></div>';
    function clocks(){ var now = new Date();
      $$('[data-tz]', s).forEach(function(el){ var p = new Intl.DateTimeFormat('en-GB', { timeZone:el.dataset.tz, hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false }).formatToParts(now), g = {};
        p.forEach(function(x){ g[x.type] = +x.value; }); el.textContent = String(g.hour).padStart(2, '0') + ':' + String(g.minute).padStart(2, '0');
        var sv = el.parentNode.querySelector('svg'); sv.querySelector('.h').setAttribute('transform', 'rotate(' + ((g.hour % 12) * 30 + g.minute / 2) + ' 32 32)');
        sv.querySelector('.m').setAttribute('transform', 'rotate(' + g.minute * 6 + ' 32 32)'); sv.querySelector('.s').setAttribute('transform', 'rotate(' + g.second * 6 + ' 32 32)'); }); }
    clocks(); every(1000, clocks, hx);
    var lanes = $$('.cr-lane', s), N = [['AR','#3899d4'],['KM','#7a5cd6'],['SL','#ef6a5a'],['DV','#f0a13a'],['NT','#3d8a73'],['HP','#2f6b3a'],['ZQ','#c4513f']], ni = 0, offers = 0;
    function step(){
      for (var l = 2; l >= 0; l--){ var c = lanes[l].querySelector('.cr-av'); if (c && Math.random() > .35){ lanes[l + 1].appendChild(c); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; if (l === 2){ c.classList.add('offer'); offers++; $('#crN', s).textContent = offers + ' offer' + (offers > 1 ? 's' : '') + ' this month'; } } }
      var off = lanes[3].querySelectorAll('.cr-av'); if (off.length > 2) off[0].remove();
      if (lanes[0].querySelectorAll('.cr-av').length < 2){ var a = N[ni++ % N.length], el = document.createElement('div'); el.className = 'cr-av'; el.innerHTML = '<i style="background:' + a[1] + '">' + a[0] + '</i>' + ['Tutor','Examiner','Advisor','Ops'][ni % 4]; lanes[0].appendChild(el); } }
    step(); step(); every(1800, step, hx);
    var R = [['Writing examiner','Hybrid · Milan'],['Speaking tutor','Remote · any time zone'],['Admissions advisor','On site · Chh. Sambhajinagar'],['OET clinical tutor','Hybrid · Muscat']], ri = 0;
    every(2800, function(){ var r = R[++ri % R.length]; swap($('#crR', s), r[0]); swap($('#crL', s), r[1]); }, hx);
  };

  /* ── HOMEPAGE: horizontal course rail ── */
  var rail = $('.crl');
  if (rail){
    var L = (C.courses || []).filter(function(c){ return c.status === 'published'; });
    var track = $('.crl-track', rail);
    track.innerHTML = L.map(function(c, i){ return '<a class="crl-c" href="courses.html" style="background:' + TONES[i % TONES.length] + '"><span class="n">' + String(i + 1).padStart(2, '0') + ' / ' + String(L.length + 1).padStart(2, '0') + '</span><div class="ic"><i class="fa-solid ' + ICON(c.name) + '"></i></div><h3>' + esc(c.name) + '</h3><p>' + esc(c.blurb) + '</p><div class="mt"><span>CEFR ' + esc(c.level) + '</span><span>' + c.weeks + ' weeks</span><span>' + esc(c.tier) + '</span></div><span class="go">See the course <i class="fa-solid fa-arrow-right"></i></span></a>'; }).join('')
      + '<a class="crl-c end" href="packages.html"><span class="n">' + String(L.length + 1).padStart(2, '0') + ' / ' + String(L.length + 1).padStart(2, '0') + '</span><div class="ic"><i class="fa-solid fa-sliders"></i></div><h3>Build your own package</h3><p>IELTS, TOEFL or OET. Pick the skills, the number of live classes and your teacher — priced line by line.</p><div class="mt"><span style="background:var(--leaf-100);color:var(--leaf-800)">From 4 classes</span><span style="background:var(--leaf-100);color:var(--leaf-800)">Choose your tutor</span></div><span class="go">Open the builder <i class="fa-solid fa-arrow-right"></i></span></a>';
    var ct = $('#crlN', rail), pb = $('.crl-pb i', rail), cards = $$('.crl-c', track);
    function sizeR(){ if (innerWidth <= 760){ rail.style.height = ''; return; } var over = track.scrollWidth - innerWidth + 80; rail.style.height = (innerHeight + Math.max(0, over)) + 'px'; upd(); }
    function upd(){ if (innerWidth <= 760) return; var r = rail.getBoundingClientRect(), span = rail.offsetHeight - innerHeight, p = span > 0 ? Math.max(0, Math.min(1, -r.top / span)) : 0;
      var over = track.scrollWidth - innerWidth + 80; track.style.transform = 'translate3d(' + (-over * p) + 'px,0,0)';
      if (pb) pb.style.width = p * 100 + '%';
      var idx = Math.min(cards.length - 1, Math.round(p * (cards.length - 1))); if (ct) ct.textContent = String(idx + 1).padStart(2, '0');
      if (!RM) cards.forEach(function(c){ var cr = c.getBoundingClientRect(), mid = (cr.left + cr.width / 2) / innerWidth - .5; c.style.transform = 'translateY(' + Math.abs(mid) * 40 + 'px) rotate(' + mid * 4 + 'deg)'; }); }
    addEventListener('scroll', upd, { passive:true }); addEventListener('resize', sizeR); sizeR(); setTimeout(sizeR, 600);
  }
})();
