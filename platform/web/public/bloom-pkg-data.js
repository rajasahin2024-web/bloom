/* ═══ BLOOM — Flexible English Test Preparation Packages ═══
   Seed configuration for the package builder. Merged into the CMS store, so
   every price, pack size, module, service and faculty assignment is edited
   in Admin → Public website → Packages & pricing and never hardcoded. */
CMS_SEED.pkg = {
  settings:{ currency:'€', vatPct:22, vatLabel:'VAT (Italy)', depositPct:25, bundlePct:15, classMins:60,
    note:'Classes are live and one-to-one, 60 minutes each, valid for 6 months from the first session.' },
  exams:{
    ielts:{ on:true, name:'IELTS', full:'IELTS Academic & General Training', rate:32, ic:'fa-seedling', tone:'leaf',
      variants:['Academic','General Training'],
      blurb:'Band 0–9 across four skills. Academic for study and professional registration, General Training for migration and work.',
      modules:[
        { id:'i-l', name:'Listening', sk:['listening'], fee:25, core:true, ic:'fa-headphones' },
        { id:'i-r', name:'Reading', sk:['reading'], fee:25, core:true, ic:'fa-book-open' },
        { id:'i-w1', name:'Writing Task 1', sk:['writing'], fee:30, core:true, ic:'fa-chart-line' },
        { id:'i-w2', name:'Writing Task 2', sk:['writing'], fee:35, core:true, ic:'fa-pen-nib' },
        { id:'i-s', name:'Speaking', sk:['speaking'], fee:30, core:true, ic:'fa-microphone' },
        { id:'i-gv', name:'Grammar and Vocabulary', sk:['language'], fee:20, ic:'fa-spell-check' },
        { id:'i-mk', name:'Mock Examinations', sk:['mocks'], fee:45, ic:'fa-stopwatch' },
        { id:'i-wf', name:'Writing Assessment and Feedback', sk:['writing'], fee:40, ic:'fa-marker' } ] },
    toefl:{ on:true, name:'TOEFL', full:'TOEFL iBT', rate:36, ic:'fa-building-columns', tone:'sky',
      variants:[], blurb:'Scored 0–120 with integrated tasks that combine reading, listening and speaking or writing in a single response.',
      modules:[
        { id:'t-r', name:'Reading', sk:['reading'], fee:25, core:true, ic:'fa-book-open' },
        { id:'t-l', name:'Listening', sk:['listening'], fee:25, core:true, ic:'fa-headphones' },
        { id:'t-s', name:'Speaking', sk:['speaking'], fee:30, core:true, ic:'fa-microphone' },
        { id:'t-w', name:'Writing', sk:['writing'], fee:30, core:true, ic:'fa-pen-nib' },
        { id:'t-av', name:'Academic Vocabulary', sk:['language'], fee:20, ic:'fa-spell-check' },
        { id:'t-it', name:'Integrated Tasks', sk:['speaking','writing'], fee:35, ic:'fa-diagram-project' },
        { id:'t-mk', name:'Mock Examinations', sk:['mocks'], fee:45, ic:'fa-stopwatch' },
        { id:'t-pa', name:'Performance Analysis', sk:['mocks'], fee:30, ic:'fa-chart-simple' } ] },
    oet:{ on:true, name:'OET', full:'Occupational English Test', rate:42, ic:'fa-stethoscope', tone:'cor',
      variants:['Medicine','Nursing','Dentistry','Pharmacy','Other profession'],
      blurb:'Healthcare English for GMC, NMC, AHPRA and DHA registration. Every task is clinical and written for your profession.',
      modules:[
        { id:'o-l', name:'Listening', sk:['listening'], fee:25, core:true, ic:'fa-headphones' },
        { id:'o-r', name:'Reading', sk:['reading'], fee:25, core:true, ic:'fa-book-open' },
        { id:'o-w', name:'Writing (Referral Letters)', sk:['writing'], fee:40, core:true, ic:'fa-envelope-open-text' },
        { id:'o-s', name:'Speaking (Role-play)', sk:['speaking'], fee:40, core:true, ic:'fa-user-doctor' },
        { id:'o-mv', name:'Medical Vocabulary', sk:['language'], fee:25, ic:'fa-notes-medical' },
        { id:'o-cc', name:'Clinical Communication', sk:['speaking'], fee:35, ic:'fa-comments' },
        { id:'o-wc', name:'Writing Corrections', sk:['writing'], fee:35, ic:'fa-marker' },
        { id:'o-sa', name:'Speaking Assessment', sk:['speaking'], fee:35, ic:'fa-clipboard-check' } ] },
  },
  levels:[
    { id:'beg', name:'Beginner', cefr:'A2–B1', mult:0.9, desc:'Building the foundations — grammar, core vocabulary and the exam format from the start.' },
    { id:'int', name:'Intermediate', cefr:'B1–B2', mult:1, desc:'Comfortable in English, aiming for the next band. Strategy, timing and accuracy.' },
    { id:'adv', name:'Advanced', cefr:'B2–C1', mult:1.15, desc:'Polishing for a high target — Band 7.5+, TOEFL 100+ or OET grade B in every sub-test.' } ],
  packs:[
    { id:'p4', n:4, disc:0, label:'Starter', note:'Fix one weakness' },
    { id:'p8', n:8, disc:5, label:'Focus', note:'One skill, properly' },
    { id:'p12', n:12, disc:10, label:'Intensive', note:'Two to three skills', pop:true },
    { id:'p20', n:20, disc:15, label:'Complete', note:'Full exam preparation' } ],
  services:[
    { id:'s1', on:true, exam:'ielts', name:'IELTS Writing Task 1 Assessment', price:18, unit:'per script', ic:'fa-chart-line', desc:'Marked against all four Task 1 criteria with a band and a rewritten overview.' },
    { id:'s2', on:true, exam:'ielts', name:'IELTS Writing Task 2 Assessment', price:22, unit:'per essay', ic:'fa-pen-nib', desc:'Criterion-by-criterion band, line comments and one paragraph rewritten with you.' },
    { id:'s3', on:true, exam:'ielts', name:'IELTS Speaking Evaluation', price:28, unit:'per session', ic:'fa-microphone', desc:'A full three-part interview under exam conditions, recorded and banded.' },
    { id:'s4', on:true, exam:'toefl', name:'TOEFL Writing Feedback', price:22, unit:'per response', ic:'fa-pen-nib', desc:'Integrated or academic discussion response scored on the ETS 0–5 rubric.' },
    { id:'s5', on:true, exam:'toefl', name:'TOEFL Speaking Practice', price:30, unit:'per session', ic:'fa-microphone', desc:'Four timed tasks with delivery, language-use and topic-development feedback.' },
    { id:'s6', on:true, exam:'oet', name:'OET Referral Letter Correction', price:26, unit:'per letter', ic:'fa-envelope-open-text', desc:'Marked twice — by a language examiner and by a practising clinician.' },
    { id:'s7', on:true, exam:'oet', name:'OET Speaking Role-play Session', price:38, unit:'per session', ic:'fa-user-doctor', desc:'Two role-plays for your profession with clinical-communication criteria feedback.' },
    { id:'s8', on:true, exam:'all', name:'Individual Mock Test', price:39, unit:'per test', ic:'fa-stopwatch', desc:'A full timed mock in the official format, with a score report for every part.' },
    { id:'s9', on:true, exam:'all', name:'Personalised Study Plan', price:29, unit:'one-off', ic:'fa-route', desc:'A week-by-week plan built from your placement result, target and exam date.' },
    { id:'s10', on:true, exam:'all', name:'One-to-One Consultation', price:35, unit:'30 minutes', ic:'fa-comments', desc:'Which exam, which target, how long — answered by a senior tutor.' } ],
  faculty:{
    st2:{ on:true, exams:['ielts','toefl'], skills:['listening','reading','mocks'], premium:8,
      quals:'PhD Applied Linguistics · CELTA · Former IELTS examiner (British Council)', expertise:['Listening accuracy','Reading timing','Answer transfer'] },
    st3:{ on:true, exams:['ielts','toefl'], skills:['writing','language','mocks'], premium:10,
      quals:'PhD English Language · DELTA · Cambridge writing examiner trainer', expertise:['Task 2 structure','Band 7 grammar','Coherence and cohesion'] },
    st4:{ on:true, exams:['ielts','toefl'], skills:['speaking','language','mocks'], premium:8,
      quals:'MA TESOL · CELTA · Former IELTS speaking examiner', expertise:['Part 2 fluency','Pronunciation','TOEFL independent speaking'] },
    st5:{ on:true, exams:['ielts','toefl'], skills:['reading','writing','language'], premium:4,
      quals:'MA English Studies · CELTA', expertise:['Reading strategy','Task 1 reports','Paraphrase'] },
    st6:{ on:true, exams:['ielts','oet'], skills:['writing','speaking','language'], premium:0,
      quals:'MA English · CELTA · TKT Modules 1–3', expertise:['Articles and tenses','Essay planning','South Asian learners'] },
    st7:{ on:true, exams:['oet','ielts'], skills:['listening','reading','writing','speaking','language','mocks'], premium:12,
      quals:'MBBS · MA Medical Education · OET-trained teacher', expertise:['Referral letters','Clinical role-plays','GMC and NMC registration'] },
    st8:{ on:true, exams:['ielts','toefl'], skills:['speaking','listening','language'], premium:0,
      quals:'MA Linguistics · CELTA', expertise:['Speaking extension','Final consonants','East Asian learners'] },
  },
};
CMS_SEED.pkgOrders = [];

