/* ═══ BLOOM — homepage hero motion ═══ */
(function(){
  var hx = document.querySelector('.hx'); if (!hx) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(s, r){ return (r || hx).querySelector(s); }, $$ = function(s, r){ return Array.prototype.slice.call((r || hx).querySelectorAll(s)); };
  var vis = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function(e){ vis = e[0].isIntersecting; }).observe(hx);
  var every = function(ms, fn){ setInterval(function(){ if (vis && document.visibilityState === 'visible') fn(); }, ms); };

  /* ── star field ── */
  var cv = $('canvas'), cx = cv && cv.getContext('2d'), st = [], W = 0, H = 0, mx = -999, my = -999;
  function size(){ var r = hx.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
    st = []; var n = Math.round(W * H / 9000); for (var i = 0; i < n; i++) st.push({ x:Math.random()*W, y:Math.random()*H, r:Math.random()*1.6+.3, v:Math.random()*.25+.05, t:Math.random()*6.3, g:Math.random() < .12 }); }
  function draw(){
    if (vis && document.visibilityState === 'visible'){
      cx.clearRect(0, 0, W, H);
      for (var i = 0; i < st.length; i++){
        var s = st[i]; s.y -= s.v; s.t += .03; if (s.y < -4){ s.y = H + 4; s.x = Math.random()*W; }
        var dx = s.x - mx, dy = s.y - my, dd = dx*dx + dy*dy;
        if (dd < 14000){ var f = (14000 - dd) / 14000 * 1.4; s.x += dx / Math.sqrt(dd + 1) * f; s.y += dy / Math.sqrt(dd + 1) * f; }
        var a = .35 + Math.sin(s.t) * .3;
        cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.283);
        cx.fillStyle = s.g ? 'rgba(240,161,58,' + a + ')' : 'rgba(201,229,190,' + a + ')'; cx.fill();
      }
    }
    requestAnimationFrame(draw);
  }
  if (cx && !RM){ size(); addEventListener('resize', size); requestAnimationFrame(draw); }

  /* ── parallax + tilt ── */
  var cards = $$('[data-depth]');
  hx.addEventListener('pointermove', function(e){
    var r = hx.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
    if (RM) return;
    var px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    cards.forEach(function(c){ var d = +c.dataset.depth;
      c.style.transform = 'translate3d(' + (-px * d * 40) + 'px,' + (-py * d * 30) + 'px,0) rotateY(' + (px * d * 10) + 'deg) rotateX(' + (-py * d * 8) + 'deg)'; });
  });
  hx.addEventListener('pointerleave', function(){ mx = my = -999; cards.forEach(function(c){ c.style.transition = 'transform .8s cubic-bezier(.2,.9,.3,1)'; c.style.transform = ''; setTimeout(function(){ c.style.transition = ''; }, 800); }); });

  /* ── rotating headline ── */
  var rot = $$('.hx-rot span'), ri = 0;
  if (rot.length > 1) every(2900, function(){ var a = rot[ri]; a.classList.remove('on'); a.classList.add('out'); setTimeout(function(){ a.classList.remove('out'); }, 700);
    ri = (ri + 1) % rot.length; rot[ri].classList.add('on'); });

  /* ── stat counters ── */
  $$('[data-to]').forEach(function(el){
    var to = parseFloat(el.dataset.to), dec = (el.dataset.to.split('.')[1] || '').length, pre = el.dataset.pre || '', suf = el.dataset.suf || '', t0 = null;
    function f(t){ if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1800), e = 1 - Math.pow(1 - k, 4);
      el.textContent = pre + (to * e).toLocaleString('en-GB', { minimumFractionDigits:dec, maximumFractionDigits:dec }) + suf; if (k < 1) requestAnimationFrame(f); }
    if (RM) el.textContent = pre + to.toLocaleString('en-GB', { minimumFractionDigits:dec }) + suf; else setTimeout(function(){ requestAnimationFrame(f); }, 500);
  });

  /* ── live class ── */
  var tm = $('#hxTimer'), sec = 42 * 60 + 13;
  every(1000, function(){ sec++; var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    if (tm) tm.textContent = (h ? h + ':' : '') + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); });
  var tiles = $$('.hx-tile'), ti = 0;
  every(2600, function(){ tiles.forEach(function(t){ t.classList.remove('spk'); var w = t.querySelector('.hx-wave'); if (w) w.style.visibility = 'hidden'; });
    ti = (ti + 1 + Math.floor(Math.random() * (tiles.length - 1))) % tiles.length; var t = tiles[ti]; t.classList.add('spk'); var w = t.querySelector('.hx-wave'); if (w) w.style.visibility = 'visible'; });
  var MSG = [['Fatima · Dhaka','Can I use “whereas” to open the second paragraph?'],['Dr. Elena','Yes — and it signals the contrast the examiner wants to see.',1],
    ['Li Chen · Shanghai','My Task Response went 6.0 → 7.0 on the last essay!'],['Yusuf · Istanbul','Is “a number of” singular or plural?'],
    ['Dr. Elena','Plural verb: “a number of students are…”',1],['Priya · Delhi','Uploading my rewrite now'],['Aisha · Lahore','The paraphrase trick finally makes sense'],
    ['Dr. Elena','Two developed ideas beat four listed ones. Every time.',1]];
  var chat = $('.hx-chat'), mi = 0;
  function addMsg(){ if (!chat) return; var m = MSG[mi++ % MSG.length], d = document.createElement('div');
    d.className = 'hx-msg' + (m[2] ? ' t' : ''); d.innerHTML = '<b>' + m[0] + '</b>' + m[1]; chat.appendChild(d);
    var all = chat.querySelectorAll('.hx-msg:not(.gone)'); if (all.length > 2){ all[0].classList.add('gone'); setTimeout(function(){ all[0].remove(); }, 420); } }
  addMsg(); setTimeout(addMsg, 900); every(3000, addMsg);
  var rx = $('.hx-react'), RI = [['fa-heart','#ef6a5a'],['fa-hands-clapping','#f0a13a'],['fa-thumbs-up','#7fba7c'],['fa-star','#f0a13a'],['fa-fire','#ef6a5a']];
  if (rx && !RM) every(900, function(){ var r = RI[Math.floor(Math.random() * RI.length)], i = document.createElement('i');
    i.className = 'fa-solid ' + r[0]; i.style.color = r[1]; i.style.left = (Math.random() * 60 - 30) + 'px'; i.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
    rx.appendChild(i); setTimeout(function(){ i.remove(); }, 2500); });

  /* ── boarding pass ── */
  var TK = [['MAN','Manchester','MSc Data Science','7.5','7A'],['YYZ','Toronto','MA Economics','7.0','12C'],['SYD','Sydney','MEng Civil','7.5','3F'],
    ['MXP','Milan','MSc Finance','7.0','9B'],['LHR','London','MSc Public Health','7.5','1A'],['DUB','Dublin','MSc Computer Science','7.0','14D']];
  var tk = $('.hx-ticket'), tki = 0;
  if (tk) every(4200, function(){ tk.classList.add('swap'); setTimeout(function(){ var d = TK[++tki % TK.length];
    $('#tkTo', tk).textContent = d[0]; $('#tkCity', tk).textContent = d[1]; $('#tkCrs', tk).textContent = d[2]; $('#tkBand', tk).textContent = d[3]; $('#tkSeat', tk).textContent = d[4]; $('#tkStub', tk).textContent = d[0];
    tk.classList.remove('swap'); }, 380); });

  /* ── mock interview ── */
  var CUE = ['Describe a teacher who changed the way you think.','Describe a journey you would like to make.','Describe a skill you learned outside school.','Describe a time you had to speak in public.'];
  var ring = $('.hx-ring .fg'), rb = $('.hx-ring b'), cue = $('#hxCue'), left = 120, ci = 0;
  every(1000, function(){ left -= 3; if (left <= 0){ left = 120; ci++; if (cue) cue.textContent = CUE[ci % CUE.length]; }
    if (ring) ring.style.strokeDashoffset = 151 * (1 - left / 120); if (rb) rb.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); });

  /* ── band gauge ── */
  var BV = [6.0, 6.5, 7.0, 7.5], bi = 0, bv = $('.hx-band .val'), bn = $('.hx-band .n');
  function band(){ var v = BV[bi++ % BV.length]; if (bv) bv.style.strokeDashoffset = 157 * (1 - (v - 4) / 5); if (bn) bn.textContent = v.toFixed(1); }
  setTimeout(band, 1200); every(2400, band);

  /* ── joiners ── */
  var JN = [['Fatima','Dhaka','joined the Writing masterclass'],['Nguyen','Hanoi','booked a 1-to-1 with Michael'],['Rahul','Pune','scored Band 7.0 on a mock'],
    ['Aisha','Lahore','got her NMC registration'],['Omar','Karachi','received a Toronto offer'],['Mei','Shanghai','started an OET package']];
  var jt = $('.hx-join .tx'), ji = 0;
  if (jt) every(3600, function(){ var j = JN[++ji % JN.length]; jt.style.opacity = 0; setTimeout(function(){ jt.innerHTML = '<b>' + j[0] + ' · ' + j[1] + '</b><span>' + j[2] + '</span>'; jt.style.opacity = 1; }, 300); });
})();

/* ── journey section: plane follows scroll ── */
(function(){
  var jr = document.querySelector('.jr'); if (!jr) return;
  var line = jr.querySelector('.jr-line'), sts = jr.querySelectorAll('.jr-st');
  function upd(){ var r = jr.getBoundingClientRect(), vh = innerHeight;
    var p = Math.max(0, Math.min(1, (vh * .78 - r.top) / (r.height * .9)));
    if (line) line.style.setProperty('--p', p.toFixed(3));
    sts.forEach(function(s, i){ s.classList.toggle('lit', p >= i / (sts.length - 1) - .02 || (innerWidth <= 900 && s.getBoundingClientRect().top < vh * .8)); }); }
  addEventListener('scroll', upd, { passive:true }); addEventListener('resize', upd); upd();
})();
