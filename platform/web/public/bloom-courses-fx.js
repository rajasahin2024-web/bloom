/* ═══ BLOOM — courses page graphics layer (runs after bloom-courses.js / bloom-packages.js) ═══ */
(function(){
  if (typeof cms !== 'function') return;
  var esc = cmsEsc, $ = function(s, r){ return (r || document).querySelector(s); }, $$ = function(s, r){ return [].slice.call((r || document).querySelectorAll(s)); };
  var C = cms(), P = typeof pkgCfg === 'function' ? pkgCfg() : null, M = typeof pkgMoney === 'function' ? pkgMoney : function(n){ return '€' + Math.round(n); };
  var STAFF = (C.staff || []).filter(function(s){ return s.status === 'published' && !s.lead; });
  var COL = { L:'#3899d4', R:'#7a5cd6', W:'#ef6a5a', S:'#f0a13a' };
  function tutors(exam){ return P && exam && typeof pkgFaculty === 'function' ? pkgFaculty(exam, []) : STAFF.slice(); }
  function stack(list, n, title, sub){
    if (!list.length) return '';
    var l = list.slice(0, n);
    return '<div class="fxa"><div class="fxa-s">' + l.map(function(t, i){ return '<span class="fxa-a" style="z-index:' + (9 - i) + '" title="' + esc(t.name) + '"><image-slot id="' + esc(t.slot) + '" shape="circle" placeholder=""></image-slot></span>'; }).join('')
      + (list.length > n ? '<span class="fxa-a more">+' + (list.length - n) + '</span>' : '') + '</div><span class="fxa-l"><b>' + title + '</b>' + sub + '</span></div>';
  }
  function seen(el, cls){ if (!el) return; if (!('IntersectionObserver' in window)){ el.classList.add(cls || 'in'); return; }
    var io = new IntersectionObserver(function(es){ if (es[0].isIntersecting){ el.classList.add(cls || 'in'); io.disconnect(); } }, { threshold:.3 }); io.observe(el); }

  /* ── 1. catalogue cards: class photo, skill focus chart, tutors ── */
  var MIX = function(n){ n = n.toLowerCase();
    if (/oet|medic/.test(n)) return { m:[20,20,30,30], ex:'oet' };
    if (/general training/.test(n)) return { m:[25,25,25,25], ex:'ielts' };
    if (/ielts/.test(n)) return { m:[20,20,35,25], ex:'ielts' };
    if (/toefl/.test(n)) return { m:[25,25,25,25], ex:'toefl' };
    if (/pte/.test(n)) return { m:[20,25,25,30], ex:null };
    return { m:[30,10,15,45], ex:null }; };
  $$('#crsCat .cc').forEach(function(card){
    var c = (C.courses || []).find(function(x){ return x.id === card.dataset.id; }); if (!c) return;
    var top = $('.cc-top', card), tone = top.style.background;
    top.insertAdjacentHTML('afterbegin', '<image-slot class="cc-photo" id="crs-photo-' + esc(c.id) + '" shape="rect" placeholder="Drop a class photo"></image-slot><span class="cc-tint" style="background:' + tone + '"></span>');
    top.style.background = '#1c3324';
    var mx = MIX(c.name), t = tutors(mx.ex);
    var viz = '<div class="cc-viz"><div class="k"><span>Skill focus</span><span>L · R · W · S</span></div><div class="cc-sk">'
      + ['L','R','W','S'].map(function(k, i){ return '<div><i style="--h:' + (mx.m[i] / 45 * 40 + 4) + 'px;--i:' + i + ';background:' + COL[k] + '" title="' + mx.m[i] + '%"></i><span>' + k + '</span></div>'; }).join('') + '</div>'
      + stack(t, 3, t.length + ' tutors', 'teach this course') + '</div>';
    $('.cc-ft', card).insertAdjacentHTML('beforebegin', viz);
  });

  /* ── 2. plans: header illustration + feedback gauge + tutors, and a month chart ── */
  var plans = $('.plans');
  if (plans){
    var PI = { Core:['fa-book-open','linear-gradient(140deg,#7fba7c,#3d7a44)',2], Plus:['fa-marker','linear-gradient(140deg,#3d8a4a,#14351d)',7], Premium:['fa-crown','linear-gradient(140deg,#f0a13a,#b8650a)',10] };
    var MONTH = { Core:[12,0,0,0,2], Plus:[12,12,8,1,4], Premium:[12,12,8,4,8] };
    var SEG = [['Live classes','#3899d4'],['Marked essays','#ef6a5a'],['Speaking evaluations','#f0a13a'],['One-to-ones','#7a5cd6'],['Mocks & interviews','#2f6b3a']];
    $$('.plan', plans).forEach(function(p){
      var n = ($('h3', p) || {}).textContent; n = n && n.trim(); var d = PI[n]; if (!d) return;
      var tot = MONTH[n].reduce(function(a, b){ return a + b; }, 0) - MONTH[n][0];
      $('h3', p).insertAdjacentHTML('beforebegin', '<div class="pl-ill"><span class="pl-blob" style="background:' + d[1] + '"><i class="fa-solid ' + d[0] + '"></i></span><div class="pl-gauge"><div class="k"><span>Feedback intensity</span><b>' + tot + ' / mo</b></div><div class="pl-seg">'
        + [0,1,2,3,4,5,6,7,8,9].map(function(i){ return '<i class="' + (i < d[2] ? 'on' : '') + '" style="--i:' + i + '"></i>'; }).join('') + '</div></div></div>');
      if (n !== 'Core'){ var t = STAFF; var ul = $('ul', p); if (ul) ul.insertAdjacentHTML('afterend', stack(t, 4, n === 'Premium' ? 'Your examiner team' : 'Marked by', n === 'Premium' ? 'mock interviews with former examiners' : t.length + ' specialist tutors')); }
    });
    seen(plans);
    var cmp = $('.plx-tg'), host = cmp || plans;
    var mx = Math.max.apply(null, Object.keys(MONTH).map(function(k){ return MONTH[k].reduce(function(a, b){ return a + b; }, 0); }));
    var pm = document.createElement('div'); pm.className = 'pm';
    pm.innerHTML = '<div class="pm-hd"><div><h3>What you get in a month</h3><p>Every live class, marked script, evaluation, one-to-one and mock — counted.</p></div><div class="pm-lg">' + SEG.map(function(s){ return '<span><i style="background:' + s[1] + '"></i>' + s[0] + '</span>'; }).join('') + '</div></div>'
      + Object.keys(MONTH).map(function(k){ var v = MONTH[k], s = v.reduce(function(a, b){ return a + b; }, 0);
        return '<div class="pm-row' + (k === 'Plus' ? ' pop' : '') + '"><div class="n">' + k + '</div><div class="pm-bar">' + v.map(function(x, i){ return x ? '<i data-w="' + (x / mx * 100) + '" style="--i:' + i + ';background:' + SEG[i][1] + '" title="' + x + ' ' + SEG[i][0].toLowerCase() + '"><span>' + x + '</span></i>' : ''; }).join('') + '</div><div class="t"><span data-c="' + s + '">0</span><small>per month</small></div></div>'; }).join('');
    host.parentNode.insertBefore(pm, host.nextSibling);
    if ('IntersectionObserver' in window){ var io = new IntersectionObserver(function(es){ if (!es[0].isIntersecting) return; io.disconnect(); pm.classList.add('in');
      $$('.pm-bar i', pm).forEach(function(b){ b.style.width = b.dataset.w + '%'; });
      $$('[data-c]', pm).forEach(function(el){ var to = +el.dataset.c, t0; requestAnimationFrame(function f(t){ t0 = t0 || t; var k = Math.min(1, (t - t0) / 1300); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }); }); }, { threshold:.35 }); io.observe(pm); }
    else { pm.classList.add('in'); $$('.pm-bar i', pm).forEach(function(b){ b.style.width = b.dataset.w + '%'; }); $$('[data-c]', pm).forEach(function(el){ el.textContent = el.dataset.c; }); }
  }

  /* ── 3. week: hours donut, today marker, tutor on 1-to-1s ── */
  var wk = $('#crsWeek');
  if (wk){
    var HRS = [['gc','Live group classes',1,'#a9d3ee'],['self','Self-study',1,'#d9ddd6'],['ev','Marked work',.5,'#f6c98a'],['one','One-to-one',.75,'#f2a99e'],['mk','Mocks',2.75,'#2f6b3a'],['pr','Plan review',.5,'#b7a8ec']];
    var viz = document.createElement('div'); viz.className = 'wk2-viz rv in';
    viz.innerHTML = '<div class="wk2-dn"><svg viewBox="0 0 132 132">' + HRS.map(function(h){ return '<circle cx="66" cy="66" r="52" stroke="' + h[3] + '" style="stroke-dasharray:0 327"/>'; }).join('') + '</svg><div class="c"><div><b id="wkH">0</b><span>hours / week</span></div></div></div><div class="wk2-hl"></div>';
    var sum = $('#crsWeekSum'); sum.parentNode.insertBefore(viz, sum.nextSibling);
    var today = (new Date().getDay() + 6) % 7, tu = STAFF[0];
    function aug(){
      var tot = 0, by = HRS.map(function(h){ var n = $$('.wk2-b.' + h[0], wk).length, v = n * h[2]; tot += v; return v; });
      var circ = 326.7, acc = 0;
      $$('circle', viz).forEach(function(c, i){ var len = tot ? by[i] / tot * circ : 0; c.style.strokeDasharray = Math.max(0, len - (len > 2 ? 2 : 0)) + ' ' + circ; c.style.strokeDashoffset = -acc; acc += len; });
      $('#wkH').textContent = (Math.round(tot * 4) / 4).toString().replace('.25', '¼').replace('.5', '½').replace('.75', '¾');
      $('.wk2-hl', viz).innerHTML = HRS.map(function(h, i){ return by[i] ? '<div><i style="background:' + h[3] + '"></i>' + h[1] + '<b>' + (Math.round(by[i] * 100) / 100) + ' h</b></div>' : ''; }).join('');
      $$('.wk2-d', wk).forEach(function(d, i){ d.classList.toggle('today', i === today); });
      if (tu) $$('.wk2-b.one', wk).forEach(function(b){ if ($('.tav', b)) return; b.insertAdjacentHTML('beforeend', '<span class="tav"><span><image-slot id="' + esc(tu.slot) + '" shape="circle" placeholder=""></image-slot></span><em>' + esc(tu.name.split(' ').slice(-1)[0]) + '</em></span>'); });
    }
    new MutationObserver(function(){ clearTimeout(wk.__t); wk.__t = setTimeout(aug, 30); }).observe(wk, { childList:true });
    aug();
  }

  /* ── 4. packages: per-level rate chart, tutors, class dots, price curve ── */
  if (P){
    $$('#pkgCats .pk-cat').forEach(function(cat){
      var a = $('a[href*="exam="]', cat), ex = a && (a.getAttribute('href').match(/exam=(\w+)/) || [])[1], e = ex && P.exams[ex]; if (!e) return;
      var rates = P.levels.map(function(l){ return e.rate * l.mult; }), mx = Math.max.apply(null, rates);
      var tone = { leaf:'linear-gradient(180deg,#7fba7c,#2f6b3a)', sky:'linear-gradient(180deg,#7cc0e8,#1f6e9e)', cor:'linear-gradient(180deg,#f2a99e,#c4513f)' }[e.tone] || 'var(--leaf-600)';
      var lv = '<div class="pk-lv">' + P.levels.map(function(l, i){ return '<div><b>' + M(rates[i]) + '</b><i style="--h:' + (rates[i] / mx * 34 + 6) + 'px;--i:' + i + ';background:' + tone + '"></i><span>' + esc(l.name) + '</span></div>'; }).join('') + '</div>';
      var t = tutors(ex);
      $('.pk-from', cat).insertAdjacentHTML('beforebegin', lv + stack(t, 4, t.length + ' tutors available', 'choose yours in step 5'));
      seen(cat);
    });
    var packs = $('#pkgPacks');
    if (packs){
      $$('.pk-pack', packs).forEach(function(pk){ var n = +($('.n', pk) || {}).textContent || 0;
        $('.d', pk).insertAdjacentHTML('afterend', '<div class="dots">' + Array.from({ length:n }, function(_, i){ return '<i style="--i:' + i + '"></i>'; }).join('') + '</div>'); });
      seen(packs);
      var EX = Object.keys(P.exams).filter(function(k){ return P.exams[k].on; }), PK = P.packs.slice().sort(function(a, b){ return a.n - b.n; });
      var lvl = P.levels.find(function(l){ return l.mult === 1; }) || P.levels[0];
      var pts = EX.map(function(k){ return PK.map(function(p){ return P.exams[k].rate * lvl.mult * (1 - p.disc / 100); }); });
      var all = [].concat.apply([], pts), hi = Math.max.apply(null, all) * 1.06, lo = Math.min.apply(null, all) * .9;
      var W = 600, H = 190, L = 44, R = 70, T = 14, B = 30;
      var X = function(i){ return L + (PK.length > 1 ? i / (PK.length - 1) : 0) * (W - L - R); }, Y = function(v){ return T + (hi - v) / (hi - lo) * (H - T - B); };
      var CLR = { leaf:'#2f6b3a', sky:'#1f6e9e', cor:'#c4513f' };
      var ticks = [0,1,2,3].map(function(i){ return lo + (hi - lo) * i / 3; });
      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '">' + ticks.map(function(v){ return '<line class="gl" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text class="ax" x="' + (L - 8) + '" y="' + (Y(v) + 3) + '" text-anchor="end">' + M(Math.round(v)) + '</text>'; }).join('')
        + PK.map(function(p, i){ return '<text class="ax" x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + p.n + ' classes</text>'; }).join('')
        + EX.map(function(k, j){ var c = CLR[P.exams[k].tone] || '#2f6b3a', d = pts[j].map(function(v, i){ return (i ? 'L' : 'M') + X(i) + ' ' + Y(v); }).join(' ');
          return '<path class="ln" d="' + d + '" stroke="' + c + '" style="transition-delay:' + j * .25 + 's"/>' + pts[j].map(function(v, i){ return '<circle class="pt" cx="' + X(i) + '" cy="' + Y(v) + '" r="5" fill="#fff" stroke="' + c + '" stroke-width="2.5" style="--i:' + i + '"><title>' + esc(P.exams[k].name) + ' · ' + PK[i].n + ' classes · ' + M(v) + '</title></circle>'; }).join('')
            + '<text class="lb pt" x="' + (X(PK.length - 1) + 12) + '" y="' + (Y(pts[j][pts[j].length - 1]) + 4) + '" fill="' + c + '" style="--i:' + PK.length + '">' + esc(P.exams[k].name) + '</text>'; }).join('') + '</svg>';
      var cv = document.createElement('div'); cv.className = 'pk-curve';
      cv.innerHTML = '<div class="hd"><div><h4>The more you book, the less each class costs</h4><p>Price per live class at ' + esc(lvl.name) + ' level, by package size — straight from current pricing.</p></div></div>' + svg;
      packs.parentNode.insertBefore(cv, packs.nextSibling);
      seen(cv);
    }
  }
})();