const PKG_SKILLS = { listening:'Listening', reading:'Reading', writing:'Writing', speaking:'Speaking', language:'Grammar & vocabulary', mocks:'Mocks & analysis' };

function pkgCfg(){ const c = cms(); if (!c.pkg) c.pkg = JSON.parse(JSON.stringify(CMS_SEED.pkg)); return c.pkg; }
function pkgMoney(n, cur){
  cur = cur || pkgCfg().settings.currency || '€';
  const r = Math.round(n * 100) / 100, neg = r < 0, a = Math.abs(r);
  const s = a % 1 ? a.toLocaleString('en-GB', { minimumFractionDigits:2, maximumFractionDigits:2 }) : a.toLocaleString('en-GB');
  return (neg ? '−' : '') + cur + s;
}
/* faculty joined with the staff directory; filtered to exam + any selected skill */
function pkgFaculty(exam, skills){
  const P = pkgCfg();
  return (cms().staff || []).filter(s => s.status === 'published').map(s => ({ ...s, f:P.faculty[s.id] }))
    .filter(x => x.f && x.f.on && (!exam || x.f.exams.includes(exam)))
    .map(x => ({ ...x, match: skills && skills.length ? skills.filter(k => x.f.skills.includes(k)).length : 0 }))
    .filter(x => !skills || !skills.length || x.match > 0)
    .sort((a, b) => b.match - a.match || b.years - a.years);
}
function pkgSkillsOf(examId, mods){
  const ex = pkgCfg().exams[examId]; if (!ex) return [];
  const out = [];
  ex.modules.filter(m => mods.includes(m.id)).forEach(m => m.sk.forEach(k => { if (!out.includes(k)) out.push(k); }));
  return out;
}
/* sel = { exam, level, mods:[], pack:n, fac:'auto'|staffId, adds:{svcId:qty} } */
function pkgQuote(sel){
  const P = pkgCfg(), S = P.settings, lines = [];
  const ex = P.exams[sel.exam], lv = P.levels.find(l => l.id === sel.level) || { mult:1, name:'' };
  const pack = P.packs.find(p => p.n === +sel.pack);
  const n = +sel.pack || 0;
  if (ex && n){
    const rate = ex.rate * lv.mult;
    lines.push({ k:'classes', label: n + ' live one-to-one classes', sub: n + ' × ' + pkgMoney(rate) + ' · ' + ex.name + (lv.name ? ', ' + lv.name + (lv.mult !== 1 ? ' ×' + lv.mult : '') : ''), amt: n * rate });
    if (pack && pack.disc) lines.push({ k:'disc', label: pack.label + ' package saving', sub: pack.disc + '% off classes', amt: -n * rate * pack.disc / 100 });
    const f = sel.fac && sel.fac !== 'auto' ? P.faculty[sel.fac] : null;
    const st = f && (cms().staff || []).find(s => s.id === sel.fac);
    if (f && f.premium) lines.push({ k:'fac', label: 'Faculty selection · ' + (st ? st.name : ''), sub: n + ' × ' + pkgMoney(f.premium) + ' per class', amt: n * f.premium });
  }
  if (ex && sel.mods && sel.mods.length){
    const mods = ex.modules.filter(m => sel.mods.includes(m.id));
    const sum = mods.reduce((a, m) => a + m.fee, 0);
    const all = mods.length === ex.modules.length;
    lines.push({ k:'mods', label: (all ? 'Complete programme' : mods.length + ' skill module' + (mods.length > 1 ? 's' : '')), sub: mods.map(m => m.name).join(' · '), amt: sum });
    if (all && S.bundlePct) lines.push({ k:'bundle', label: 'Complete programme saving', sub: S.bundlePct + '% off modules', amt: -sum * S.bundlePct / 100 });
  }
  Object.entries(sel.adds || {}).forEach(([id, q]) => {
    const sv = P.services.find(s => s.id === id); if (!sv || !q) return;
    lines.push({ k:'add', id, label: sv.name, sub: q + ' × ' + pkgMoney(sv.price) + ' ' + sv.unit, amt: q * sv.price });
  });
  const subtotal = Math.round(lines.reduce((a, l) => a + l.amt, 0) * 100) / 100;
  const vat = Math.round(subtotal * (S.vatPct || 0)) / 100;
  const total = subtotal + vat;
  return { lines, subtotal, vat, total, deposit: Math.round(total * (S.depositPct || 0)) / 100, classes:n };
}
