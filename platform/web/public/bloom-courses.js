/* ═══ BLOOM — courses page: finder, catalogue, plan compare, week view, FAQ search ═══ */
(function(){
  if (typeof cms !== 'function') return;
  var esc = cmsEsc, $ = function(s, r){ return (r || document).querySelector(s); }, $$ = function(s, r){ return [].slice.call((r || document).querySelectorAll(s)); };
  var COURSES = (cms().courses || []).filter(function(c){ return c.status === 'published'; });
  var TONES = ['linear-gradient(140deg,#3d8a4a,#14351d)','linear-gradient(140deg,#4a9b6e,#1d4f3a)','linear-gradient(140deg,#2b7fb0,#123f5c)','linear-gradient(140deg,#6a4fc4,#2e1f66)','linear-gradient(140deg,#d0604c,#6e2318)','linear-gradient(140deg,#d68a24,#6e3f06)'];
  var LV = ['A1','A2','B1','B2','C1','C2'];
  var meta = function(c){ var n = c.name.toLowerCase();
    if (/oet|medic/.test(n)) return { goal:['health'], ic:'fa-stethoscope', exam:'oet', who:'Doctors, nurses & clinicians' };
    if (/general training/.test(n)) return { goal:['migrate'], ic:'fa-passport', exam:'ielts', who:'Migration & work visas' };
    if (/ielts/.test(n)) return { goal:['study','health'], ic:'fa-graduation-cap', exam:'ielts', who:'University & registration' };
    if (/toefl/.test(n)) return { goal:['study'], ic:'fa-building-columns', exam:'toefl', who:'US & Canadian universities' };
    if (/pte/.test(n)) return { goal:['study','migrate'], ic:'fa-laptop', exam:null, who:'Fast results · Australia' };
    return { goal:['everyday'], ic:'fa-comments', exam:null, who:'Work & everyday confidence' }; };
  var range = function(s){ var m = String(s).match(/([ABC][12])\s*[–-]\s*([ABC][12])/); return m ? [LV.indexOf(m[1]), LV.indexOf(m[2])] : [2, 4]; };

  /* ── catalogue ── */
  var cat = $('#crsCat');
  if (cat){
    var G = [['all','All'],['study','University'],['migrate','Migration'],['health','Healthcare'],['everyday','Everyday English']];
    var filt = $('#crsFilt');
    filt.innerHTML = G.map(function(g, i){ var n = g[0] === 'all' ? COURSES.length : COURSES.filter(function(c){ return meta(c).goal.indexOf(g[0]) >= 0; }).length;
      return '<button type="button" data-g="' + g[0] + '" class="' + (i ? '' : 'on') + '">' + g[1] + ' <span>' + n + '</span></button>'; }).join('');
    cat.innerHTML = COURSES.map(function(c, i){ var m = meta(c), r = range(c.level);
      return '<article class="cc" data-id="' + c.id + '" data-goal="' + m.goal.join(' ') + '">'
        + '<div class="cc-top" style="background:' + TONES[i % TONES.length] + '"><div class="ic"><i class="fa-solid ' + m.ic + '"></i></div><div class="wk"><b>' + c.weeks + '</b><span>weeks</span></div></div>'
        + '<div class="cc-bd"><div class="cc-for">' + esc(m.who) + '</div><h3>' + esc(c.name) + '</h3><p>' + esc(c.blurb) + '</p>'
        + '<div class="cc-cefr"><div class="lbs">' + LV.map(function(l, k){ return '<span class="' + (k >= r[0] && k <= r[1] ? 'in' : '') + '">' + l + '</span>'; }).join('') + '</div>'
        + '<div class="trk"><i style="left:' + (r[0] / 6 * 100) + '%;width:' + ((r[1] - r[0] + 1) / 6 * 100) + '%"></i></div></div>'
        + '<div class="cc-ft"><div class="tier"><b>Included in</b>' + esc(c.tier) + '</div>'
        + (m.exam ? '<a class="btn btn-ghost" href="packages.html?exam=' + m.exam + '#build"><i class="fa-solid fa-sliders"></i> Build</a>' : '')
        + '<a class="btn btn-p" href="#pricing">Plans</a></div></div></article>'; }).join('');
    filt.addEventListener('click', function(e){ var b = e.target.closest('[data-g]'); if (!b) return;
      $$('button', filt).forEach(function(x){ x.classList.toggle('on', x === b); });
      $$('.cc', cat).forEach(function(c){ c.classList.remove('match'); c.classList.toggle('dim', b.dataset.g !== 'all' && c.dataset.goal.split(' ').indexOf(b.dataset.g) < 0); }); });
    if ('IntersectionObserver' in window){ var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('seen'); io.unobserve(e.target); } }); }, { threshold:.4 });
      $$('.cc', cat).forEach(function(c){ io.observe(c); }); } else $$('.cc', cat).forEach(function(c){ c.classList.add('seen'); });
  }

  /* ── finder ── */
  var fd = $('#crsFind');
  if (fd){
    var Q = [
      { k:'goal', t:'What is the English for?', o:[['study','fa-graduation-cap','University study'],['migrate','fa-passport','Migration or work visa'],['health','fa-stethoscope','Healthcare registration'],['everyday','fa-comments','Work & everyday']] },
      { k:'when', t:'When do you need the result?', o:[['fast','fa-bolt','Under 2 months'],['mid','fa-calendar','2–4 months'],['long','fa-calendar-days','4+ months'],['none','fa-infinity','No fixed date']] },
      { k:'lvl', t:'Roughly where are you now?', o:[['unsure','fa-circle-question','Not sure'],['low','fa-seedling','Basic · A2–B1'],['mid','fa-leaf','Comfortable · B1–B2'],['high','fa-tree','Strong · B2+']] } ];
    var A = {};
    fd.innerHTML = '<div class="cf2-q">' + Q.map(function(q, i){ return '<div class="cf2-step" data-k="' + q.k + '"><div class="lb"><i>' + (i + 1) + '</i>' + q.t + '</div><div class="cf2-ch">'
      + q.o.map(function(o){ return '<button type="button" data-v="' + o[0] + '"><i class="fa-solid ' + o[1] + '"></i>' + o[2] + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>'
      + '<div class="cf2-r" aria-live="polite"><canvas aria-hidden="true"></canvas><span class="cf2-orb o1"></span><span class="cf2-orb o2"></span><div class="eb">Your recommendation</div><div id="cfOut" style="position:relative;flex:1;display:flex;flex-direction:column"></div></div>';
    var out = $('#cfOut', fd);
    function pick(){
      var n = Object.keys(A).length;
      if (n < 3){ out.innerHTML = '<div class="cf2-wait"><div><div class="ring"><span class="tk"></span><svg viewBox="0 0 88 88"><circle cx="44" cy="44" r="40" stroke="rgba(255,255,255,.12)"/><circle class="fg" cx="44" cy="44" r="40" style="stroke-dashoffset:' + (251 * (1 - n / 3)) + '"/></svg><b>' + n + '/3</b></div>Answer three quick questions and we will match you to a course, a plan and a realistic timeline.<div class="cf2-chips">' + ['Goal','Deadline','Level'].map(function(l, k){ return '<span class="' + (A[['goal','when','lvl'][k]] ? 'on' : '') + '">' + l + '</span>'; }).join('') + '</div></div></div>'; return; }
      var name = A.goal === 'health' ? /oet|medic/i : A.goal === 'migrate' ? /general training/i : A.goal === 'everyday' ? /general &|spoken/i : /ielts academic/i;
      var c = COURSES.filter(function(x){ return name.test(x.name); })[0] || COURSES[0];
      var plan = A.when === 'fast' ? 'Premium' : A.when === 'mid' ? 'Plus' : 'Core';
      if (A.goal === 'health' && plan === 'Core') plan = 'Plus';
      var wk = { low:18, mid:10, high:6, unsure:12 }[A.lvl];
      if (A.goal === 'everyday') wk = c.weeks;
      var m = meta(c);
      var why = { Premium:'Your deadline is close, so you need examiner-led feedback every week and priority marking.', Plus:'You have time for the full method — practice plus real feedback on every essay and recording.', Core:'With a longer runway, self-study and group classes cover most of it — add tutoring only where you need it.' }[plan];
      var score = 86 + (A.lvl === 'unsure' ? 0 : 6) + (A.when === 'none' ? 0 : 3), ti = COURSES.indexOf(c);
      var tl = '<div class="cf2-tl"><div class="ln"><i></i></div>' + [['0','Today',0],['15','Placement',.5],['50','Mock 1',.9],['100','Exam · wk ' + wk,1.3]].map(function(p){ return '<span class="pt' + (p[0] === '100' ? ' end' : '') + '" style="left:' + p[0] + '%;animation-delay:' + (p[2] + .4) + 's"><span>' + p[1] + '</span></span>'; }).join('') + '</div>';
      out.innerHTML = '<div class="cf2-res"><div class="match"><div class="mic" style="background:' + TONES[ti % TONES.length] + '"><i class="fa-solid ' + m.ic + '"></i></div><div style="flex:1;min-width:0"><h3 style="margin:0">' + esc(c.name) + '</h3><div style="color:var(--leaf-300);font-weight:800;font-size:13px;margin-top:3px">on the ' + plan + ' plan</div></div><div class="mring"><svg viewBox="0 0 66 66"><defs><linearGradient id="cfG" x1="0" x2="1"><stop offset="0" stop-color="#7fba7c"/><stop offset="1" stop-color="#f0a13a"/></linearGradient></defs><circle cx="33" cy="33" r="28" stroke="rgba(255,255,255,.12)"/><circle class="fg" cx="33" cy="33" r="28" style="--o:' + Math.round(176 * (1 - score / 100)) + '"/></svg><b>' + score + '%</b></div></div><p>' + why + (A.lvl === 'unsure' ? ' The free placement test will confirm your level in 25 minutes.' : '') + '</p>'
        + tl + '<div class="cf2-kv"><div><span>Estimate</span><b>~' + wk + ' wks</b></div><div><span>Level</span><b>' + esc(c.level) + '</b></div><div><span>Plan</span><b>' + plan + '</b></div></div>'
        + '<div class="act"><a class="btn btn-white" href="login.html?mode=signup&plan=' + plan.toUpperCase() + '"><i class="fa-solid fa-seedling"></i> Free placement test</a>'
        + (m.exam ? '<a class="btn btn-line" href="packages.html?exam=' + m.exam + '#build"><i class="fa-solid fa-sliders"></i> Or build a package</a>' : '<a class="btn btn-line" href="#catalogue">See the course</a>') + '</div></div>';
      if (cat){ $$('.cc', cat).forEach(function(x){ x.classList.toggle('match', x.dataset.id === c.id); x.classList.remove('dim'); }); $$('#crsFilt button').forEach(function(b, i){ b.classList.toggle('on', !i); }); }
      $$('.plans .plan').forEach(function(p){ var h = $('h3', p); p.style.outline = h && h.textContent.trim() === plan ? '3px solid var(--amber)' : ''; p.style.outlineOffset = '4px'; });
    }
    fd.addEventListener('click', function(e){ var b = e.target.closest('[data-v]'); if (!b) return; var st = b.closest('.cf2-step');
      $$('button', st).forEach(function(x){ x.classList.toggle('on', x === b); }); st.classList.add('ok');
      var r = b.getBoundingClientRect(), rp = document.createElement('span'), d = Math.max(r.width, r.height) * 2; rp.className = 'rp'; rp.style.width = rp.style.height = d + 'px'; rp.style.left = (e.clientX - r.left - d / 2) + 'px'; rp.style.top = (e.clientY - r.top - d / 2) + 'px'; b.appendChild(rp); setTimeout(function(){ rp.remove(); }, 600);
      var was = Object.keys(A).length; A[st.dataset.k] = b.dataset.v; burst();
      if (Object.keys(A).length === 3 && was < 3){ out.innerHTML = '<div class="cf2-scan"><div><div class="bars">' + [0,1,2,3,4,5,6].map(function(i){ return '<i style="animation-delay:' + (i * -.11) + 's"></i>'; }).join('') + '</div>Matching six courses against your answers…</div></div>'; setTimeout(pick, 900); } else pick(); });
    var cv = $('.cf2-r canvas', fd), cx = cv.getContext('2d'), sp = [];
    function burst(){ for (var i = 0; i < 26; i++) sp.push({ x:cv.width * (.3 + Math.random() * .4), y:cv.height * (.35 + Math.random() * .2), vx:(Math.random() - .5) * 5, vy:-Math.random() * 5 - 1, l:1, c:Math.random() < .3 ? '240,161,58' : '163,209,153' }); }
    function sz(){ var rr = cv.getBoundingClientRect(); cv.width = rr.width; cv.height = rr.height; }
    sz(); addEventListener('resize', sz);
    (function tick(){ cx.clearRect(0, 0, cv.width, cv.height); sp = sp.filter(function(p){ p.x += p.vx; p.y += p.vy; p.vy += .12; p.l -= .018; cx.globalAlpha = Math.max(0, p.l); cx.fillStyle = 'rgb(' + p.c + ')'; cx.beginPath(); cx.arc(p.x, p.y, 2.4, 0, 6.283); cx.fill(); return p.l > 0; }); cx.globalAlpha = 1; requestAnimationFrame(tick); })();
    pick();
  }

  /* ── plans: tilt + compare matrix ── */
  var plans = $('.plans');
  if (plans){
    plans.classList.add('plx');
    var fine = matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    $$('.plan', plans).forEach(function(p){ if (!fine) return;
      p.addEventListener('pointermove', function(e){ var r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; p.style.transform = 'rotateY(' + x * 8 + 'deg) rotateX(' + -y * 6 + 'deg) translateY(-6px)'; });
      p.addEventListener('pointerleave', function(){ p.style.transform = ''; }); });
    var P = $$('.plan', plans).map(function(p){ return { n:$('h3', p).textContent.trim(), pop:p.classList.contains('pop'), li:$$('li', p).map(function(l){ return { t:l.textContent.trim(), no:l.classList.contains('no') }; }) }; });
    var rows = [['Full School library, labs and trainers',[1,1,1]],['Group classes',['3 / week','3 / week','3 / week']],['Mock exams',['2 / month','Weekly','Weekly']],
      ['Writing evaluation',[0,'Unlimited','Unlimited']],['Speaking evaluation',[0,'Unlimited','Unlimited']],['One-to-one sessions',[0,'1 / month','4 / month']],
      ['Personal error bank',[0,1,1]],['Marking turnaround',['—','48 h','12 h']],['Examiner-led mock interviews',[0,0,1]],['Study plan review',[0,0,'Monthly']],['Test entry & document support',[0,0,1]]];
    var cell = function(v){ return v === 1 ? '<i class="fa-solid fa-circle-check y"></i>' : v === 0 ? '<i class="fa-solid fa-minus n"></i>' : esc(v); };
    var wrap = document.createElement('div');
    wrap.innerHTML = '<div class="plx-tg"><button type="button" id="plxT"><i class="fa-solid fa-chevron-down"></i> Compare every feature</button></div>'
      + '<div class="plx-mx" id="plxM"><div><div class="plx-tb"><table><thead><tr><th>Feature</th>' + P.map(function(p){ return '<th class="' + (p.pop ? 'pop' : '') + '">' + esc(p.n) + '</th>'; }).join('') + '</tr></thead><tbody>'
      + rows.map(function(r){ return '<tr><td>' + r[0] + '</td>' + r[1].map(function(v, i){ return '<td class="' + (P[i] && P[i].pop ? 'pop' : '') + '">' + cell(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></div></div>';
    plans.parentNode.insertBefore(wrap, plans.nextSibling);
    $('#plxT').onclick = function(){ this.classList.toggle('on'); $('#plxM').classList.toggle('on'); this.lastChild.textContent = this.classList.contains('on') ? ' Hide comparison' : ' Compare every feature'; };
  }

  /* ── a week on each plan ── */
  var wk = $('#crsWeek');
  if (wk){
    var D = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    var B = { gc:['fa-users','Group class','60 min live'], self:['fa-book-open','Self-study','School + labs'], ev:['fa-marker','Essay marked','feedback'], sp:['fa-microphone','Speaking evaluated','recorded'],
      mk:['fa-stopwatch','Full mock','2 h 45'], mk2:['fa-stopwatch','Full mock','alternate weeks'], one1:['fa-user','1-to-1','week 1 of 4'], one:['fa-user','1-to-1','45 min'], rv:['fa-route','Plan review','with tutor'], mi:['fa-user-tie','Mock interview','examiner'] };
    var W = {
      Core:[['gc','self'],['self'],['gc','self'],['self'],['gc'],['mk2'],[]],
      Plus:[['gc','ev'],['self','sp'],['gc','ev'],['one1','self'],['gc','sp'],['mk'],['ev']],
      Premium:[['gc','ev'],['sp','self'],['gc','ev'],['one','mi'],['gc','ev','sp'],['mk','rv'],['self']] };
    var SUM = { Core:[['3','live classes'],['0','marked essays'],['0','1-to-1s'],['½','mock']], Plus:[['3','live classes'],['3','marked essays'],['¼','1-to-1'],['1','mock']], Premium:[['3','live classes'],['3','essays · 12h'],['1','1-to-1'],['1','mock + interview']] };
    var tabs = $('#crsWeekTabs'), cur = 'Plus';
    tabs.innerHTML = '<span class="pill"></span>' + Object.keys(W).map(function(k){ return '<button type="button" data-p="' + k + '">' + k + '</button>'; }).join('');
    function paint(){ var i = 0;
      $$('button', tabs).forEach(function(b){ b.classList.toggle('on', b.dataset.p === cur); if (b.dataset.p === cur){ var pl = $('.pill', tabs); pl.style.left = b.offsetLeft + 'px'; pl.style.width = b.offsetWidth + 'px'; } });
      wk.innerHTML = W[cur].map(function(day, d){ return '<div class="wk2-d"><div class="h"><span>' + D[d] + '</span><span>' + (day.length || '') + '</span></div>'
        + (day.length ? day.map(function(k){ var b = B[k], cls = { sp:'ev', mi:'one', one1:'one', mk2:'mk', rv:'pr' }[k] || k; return '<div class="wk2-b ' + cls + '" style="--i:' + (i++) + '"><span><i class="fa-solid ' + b[0] + '"></i> ' + b[1] + '</span><small>' + b[2] + '</small></div>'; }).join('')
          : '<div style="margin:auto;font-size:11px;color:var(--ink-4);text-align:center">Rest</div>') + '</div>'; }).join('');
      $('#crsWeekSum').innerHTML = SUM[cur].map(function(s){ return '<div><b>' + s[0] + '</b><span>' + s[1] + ' / week</span></div>'; }).join(''); }
    tabs.addEventListener('click', function(e){ var b = e.target.closest('[data-p]'); if (b){ cur = b.dataset.p; paint(); } });
    paint(); addEventListener('resize', paint);
  }

  /* ── FAQ search ── */
  var faq = $('#faq .faq');
  if (faq){
    var qs = $$('.q', faq), base = qs.map(function(q){ return { s:$('summary', q).innerHTML, a:$('.a', q).innerHTML, t:q.textContent.toLowerCase() }; });
    var bar = document.createElement('label'); bar.className = 'fq-s';
    bar.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i><input type="search" placeholder="Search ' + qs.length + ' questions — try “OET”, “refund”, “online”" aria-label="Search questions"><span id="fqN">' + qs.length + ' questions</span>';
    faq.parentNode.insertBefore(bar, faq);
    var none = document.createElement('div'); none.className = 'fq-none'; none.innerHTML = 'Nothing matches — <a href="contact.html">ask us directly</a>.'; faq.appendChild(none);
    var hl = function(html, w){ return w ? html.replace(new RegExp('(?![^<]*>)(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>') : html; };
    $('input', bar).addEventListener('input', function(){ var w = this.value.trim().toLowerCase(), n = 0;
      qs.forEach(function(q, i){ var hit = !w || base[i].t.indexOf(w) >= 0; q.classList.toggle('hide', !hit); if (hit) n++;
        $('summary', q).innerHTML = hl(base[i].s, w); $('.a', q).innerHTML = hl(base[i].a, w); if (w && hit) q.open = true; });
      $('#fqN').textContent = n + ' of ' + qs.length; none.style.display = n ? 'none' : 'block'; });
  }
})();
