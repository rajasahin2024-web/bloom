/* ═══════════════════════════════════════════════════════════════
   BLOOM — shared public-site behaviour
   One file for every page. Every block guards for the elements it
   needs, so a page without a stat strip or a portal tour is a no-op
   rather than a thrown error that kills the reveal observer below it.
═══════════════════════════════════════════════════════════════ */
(function(){

  /* ── portal tour switcher (platform.html and the homepage) ── */
  var TOUR_URLS = {
    dash:   'bloomielts.com/portal/dashboard',
    write:  'bloomielts.com/portal/writing-lab',
    speak:  'bloomielts.com/portal/speaking-lab',
    school: 'bloomielts.com/portal/school',
    plan:   'bloomielts.com/portal/study-plan',
  };
  window.pickTour = function(k){
    document.querySelectorAll('.tpick').forEach(function(b){ b.classList.toggle('on', b.dataset.tour === k); });
    Object.keys(TOUR_URLS).forEach(function(x){
      var el = document.getElementById('tourSlot-' + x);
      if (el) el.style.display = x === k ? 'block' : 'none';
    });
    var u = document.getElementById('tourUrl');
    if (u) u.textContent = TOUR_URLS[k];
  };

  /* ── sticky nav ── */
  var nav = document.getElementById('siteNav');
  if (nav) addEventListener('scroll', function(){
    nav.classList.toggle('stuck', scrollY > 12);
  }, { passive:true });

  /* ── close the mobile menu on link tap ── */
  var mob = document.getElementById('mob');
  if (mob) mob.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', function(){ mob.classList.remove('on'); });
  });

  /* ── reveal on scroll ──
     Sections are opacity:0 until observed. If IntersectionObserver is
     missing, reveal everything immediately rather than hiding the page. */
  var rv = document.querySelectorAll('.rv');
  /* Opt in to the hidden-then-animate state only when an observer exists. In
     print, hidden tabs and prerender the observer never delivers, so the class
     is never added and the content is simply visible. A timeout is the floor. */
  /* Two conditions must both hold before anything is hidden: an observer must
     exist, and the document must be visible. IntersectionObserver never
     delivers in a hidden, prerendering or printing document — and timers are
     throttled to a standstill there too, so a setTimeout floor would not save
     it. Gating the opt-in on visibility means those contexts simply render the
     content, and the animation is armed later if the tab is ever shown. */
  function armReveal(){
    if (document.documentElement.classList.contains('js-reveal')) return;
    document.documentElement.classList.add('js-reveal');
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold:.12, rootMargin:'0px 0px -40px' });
    rv.forEach(function(el, i){
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      io.observe(el);
    });
  }
  if (!('IntersectionObserver' in window)){
    rv.forEach(function(el){ el.classList.add('in'); });
  } else if (document.visibilityState === 'visible'){
    armReveal();
  } else {
    document.addEventListener('visibilitychange', function onVis(){
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', onVis);
      armReveal();
    });
  }

  /* ── count-up on the stat strip ── */
  var strip = document.querySelector('.strip');
  if (strip && 'IntersectionObserver' in window){
    var cio = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        e.target.querySelectorAll('b').forEach(function(b){
          var m = b.textContent.trim().match(/^([+]?)([\d,.]+)(%?)$/);
          if (!m) return;
          var pre = m[1], suf = m[3];
          var dec = m[2].indexOf('.') > -1 ? 1 : 0;
          var end = parseFloat(m[2].replace(/,/g, ''));
          var t0 = null;
          var step = function(ts){
            if (!t0) t0 = ts;
            var p = Math.min(1, (ts - t0) / 1100);
            var v = end * (1 - Math.pow(1 - p, 3));
            b.textContent = pre + (dec ? v.toFixed(1) : Math.round(v).toLocaleString()) + suf;
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
      });
    }, { threshold:.4 });
    cio.observe(strip);
  }

  /* ── postal address, rendered from the CMS (contact.html) ──
     Grouped into readable lines rather than split on every comma. */
  var ca = document.getElementById('contactAddr');
  if (ca && typeof cms === 'function'){
    var parts = String(cms().settings.address || '').split(', ');
    var lines = [];
    while (parts.length){
      lines.push(parts.splice(0, parts.length > 4 ? 3 : parts.length).join(', '));
    }
    ca.innerHTML = lines.map(function(line, i){
      return '<div' + (i === lines.length - 1 ? ' style="margin-top:6px;font-weight:700;color:var(--ink)"' : '') + '>' + cmsEsc(line) + '</div>';
    }).join('');
  }

  /* ── contact details, rendered from the CMS (contact.html) ── */
  var cd = document.getElementById('contactDetails');
  if (cd && typeof cms === 'function'){
    var st = cms().settings;
    cd.innerHTML = [
      ['fa-envelope',  'Email',     st.email,     'mailto:' + st.email,                        'solid'],
      ['fa-phone',     'Phone',     st.phone,     'tel:' + String(st.phone||'').replace(/\s/g,''), 'solid'],
      ['fa-whatsapp',  'WhatsApp',  st.whatsapp,  'https://wa.me/' + String(st.whatsapp||'').replace(/[^\d]/g,''), 'brands'],
      ['fa-instagram', 'Instagram', st.instagram, 'https://instagram.com/' + String(st.instagram||'').replace(/^@/,''), 'brands'],
    ].filter(function(r){ return r[2]; }).map(function(r){
      return '<a href="' + r[3] + '"' + (r[4] === 'brands' ? ' target="_blank" rel="noopener"' : '') + ' style="display:flex;gap:13px;align-items:center;text-decoration:none">'
        + '<div style="width:34px;height:34px;flex:0 0 34px;border-radius:11px;background:var(--leaf-100);color:var(--leaf-700);display:grid;place-items:center">'
        + '<i class="fa-' + r[4] + ' ' + r[0] + '"></i></div>'
        + '<div><div style="font-size:9.5px;letter-spacing:1.3px;text-transform:uppercase;color:var(--ink-4);font-weight:800">' + r[1] + '</div>'
        + '<div style="font-size:13.5px;font-weight:600;color:var(--ink)">' + cmsEsc(r[2]) + '</div></div></a>';
    }).join('');
  }

})();
