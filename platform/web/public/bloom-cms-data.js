/* ═══ BLOOM — website CMS content store ═══
   Seed content lives here; the site-admin panel writes overrides to
   localStorage under `bloom_cms`, and every public page reads through cms(). */

/* Bump CMS_VERSION whenever the seed content below is corrected. Any saved
   snapshot from an older version is discarded on load, so a correction here
   is never permanently shadowed by a browser that has used the admin panel. */
const CMS_VERSION = 5;

const CMS_SEED = {
  blogs: [
    { id:'b1', body:`Half a band is roughly a hundred focused hours. That number is not a threat — it is a budget. Spend it on the wrong four things and you will sit the test again at 6.5.

## Task Response is where most 6.5 scripts fail
Not language. Structure. The Band 6 descriptor says a candidate "addresses all parts of the task, though some parts are more fully covered than others". The Band 7 descriptor says they "present a clear position throughout".

Read those two sentences again. The difference is not vocabulary — it is whether your position survives from the introduction to the conclusion without drifting. Most 6.5 essays state a view, then spend body paragraph two arguing the other side without signalling it, then restate the original view at the end. The examiner reads that as an unclear position.

## Develop two ideas, not four
A 6.5 script typically lists four reasons with one sentence each. A 7.0 script takes two and develops each one properly: topic sentence, explanation, specific example, link back to the question.

- Four listed reasons read as a plan, not an argument
- Two developed reasons demonstrate the thing being marked
- Specificity is what makes an example count — a named country, a real figure, a concrete situation

## Lexical Resource rewards precision, not ambition
Band 7 asks for "sufficient range to allow some flexibility and precision" and use of "less common items with some awareness of style". It does not ask for impressive words.

An impressive word used slightly wrongly costs more than a simple word used correctly. "Mitigate the problem" is precise. "Ameliorate the quandary" is a candidate who has memorised a list. Examiners can tell the difference instantly, and they mark accuracy.

## Grammatical Range: frequent error-free sentences
This is the phrase that matters — "frequent error-free sentences". Not complex sentences. Error-free ones.

If a structure is not secure under exam pressure, do not use it. Write shorter sentences that are correct and vary how you open them. A script of accurate medium-length sentences scores above a script of ambitious long ones that collapse in the middle.

## What to actually do this week
Write one Task 2. Get it marked against all four criteria. Fix only your lowest criterion in the next essay. Repeat.

Students who write five essays and read the feedback on none of them do not improve. Students who write two and act on both do.`, title:'Band 6.5 to 7.0: the four things that actually move the needle', slug:'band-65-to-7',
      cat:'Strategy', author:'Dr. Elena Marchetti', date:'2026-08-28', read:8, hero:'blog-1', featured:true, status:'published',
      excerpt:'Half a band is roughly a hundred focused hours — but only if those hours target the right four things. Here is what separates a 6.5 script from a 7.0 one, criterion by criterion.',
      tags:['Writing','Band descriptors'] },
    { id:'b2', body:`True / False / Not Given is the most-failed question type in IELTS Reading, and almost always for the same reason: candidates think NOT GIVEN means "the passage does not say it clearly".

It does not. NOT GIVEN means the passage contains no information either way.

## The three-question procedure
Apply these in order, and stop at the first one that answers.

- Does the passage mention this topic at all? If no, the answer is NOT GIVEN.
- Does the passage state something that directly contradicts the statement? If yes, the answer is FALSE.
- Does the passage state the same thing in different words? If yes, TRUE. If none of the three, NOT GIVEN.

If you find yourself reasoning about what the writer probably thinks, you are writing an essay, not answering the question. That is the signal for NOT GIVEN.

## Qualifiers that create FALSE
The statement adds or changes a qualifier the passage did not use: all, some, most, only, never, always, the first, the largest.

If the passage says "many researchers" and the statement says "all researchers", the answer is FALSE — the passage contradicts the scope of the claim.

## Qualifiers that create NOT GIVEN
The statement adds a comparison, a cause or a motive the passage never makes: "primarily because", "more than", "in order to".

The passage states the fact. It does not state the reason. Adding a reason the text does not supply is the single most common trap in the whole paper.

## Yes / No / Not Given is the same procedure
Applied to the writer's opinion rather than to fact. Look for evaluative language — "surprisingly", "unfortunately", "it is regrettable" — because that is where the opinion actually lives. A passage can present a fact neutrally and still carry an opinion two sentences later.

## Timing
These questions follow passage order. If you cannot find question 6, it sits between the locations of 5 and 7. Never search the whole passage — that is how candidates lose the paper rather than the question.`, title:'True / False / Not Given: a three-question procedure that removes the guesswork', slug:'tfng-procedure',
      cat:'Reading', author:'James Okonkwo', date:'2026-08-21', read:6, hero:'blog-2', featured:true, status:'published',
      excerpt:'The most-failed question type in IELTS Reading, reduced to three questions you ask in order. Plus the qualifier words that turn a TRUE into a FALSE.',
      tags:['Reading','Question types'] },
    { id:'b3', body:`Two minutes is longer than it sounds. Most candidates run out somewhere around seventy seconds, stop, and then apologise — which costs more than the silence did.

## Why it happens
You prepared content, not structure. Four bullet points, four short answers, and then nothing left to say.

The card gives you four prompts. The last one is always the "explain why" prompt, and it is the only one that genuinely extends. Everything before it is setup.

## Fix one: spend most of your time on the last bullet
Treat the first three bullets as thirty seconds total. The final bullet — why it mattered, why it stayed with you, what it changed — carries the remaining ninety.

That is where reflection lives, and reflection is inexhaustible in a way that description is not.

## Fix two: one anecdote, not three general statements
A specific occasion is easier to extend than a general description. "She was very kind" runs dry immediately. "There was one evening when I had failed an exam and she did not mention it once" leads somewhere on its own.

## Fix three: sensory detail
What you saw, heard, felt. Detail is not padding — the examiner is listening for range, and concrete description recruits more precise vocabulary than abstract summary does.

## Fix four: the preparation minute is for nouns, not sentences
Write four nouns, one per bullet. Not sentences.

Sentences get read aloud, and read-aloud answers sound rehearsed — which examiners notice and which does not help your fluency score. Nouns prompt natural speech.

## Two tenses that lift the answer
- Past perfect for background: "I had never travelled alone before that trip."
- Second conditional for reflection: "If I hadn't met her, I would probably be a far more anxious person."

Both demonstrate grammatical range inside an answer you were giving anyway. That is the cheapest mark in the Speaking test.`, title:'Why your Part 2 answer runs out at 70 seconds — and four ways to fix it', slug:'part-2-extension',
      cat:'Speaking', author:'Michael Chen', date:'2026-08-14', read:7, hero:'blog-3', featured:false, status:'published',
      excerpt:'Almost every candidate who fails Part 2 fails it the same way: they say everything they planned in seventy seconds and then stop. Four extension techniques that hold two minutes.',
      tags:['Speaking','Fluency'] },
    { id:'b4', body:`If your first language is Hindi, Urdu, Bengali, Tamil, Punjabi or Telugu, articles are almost certainly your most frequent error in IELTS Writing. Not because your English is weak — because your language does not have them.

There is no article system to transfer from, so there is nothing for intuition to build on. That means this has to be a decision, not a feeling.

## The decision tree
Ask three questions about every singular noun.

- Is it countable? If no, use no article: "Pollution is a problem." "Water is essential."
- Is it specific — does the reader know which one? If yes, use "the".
- Is this the first mention of one of many? Use "a" or "an".

## Where the marks actually go
General statements. This is where the overwhelming majority of IELTS article errors occur, and it is the case that feels most wrong to a Hindi or Bengali speaker.

When you make a general claim about a plural or uncountable noun, you use no article at all:

- Correct: "Children in developing countries often lack textbooks."
- Wrong: "The children in developing countries often lack textbooks."
- Correct: "Governments should invest in renewable energy."
- Wrong: "Governments should invest in the renewable energy."

Adding "the" to a general statement narrows it to a specific group you never identified. The examiner reads it as an error, and it recurs in every paragraph.

## Fixed expressions to memorise
These do not follow the tree. Learn them as units: in hospital, at university, by car, on foot, at home, in prison, on the whole, in general.

## Proofread by reading only the nouns
In your last three minutes, do not read for meaning. Read only the nouns.

For each singular countable noun, ask the three questions. This recovers more marks for South Asian candidates than any other single check — usually half a band on Grammatical Range and Accuracy, because it removes an error that appears fifteen times in one script.`, title:'Articles for Hindi, Urdu and Bengali speakers: the decision tree', slug:'articles-decision-tree',
      cat:'Grammar', author:'Anjali Prasad', date:'2026-08-06', read:9, hero:'blog-4', featured:false, status:'published',
      excerpt:'If your first language has no article system, a/an/the is probably costing you more marks than anything else in your writing. Three questions, asked in order, fix most of it.',
      tags:['Grammar','First language'] },
    { id:'b5', body:`Requirements move every admissions cycle, and departments enforce them more tightly than the university's own published minimum. Here is what actually changed, and the rule that catches most applicants.

## The per-skill minimum is the real requirement
A university might advertise 6.5 overall. The department will often add "with no band below 6.0" — and increasingly "no band below 6.5".

That second clause is what rejects applications. A candidate with 7.5 Listening, 7.0 Reading, 7.0 Speaking and 5.5 Writing has 6.5 overall and fails the requirement. Their overall band is fine; one skill sinks the application.

Plan your target around the per-skill floor, not the average. If you need 6.5 with nothing below 6.0, your weakest skill is your real target.

## What shifted this cycle
- More Russell Group departments now state a per-skill minimum where they previously published only an overall figure
- Several postgraduate courses in health and education moved from 6.5 to 7.0 overall
- Pre-sessional English pathways are being offered more readily to candidates half a band short, which is a genuine route rather than a consolation

## One-Skill Retake is now widely accepted
You can resit a single component rather than the whole test. Acceptance is not universal, so confirm with the specific department in writing before you book — but where it is accepted, it changes the arithmetic of a near miss entirely.

## Check three things, in writing
- The overall band the department requires, not the university's general minimum
- The per-skill floor
- Whether One-Skill Retake and pre-sessional routes are accepted

Get the answer by email from the admissions office for your course, not from a league-table summary. Requirements vary by department within the same institution, and the published figure is usually the floor rather than the reality.`, title:'UK university IELTS requirements 2027: what changed', slug:'uk-requirements-2027',
      cat:'Study abroad', author:'Paulo Mendes', date:'2026-07-30', read:5, hero:'blog-5', featured:true, status:'published',
      excerpt:'Several Russell Group departments have raised their per-skill minimums for 2027 entry. A department-by-department summary, and what it means if you are sitting this autumn.',
      tags:['Requirements','UK'] },
    { id:'b6', body:`Both are accepted for GMC registration. They are not equally suited to every candidate, and the honest answer depends on what you find difficult rather than on which is "easier".

## What each one requires
IELTS Academic: 7.0 in each of the four skills, with 7.5 overall. Every skill. A 6.5 in Writing fails the requirement regardless of your overall score.

OET: grade B in each of the four sub-tests, which maps to roughly the same level.

## The case for OET
The content is clinical. You read discharge summaries and referral letters; you write a referral letter; you role-play a consultation with a patient.

If you are a practising clinician, the vocabulary is already yours. You are not being asked to write an essay about whether governments should fund the arts — you are doing a version of your job in English.

## The case for IELTS
It is cheaper, offered far more often, and accepted for everything else you may need — visas, university courses, other regulators. One IELTS result serves several purposes.

If you also intend to apply for a postgraduate course, IELTS is usually the more efficient choice.

## The honest decision rule
- If Writing is your weakest skill and you are a practising clinician, OET is generally the better bet. A referral letter has a fixed structure you can learn; a Task 2 essay requires argumentation you may never have needed in English.
- If your English is strong across all four skills and you need the result for more than registration, take IELTS.
- If you have failed IELTS twice on Writing alone, switch. Repeating the same test with the same weakness is not a strategy.

## What does not differ
Both require genuine clinical-level English. Neither has a shortcut, and neither is meaningfully easier than the other — they are differently shaped, and the right choice is the one shaped like your strengths.`, title:'OET or IELTS for GMC registration? An honest comparison', slug:'oet-or-ielts-gmc',
      cat:'Medical', author:'Dr. Rana Yusuf', date:'2026-07-22', read:10, hero:'blog-6', featured:false, status:'published',
      excerpt:'Both are accepted. One is dramatically easier if you already work in a clinical setting. The difference in what each exam asks you to do, and how to choose.',
      tags:['OET','Registration'] },
    { id:'b7', body:`Part 1 is the section where good candidates lose the most avoidable marks. Not because they misunderstand the recording — because they write the answer down wrong.

An answer heard correctly but transcribed incorrectly scores zero. Examiner reports say this consistently, and it is entirely fixable.

## The six formats that cost marks

- Dates. "14 March", "14th March" and "March 14" are all accepted. "Fourteen March" is not. A year written as "26" instead of "2026" is not.
- Money. If the £ symbol is already printed on the answer sheet, write 25.50 — not £25.50. Adding a duplicate symbol has cost candidates marks.
- Phone numbers. "Double four" is 44. Keep every digit. Spaces do not matter; missing digits do.
- Plurals. If the answer sheet shows "two ______", the answer must be plural. If it does not, listen for the -s. One letter is the whole mark.
- Spelling of names. When a speaker spells a name, write the letters as they come and read them back afterwards. Do not try to hear the word.
- Decimals. Write 0.5, not .5.

## The words candidates misspell most
accommodation, receipt, Wednesday, February, restaurant, necessary, recommend, definitely, separate, tomorrow.

Each of these appears in Part 1 regularly, and each has a predictable failure point — a doubled letter, a silent letter, a vowel.

## Use the preview to read for word type, not meaning
You get thirty seconds. Do not read the questions for what they mean. Read them for grammar.

Mark each gap: N for noun, NUM for number, PL for plural, ADJ for adjective. Knowing the word type halves the search space while you listen, and it tells you immediately when what you have heard cannot be the answer.

## The transfer minutes are for checking format, not for thinking
In the paper test you get ten minutes to transfer answers. Do not use them to reconsider what you heard — use them to check every date format, every plural, and every number written as digits.`, title:'Listening Part 1: the six formats that cost candidates ten marks', slug:'listening-part-1-formats',
      cat:'Listening', author:'Dr. Sarah Whitfield', date:'2026-07-15', read:6, hero:'blog-7', featured:false, status:'published',
      excerpt:'A correct answer written in the wrong format scores zero. Dates, money, phone numbers, plurals, postcodes and spelled names — every accepted variant.',
      tags:['Listening','Accuracy'] },
    { id:'b8', body:`Most IELTS preparation collapses in the third week. Not from lack of motivation — from a plan that was never survivable.

## The hundred-hour rule
Half a band takes roughly a hundred focused hours for most candidates. That is the honest number.

At two hours a day, six days a week, that is about eight weeks. Any plan promising a band and a half in three weeks is selling something.

## Practice without feedback is not practice
This is the single biggest waste of preparation time, and it feels productive, which is why it persists.

Writing ten essays nobody marks does not improve your writing. It rehearses your existing errors ten times. One essay marked against all four criteria, with the feedback acted on in the next essay, is worth more than the ten.

The same holds for Reading: doing a passage and checking only the score tells you nothing. Checking why each wrong answer was wrong is the entire value.

## Weight the plan towards your weakness
Your strongest skill needs the least attention, and it is the one you will naturally gravitate to, because practising it feels good.

If your Writing is 5.5 and your Listening is 7.5, an hour of Writing is worth three of Listening. Build the timetable around that, not around what you enjoy.

## Mock frequency: one a fortnight
Not one a week. A full mock takes three hours and generates more feedback than you can act on in seven days.

A mock you have not acted on is just a score. Two weeks gives you time to fix something between sittings, which is the only reason to sit them.

## Build in the rest day
A plan with seven study days has no slack. The first missed day becomes a failed plan, and a failed plan gets abandoned.

Six days and a genuine rest day survives the week you get ill, the week you have to work late, and the week you simply cannot face it. That resilience is worth more than the extra day of study.

## What week three actually needs
By then the novelty is gone and the test is still far away. That is the moment a visible measurement helps — a band estimate that has moved, a topic mastery bar that has filled, a streak you do not want to break.

Progress you can see is the only thing that reliably survives week three.`, title:'What a study plan that survives week three looks like', slug:'study-plan-week-three',
      cat:'Strategy', author:'Meriam Friaa', date:'2026-07-08', read:7, hero:'blog-8', featured:false, status:'draft',
      excerpt:'Most IELTS preparation collapses in the third week. The structural reasons why, and how to build a schedule you will still be following in week ten.',
      tags:['Planning','Motivation'] },
  ],
  unis: [
    { id:'u1', photo:'uni-manchester', name:'University of Manchester', country:'United Kingdom', flag:'🇬🇧', city:'Manchester', rank:34, tuition:'£28,000', intake:'Sep · Jan',
      course:'MSc Data Science', ielts:'6.5', perSkill:'no band below 6.0', toefl:'90', status:'published', featured:true, note:'Strong pathway for our Plus and Premium students.' },
    { id:'u2', photo:'uni-kcl', name:"King's College London", country:'United Kingdom', flag:'🇬🇧', city:'London', rank:40, tuition:'£33,450', intake:'Sep',
      course:'MSc Public Health', ielts:'7.0', perSkill:'6.5 in writing', toefl:'100', status:'published', featured:true, note:'Writing minimum is the usual blocker — plan for a 7.0 writing target.' },
    { id:'u3', photo:'uni-unsw', name:'UNSW Sydney', country:'Australia', flag:'🇦🇺', city:'Sydney', rank:19, tuition:'A$52,000', intake:'Feb · Jul · Sep',
      course:'MEng Civil', ielts:'6.5', perSkill:'6.0 each', toefl:'90', status:'published', featured:true, note:'Three intakes a year gives useful flexibility if a retake is needed.' },
    { id:'u4', photo:'uni-toronto', name:'University of Toronto', country:'Canada', flag:'🇨🇦', city:'Toronto', rank:21, tuition:'C$58,000', intake:'Sep',
      course:'MA Economics', ielts:'7.0', perSkill:'no minimum stated', toefl:'100', status:'published', featured:false, note:'Overall 7.0 with no per-skill rule — a strong listening score can carry writing.' },
    { id:'u5', photo:'uni-delft', name:'TU Delft', country:'Netherlands', flag:'🇳🇱', city:'Delft', rank:47, tuition:'€21,000', intake:'Sep',
      course:'MSc Aerospace Engineering', ielts:'6.5', perSkill:'6.0 each', toefl:'90', status:'published', featured:false, note:'No tuition-fee loan for non-EU; plan finances early.' },
    { id:'u6', photo:'uni-monash', name:'Trinity College Dublin', country:'Ireland', flag:'🇮🇪', city:'Dublin', rank:87, tuition:'€26,000', intake:'Sep',
      course:'MSc Computer Science', ielts:'6.5', perSkill:'6.0 each', toefl:'88', status:'published', featured:false, note:'Two-year post-study work visa makes this popular with our cohort.' },
    { id:'u7', photo:'uni-ubc', name:'University of Pavia', country:'Italy', flag:'🇮🇹', city:'Pavia', rank:601, tuition:'€3,900', intake:'Sep',
      course:'Medicine & Surgery (English)', ielts:'B2 equivalent', perSkill:'IMAT entrance exam required', toefl:'—', status:'published', featured:true, note:'IMAT route — prepared jointly with Future MedsAcademy.' },
    { id:'u8', photo:'uni-tcd', name:'RWTH Aachen', country:'Germany', flag:'🇩🇪', city:'Aachen', rank:99, tuition:'€0 (semester fee)', intake:'Oct · Apr',
      course:'MSc Mechanical Engineering', ielts:'6.5', perSkill:'no minimum stated', toefl:'90', status:'published', featured:false, note:'No tuition fees; blocked account required for the visa.' },
    { id:'u9', photo:'uni-auckland', name:'University of Melbourne', country:'Australia', flag:'🇦🇺', city:'Melbourne', rank:13, tuition:'A$50,000', intake:'Feb · Jul',
      course:'Master of Management', ielts:'6.5', perSkill:'6.0 each, 6.0 writing', toefl:'79', status:'draft', featured:false, note:'Newly added — requirements still to be confirmed with the department.' },
  ],
  staff: [
    { id:'st1', name:'Meriam Friaa', role:'Operational Leader', slot:'leader-meriam', from:'Tunisia · based in Chhatrapati Sambhajinagar',
      spec:'Operations · Admissions · Student success', langs:'English · French · Arabic · Italian', years:9, lead:true, status:'published',
      bio:'Runs everything that is not a lesson — admissions, timetabling, teacher allocation, exam entries and the FMA Overseas partnership. Rebuilt the academy around measurement rather than goodwill; retention went from 71% to 94%.' },
    { id:'st2', name:'Dr. Sarah Whitfield', role:'Former IELTS Examiner · Listening & Reading Lead', slot:'staff-sw', from:'United Kingdom',
      spec:'Listening accuracy · Reading speed', langs:'English · French', years:14, lead:false, status:'published',
      bio:'Fourteen years marking IELTS Listening and Reading. Specialises in students who understand the content but lose marks on transfer and timing.' },
    { id:'st3', name:'Dr. Elena Marchetti', role:'Writing Examiner & Trainer', slot:'staff-em', from:'Italy · Milan centre',
      spec:'Task 2 structure · Band 7 grammar', langs:'English · Italian · Spanish', years:11, lead:false, status:'published',
      bio:'Trains IELTS writing examiners. Marks your essay against the official descriptors line by line, then rewrites one paragraph with you so you can see the difference.' },
    { id:'st4', name:'Michael Chen', role:'Speaking Examiner & Pronunciation Coach', slot:'staff-mc', from:'Singapore · Shanghai centre',
      spec:'Part 2 fluency · Pronunciation', langs:'English · Mandarin', years:9, lead:false, status:'published',
      bio:'Full mock interviews under exam conditions with immediate criterion-by-criterion feedback. Particularly strong on pronunciation for Mandarin, Cantonese and Vietnamese speakers.' },
    { id:'st5', name:'James Okonkwo', role:'IELTS Trainer · Reading Strategy', slot:'staff-jo', from:'Nigeria',
      spec:'Reading timing · Task 1 reports', langs:'English', years:12, lead:false, status:'published',
      bio:'Reading strategy specialist. If you understand the passages but never finish the paper, this is the teacher to book.' },
    { id:'st6', name:'Anjali Prasad', role:'Senior Tutor · South Asia Programme', slot:'staff-ap', from:'India · Chhatrapati Sambhajinagar HQ',
      spec:'Articles & tenses · Essay planning', langs:'English · Hindi · Bengali', years:8, lead:false, status:'published',
      bio:'Works almost exclusively with Hindi, Urdu, Bengali and Tamil speakers. Targets articles, tense consistency and the direct-translation habits that cap students at Band 6.' },
    { id:'st7', name:'Dr. Hana Al-Balushi', role:'OET & Medical English Lead', slot:'staff-hb', from:'Oman · Muscat centre',
      spec:'OET · Medical English · IELTS 7.0 each', langs:'English · Arabic', years:10, lead:false, status:'published',
      bio:'Leads the medical track for doctors, nurses and dentists sitting OET or the IELTS 7.0-each requirement for GMC, NMC and DHA registration.' },
    { id:'st8', name:'Li Wei', role:'Senior Tutor · East Asia Programme', slot:'staff-lw', from:'China · Shanghai centre',
      spec:'Speaking extension · Final consonants', langs:'English · Mandarin · Cantonese', years:7, lead:false, status:'published',
      bio:'Focuses on the obstacles specific to Mandarin and Cantonese speakers: final consonants, plural and past-tense endings, and extending answers past one sentence.' },
  ],
  gallery: [
    { id:'g1', slot:'mo-1', title:'Results day, July 2026', sub:'Sixteen students, eleven at Band 7 or above', status:'published' },
    { id:'g2', slot:'mo-2', title:'Speaking workshop', sub:'Part 2 long turns, recorded and reviewed', status:'published' },
    { id:'g3', slot:'mo-3', title:'Muscat, our first classroom', sub:'Where Bloom started in 2025', status:'published' },
    { id:'g4', slot:'mo-4', title:'The teaching team', sub:'Three former examiners, four specialists', status:'published' },
    { id:'g5', slot:'mo-5', title:'Marking session', sub:'Every essay against all four descriptors', status:'published' },
    { id:'g6', slot:'mo-6', title:'Send-off before departure', sub:'Milan, Toronto, Sydney and Delft', status:'published' },
    { id:'g7', slot:'mo-7', title:'Autumn intake, first week', sub:'Twenty-four students, fourteen countries', status:'published' },
  ],
  news: [
    { id:'n1', title:'Single-skill retakes now available at our partner centres', date:'2026-09-02', kind:'Exam update', status:'published',
      body:'Candidates who miss one skill can now retake that skill alone within 60 days of the original sitting, at our Chhatrapati Sambhajinagar, Muscat and Shanghai partner centres.' },
    { id:'n2', title:'Autumn intake open — six cohorts, 96 places', date:'2026-08-25', kind:'Admissions', status:'published',
      body:'Morning and evening IELTS Intensive, General Training, Speaking Confidence, TOEFL and Foundation English. Placement testing runs from 9 September.' },
    { id:'n3', title:'New: OET pathway with Future MedsAcademy', date:'2026-08-11', kind:'Course launch', status:'published',
      body:'Healthcare English for GMC, NMC and AHPRA registration, with role-plays run by practising clinicians and referral letters marked twice.' },
    { id:'n4', title:'Bloom named a British Council preparation partner', date:'2026-07-19', kind:'Announcement', status:'published',
      body:'Formal recognition of our examiner-led marking standards. Students can now book test sittings directly through their Bloom account.' },
  ],
  testimonials: [
    { id:'t1', name:'Priya Sharma', from:'Delhi, India', outcome:'Manchester MSc', start:6.0, end:7.5, status:'published', featured:true,
      quote:'I had taken IELTS twice and got 6.0 for writing both times without ever understanding why. Bloom marked my first essay against the four criteria and the problem was obvious in ten minutes.' },
    { id:'t2', name:'Li Chen', from:'Shanghai, China', outcome:'UNSW Engineering', start:6.5, end:7.5, status:'published', featured:true,
      quote:'My reading comprehension was fine — I just never finished the paper. James timed my skim and taught me to locate rather than read. That single change was worth a band.' },
    { id:'t3', name:'Aisha Khan', from:'Lahore, Pakistan', outcome:'NHS Registration', start:6.0, end:7.5, status:'published', featured:true,
      quote:'I needed 7.0 in every band for nursing registration and speaking was holding me back. Michael showed me I was stopping at seventy seconds in Part 2.' },
    { id:'t4', name:'Nguyen Tran', from:'Hanoi, Vietnam', outcome:'TU Delft MSc', start:6.0, end:7.0, status:'published', featured:false,
      quote:'Nobody had ever told me that Vietnamese speakers drop final consonants, and that it reads as a grammar error rather than an accent. Once I knew, I could hear it.' },
    { id:'t5', name:'Yusuf Demir', from:'Istanbul, Türkiye', outcome:'Canada PR', start:5.5, end:7.0, status:'published', featured:false,
      quote:'I stopped deciding what to study every morning and just did what the plan said. Thirty-four day streak, and my mock scores went up every fortnight.' },
    { id:'t6', name:'Fatima Ahmed', from:'Dhaka, Bangladesh', outcome:"King's College London", start:4.5, end:7.0, status:'published', featured:false,
      quote:'I started at B1 and thought Band 7 was years away. The placement test said eighteen weeks. Having a real number instead of encouragement kept me going.' },
  ],
  courses: [
    { id:'c1', name:'IELTS Academic', tier:'All plans', level:'B1–C1', weeks:8, price:'from €6,900/mo', status:'published',
      blurb:'Our core programme. Four skills, every question type, and the band descriptors read literally rather than paraphrased.' },
    { id:'c2', name:'IELTS General Training', tier:'All plans', level:'B1–B2', weeks:6, price:'from €6,900/mo', status:'published',
      blurb:'Migration and work. Everyday reading texts and a letter task instead of a report.' },
    { id:'c3', name:'TOEFL iBT', tier:'Plus & Premium', level:'B2–C1', weeks:6, price:'from €12,400/mo', status:'published',
      blurb:'Integrated-skills format with a 0–120 scaled score. Format is taught explicitly.' },
    { id:'c4', name:'PTE Academic', tier:'Plus & Premium', level:'B2–C1', weeks:6, price:'from €12,400/mo', status:'published',
      blurb:'Computer-scored, results in 48 hours. Heavy emphasis on response timing.' },
    { id:'c5', name:'OET · Medical English', tier:'Premium', level:'B2–C1', weeks:8, price:'from €18,900/mo', status:'published',
      blurb:'Healthcare English for registration, with Future MedsAcademy clinicians in every role-play.' },
    { id:'c6', name:'General & Spoken English', tier:'Core & Plus', level:'A1–C2', weeks:12, price:'from €6,900/mo', status:'published',
      blurb:'Confident everyday and workplace English, with CEFR progression rather than a band target.' },
  ],
  enquiries: [
    { id:'e1', name:'Rahul Verma', email:'rahul.v@email.com', country:'India', interest:'IELTS Academic', band:'6.0', target:'7.0', at:'2026-09-09', status:'new',
      msg:'I need 7.0 with 6.5 in writing for a September 2027 masters. Sat once, got 6.0 overall.' },
    { id:'e2', name:'Mei Wong', email:'mei.wong@email.com', country:'China', interest:'PTE Academic', band:'—', target:'65', at:'2026-09-09', status:'new',
      msg:'Have not tested yet. Which is easier for me, PTE or IELTS?' },
    { id:'e3', name:'Dr. Samir Haddad', email:'s.haddad@email.com', country:'Egypt', interest:'OET', band:'—', target:'B each', at:'2026-09-08', status:'contacted',
      msg:'GMC registration. I am a practising cardiologist and my clinical English is strong.' },
    { id:'e4', name:'Linh Pham', email:'linh.pham@email.com', country:'Vietnam', interest:'IELTS Academic', band:'5.5', target:'6.5', at:'2026-09-07', status:'contacted',
      msg:'Speaking is my weakest. Do you have evening classes in my time zone?' },
    { id:'e5', name:'Omar Farooq', email:'omar.f@email.com', country:'Pakistan', interest:'Study abroad', band:'7.0', target:'—', at:'2026-09-05', status:'converted',
      msg:'Already have 7.0. I need help choosing universities and filing the visa.' },
  ],
  settings: {
    siteName:'Bloom IELTS Academy', tagline:'Reach your band with teachers who marked the real exam',
    email:'hello@bloomielts.com', phone:'+91 240 471 8226', address:'8th Floor, 7 Hills, Opposite High Court, Jalna Road, Sancheti Nagar, Town Center, Chhatrapati Sambhajinagar (Aurangabad), Maharashtra 431003, India',
    whatsapp:'+91 90080 41720', instagram:'@bloomielts', founded:'2025',
    students:'2,840', gain:'+1.4', target:'92%', countries:'34', teachers:'8', hq:'Chhatrapati Sambhajinagar, India', offices:'Muscat · Milan · Shanghai',
    bannerOn:true, bannerText:'Autumn intake open — six cohorts, 96 places. Placement testing from 9 September.',
    bannerLink:'courses.html', bannerCta:'See courses',
  },
};

