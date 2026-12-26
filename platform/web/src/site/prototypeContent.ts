/**
 * Static public-marketing seed content ported from the updated prototype.
 * This is presentational reference data for interactive marketing widgets;
 * authoritative editable content remains in the platform CMS/API where an
 * equivalent first-class model exists (notably blog posts and page sections).
 */
export const prototypeContent = {
  "testimonials": [
    {
      "id": "t1",
      "name": "Priya Sharma",
      "from": "Delhi, India",
      "outcome": "Manchester MSc",
      "start": 6,
      "end": 7.5,
      "status": "published",
      "featured": true,
      "quote": "I had taken IELTS twice and got 6.0 for writing both times without ever understanding why. Bloom marked my first essay against the four criteria and the problem was obvious in ten minutes."
    },
    {
      "id": "t2",
      "name": "Li Chen",
      "from": "Shanghai, China",
      "outcome": "UNSW Engineering",
      "start": 6.5,
      "end": 7.5,
      "status": "published",
      "featured": true,
      "quote": "My reading comprehension was fine — I just never finished the paper. James timed my skim and taught me to locate rather than read. That single change was worth a band."
    },
    {
      "id": "t3",
      "name": "Aisha Khan",
      "from": "Lahore, Pakistan",
      "outcome": "NHS Registration",
      "start": 6,
      "end": 7.5,
      "status": "published",
      "featured": true,
      "quote": "I needed 7.0 in every band for nursing registration and speaking was holding me back. Michael showed me I was stopping at seventy seconds in Part 2."
    },
    {
      "id": "t4",
      "name": "Nguyen Tran",
      "from": "Hanoi, Vietnam",
      "outcome": "TU Delft MSc",
      "start": 6,
      "end": 7,
      "status": "published",
      "featured": false,
      "quote": "Nobody had ever told me that Vietnamese speakers drop final consonants, and that it reads as a grammar error rather than an accent. Once I knew, I could hear it."
    },
    {
      "id": "t5",
      "name": "Yusuf Demir",
      "from": "Istanbul, Türkiye",
      "outcome": "Canada PR",
      "start": 5.5,
      "end": 7,
      "status": "published",
      "featured": false,
      "quote": "I stopped deciding what to study every morning and just did what the plan said. Thirty-four day streak, and my mock scores went up every fortnight."
    },
    {
      "id": "t6",
      "name": "Fatima Ahmed",
      "from": "Dhaka, Bangladesh",
      "outcome": "King's College London",
      "start": 4.5,
      "end": 7,
      "status": "published",
      "featured": false,
      "quote": "I started at B1 and thought Band 7 was years away. The placement test said eighteen weeks. Having a real number instead of encouragement kept me going."
    }
  ],
  "courses": [
    {
      "id": "c1",
      "name": "IELTS Academic",
      "tier": "All plans",
      "level": "B1–C1",
      "weeks": 8,
      "price": "from €6,900/mo",
      "status": "published",
      "blurb": "Our core programme. Four skills, every question type, and the band descriptors read literally rather than paraphrased."
    },
    {
      "id": "c2",
      "name": "IELTS General Training",
      "tier": "All plans",
      "level": "B1–B2",
      "weeks": 6,
      "price": "from €6,900/mo",
      "status": "published",
      "blurb": "Migration and work. Everyday reading texts and a letter task instead of a report."
    },
    {
      "id": "c3",
      "name": "TOEFL iBT",
      "tier": "Plus & Premium",
      "level": "B2–C1",
      "weeks": 6,
      "price": "from €12,400/mo",
      "status": "published",
      "blurb": "Integrated-skills format with a 0–120 scaled score. Format is taught explicitly."
    },
    {
      "id": "c4",
      "name": "PTE Academic",
      "tier": "Plus & Premium",
      "level": "B2–C1",
      "weeks": 6,
      "price": "from €12,400/mo",
      "status": "published",
      "blurb": "Computer-scored, results in 48 hours. Heavy emphasis on response timing."
    },
    {
      "id": "c5",
      "name": "OET · Medical English",
      "tier": "Premium",
      "level": "B2–C1",
      "weeks": 8,
      "price": "from €18,900/mo",
      "status": "published",
      "blurb": "Healthcare English for registration, with Future MedsAcademy clinicians in every role-play."
    },
    {
      "id": "c6",
      "name": "General & Spoken English",
      "tier": "Core & Plus",
      "level": "A1–C2",
      "weeks": 12,
      "price": "from €6,900/mo",
      "status": "published",
      "blurb": "Confident everyday and workplace English, with CEFR progression rather than a band target."
    }
  ],
  "staff": [
    {
      "id": "st1",
      "name": "Meriam Friaa",
      "role": "Operational Leader",
      "slot": "leader-meriam",
      "from": "Tunisia · based in Chhatrapati Sambhajinagar",
      "spec": "Operations · Admissions · Student success",
      "langs": "English · French · Arabic · Italian",
      "years": 9,
      "lead": true,
      "status": "published",
      "bio": "Runs everything that is not a lesson — admissions, timetabling, teacher allocation, exam entries and the FMA Overseas partnership. Rebuilt the academy around measurement rather than goodwill; retention went from 71% to 94%."
    },
    {
      "id": "st2",
      "name": "Dr. Sarah Whitfield",
      "role": "Former IELTS Examiner · Listening & Reading Lead",
      "slot": "staff-sw",
      "from": "United Kingdom",
      "spec": "Listening accuracy · Reading speed",
      "langs": "English · French",
      "years": 14,
      "lead": false,
      "status": "published",
      "bio": "Fourteen years marking IELTS Listening and Reading. Specialises in students who understand the content but lose marks on transfer and timing."
    },
    {
      "id": "st3",
      "name": "Dr. Elena Marchetti",
      "role": "Writing Examiner & Trainer",
      "slot": "staff-em",
      "from": "Italy · Milan centre",
      "spec": "Task 2 structure · Band 7 grammar",
      "langs": "English · Italian · Spanish",
      "years": 11,
      "lead": false,
      "status": "published",
      "bio": "Trains IELTS writing examiners. Marks your essay against the official descriptors line by line, then rewrites one paragraph with you so you can see the difference."
    },
    {
      "id": "st4",
      "name": "Michael Chen",
      "role": "Speaking Examiner & Pronunciation Coach",
      "slot": "staff-mc",
      "from": "Singapore · Shanghai centre",
      "spec": "Part 2 fluency · Pronunciation",
      "langs": "English · Mandarin",
      "years": 9,
      "lead": false,
      "status": "published",
      "bio": "Full mock interviews under exam conditions with immediate criterion-by-criterion feedback. Particularly strong on pronunciation for Mandarin, Cantonese and Vietnamese speakers."
    },
    {
      "id": "st5",
      "name": "James Okonkwo",
      "role": "IELTS Trainer · Reading Strategy",
      "slot": "staff-jo",
      "from": "Nigeria",
      "spec": "Reading timing · Task 1 reports",
      "langs": "English",
      "years": 12,
      "lead": false,
      "status": "published",
      "bio": "Reading strategy specialist. If you understand the passages but never finish the paper, this is the teacher to book."
    },
    {
      "id": "st6",
      "name": "Anjali Prasad",
      "role": "Senior Tutor · South Asia Programme",
      "slot": "staff-ap",
      "from": "India · Chhatrapati Sambhajinagar HQ",
      "spec": "Articles & tenses · Essay planning",
      "langs": "English · Hindi · Bengali",
      "years": 8,
      "lead": false,
      "status": "published",
      "bio": "Works almost exclusively with Hindi, Urdu, Bengali and Tamil speakers. Targets articles, tense consistency and the direct-translation habits that cap students at Band 6."
    },
    {
      "id": "st7",
      "name": "Dr. Hana Al-Balushi",
      "role": "OET & Medical English Lead",
      "slot": "staff-hb",
      "from": "Oman · Muscat centre",
      "spec": "OET · Medical English · IELTS 7.0 each",
      "langs": "English · Arabic",
      "years": 10,
      "lead": false,
      "status": "published",
      "bio": "Leads the medical track for doctors, nurses and dentists sitting OET or the IELTS 7.0-each requirement for GMC, NMC and DHA registration."
    },
    {
      "id": "st8",
      "name": "Li Wei",
      "role": "Senior Tutor · East Asia Programme",
      "slot": "staff-lw",
      "from": "China · Shanghai centre",
      "spec": "Speaking extension · Final consonants",
      "langs": "English · Mandarin · Cantonese",
      "years": 7,
      "lead": false,
      "status": "published",
      "bio": "Focuses on the obstacles specific to Mandarin and Cantonese speakers: final consonants, plural and past-tense endings, and extending answers past one sentence."
    }
  ],
  "unis": [
    {
      "id": "u1",
      "photo": "uni-manchester",
      "name": "University of Manchester",
      "country": "United Kingdom",
      "flag": "🇬🇧",
      "city": "Manchester",
      "rank": 34,
      "tuition": "£28,000",
      "intake": "Sep · Jan",
      "course": "MSc Data Science",
      "ielts": "6.5",
      "perSkill": "no band below 6.0",
      "toefl": "90",
      "status": "published",
      "featured": true,
      "note": "Strong pathway for our Plus and Premium students."
    },
    {
      "id": "u2",
      "photo": "uni-kcl",
      "name": "King's College London",
      "country": "United Kingdom",
      "flag": "🇬🇧",
      "city": "London",
      "rank": 40,
      "tuition": "£33,450",
      "intake": "Sep",
      "course": "MSc Public Health",
      "ielts": "7.0",
      "perSkill": "6.5 in writing",
      "toefl": "100",
      "status": "published",
      "featured": true,
      "note": "Writing minimum is the usual blocker — plan for a 7.0 writing target."
    },
    {
      "id": "u3",
      "photo": "uni-unsw",
      "name": "UNSW Sydney",
      "country": "Australia",
      "flag": "🇦🇺",
      "city": "Sydney",
      "rank": 19,
      "tuition": "A$52,000",
      "intake": "Feb · Jul · Sep",
      "course": "MEng Civil",
      "ielts": "6.5",
      "perSkill": "6.0 each",
      "toefl": "90",
      "status": "published",
      "featured": true,
      "note": "Three intakes a year gives useful flexibility if a retake is needed."
    },
    {
      "id": "u4",
      "photo": "uni-toronto",
      "name": "University of Toronto",
      "country": "Canada",
      "flag": "🇨🇦",
      "city": "Toronto",
      "rank": 21,
      "tuition": "C$58,000",
      "intake": "Sep",
      "course": "MA Economics",
      "ielts": "7.0",
      "perSkill": "no minimum stated",
      "toefl": "100",
      "status": "published",
      "featured": false,
      "note": "Overall 7.0 with no per-skill rule — a strong listening score can carry writing."
    },
    {
      "id": "u5",
      "photo": "uni-delft",
      "name": "TU Delft",
      "country": "Netherlands",
      "flag": "🇳🇱",
      "city": "Delft",
      "rank": 47,
      "tuition": "€21,000",
      "intake": "Sep",
      "course": "MSc Aerospace Engineering",
      "ielts": "6.5",
      "perSkill": "6.0 each",
      "toefl": "90",
      "status": "published",
      "featured": false,
      "note": "No tuition-fee loan for non-EU; plan finances early."
    },
    {
      "id": "u6",
      "photo": "uni-monash",
      "name": "Trinity College Dublin",
      "country": "Ireland",
      "flag": "🇮🇪",
      "city": "Dublin",
      "rank": 87,
      "tuition": "€26,000",
      "intake": "Sep",
      "course": "MSc Computer Science",
      "ielts": "6.5",
      "perSkill": "6.0 each",
      "toefl": "88",
      "status": "published",
      "featured": false,
      "note": "Two-year post-study work visa makes this popular with our cohort."
    },
    {
      "id": "u7",
      "photo": "uni-ubc",
      "name": "University of Pavia",
      "country": "Italy",
      "flag": "🇮🇹",
      "city": "Pavia",
      "rank": 601,
      "tuition": "€3,900",
      "intake": "Sep",
      "course": "Medicine & Surgery (English)",
      "ielts": "B2 equivalent",
      "perSkill": "IMAT entrance exam required",
      "toefl": "—",
      "status": "published",
      "featured": true,
      "note": "IMAT route — prepared jointly with Future MedsAcademy."
    },
    {
      "id": "u8",
      "photo": "uni-tcd",
      "name": "RWTH Aachen",
      "country": "Germany",
      "flag": "🇩🇪",
      "city": "Aachen",
      "rank": 99,
      "tuition": "€0 (semester fee)",
      "intake": "Oct · Apr",
      "course": "MSc Mechanical Engineering",
      "ielts": "6.5",
      "perSkill": "no minimum stated",
      "toefl": "90",
      "status": "published",
      "featured": false,
      "note": "No tuition fees; blocked account required for the visa."
    },
    {
      "id": "u9",
      "photo": "uni-auckland",
      "name": "University of Melbourne",
      "country": "Australia",
      "flag": "🇦🇺",
      "city": "Melbourne",
      "rank": 13,
      "tuition": "A$50,000",
      "intake": "Feb · Jul",
      "course": "Master of Management",
      "ielts": "6.5",
      "perSkill": "6.0 each, 6.0 writing",
      "toefl": "79",
      "status": "draft",
      "featured": false,
      "note": "Newly added — requirements still to be confirmed with the department."
    }
  ],
  "gallery": [
    {
      "id": "g1",
      "slot": "mo-1",
      "title": "Results day, July 2026",
      "sub": "Sixteen students, eleven at Band 7 or above",
      "status": "published"
    },
    {
      "id": "g2",
      "slot": "mo-2",
      "title": "Speaking workshop",
      "sub": "Part 2 long turns, recorded and reviewed",
      "status": "published"
    },
    {
      "id": "g3",
      "slot": "mo-3",
      "title": "Muscat, our first classroom",
      "sub": "Where Bloom started in 2025",
      "status": "published"
    },
    {
      "id": "g4",
      "slot": "mo-4",
      "title": "The teaching team",
      "sub": "Three former examiners, four specialists",
      "status": "published"
    },
    {
      "id": "g5",
      "slot": "mo-5",
      "title": "Marking session",
      "sub": "Every essay against all four descriptors",
      "status": "published"
    },
    {
      "id": "g6",
      "slot": "mo-6",
      "title": "Send-off before departure",
      "sub": "Milan, Toronto, Sydney and Delft",
      "status": "published"
    },
    {
      "id": "g7",
      "slot": "mo-7",
      "title": "Autumn intake, first week",
      "sub": "Twenty-four students, fourteen countries",
      "status": "published"
    }
  ],
  "settings": {
    "siteName": "Bloom IELTS Academy",
    "tagline": "Reach your band with teachers who marked the real exam",
    "email": "hello@bloomielts.com",
    "phone": "+91 240 471 8226",
    "address": "8th Floor, 7 Hills, Opposite High Court, Jalna Road, Sancheti Nagar, Town Center, Chhatrapati Sambhajinagar (Aurangabad), Maharashtra 431003, India",
    "whatsapp": "+91 90080 41720",
    "instagram": "@bloomielts",
    "founded": "2025",
    "students": "2,840",
    "gain": "+1.4",
    "target": "92%",
    "countries": "34",
    "teachers": "8",
    "hq": "Chhatrapati Sambhajinagar, India",
    "offices": "Muscat · Milan · Shanghai",
    "bannerOn": true,
    "bannerText": "Autumn intake open — six cohorts, 96 places. Placement testing from 9 September.",
    "bannerLink": "courses.html",
    "bannerCta": "See courses"
  },
  "pkg": {
    "settings": {
      "currency": "€",
      "vatPct": 22,
      "vatLabel": "VAT (Italy)",
      "depositPct": 25,
      "bundlePct": 15,
      "classMins": 60,
      "note": "Classes are live and one-to-one, 60 minutes each, valid for 6 months from the first session."
    },
    "exams": {
      "ielts": {
        "on": true,
        "name": "IELTS",
        "full": "IELTS Academic & General Training",
        "rate": 32,
        "ic": "fa-seedling",
        "tone": "leaf",
        "variants": [
          "Academic",
          "General Training"
        ],
        "blurb": "Band 0–9 across four skills. Academic for study and professional registration, General Training for migration and work.",
        "modules": [
          {
            "id": "i-l",
            "name": "Listening",
            "sk": [
              "listening"
            ],
            "fee": 25,
            "core": true,
            "ic": "fa-headphones"
          },
          {
            "id": "i-r",
            "name": "Reading",
            "sk": [
              "reading"
            ],
            "fee": 25,
            "core": true,
            "ic": "fa-book-open"
          },
          {
            "id": "i-w1",
            "name": "Writing Task 1",
            "sk": [
              "writing"
            ],
            "fee": 30,
            "core": true,
            "ic": "fa-chart-line"
          },
          {
            "id": "i-w2",
            "name": "Writing Task 2",
            "sk": [
              "writing"
            ],
            "fee": 35,
            "core": true,
            "ic": "fa-pen-nib"
          },
          {
            "id": "i-s",
            "name": "Speaking",
            "sk": [
              "speaking"
            ],
            "fee": 30,
            "core": true,
            "ic": "fa-microphone"
          },
          {
            "id": "i-gv",
            "name": "Grammar and Vocabulary",
            "sk": [
              "language"
            ],
            "fee": 20,
            "ic": "fa-spell-check"
          },
          {
            "id": "i-mk",
            "name": "Mock Examinations",
            "sk": [
              "mocks"
            ],
            "fee": 45,
            "ic": "fa-stopwatch"
          },
          {
            "id": "i-wf",
            "name": "Writing Assessment and Feedback",
            "sk": [
              "writing"
            ],
            "fee": 40,
            "ic": "fa-marker"
          }
        ]
      },
      "toefl": {
        "on": true,
        "name": "TOEFL",
        "full": "TOEFL iBT",
        "rate": 36,
        "ic": "fa-building-columns",
        "tone": "sky",
        "variants": [],
        "blurb": "Scored 0–120 with integrated tasks that combine reading, listening and speaking or writing in a single response.",
        "modules": [
          {
            "id": "t-r",
            "name": "Reading",
            "sk": [
              "reading"
            ],
            "fee": 25,
            "core": true,
            "ic": "fa-book-open"
          },
          {
            "id": "t-l",
            "name": "Listening",
            "sk": [
              "listening"
            ],
            "fee": 25,
            "core": true,
            "ic": "fa-headphones"
          },
          {
            "id": "t-s",
            "name": "Speaking",
            "sk": [
              "speaking"
            ],
            "fee": 30,
            "core": true,
            "ic": "fa-microphone"
          },
          {
            "id": "t-w",
            "name": "Writing",
            "sk": [
              "writing"
            ],
            "fee": 30,
            "core": true,
            "ic": "fa-pen-nib"
          },
          {
            "id": "t-av",
            "name": "Academic Vocabulary",
            "sk": [
              "language"
            ],
            "fee": 20,
            "ic": "fa-spell-check"
          },
          {
            "id": "t-it",
            "name": "Integrated Tasks",
            "sk": [
              "speaking",
              "writing"
            ],
            "fee": 35,
            "ic": "fa-diagram-project"
          },
          {
            "id": "t-mk",
            "name": "Mock Examinations",
            "sk": [
              "mocks"
            ],
            "fee": 45,
            "ic": "fa-stopwatch"
          },
          {
            "id": "t-pa",
            "name": "Performance Analysis",
            "sk": [
              "mocks"
            ],
            "fee": 30,
            "ic": "fa-chart-simple"
          }
        ]
      },
      "oet": {
        "on": true,
        "name": "OET",
        "full": "Occupational English Test",
        "rate": 42,
        "ic": "fa-stethoscope",
        "tone": "cor",
        "variants": [
          "Medicine",
          "Nursing",
          "Dentistry",
          "Pharmacy",
          "Other profession"
        ],
        "blurb": "Healthcare English for GMC, NMC, AHPRA and DHA registration. Every task is clinical and written for your profession.",
        "modules": [
          {
            "id": "o-l",
            "name": "Listening",
            "sk": [
              "listening"
            ],
            "fee": 25,
            "core": true,
            "ic": "fa-headphones"
          },
          {
            "id": "o-r",
            "name": "Reading",
            "sk": [
              "reading"
            ],
            "fee": 25,
            "core": true,
            "ic": "fa-book-open"
          },
          {
            "id": "o-w",
            "name": "Writing (Referral Letters)",
            "sk": [
              "writing"
            ],
            "fee": 40,
            "core": true,
            "ic": "fa-envelope-open-text"
          },
          {
            "id": "o-s",
            "name": "Speaking (Role-play)",
            "sk": [
              "speaking"
            ],
            "fee": 40,
            "core": true,
            "ic": "fa-user-doctor"
          },
          {
            "id": "o-mv",
            "name": "Medical Vocabulary",
            "sk": [
              "language"
            ],
            "fee": 25,
            "ic": "fa-notes-medical"
          },
          {
            "id": "o-cc",
            "name": "Clinical Communication",
            "sk": [
              "speaking"
            ],
            "fee": 35,
            "ic": "fa-comments"
          },
          {
            "id": "o-wc",
            "name": "Writing Corrections",
            "sk": [
              "writing"
            ],
            "fee": 35,
            "ic": "fa-marker"
          },
          {
            "id": "o-sa",
            "name": "Speaking Assessment",
            "sk": [
              "speaking"
            ],
            "fee": 35,
            "ic": "fa-clipboard-check"
          }
        ]
      }
    },
    "levels": [
      {
        "id": "beg",
        "name": "Beginner",
        "cefr": "A2–B1",
        "mult": 0.9,
        "desc": "Building the foundations — grammar, core vocabulary and the exam format from the start."
      },
      {
        "id": "int",
        "name": "Intermediate",
        "cefr": "B1–B2",
        "mult": 1,
        "desc": "Comfortable in English, aiming for the next band. Strategy, timing and accuracy."
      },
      {
        "id": "adv",
        "name": "Advanced",
        "cefr": "B2–C1",
        "mult": 1.15,
        "desc": "Polishing for a high target — Band 7.5+, TOEFL 100+ or OET grade B in every sub-test."
      }
    ],
    "packs": [
      {
        "id": "p4",
        "n": 4,
        "disc": 0,
        "label": "Starter",
        "note": "Fix one weakness"
      },
      {
        "id": "p8",
        "n": 8,
        "disc": 5,
        "label": "Focus",
        "note": "One skill, properly"
      },
      {
        "id": "p12",
        "n": 12,
        "disc": 10,
        "label": "Intensive",
        "note": "Two to three skills",
        "pop": true
      },
      {
        "id": "p20",
        "n": 20,
        "disc": 15,
        "label": "Complete",
        "note": "Full exam preparation"
      }
    ],
    "services": [
      {
        "id": "s1",
        "on": true,
        "exam": "ielts",
        "name": "IELTS Writing Task 1 Assessment",
        "price": 18,
        "unit": "per script",
        "ic": "fa-chart-line",
        "desc": "Marked against all four Task 1 criteria with a band and a rewritten overview."
      },
      {
        "id": "s2",
        "on": true,
        "exam": "ielts",
        "name": "IELTS Writing Task 2 Assessment",
        "price": 22,
        "unit": "per essay",
        "ic": "fa-pen-nib",
        "desc": "Criterion-by-criterion band, line comments and one paragraph rewritten with you."
      },
      {
        "id": "s3",
        "on": true,
        "exam": "ielts",
        "name": "IELTS Speaking Evaluation",
        "price": 28,
        "unit": "per session",
        "ic": "fa-microphone",
        "desc": "A full three-part interview under exam conditions, recorded and banded."
      },
      {
        "id": "s4",
        "on": true,
        "exam": "toefl",
        "name": "TOEFL Writing Feedback",
        "price": 22,
        "unit": "per response",
        "ic": "fa-pen-nib",
        "desc": "Integrated or academic discussion response scored on the ETS 0–5 rubric."
      },
      {
        "id": "s5",
        "on": true,
        "exam": "toefl",
        "name": "TOEFL Speaking Practice",
        "price": 30,
        "unit": "per session",
        "ic": "fa-microphone",
        "desc": "Four timed tasks with delivery, language-use and topic-development feedback."
      },
      {
        "id": "s6",
        "on": true,
        "exam": "oet",
        "name": "OET Referral Letter Correction",
        "price": 26,
        "unit": "per letter",
        "ic": "fa-envelope-open-text",
        "desc": "Marked twice — by a language examiner and by a practising clinician."
      },
      {
        "id": "s7",
        "on": true,
        "exam": "oet",
        "name": "OET Speaking Role-play Session",
        "price": 38,
        "unit": "per session",
        "ic": "fa-user-doctor",
        "desc": "Two role-plays for your profession with clinical-communication criteria feedback."
      },
      {
        "id": "s8",
        "on": true,
        "exam": "all",
        "name": "Individual Mock Test",
        "price": 39,
        "unit": "per test",
        "ic": "fa-stopwatch",
        "desc": "A full timed mock in the official format, with a score report for every part."
      },
      {
        "id": "s9",
        "on": true,
        "exam": "all",
        "name": "Personalised Study Plan",
        "price": 29,
        "unit": "one-off",
        "ic": "fa-route",
        "desc": "A week-by-week plan built from your placement result, target and exam date."
      },
      {
        "id": "s10",
        "on": true,
        "exam": "all",
        "name": "One-to-One Consultation",
        "price": 35,
        "unit": "30 minutes",
        "ic": "fa-comments",
        "desc": "Which exam, which target, how long — answered by a senior tutor."
      }
    ],
    "faculty": {
      "st2": {
        "on": true,
        "exams": [
          "ielts",
          "toefl"
        ],
        "skills": [
          "listening",
          "reading",
          "mocks"
        ],
        "premium": 8,
        "quals": "PhD Applied Linguistics · CELTA · Former IELTS examiner (British Council)",
        "expertise": [
          "Listening accuracy",
          "Reading timing",
          "Answer transfer"
        ]
      },
      "st3": {
        "on": true,
        "exams": [
          "ielts",
          "toefl"
        ],
        "skills": [
          "writing",
          "language",
          "mocks"
        ],
        "premium": 10,
        "quals": "PhD English Language · DELTA · Cambridge writing examiner trainer",
        "expertise": [
          "Task 2 structure",
          "Band 7 grammar",
          "Coherence and cohesion"
        ]
      },
      "st4": {
        "on": true,
        "exams": [
          "ielts",
          "toefl"
        ],
        "skills": [
          "speaking",
          "language",
          "mocks"
        ],
        "premium": 8,
        "quals": "MA TESOL · CELTA · Former IELTS speaking examiner",
        "expertise": [
          "Part 2 fluency",
          "Pronunciation",
          "TOEFL independent speaking"
        ]
      },
      "st5": {
        "on": true,
        "exams": [
          "ielts",
          "toefl"
        ],
        "skills": [
          "reading",
          "writing",
          "language"
        ],
        "premium": 4,
        "quals": "MA English Studies · CELTA",
        "expertise": [
          "Reading strategy",
          "Task 1 reports",
          "Paraphrase"
        ]
      },
      "st6": {
        "on": true,
        "exams": [
          "ielts",
          "oet"
        ],
        "skills": [
          "writing",
          "speaking",
          "language"
        ],
        "premium": 0,
        "quals": "MA English · CELTA · TKT Modules 1–3",
        "expertise": [
          "Articles and tenses",
          "Essay planning",
          "South Asian learners"
        ]
      },
      "st7": {
        "on": true,
        "exams": [
          "oet",
          "ielts"
        ],
        "skills": [
          "listening",
          "reading",
          "writing",
          "speaking",
          "language",
          "mocks"
        ],
        "premium": 12,
        "quals": "MBBS · MA Medical Education · OET-trained teacher",
        "expertise": [
          "Referral letters",
          "Clinical role-plays",
          "GMC and NMC registration"
        ]
      },
      "st8": {
        "on": true,
        "exams": [
          "ielts",
          "toefl"
        ],
        "skills": [
          "speaking",
          "listening",
          "language"
        ],
        "premium": 0,
        "quals": "MA Linguistics · CELTA",
        "expertise": [
          "Speaking extension",
          "Final consonants",
          "East Asian learners"
        ]
      }
    }
  }
} as const;

export interface PrototypeCourse {
  id: string;
  name: string;
  tier: string;
  level: string;
  weeks: number;
  price: string;
  status: string;
  blurb: string;
  href?: string;
}

export interface PrototypeTestimonial {
  id: string;
  name: string;
  from: string;
  outcome: string;
  start: number;
  end: number;
  status: string;
  featured: boolean;
  quote: string;
}
