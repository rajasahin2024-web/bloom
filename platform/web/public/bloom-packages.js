/* ═══ BLOOM — Flexible packages: courses-page category, package builder,
   individual services and checkout. All figures come from pkgCfg(). ═══ */
(function(){
  if (typeof pkgCfg !== 'function') return;
  const esc = cmsEsc, $ = id => document.getElementById(id);
  const P = pkgCfg(), S = P.settings;
  const M = n => pkgMoney(n);
  const exams = () => Object.entries(P.exams).filter(([, e]) => e.on);
  const fromRate = e => {
    const minMult = Math.min(...P.levels.map(l => l.mult));
    const maxDisc = Math.max(0, ...P.packs.map(p => p.disc));
    return e.rate * minMult * (1 - maxDisc / 100);
  };
  const svcExam = s => s.exam === 'all' ? 'All exams' : (P.exams[s.exam] ? P.exams[s.exam].name : s.exam);

  /* ═══ COURSES PAGE · category block ═══ */
  const cats = $('pkgCats');
  if (cats) cats.innerHTML = exams().map(([id, e]) => `
    <article class="pk-cat rv in">
      <div class="hd"><div class="pk-ic ${e.tone||'leaf'}"><i class="fa-solid ${e.ic}"></i></div>
        <div><h3>${esc(e.name)}</h3><div class="full">${esc(e.full)}</div></div></div>
      <p>${esc(e.blurb)}</p>
      <div class="pk-mods">${e.modules.map(m => `<span>${esc(m.name)}</span>`).join('')}</div>
      <div class="pk-from"><span>from</span><b>${M(Math.round(fromRate(e)))}</b><span>per live class</span></div>
      <a class="btn btn-p" style="justify-content:center" href="packages.html?exam=${id}#build">Build my ${esc(e.name)} package <i class="fa-solid fa-arrow-right"></i></a>
    </article>`).join('');
  const packs = $('pkgPacks');
  if (packs) packs.innerHTML = P.packs.map(p => `
    <a class="pk-pack rv in" href="packages.html?pack=${p.n}#build" style="color:inherit">
      <div class="n">${p.n}</div><div class="l">classes</div>
      <div class="t">${esc(p.label)}</div><div class="d">${esc(p.note||'')}</div>
      ${p.disc ? `<span class="sv">Save ${p.disc}%</span>` : `<span class="sv" style="background:var(--paper);color:var(--ink-3)">Standard rate</span>`}
    </a>`).join('');
  const svcN = $('pkgSvcCount');
  if (svcN){ const on = P.services.filter(s => s.on); svcN.textContent = on.length + ' individual services from ' + M(Math.min(...on.map(s => s.price))); }

  /* ═══ SERVICES GRID ═══ */
  const grid = $('pkgSvcs');
  if (grid){
    const filt = $('pkgSvcFilt');
    let cur = 'all';
    const paint = () => {
      const list = P.services.filter(s => s.on && (cur === 'all' || s.exam === cur || s.exam === 'all'));
      grid.innerHTML = list.map(s => {
        const tone = s.exam === 'all' ? 'amb' : (P.exams[s.exam] || {}).tone || 'leaf';
        return `<article class="pk-svc">
          <div class="top"><div class="pk-ic ${tone}"><i class="fa-solid ${s.ic||'fa-star'}"></i></div>
            <div><b>${esc(s.name)}</b><div class="ex">${esc(svcExam(s))}</div></div></div>
          <p>${esc(s.desc||'')}</p>
          <div class="ft"><div class="pr">${M(s.price)}<small>${esc(s.unit)}</small></div>
            <button class="btn btn-p" data-buy="${s.id}"><i class="fa-solid fa-bag-shopping"></i> Buy</button></div>
        </article>`;
      }).join('');
    };
    if (filt){
      filt.innerHTML = `<button class="on" data-e="all">All services</button>` + exams().map(([id, e]) => `<button data-e="${id}">${esc(e.name)}</button>`).join('');
      filt.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return;
        filt.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); cur = b.dataset.e; paint(); });
    }
    grid.addEventListener('click', ev => { const b = ev.target.closest('[data-buy]'); if (b) svcCheckout(b.dataset.buy); });
    paint();
  }

  /* ═══ ORDER RECORDING ═══ */
  function record(kind, sel, who, q, pay){
    const ex = P.exams[sel.exam];
    const lv = P.levels.find(l => l.id === sel.level);
    const fac = sel.fac && sel.fac !== 'auto' ? (cms().staff || []).find(s => s.id === sel.fac) : null;
    const paid = pay === 'full' ? q.total : pay === 'deposit' ? q.deposit : 0;
    const ref = (kind === 'service' ? 'SVC-' : 'PKG-') + String(Date.now()).slice(-5);
    const order = {
      id:'po' + Date.now().toString(36), ref, kind, at:new Date().toISOString(),
      name:who.name, email:who.email, phone:who.phone||'', country:who.country||'', start:who.start||'', notes:who.notes||'',
      exam:sel.exam||'', examName: ex ? ex.full : 'Individual service', variant:sel.variant||'', level: lv ? lv.name : '',
      mods: ex ? ex.modules.filter(m => (sel.mods||[]).includes(m.id)).map(m => m.name) : [],
      classes:q.classes, faculty: fac ? fac.name : (kind === 'package' ? 'Bloom to match' : ''),
      lines:q.lines.map(l => ({ label:l.label, sub:l.sub, amt:Math.round(l.amt*100)/100 })),
      subtotal:q.subtotal, vat:q.vat, total:q.total, paid, pay, status: paid ? 'paid' : 'new',
    };
    const c = cms();
    c.pkgOrders = c.pkgOrders || []; c.pkgOrders.unshift(order);
    const summary = kind === 'service' ? q.lines.map(l => l.sub.split(' ×')[0] + ' × ' + l.label).join(', ')
      : `${order.examName}${order.variant ? ' (' + order.variant + ')' : ''}, ${order.level}, ${order.classes} classes, ${order.mods.join(', ')}. Faculty: ${order.faculty}.`;
    const enq = { id:'e' + Date.now().toString(36), ref, name:who.name, email:who.email, phone:who.phone||'', country:who.country||'—',
      interest:(ex ? ex.name : 'Individual') + (kind === 'service' ? ' service' : ' package'), band:'not tested', target:'—',
      msg: summary + ` Total ${M(q.total)}${paid ? ', paid ' + M(paid) : ', payment pending'}.` + (who.notes ? ' Note: ' + who.notes : ''),
      at:new Date().toISOString().slice(0,10), status:'new' };
    c.enquiries = c.enquiries || []; c.enquiries.unshift(enq);
    cmsSave();
    try { const qq = JSON.parse(localStorage.getItem('bloom_enq_queue') || '[]'); qq.push(enq); localStorage.setItem('bloom_enq_queue', JSON.stringify(qq.slice(-40))); } catch(e){}
    const hook = (c.settings.wa || {}).webhook;
    if (hook) fetch(hook, { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ event:'order.created', order, enquiry:enq }) }).catch(() => {});
    return order;
  }

  /* ═══ OVERLAY + PAYMENT ═══ */
  function overlay(html){
    closeOv();
    const ov = document.createElement('div'); ov.className = 'pk-ov'; ov.id = 'pkOv';
    ov.innerHTML = `<div class="pk-dlg" role="dialog" aria-modal="true">${html}</div>`;
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-x]')) closeOv(); });
    document.body.appendChild(ov);
    return ov;
  }
  function closeOv(){ const o = $('pkOv'); if (o) o.remove(); }
  addEventListener('keydown', e => { if (e.key === 'Escape') closeOv(); });

  function payDialog(amount, label, onPaid){
    const test = (S.payMode || 'test') === 'test';
    const ov = overlay(`
      <div class="hd"><div class="pk-ic leaf"><i class="fa-solid fa-lock"></i></div><h3>Secure payment</h3><button class="x" data-x aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="bd">
        <div class="pk-card"><div style="display:flex;justify-content:space-between"><span>Bloom IELTS Academy</span><i class="fa-brands fa-cc-visa" style="font-size:22px"></i></div>
          <div class="num" id="pcNumV">•••• •••• •••• ••••</div><div style="display:flex;justify-content:space-between;font-size:11px;opacity:.8"><span id="pcNameV">CARDHOLDER</span><span id="pcExpV">MM/YY</span></div></div>
        <div class="pb-form">
          <div class="full"><label>Name on card</label><input id="pcName" autocomplete="cc-name"></div>
          <div class="full"><label>Card number</label><input id="pcNum" inputmode="numeric" autocomplete="cc-number" placeholder="1234 5678 9012 3456" maxlength="19"></div>
          <div><label>Expiry</label><input id="pcExp" placeholder="MM/YY" maxlength="5" autocomplete="cc-exp"></div>
          <div><label>CVC</label><input id="pcCvc" inputmode="numeric" maxlength="4" autocomplete="cc-csc"></div>
        </div>
        <div class="pk-sumrow big" style="margin-top:16px"><span>${esc(label)}</span><b>${M(amount)}</b></div>
        ${test ? `<div style="font-size:11.5px;color:var(--ink-4);margin-top:8px"><i class="fa-solid fa-flask" style="margin-right:6px"></i>Test mode — no card is charged.</div>` : ''}
      </div>
      <div class="ft"><button class="btn btn-ghost" data-x>Cancel</button><button class="btn btn-p" id="pcPay"><i class="fa-solid fa-lock"></i> Pay ${M(amount)}</button></div>`);
    const num = $('pcNum'), exp = $('pcExp'), nm = $('pcName');
    num.oninput = () => { num.value = num.value.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim(); $('pcNumV').textContent = (num.value + ' •••• •••• •••• ••••').slice(0,19); };
    exp.oninput = () => { let v = exp.value.replace(/\D/g,'').slice(0,4); if (v.length > 2) v = v.slice(0,2) + '/' + v.slice(2); exp.value = v; $('pcExpV').textContent = v || 'MM/YY'; };
    nm.oninput = () => { $('pcNameV').textContent = nm.value.toUpperCase() || 'CARDHOLDER'; };
    $('pcPay').onclick = () => {
      const bad = [[nm, nm.value.trim().length > 1], [num, num.value.replace(/\s/g,'').length >= 15], [exp, /^\d\d\/\d\d$/.test(exp.value)], [$('pcCvc'), /^\d{3,4}$/.test($('pcCvc').value)]];
      let ok = true; bad.forEach(([el, v]) => { el.classList.toggle('err', !v); if (!v) ok = false; });
      if (!ok) return;
      const b = $('pcPay'); b.disabled = true; b.innerHTML = '<span class="pk-spin"></span> Processing…';
      setTimeout(() => { closeOv(); onPaid(); }, 1300);
    };
    nm.focus();
    return ov;
  }

  /* single service checkout */
  function svcCheckout(id){
    const s = P.services.find(x => x.id === id); if (!s) return;
    let qty = 1;
    const quote = () => pkgQuote({ adds:{ [id]:qty } });
    const ov = overlay(`
      <div class="hd"><div class="pk-ic leaf"><i class="fa-solid ${s.ic||'fa-star'}"></i></div><h3>${esc(s.name)}</h3><button class="x" data-x aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="bd">
        <p style="font-size:13.5px;color:var(--ink-3);margin-bottom:16px">${esc(s.desc||'')}</p>
        <div class="pb-add on" style="margin-bottom:18px"><div class="tx"><b>Quantity</b><span>${M(s.price)} ${esc(s.unit)}</span></div>
          <div class="pb-qty"><button data-q="-1" aria-label="Fewer"><i class="fa-solid fa-minus"></i></button><span id="svQ">1</span><button data-q="1" aria-label="More"><i class="fa-solid fa-plus"></i></button></div></div>
        <div class="pb-form">
          <div class="full"><label>Full name</label><input id="svName"></div>
          <div><label>Email</label><input id="svEmail" type="email"></div>
          <div><label>Phone / WhatsApp</label><input id="svPhone"></div>
        </div>
        <div id="svTot" style="margin-top:16px"></div>
      </div>
      <div class="ft"><button class="btn btn-ghost" data-x>Cancel</button><button class="btn btn-p" id="svGo">Continue to payment <i class="fa-solid fa-arrow-right"></i></button></div>`);
    const tot = () => { const q = quote(); $('svQ').textContent = qty;
      $('svTot').innerHTML = `<div class="pk-sumrow"><span>Subtotal</span><b>${M(q.subtotal)}</b></div>${S.vatPct ? `<div class="pk-sumrow"><span>${esc(S.vatLabel||'VAT')} ${S.vatPct}%</span><b>${M(q.vat)}</b></div>` : ''}<div class="pk-sumrow big"><span>Total</span><b>${M(q.total)}</b></div>`; };
    ov.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { qty = Math.max(1, Math.min(20, qty + +b.dataset.q)); tot(); });
    tot();
    $('svGo').onclick = () => {
      const who = { name:$('svName').value.trim(), email:$('svEmail').value.trim(), phone:$('svPhone').value.trim() };
      const okN = who.name.length > 1, okE = /\S+@\S+\.\S+/.test(who.email);
      $('svName').classList.toggle('err', !okN); $('svEmail').classList.toggle('err', !okE);
      if (!okN || !okE) return;
      const q = quote();
      payDialog(q.total, s.name, () => {
        const o = record('service', { adds:{ [id]:qty } }, who, q, 'full');
        overlay(`<div class="bd pb-done"><div class="ring"><i class="fa-solid fa-check"></i></div><h3 style="font-size:22px">Payment received</h3>
          <p style="font-size:13.5px;color:var(--ink-3);margin-top:8px">${esc(s.name)} × ${qty}. A tutor will contact you within one working day to schedule it.</p>
          <div class="ref">${o.ref}</div><div><button class="btn btn-p" data-x>Done</button></div></div>`);
      });
    };
  }

  /* ═══ PACKAGE BUILDER ═══ */
  const root = $('pkgBuilder');
  if (!root) return;
  const STEPS = ['Exam','Level','Skills','Classes','Faculty','Add-ons','Review','Confirm'];
  const DKEY = 'bloom_pkg_draft';
  let D = {}; try { D = JSON.parse(localStorage.getItem(DKEY) || '{}'); } catch(e){}
  const B = { step:0, dir:1, anim:true, pay:'deposit', done:null,
    sel: Object.assign({ exam:null, variant:'', level:null, mods:[], pack:null, fac:'auto', adds:{} }, D.sel || {}),
    who: Object.assign({ name:'', email:'', phone:'', country:'', start:'', notes:'' }, D.who || {}) };
  if (B.sel.exam && !P.exams[B.sel.exam]) B.sel.exam = null;
  const qs = new URLSearchParams(location.search);
  if (qs.get('exam') && P.exams[qs.get('exam')]){ if (B.sel.exam !== qs.get('exam')){ B.sel.mods = []; B.sel.fac = 'auto'; } B.sel.exam = qs.get('exam'); if (!P.exams[B.sel.exam].variants.includes(B.sel.variant)) B.sel.variant = P.exams[B.sel.exam].variants[0] || ''; B.step = 1; }
  if (qs.get('pack') && P.packs.some(p => p.n === +qs.get('pack'))) B.sel.pack = +qs.get('pack');
  if (qs.get('svc')) setTimeout(() => svcCheckout(qs.get('svc')), 300);
  const save = () => { try { localStorage.setItem(DKEY, JSON.stringify({ sel:B.sel, who:B.who })); } catch(e){} };

  const ex = () => P.exams[B.sel.exam];
  const skills = () => pkgSkillsOf(B.sel.exam, B.sel.mods);
  function valid(i){
    const s = B.sel;
    if (i === 0) return !!ex() && (!ex().variants.length || ex().variants.includes(s.variant));
    if (i === 1) return !!s.level;
    if (i === 2) return s.mods.length > 0;
    if (i === 3) return !!s.pack;
    if (i === 6) return B.who.name.trim().length > 1 && /\S+@\S+\.\S+/.test(B.who.email) && B.who.phone.trim().length > 5;
    return true;
  }
  const reach = () => { let i = 0; while (i < 7 && valid(i)) i++; return i; };
  const hints = ['Choose an exam' , 'Choose a level', 'Select at least one skill', 'Choose a class package', '', '', 'Name, email and phone are needed', ''];

  function go(i){ i = Math.max(0, Math.min(7, i)); if (i > reach()) return; B.dir = i >= B.step ? 1 : -1; B.step = i; B.anim = true; render();
    const top = root.getBoundingClientRect().top + scrollY - 110; if (Math.abs(scrollY - top) > 200 || root.getBoundingClientRect().top < 0) scrollTo({ top, behavior:'smooth' }); }

  /* ── step bodies ── */
  const opt = (on, attrs, inner, cls) => `<button type="button" class="pb-opt ${cls||''} ${on?'on':''}" ${attrs}><span class="ck"><i class="fa-solid fa-check"></i></span>${inner}</button>`;
  const head = (n, t, s) => `<div class="pb-q">Step ${n} of 8</div><h2>${t}</h2><p class="lead">${s}</p>`;

  const BODY = [
    () => head(1, 'Which <em>exam</em> are you preparing for?', 'Each exam has its own modules, faculty and per-class rate.')
      + `<div class="pb-grid g3">${exams().map(([id, e]) => opt(B.sel.exam === id, `data-exam="${id}"`,
        `<div class="pk-ic ${e.tone}"><i class="fa-solid ${e.ic}"></i></div><b>${esc(e.name)}</b><div class="s">${esc(e.full)}</div><div class="m">from ${M(Math.round(fromRate(e)))} / class</div>`)).join('')}</div>`
      + (ex() && ex().variants.length ? `<div class="pb-var"><div class="lb">${B.sel.exam === 'oet' ? 'Your profession' : 'Which module?'}</div>${ex().variants.map(v => `<button type="button" data-var="${esc(v)}" class="${B.sel.variant === v ? 'on' : ''}">${esc(v)}</button>`).join('')}</div>` : ''),
    () => head(2, 'Where are you <em>starting</em> from?', 'Your level sets the pace and the per-class rate. Not sure? The free placement test tells you in 25 minutes.')
      + `<div class="pb-grid g3">${P.levels.map(l => opt(B.sel.level === l.id, `data-level="${l.id}"`,
        `<div class="cefr">CEFR ${esc(l.cefr)}</div><b>${esc(l.name)}</b><div class="s">${esc(l.desc)}</div><div class="m">${M(ex().rate * l.mult)} / class</div>`)).join('')}</div>
        <div style="margin-top:14px;font-size:12.5px;color:var(--ink-4)"><i class="fa-solid fa-seedling" style="color:var(--leaf-500);margin-right:6px"></i><a href="login.html?mode=signup">Take the free placement test</a> if you are unsure.</div>`,
    () => { const e = ex(), core = e.modules.filter(m => m.core).map(m => m.id), all = e.modules.map(m => m.id);
      const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
      return head(3, 'Which <em>skills</em> do you want to improve?', 'Pick individual modules, or take the full programme. Each module adds its materials and marking fee.')
      + `<div class="pb-quick"><button type="button" data-quick="core" class="${same(B.sel.mods, core)?'on':''}"><i class="fa-solid fa-layer-group"></i> All four skills</button>
          <button type="button" data-quick="all" class="${same(B.sel.mods, all)?'on':''}"><i class="fa-solid fa-star"></i> Complete programme${S.bundlePct ? ' · save ' + S.bundlePct + '%' : ''}</button>
          ${B.sel.mods.length ? `<button type="button" data-quick="none"><i class="fa-solid fa-rotate-left"></i> Clear</button>` : ''}</div>
        <div class="pb-grid g2">${e.modules.map(m => opt(B.sel.mods.includes(m.id), `data-mod="${m.id}"`,
          `<div class="pk-ic"><i class="fa-solid ${m.ic}"></i></div><div class="tx">${m.core ? '<div class="core">Core skill</div>' : ''}<b>${esc(m.name)}</b><div class="s">+${M(m.fee)}</div></div>`, 'pb-mod')).join('')}</div>`; },
    () => { const lv = P.levels.find(l => l.id === B.sel.level), rate = ex().rate * (lv ? lv.mult : 1);
      return head(4, 'How many <em>live classes</em>?', `One-to-one, ${S.classMins} minutes each. Larger packages lower the per-class price.`)
      + `<div class="pb-grid g4">${P.packs.map(p => opt(B.sel.pack === p.n, `data-pack="${p.n}"`,
        `${p.pop ? '<span class="rib">Most chosen</span>' : ''}<div class="n">${p.n}</div><b style="font-size:15px">${esc(p.label)}</b><div class="s">${esc(p.note||'')}</div>
         <div class="m">${M(rate * (1 - p.disc/100))} / class${p.disc ? `<br><span style="color:var(--ink-4);font-weight:600">save ${p.disc}%</span>` : ''}</div>`, 'pb-pack')).join('')}</div>
        <p style="font-size:12.5px;color:var(--ink-4);margin-top:14px">${esc(S.note||'')}</p>`; },
    () => { const sk = skills(), list = pkgFaculty(B.sel.exam, sk);
      return head(5, 'Choose your <em>teacher</em>', `Showing only faculty who teach ${esc(ex().name)} and at least one of your selected skills — best match first.`)
      + `<div class="pb-grid" style="gap:12px">
        ${opt(B.sel.fac === 'auto', 'data-fac="auto"', `<div style="display:flex;gap:14px;align-items:center"><div class="pk-ic leaf"><i class="fa-solid fa-wand-magic-sparkles"></i></div><div><b>Let Bloom match me</b><div class="s">We assign the best-matched teacher with availability for your start date. No faculty premium.</div></div></div>`)}
        ${list.map(f => `<div role="button" tabindex="0" class="pb-opt pb-fac ${B.sel.fac === f.id ? 'on' : ''}" data-fac="${f.id}"><span class="ck"><i class="fa-solid fa-check"></i></span>
          <div class="ph"><image-slot id="${esc(f.slot)}" shape="rect" placeholder="${esc(f.name)}"></image-slot></div>
          <div class="bd"><b>${esc(f.name)}</b><div class="rl">${esc(f.role)}</div>
            <div class="ql"><i class="fa-solid fa-certificate"></i><span>${esc(f.f.quals||'')}</span></div>
            <div class="bio">${esc(f.bio)}</div>
            <div class="chips">${f.f.skills.map(k => `<span class="${sk.includes(k)?'hit':''}">${esc(PKG_SKILLS[k]||k)}</span>`).join('')}${(f.f.expertise||[]).map(x => `<span>${esc(x)}</span>`).join('')}</div>
            <div class="meta"><span><b>${f.years}</b> years teaching</span><span>Covers <b>${f.match}/${sk.length}</b> of your skills</span><span>${f.f.premium ? '+<b>' + M(f.f.premium) + '</b> / class' : '<b>No premium</b>'}</span><span>${f.f.exams.map(x => (P.exams[x]||{}).name).filter(Boolean).join(' · ')}</span></div>
          </div></div>`).join('')}
        ${list.length ? '' : `<div style="padding:18px;text-align:center;font-size:13px;color:var(--ink-4)">No individual teacher covers this combination yet — Bloom will match you.</div>`}
      </div>`; },
    () => { const list = P.services.filter(s => s.on && (s.exam === B.sel.exam || s.exam === 'all'));
      return head(6, 'Add <em>extra feedback</em>', 'Optional. Marked scripts, recorded evaluations and full mocks, on top of your live classes.')
      + `<div class="pb-grid" style="gap:10px">${list.map(s => { const q = B.sel.adds[s.id] || 0;
        return `<div class="pb-add ${q?'on':''}"><div class="pk-ic ${s.exam==='all'?'amb':(ex().tone||'leaf')}" style="width:36px;height:36px;flex:0 0 36px;font-size:14px;border-radius:11px"><i class="fa-solid ${s.ic||'fa-star'}"></i></div>
          <div class="tx"><b>${esc(s.name)}</b><span>${esc(s.desc||'')}</span></div>
          <div class="pr">${M(s.price)}<small>${esc(s.unit)}</small></div>
          <div class="pb-qty"><button type="button" data-add="${s.id}" data-d="-1" aria-label="Fewer"><i class="fa-solid fa-minus"></i></button><span>${q}</span><button type="button" data-add="${s.id}" data-d="1" aria-label="More"><i class="fa-solid fa-plus"></i></button></div></div>`; }).join('')}</div>`; },
    () => { const s = B.sel, e = ex(), lv = P.levels.find(l => l.id === s.level);
      const fac = s.fac === 'auto' ? 'Bloom will match you' : ((cms().staff||[]).find(x => x.id === s.fac)||{}).name;
      const adds = Object.entries(s.adds).filter(([,q]) => q).map(([id,q]) => q + ' × ' + (P.services.find(x => x.id === id)||{}).name);
      const row = (k, v, st) => `<div class="rw"><div class="k">${k}</div><div class="v">${v}</div><button type="button" class="ed" data-go="${st}">Change</button></div>`;
      const w = B.who, f = (id, lab, type, full, extra) => `<div class="${full?'full':''}"><label for="w_${id}">${lab}</label>${type === 'textarea' ? `<textarea id="w_${id}" data-w="${id}" rows="3">${esc(w[id])}</textarea>` : `<input id="w_${id}" data-w="${id}" type="${type}" value="${esc(w[id])}" ${extra||''}>`}</div>`;
      return head(7, 'Review your <em>programme</em>', 'Check every choice, then tell us who you are. The price on the right updates with any change.')
      + `<div class="pb-review">
          ${row('Exam', esc(e.full) + (s.variant ? ' · ' + esc(s.variant) : ''), 0)}
          ${row('Level', esc(lv.name) + ' · CEFR ' + esc(lv.cefr), 1)}
          ${row('Skills', s.mods.map(id => esc((e.modules.find(m => m.id === id)||{}).name)).join(' · '), 2)}
          ${row('Live classes', s.pack + ' × ' + S.classMins + ' min, one-to-one', 3)}
          ${row('Faculty', esc(fac), 4)}
          ${row('Add-ons', adds.length ? adds.map(esc).join('<br>') : '<span style="color:var(--ink-4)">None</span>', 5)}
        </div>
        <div class="pb-form">${f('name','Full name','text',1,'autocomplete="name"')}${f('email','Email','email',0,'autocomplete="email"')}${f('phone','Phone / WhatsApp','tel',0,'autocomplete="tel"')}
          ${f('country','Country','text',0,'autocomplete="country-name"')}${f('start','Preferred start date','date',0)}${f('notes','Anything we should know? Target score, exam date, weak areas','textarea',1)}</div>`; },
    () => { const q = pkgQuote(B.sel);
      const po = (id, t, s, amt) => opt(B.pay === id, `data-pay="${id}"`, `<b>${t}</b><div class="s">${s}</div><div class="m">${amt}</div>`);
      return head(8, 'Confirm your <em>enrolment</em>', 'Reserve your teacher and start date now. Every package is itemised on the right — nothing is added later.')
      + `<div class="pb-pay">
          ${po('deposit', 'Pay the deposit', S.depositPct + '% now, the balance before your first class.', M(q.deposit) + ' today')}
          ${po('full', 'Pay in full', 'Settle the whole programme now.', M(q.total) + ' today')}
          ${po('later', 'Submit enrolment', 'No payment now — an adviser confirms your timetable and sends a payment link.', 'Pay later')}
        </div>
        <label style="display:flex;gap:10px;align-items:flex-start;font-size:12.5px;color:var(--ink-3);cursor:pointer"><input type="checkbox" id="pbTerms" style="margin-top:3px"> <span>I accept the <a href="terms.html" target="_blank">terms</a> — free cancellation up to 14 days before the first class; unused classes valid for 6 months.</span></label>`; },
  ];

  function done(o){
    return `<div class="pb-done"><div class="ring"><i class="fa-solid fa-check"></i></div>
      <div class="eb" style="justify-content:center">${o.paid ? 'Payment received' : 'Enrolment submitted'}</div>
      <h2>Welcome to Bloom, ${esc(o.name.split(' ')[0])}.</h2>
      <p class="lead" style="margin:10px auto 0">${o.paid ? `We have received ${M(o.paid)}.` : 'No payment has been taken.'} Your adviser will confirm the timetable${o.faculty && o.faculty !== 'Bloom to match' ? ' with ' + esc(o.faculty) : ''} within one working day by email and WhatsApp.</p>
      <div class="ref">Reference ${o.ref}</div>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn btn-p" href="login.html?mode=signup"><i class="fa-solid fa-seedling"></i> Create my account</a><button class="btn btn-ghost" type="button" id="pbAgain">Build another package</button></div></div>`;
  }

  /* ── summary ── */
  let shown = 0, prevKeys = [];
  function tween(el, to){
    const from = shown, t0 = performance.now(); shown = to;
    if (document.visibilityState !== 'visible' || from === to){ el.textContent = M(to); return; }
    const tick = t => { const k = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - k, 3); el.textContent = M(Math.round(from + (to - from) * e)); if (k < 1) requestAnimationFrame(tick); else el.textContent = M(to); };
    requestAnimationFrame(tick);
  }
  function summary(){
    const q = pkgQuote(B.sel), e = ex(), lv = P.levels.find(l => l.id === B.sel.level);
    const keys = q.lines.map(l => l.k + l.label);
    const sel = [e && (e.name + (B.sel.variant ? ' ' + B.sel.variant : '')), lv && lv.name, B.sel.pack && B.sel.pack + ' classes'].filter(Boolean).join(' · ');
    $('pbSum').innerHTML = `<div class="eb">Your package</div><h3>${e ? esc(e.full) : 'Start by choosing an exam'}</h3><div class="sel">${esc(sel || 'Your itemised price builds here as you choose.')}</div>
      <div class="pb-lines">${q.lines.length ? q.lines.map((l, i) => `<div class="pb-line ${l.amt < 0 ? 'neg' : ''} ${prevKeys.includes(keys[i]) ? '' : 'new'}"><div class="tx"><b>${esc(l.label)}</b><span>${esc(l.sub)}</span></div><div class="a">${M(l.amt)}</div></div>`).join('') : '<div class="pb-empty">Nothing selected yet</div>'}</div>
      <div class="pb-tot"><span>Subtotal</span><b>${M(q.subtotal)}</b></div>
      ${S.vatPct ? `<div class="pb-tot"><span>${esc(S.vatLabel||'VAT')} ${S.vatPct}%</span><b>${M(q.vat)}</b></div>` : ''}
      <div class="pb-big"><span>Total</span><b id="pbTotal">${M(shown)}</b></div>
      ${q.total && S.depositPct ? `<div class="pb-dep"><span>Deposit to reserve (${S.depositPct}%)</span><b>${M(q.deposit)}</b></div>` : ''}
      <div class="pb-fine">${q.classes ? 'Effective ' + M(q.total / q.classes) + ' per class including everything. ' : ''}Prices set by Bloom and shown ${S.vatPct ? 'with VAT itemised' : 'tax-inclusive'}.</div>`;
    prevKeys = keys;
    tween($('pbTotal'), q.total);
    const bar = $('pbBar');
    if (bar){ bar.classList.toggle('on', q.total > 0 && !B.done); document.body.classList.toggle('pb-bar-on', q.total > 0 && !B.done); bar.querySelector('.t').textContent = M(q.total); bar.querySelector('small').textContent = q.lines.length + ' item' + (q.lines.length === 1 ? '' : 's') + ' · tap for breakdown'; }
  }

  function render(){
    const r = reach();
    $('pbRail').innerHTML = `<span class="fill" style="width:calc(${(B.done ? 7 : B.step) / 7} * (100% - 100%/8))"></span>` + STEPS.map((s, i) =>
      `<button type="button" class="pb-dot ${i === B.step && !B.done ? 'on' : ''} ${(i < B.step || B.done) ? 'done' : ''}" data-go="${i}" ${i > r ? 'disabled' : ''}><i>${i < B.step || B.done ? '<span class="fa-solid fa-check"></span>' : i + 1}</i><span>${s}</span></button>`).join('');
    const panel = $('pbPanel');
    if (B.done) panel.innerHTML = `<div class="pb-step">${done(B.done)}</div>`;
    else {
      const ok = valid(B.step);
      const last = B.step === 7;
      const q = pkgQuote(B.sel);
      const cta = !last ? `Continue <i class="fa-solid fa-arrow-right"></i>` : B.pay === 'later' ? `<i class="fa-solid fa-paper-plane"></i> Submit enrolment` : `<i class="fa-solid fa-lock"></i> Pay ${M(B.pay === 'full' ? q.total : q.deposit)}`;
      panel.innerHTML = `<div class="pb-step ${B.anim ? (B.dir < 0 ? 'back' : '') : 'still'}">${BODY[B.step]()}
        <div class="pb-nav"><span class="hint">${ok ? (B.step === 4 || B.step === 5 ? 'Optional — you can skip this step' : '') : hints[B.step]}</span>
          ${B.step ? `<button type="button" class="btn btn-ghost" data-go="${B.step - 1}"><i class="fa-solid fa-arrow-left"></i> Back</button>` : ''}
          <button type="button" class="btn btn-p" id="pbNext" ${ok ? '' : 'disabled'}>${cta}</button></div></div>`;
    }
    B.anim = false;
    summary(); save();
  }

  function submit(){
    if (!$('pbTerms').checked){ $('pbTerms').parentElement.style.color = 'var(--coral)'; return; }
    const q = pkgQuote(B.sel);
    const finish = () => { B.done = record('package', B.sel, B.who, q, B.pay); B.anim = true; render(); try { localStorage.removeItem(DKEY); } catch(e){} };
    if (B.pay === 'later') finish();
    else payDialog(B.pay === 'full' ? q.total : q.deposit, B.pay === 'full' ? 'Programme in full' : 'Deposit (' + S.depositPct + '%)', finish);
  }

  root.addEventListener('click', ev => {
    const t = ev.target.closest('[data-exam],[data-var],[data-level],[data-mod],[data-quick],[data-pack],[data-fac],[data-add],[data-go],[data-pay],#pbNext,#pbAgain');
    if (!t) return;
    const s = B.sel, d = t.dataset;
    if (t.id === 'pbNext'){ if (B.step === 7) submit(); else go(B.step + 1); return; }
    if (t.id === 'pbAgain'){ B.done = null; B.step = 0; B.sel = { exam:null, variant:'', level:null, mods:[], pack:null, fac:'auto', adds:{} }; B.anim = true; render(); return; }
    if (d.go !== undefined){ go(+d.go); return; }
    if (d.exam){ if (s.exam !== d.exam){ s.mods = []; s.fac = 'auto'; s.adds = {}; s.variant = (P.exams[d.exam].variants[0] || ''); } s.exam = d.exam; }
    else if (d.var) s.variant = d.var;
    else if (d.level) s.level = d.level;
    else if (d.mod){ s.mods = s.mods.includes(d.mod) ? s.mods.filter(x => x !== d.mod) : s.mods.concat(d.mod); }
    else if (d.quick){ const e = ex(); s.mods = d.quick === 'none' ? [] : e.modules.filter(m => d.quick === 'all' || m.core).map(m => m.id); }
    else if (d.pack) s.pack = +d.pack;
    else if (d.fac) s.fac = d.fac;
    else if (d.add){ const v = Math.max(0, Math.min(20, (s.adds[d.add] || 0) + +d.d)); if (v) s.adds[d.add] = v; else delete s.adds[d.add]; }
    else if (d.pay) B.pay = d.pay;
    /* drop a teacher who no longer fits the exam/skill selection */
    if (s.fac !== 'auto' && !pkgFaculty(s.exam, skills()).some(f => f.id === s.fac)) s.fac = 'auto';
    render();
  });
  root.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('.pb-fac')){ ev.preventDefault(); ev.target.click(); } });
  root.addEventListener('input', ev => {
    const k = ev.target.dataset.w; if (!k) return;
    B.who[k] = ev.target.value; save();
    const ok = valid(6), n = $('pbNext'); if (n) n.disabled = !ok;
    const h = root.querySelector('.pb-nav .hint'); if (h) h.textContent = ok ? '' : hints[6];
  });
  const bar = $('pbBar');
  if (bar) bar.querySelector('.btn').onclick = () => { const s = $('pbSum'); scrollTo({ top: s.getBoundingClientRect().top + scrollY - 90, behavior:'smooth' }); };
  render();
})();