const CMS_CATS = ['Strategy','Writing','Reading','Listening','Speaking','Grammar','Study abroad','Medical','Exam update'];
const CMS_STATUS = ['published','draft'];

/* ── read/write ── */
let CMS_STALE = false;
function cmsLoad(){
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('bloom_cms') || 'null'); } catch(e){}
  const out = JSON.parse(JSON.stringify(CMS_SEED));
  if (saved && saved._v === CMS_VERSION){
    for (const k of Object.keys(out)) if (saved[k] !== undefined) out[k] = saved[k];
  } else if (saved){
    /* snapshot predates the current seed — discard it and keep the corrected
       content, so the stale copy can never win. */
    CMS_STALE = true;
    try { localStorage.removeItem('bloom_cms'); } catch(e){}
  }
  return out;
}
let CMS = null;
function cms(){ if (!CMS) CMS = cmsLoad(); return CMS; }
function cmsSave(){
  try { localStorage.setItem('bloom_cms', JSON.stringify({ ...cms(), _v: CMS_VERSION })); } catch(e){}
}
function cmsReset(){ try { localStorage.removeItem('bloom_cms'); } catch(e){} CMS = null; CMS_STALE = false; }
function cmsWasReset(){ return CMS_STALE; }
function cmsPub(key){ return cms()[key].filter(x => x.status === 'published'); }
function cmsFmtDate(d){ return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric' }); }
function cmsEsc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
