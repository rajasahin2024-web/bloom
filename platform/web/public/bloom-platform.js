/* ═══ BLOOM — platform page: live portal scenes + feature graphics ═══ */
(function(){
  var tour = document.querySelector('.tour'); if (!tour) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ORDER = ['dash','write','speak','school','plan'];
  var DUR = { dash:9, write:15, speak:13, school:10, plan:10 };
  var SIDE = { dash:0, write:1, speak:2, school:3, plan:4 };
  var side = function(k){ return '<div class="px-side"><img src="assets/bloom-mark.png" alt="">' + ['fa-house','fa-pen-nib','fa-microphone','fa-graduation-cap','fa-calendar-days','fa-spell-check'].map(function(ic, i){ return '<i class="fa-solid ' + ic + (i === SIDE[k] ? ' on' : '') + '"></i>'; }).join('') + '</div>'; };
  var d = function(ms){ return 'style="--d:' + ms + '"'; };

  var S = {
    dash: function(){
      var pts = [5.5,5.5,6,6,6.5,6.5,7].map(function(v, i){ return [10 + i * 52, 105 - (v - 5) * 45]; });
      var line = pts.map(function(p, i){ return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' ');
      return '<div class="px-h px-in"><h4>Good morning, Priya</h4><span class="chip">IELTS Academic · target 7.5</span></div>'
        + '<div class="pd">'
        + '<div class="px-card pd-ring px-in" ' + d(100) + '><div class="px-k">Estimated band</div><svg viewBox="0 0 140 140"><circle class="bg" cx="70" cy="70" r="60"/><circle class="fg" cx="70" cy="70" r="60"/></svg><div class="v" data-count="7.0" data-dec="1">0.0</div>'
          + '<div class="skills"><div><b>7.5</b>Listening</div><div><b>7.0</b>Reading</div><div><b>6.5</b>Writing</div><div><b>7.0</b>Speaking</div></div></div>'
        + '<div class="px-card pd-stat px-in" ' + d(250) + '><div class="ic" style="background:var(--sky-soft);color:#1f6e9e"><i class="fa-solid fa-calendar-check"></i></div><div><div class="px-k">Days to your test</div><b data-count="38">0</b></div></div>'
        + '<div class="px-card pd-stat px-in" ' + d(400) + '><div class="ic" style="background:var(--amber-soft);color:#a86e14"><i class="fa-solid fa-fire pd-flame"></i></div><div><div class="px-k">Study streak</div><b data-count="34" data-suf=" days">0</b></div></div>'
        + '<div class="px-card px-in" ' + d(550) + '><div class="px-k">Today · four blocks</div><div class="pd-blocks">'
          + [['Writing Task 2 · argument essay','40m',1300],['Vocabulary review · 24 cards','15m',1900],['Listening Part 4 · note completion','30m',2500],['Speaking Part 2 · cue card','20m',99999]].map(function(b){ return '<div class="pd-blk" style="--d:' + b[2] + '"><span class="ck"><i class="fa-solid fa-check"></i></span><span>' + b[0] + '</span><small>' + b[1] + '</small></div>'; }).join('')
        + '</div></div>'
        + '<div class="px-card pd-spark px-in" ' + d(700) + '><div class="px-k">Band over 7 weeks</div><svg viewBox="0 0 330 120"><defs><linearGradient id="pdG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7fba7c" stop-opacity=".35"/><stop offset="1" stop-color="#7fba7c" stop-opacity="0"/></linearGradient></defs>'
          + '<path class="ar" d="' + line + ' L' + pts[6][0] + ' 118 L10 118 Z"/><path class="ln" d="' + line + '"/>'
          + pts.map(function(p, i){ return '<circle class="dt" cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" style="animation-delay:' + (600 + i * 320) + 'ms;transform-origin:' + p[0] + 'px ' + p[1] + 'px"/>'; }).join('') + '</svg></div>'
        + '</div>';
    },
    write: function(){
      var L = [
        'Many people believe that governments should invest more',
        'in public transport than in new roads. I partly agree',
        'with this view, although the answer depends on the city.',
        'In crowded capitals, new roads simply <span class="pw-err" style="--e:9800">encourage</span><span class="pw-ins" style="--e:9800">encourages</span>',
        'more driving, and <span class="pw-err" style="--e:10500">the traffic</span><span class="pw-ins" style="--e:10500">traffic</span> soon returns.',
        'London\'s congestion charge <span class="pw-err" style="--e:11200">have reduced</span><span class="pw-ins" style="--e:11200">reduced</span>',
        'car journeys by almost a third. <span class="pw-caret"></span>' ];
      var C = [['Task Response','7.0','78%','var(--leaf-600)'],['Coherence & Cohesion','6.5','70%','var(--sky)'],['Lexical Resource','7.0','78%','var(--violet)'],['Grammatical Range','6.5','68%','var(--amber)']];
      return '<div class="px-h px-in"><h4>Writing Lab</h4><span class="chip">Task 2 · 40:00 timed</span></div>'
        + '<div class="pw"><div class="pw-paper px-in" ' + d(100) + '><div class="tl"><span>Task 2 · Public transport or roads?</span><b>32:18</b></div>'
        + L.map(function(l, i){ return '<span class="pw-line" style="--d:' + (400 + i * 1250) + '">' + l + '</span>'; }).join('') + '</div>'
        + '<div class="pw-side"><div class="px-card px-in" ' + d(300) + '><div class="px-k">Band per criterion</div><div class="pw-crit">'
        + C.map(function(c, i){ return '<div class="pw-cr"><div class="lb"><span>' + c[0] + '</span><b>' + c[1] + '</b></div><div class="bar"><i style="--w:' + c[2] + ';background:' + c[3] + ';--d:' + (11900 + i * 300) + '"></i></div></div>'; }).join('')
        + '</div></div><div class="pw-stamp" ' + d(13300) + '><div><b>7.0</b><span>Overall</span></div></div>'
        + '<div class="px-card px-in" style="--d:12300;font-size:11.5px;display:flex;gap:9px;align-items:center"><i class="fa-solid fa-bookmark" style="color:var(--coral)"></i><span><b>3 errors</b> added to your error bank · subject–verb agreement ×2, article ×1</span></div></div></div>';
    },
    speak: function(){
      var T = "I'd like to talk about my English teacher, Mrs Rao, who [um] taught me in my final year. What made her {remarkable} was that she never simply gave us the answer — she [er] made us {argue for it}, and that changed the way I think about problems.";
      var t = 3500, words = [];
      T.replace(/\[([^\]]+)\]|\{([^}]+)\}|(\S+)/g, function(m, um, gd, w){ words.push('<span class="w ' + (um ? 'um' : gd ? 'gd' : '') + '" style="--d:' + t + '">' + (um || gd || w) + '</span>'); t += gd ? 360 : 170; });
      var SC = [['Fluency','7.0','var(--leaf-600)',.22],['Vocabulary','7.5','var(--violet)',.17],['Grammar','6.5','var(--sky)',.3],['Pronun.','7.0','var(--amber)',.22]];
      return '<div class="px-h px-in"><h4>Speaking Lab</h4><span class="chip">Part 2 · long turn</span></div>'
        + '<div class="ps"><div class="px-card ps-cue px-in" ' + d(100) + '><div class="px-k" style="color:#a86e14">Cue card</div><h5>Describe a teacher who changed the way you think.</h5>'
        + '<ul><li>who the teacher was</li><li>what they taught you</li><li>how they taught</li><li>and explain why they changed your thinking</li></ul>'
        + '<div class="ps-prep"><svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="24" stroke="#f6d9ad"/><circle class="fg" cx="27" cy="27" r="24"/></svg><div><div class="px-k">Preparation</div><b id="psPrep">1:00</b></div></div></div>'
        + '<div class="ps-rec"><div class="px-card px-in" ' + d(250) + '><div class="ps-mic"><div class="ps-btn"><i class="fa-solid fa-microphone"></i></div><div class="ps-wave">' + new Array(46).join('<i></i>') + '</div>'
        + '<b style="font-family:var(--mono);font-size:14px" id="psRec">0:00</b></div></div>'
        + '<div class="px-card px-in" ' + d(400) + '><div class="px-k">Live transcript</div><div class="ps-tr">' + words.join(' ') + '</div></div>'
        + '<div class="ps-scores">' + SC.map(function(s, i){ var dl = t + 300 + i * 220; return '<div class="px-card ps-sc px-pop" style="--d:' + dl + '"><svg viewBox="0 0 52 52"><circle class="bg" cx="26" cy="26" r="22"/><circle class="fg" cx="26" cy="26" r="22" style="stroke:' + s[2] + ';--o:' + Math.round(138 * s[3]) + ';--d:' + (dl + 150) + '"/></svg><b>' + s[1] + '</b><span>' + s[0] + '</span></div>'; }).join('') + '</div>'
        + '</div></div>';
    },
    school: function(){
      var G = [['Listening',['Part 1 · forms','Part 2 · maps','Part 3 · discussion','Part 4 · lecture']],['Reading',['Passage 1 · TFNG','Passage 2 · headings','Passage 3 · summary']],['Writing',['Task 1 · charts','Task 2 · essays']],['Speaking',['Part 1','Part 2 · cue cards','Part 3 · discussion']]];
      var IC = ['fa-headphones','fa-book-open','fa-pen-nib','fa-microphone'], n = 0;
      return '<div class="px-h px-in"><h4>The School</h4><span class="chip">412 resources</span></div>'
        + '<div class="pc"><div class="px-card pc-tree px-in" ' + d(100) + '>' + G.map(function(g, gi){ return '<div class="g">' + g[0] + '</div>' + g[1].map(function(it){ return '<div class="pc-it" style="--d:' + (n++ * 460) + '"><i class="fa-solid ' + IC[gi] + '"></i>' + it + '</div>'; }).join(''); }).join('') + '</div>'
        + '<div class="pc-r"><div class="px-card pc-vid px-in" ' + d(250) + '><div class="scr"><div class="slide"><b>Listening Part 4 · note completion</b>' + [400,650,900,1150].map(function(x, i){ return '<span style="--d:' + x + ';' + (i === 3 ? 'max-width:55%' : '') + '"></span>'; }).join('') + '</div>'
          + '<div class="pc-play"><i class="fa-solid fa-play"></i></div><div class="pc-cap" id="pcCap">Listen for the signpost: “turning now to…”</div></div><div class="bar"><i></i></div>'
          + '<div class="ctl"><i class="fa-solid fa-pause"></i><span>Lecture 14 · Dr. Sarah Whitfield</span><span style="margin-left:auto;font-family:var(--mono)">12:40</span></div></div>'
        + '<div class="pc-pdf px-in" ' + d(400) + '>' + ['Task 1 · line graphs','Cohesive devices','Band 7 vocabulary'].map(function(t){ return '<div class="pc-pg"><b><i class="fa-solid fa-file-pdf"></i> PDF</b><div style="font-size:9.5px;font-weight:700;margin-bottom:8px">' + t + '</div><span></span><span></span><span style="width:70%"></span><span></span><span style="width:50%"></span></div>'; }).join('') + '</div>'
        + '<div class="px-card pc-aud px-in" ' + d(550) + '><div class="pl"><i class="fa-solid fa-play"></i></div><div style="font-weight:700;font-size:11.5px;white-space:nowrap">Audio drill · numbers & dates</div><div class="wv">'
          + Array.from({ length:60 }, function(_, i){ return '<i style="height:' + (6 + Math.abs(Math.sin(i * 1.7) * 22)) + 'px;--d:' + (i * 133) + '"></i>'; }).join('') + '</div></div>'
        + '</div></div>';
    },
    plan: function(){
      var col = { w:'var(--coral)', s:'var(--violet)', r:'var(--sky)', l:'var(--leaf-500)' }, pat = ['wwr','wsl','wrs','wl','sw','',''];
      var cells = '';
      for (var i = 0; i < 35; i++){
        var dw = i % 7, cls = '', inner = '';
        if (i === 34){ cls = 'test'; inner = '<b>TEST</b>'; }
        else if (dw === 5){ cls = 'mock'; inner = '<b>MOCK</b>'; }
        else if (dw === 6) inner = '<span style="font-size:8px;color:var(--ink-4)">rest</span>';
        else inner = '<div class="dots">' + pat[dw].split('').concat(i % 3 ? [] : ['w']).map(function(k){ return '<i style="background:' + col[k] + '"></i>'; }).join('') + '</div>';
        if (i === 9) cls += ' today';
        cells += '<div class="pp-d ' + cls + '" style="--d:' + (300 + i * 45) + '"><small>' + ((i + 2) % 31 + 1) + '</small>' + inner + '</div>';
      }
      return '<div class="px-h px-in"><h4>Your study plan</h4><span class="chip">Weighted to Writing</span></div>'
        + '<div class="pp"><div class="pp-cal">' + ['MON','TUE','WED','THU','FRI','SAT','SUN'].map(function(x){ return '<div class="dh">' + x + '</div>'; }).join('') + cells + '</div>'
        + '<div class="pp-side"><div class="px-card pp-cd px-in" ' + d(200) + '><div class="px-k">Until your test</div><b data-count="38">0</b><span style="font-size:11px;color:rgba(255,255,255,.75)">days · 5 mocks left</span></div>'
        + '<div class="px-card px-in" ' + d(400) + '><div class="px-k">Time by skill</div><div class="pp-w">'
        + [['Writing','40%','var(--coral)'],['Speaking','25%','var(--violet)'],['Reading','20%','var(--sky)'],['Listening','15%','var(--leaf-500)']].map(function(s, i){ return '<div><div class="lb"><span>' + s[0] + '</span><span style="font-family:var(--mono)">' + s[1] + '</span></div><div class="bar"><i style="--w:' + s[1] + ';background:' + s[2] + ';--d:' + (1900 + i * 200) + '"></i></div></div>'; }).join('')
        + '</div></div><div class="px-card px-in" style="--d:2600;font-size:11px;line-height:1.5"><i class="fa-solid fa-circle-info" style="color:var(--leaf-600);margin-right:6px"></i>Writing is your lowest skill, so it gets the most time — and a marked essay every other day.</div></div></div>';
    },
  };

  /* mount */
  var timers = [];
  function clearT(){ timers.forEach(clearTimeout); timers.forEach(clearInterval); timers = []; }
  function fit(host){ var px = host.firstChild; if (!px) return; var s = Math.min(host.clientWidth / 800, host.clientHeight / 500);
    px.style.transform = 'translate(' + (host.clientWidth - 800 * s) / 2 + 'px,' + (host.clientHeight - 500 * s) / 2 + 'px) scale(' + s + ')'; }
  function count(root){ root.querySelectorAll('[data-count]').forEach(function(el){ var to = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suf || '', t0 = performance.now() + 400;
    (function f(t){ var k = Math.max(0, Math.min(1, (t - t0) / 1700)), e = 1 - Math.pow(1 - k, 3); el.textContent = (to * e).toFixed(dec) + suf; if (k < 1) requestAnimationFrame(f); })(t0); }); }
  function live(k, host){
    clearT();
    count(host);
    if (k === 'speak'){
      var prep = host.querySelector('#psPrep'), rec = host.querySelector('#psRec'), bars = host.querySelectorAll('.ps-wave i'), t0 = Date.now();
      timers.push(setInterval(function(){ var el = (Date.now() - t0) / 1000;
        if (el < 3.2){ var s = Math.ceil(60 * (1 - el / 3.2)); prep.textContent = '0:' + String(s).padStart(2, '0'); return; }
        prep.textContent = '0:00'; var r = Math.floor((el - 3.2) * 6); rec.textContent = Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0');
        bars.forEach(function(b, i){ b.style.height = (el < 11 ? 6 + Math.random() * 46 * (0.5 + Math.abs(Math.sin(i / 4 + el * 3)) / 2) : 6) + 'px'; });
      }, 110));
    }
    if (k === 'school'){
      var CAP = ['Listen for the signpost: “turning now to…”','The answer comes after the signpost, not before it','Spelling counts — “accommodation” has two c’s and two m’s','Write NUMBERS as digits: 14 March, not fourteen'], ci = 0, cap = host.querySelector('#pcCap');
      timers.push(setInterval(function(){ cap.style.opacity = 0; setTimeout(function(){ cap.textContent = CAP[++ci % CAP.length]; cap.style.opacity = 1; }, 300); }, 2600));
    }
  }
  var hosts = {};
  ORDER.forEach(function(k){ var slot = document.getElementById('tourSlot-' + k); if (!slot) return;
    slot.innerHTML = '<div class="px-host"></div>'; hosts[k] = slot.firstChild;
    if ('ResizeObserver' in window) new ResizeObserver(function(){ fit(hosts[k]); }).observe(hosts[k]); });
  function render(k){ var h = hosts[k]; if (!h) return;
    h.innerHTML = '<div class="px">' + side(k) + '<div class="px-main">' + S[k]() + '</div></div>';
    fit(h); h.classList.remove('swap'); void h.offsetWidth; h.classList.add('swap'); live(k, h); }

  /* tabs: progress + auto-advance */
  document.querySelectorAll('.tpick').forEach(function(b){ if (!b.querySelector('.tprog')){ var p = document.createElement('i'); p.className = 'tprog'; b.appendChild(p); } });
  var orig = window.pickTour, cur = 'dash', auto = null, inView = false, pauseUntil = 0;
  function show(k){ cur = k; orig && orig(k); document.querySelectorAll('.tpick').forEach(function(b){ b.style.setProperty('--tdur', DUR[k] + 's'); var p = b.querySelector('.tprog'); if (p){ p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; } }); render(k); schedule(); }
  function schedule(){ clearTimeout(auto); if (RM) return;
    auto = setTimeout(function(){ if (!inView || document.visibilityState !== 'visible' || Date.now() < pauseUntil){ schedule(); return; } tour.classList.remove('paused'); show(ORDER[(ORDER.indexOf(cur) + 1) % ORDER.length]); }, DUR[cur] * 1000); }
  window.pickTour = function(k){ pauseUntil = Date.now() + 30000; tour.classList.add('paused'); show(k); };
  if ('IntersectionObserver' in window) new IntersectionObserver(function(e){ var was = inView; inView = e[0].isIntersecting; if (inView && !was) show(cur); }, { threshold:.35 }).observe(tour);
  else { inView = true; }
  var hm = (location.hash.match(/^#tour-(\w+)/) || [])[1];
  if (hm && ORDER.indexOf(hm) >= 0){ pauseUntil = Date.now() + 30000; tour.classList.add('paused'); show(hm); setTimeout(function(){ scrollTo({ top: tour.getBoundingClientRect().top + scrollY - 90, behavior:'smooth' }); }, 350); }
  else show('dash');
})();

/* ── feature-card graphics ── */
(function(){
  var cards = document.querySelectorAll('#features .feat'); if (!cards.length) return;
  var FX = [
    '<div class="fx-files"><div><i class="fa-solid fa-headphones"></i><span></span><span></span></div><div><i class="fa-solid fa-book-open"></i><span></span><span></span></div><div><i class="fa-solid fa-video"></i><span></span><span></span></div><div><i class="fa-solid fa-file-pdf"></i><span></span><span></span></div></div>',
    '<div class="fx-write"><div style="width:92%"></div><div class="e" style="width:100%"></div><div style="width:84%"></div><div class="e e2" style="width:96%"></div><div style="width:58%"></div></div><div class="fx-bd">7.0</div>',
    '<div class="fx-wave">' + Array.from({ length:26 }, function(_, i){ return '<i style="--d:' + i + ';--h:' + (18 + Math.abs(Math.sin(i * .7)) * 50) + 'px"></i>'; }).join('') + '</div>',
    '<div class="fx-flip"><div class="in"><div class="fc"><div><small>Band 7 · verb</small><b>mitigate</b></div></div><div class="fc bk">to make something less severe — “mitigate the effects of congestion”</div></div></div>',
    '<div class="fx-gram"><span class="sw"><span>The</span><span>Ø</span></span> children in rural areas <span class="sw"><span>needs</span><span>need</span></span> better schools.</div>',
    '<div class="fx-chat"><div class="u">Why is my Task 2 stuck at 6.5?</div><div class="ty"><i></i><i></i><i></i></div><div class="b">Your position drifts in paragraph two. Restate it in the topic sentence.</div></div>' ];
  cards.forEach(function(c, i){ if (!FX[i] || c.querySelector('.fx')) return; var f = document.createElement('div'); f.className = 'fx'; f.setAttribute('aria-hidden', 'true'); f.innerHTML = FX[i]; c.insertBefore(f, c.firstChild); });
})();
