import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { prototypeContent } from "../prototypeContent";
import { Head, Inline, Section } from "./shared";
import { ImageSlot } from "./ImageSlot";

type Course = (typeof prototypeContent.courses)[number];
type StaffMember = (typeof prototypeContent.staff)[number];
type Pkg = typeof prototypeContent.pkg;
type ExamId = keyof Pkg["exams"];
type Exam = Pkg["exams"][ExamId];
type Level = Pkg["levels"][number];
type Service = Pkg["services"][number];
type FacultyConfig = Pkg["faculty"][keyof Pkg["faculty"]];

const pkg = prototypeContent.pkg;
const publishedCourses = prototypeContent.courses.filter((c) => c.status === "published");
const publishedStaff = prototypeContent.staff.filter((s) => s.status === "published" && !s.lead);

export const COURSE_RECOMMEND_EVENT = "bloom:course-recommendation";

const TONES = [
  "linear-gradient(140deg,#3d8a4a,#14351d)",
  "linear-gradient(140deg,#4a9b6e,#1d4f3a)",
  "linear-gradient(140deg,#2b7fb0,#123f5c)",
  "linear-gradient(140deg,#6a4fc4,#2e1f66)",
  "linear-gradient(140deg,#d0604c,#6e2318)",
  "linear-gradient(140deg,#d68a24,#6e3f06)",
];
const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

function cssVars(values: Record<string, string | number>): CSSProperties {
  return values as CSSProperties;
}

function FA({ name, className = "" }: { name: string; className?: string }) {
  const icon = name.replace(/^fa-/, "");
  return <i className={`fa-solid fa-${icon}${className ? ` ${className}` : ""}`} aria-hidden="true" />;
}

interface CourseMeta {
  goal: string[];
  ic: string;
  exam: ExamId | null;
  who: string;
}

function courseMeta(course: Course): CourseMeta {
  const n = course.name.toLowerCase();
  if (/oet|medic/.test(n)) return { goal: ["health"], ic: "stethoscope", exam: "oet", who: "Doctors, nurses & clinicians" };
  if (/general training/.test(n)) return { goal: ["migrate"], ic: "passport", exam: "ielts", who: "Migration & work visas" };
  if (/ielts/.test(n)) return { goal: ["study", "health"], ic: "graduation-cap", exam: "ielts", who: "University & registration" };
  if (/toefl/.test(n)) return { goal: ["study"], ic: "building-columns", exam: "toefl", who: "US & Canadian universities" };
  if (/pte/.test(n)) return { goal: ["study", "migrate"], ic: "laptop", exam: null, who: "Fast results · Australia" };
  return { goal: ["everyday"], ic: "comments", exam: null, who: "Work & everyday confidence" };
}

function courseRange(level: string): [number, number] {
  const m = level.match(/([ABC][12])\s*[–-]\s*([ABC][12])/);
  if (!m) return [2, 4];
  return [CEFR_LEVELS.indexOf(m[1] as (typeof CEFR_LEVELS)[number]), CEFR_LEVELS.indexOf(m[2] as (typeof CEFR_LEVELS)[number])];
}

function money(n: number): string {
  const rounded = Math.round(n * 100) / 100;
  const negative = rounded < 0;
  const abs = Math.abs(rounded);
  const rendered = abs % 1
    ? abs.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : abs.toLocaleString("en-GB");
  return `${negative ? "−" : ""}${pkg.settings.currency}${rendered}`;
}

function examEntries(): [ExamId, Exam][] {
  return (Object.entries(pkg.exams) as [ExamId, Exam][]).filter(([, exam]) => exam.on);
}

function packageFromRate(exam: Exam): number {
  const minMult = Math.min(...pkg.levels.map((l) => l.mult));
  const maxDisc = Math.max(0, ...pkg.packs.map((p) => p.disc));
  return exam.rate * minMult * (1 - maxDisc / 100);
}

function serviceExamLabel(service: Service): string {
  if (service.exam === "all") return "All exams";
  const exam = pkg.exams[service.exam as ExamId];
  return exam?.name ?? service.exam;
}

function facultyConfig(id: string): FacultyConfig | undefined {
  return (pkg.faculty as Record<string, FacultyConfig | undefined>)[id];
}

type FacultyMatch = StaffMember & {
  f: FacultyConfig;
  match: number;
};

function facultyFor(exam: ExamId | null, selectedSkills: readonly string[]): FacultyMatch[] {
  return prototypeContent.staff
    .filter((s) => s.status === "published")
    .flatMap((s) => {
      const f = facultyConfig(s.id);
      if (!f?.on) return [];
      if (exam && !(f.exams as readonly string[]).includes(exam)) return [];
      const match = selectedSkills.length ? selectedSkills.filter((k) => (f.skills as readonly string[]).includes(k)).length : 0;
      if (selectedSkills.length && match === 0) return [];
      return [{ ...s, f, match }];
    })
    .sort((a, b) => b.match - a.match || b.years - a.years);
}

function TutorStack({
  tutors,
  limit,
  title,
  sub,
}: {
  tutors: readonly StaffMember[];
  limit: number;
  title: string;
  sub: string;
}) {
  if (!tutors.length) return null;
  const shown = tutors.slice(0, limit);
  return (
    <div className="fxa">
      <div className="fxa-s">
        {shown.map((tutor, i) => (
          <span className="fxa-a" style={{ zIndex: 9 - i }} title={tutor.name} key={tutor.id}>
            <ImageSlot shape="circle" placeholder="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", aspectRatio: "auto" }} />
          </span>
        ))}
        {tutors.length > limit && <span className="fxa-a more">+{tutors.length - limit}</span>}
      </div>
      <span className="fxa-l">
        <b>{title}</b>
        {sub}
      </span>
    </div>
  );
}

/* ═══ Course finder ═══ */

const FINDER_QUESTIONS = [
  {
    key: "goal",
    title: "What is the English for?",
    options: [
      ["study", "graduation-cap", "University study"],
      ["migrate", "passport", "Migration or work visa"],
      ["health", "stethoscope", "Healthcare registration"],
      ["everyday", "comments", "Work & everyday"],
    ],
  },
  {
    key: "when",
    title: "When do you need the result?",
    options: [
      ["fast", "bolt", "Under 2 months"],
      ["mid", "calendar", "2–4 months"],
      ["long", "calendar-days", "4+ months"],
      ["none", "infinity", "No fixed date"],
    ],
  },
  {
    key: "lvl",
    title: "Roughly where are you now?",
    options: [
      ["unsure", "circle-question", "Not sure"],
      ["low", "seedling", "Basic · A2–B1"],
      ["mid", "leaf", "Comfortable · B1–B2"],
      ["high", "tree", "Strong · B2+"],
    ],
  },
] as const;

type FinderKey = (typeof FINDER_QUESTIONS)[number]["key"];
type FinderAnswers = Partial<Record<FinderKey, string>>;

export interface CourseFinderProps {
  courses?: readonly Course[];
  eyebrow?: string;
  heading?: string;
  lead?: string;
}

interface FinderResult {
  course: Course;
  meta: CourseMeta;
  plan: "Core" | "Plus" | "Premium";
  weeks: number;
  why: string;
  score: number;
  tone: string;
}

function recommendCourse(answers: FinderAnswers, courses: readonly Course[]): FinderResult | null {
  if (!answers.goal || !answers.when || !answers.lvl || !courses.length) return null;
  const wanted = answers.goal === "health"
    ? /oet|medic/i
    : answers.goal === "migrate"
      ? /general training/i
      : answers.goal === "everyday"
        ? /general &|spoken/i
        : /ielts academic/i;
  const course = courses.find((x) => wanted.test(x.name)) ?? courses[0];
  let plan: FinderResult["plan"] = answers.when === "fast" ? "Premium" : answers.when === "mid" ? "Plus" : "Core";
  if (answers.goal === "health" && plan === "Core") plan = "Plus";
  let weeks = { low: 18, mid: 10, high: 6, unsure: 12 }[answers.lvl as "low" | "mid" | "high" | "unsure"] ?? 12;
  if (answers.goal === "everyday") weeks = course.weeks;
  const meta = courseMeta(course);
  const why = {
    Premium: "Your deadline is close, so you need examiner-led feedback every week and priority marking.",
    Plus: "You have time for the full method — practice plus real feedback on every essay and recording.",
    Core: "With a longer runway, self-study and group classes cover most of it — add tutoring only where you need it.",
  }[plan];
  const score = 86 + (answers.lvl === "unsure" ? 0 : 6) + (answers.when === "none" ? 0 : 3);
  return { course, meta, plan, weeks, why, score, tone: TONES[courses.indexOf(course) % TONES.length] };
}

export function CourseFinderSection({ props }: { props: CourseFinderProps }) {
  const courses = props.courses ?? publishedCourses;
  const [answers, setAnswers] = useState<FinderAnswers>({});
  const [scanning, setScanning] = useState(false);
  const complete = Boolean(answers.goal && answers.when && answers.lvl);
  const result = useMemo(() => recommendCourse(answers, courses), [answers, courses]);

  useEffect(() => {
    if (!complete) {
      setScanning(false);
      return;
    }
    setScanning(true);
    const timer = window.setTimeout(() => setScanning(false), 700);
    return () => window.clearTimeout(timer);
  }, [complete, answers.goal, answers.when, answers.lvl]);

  useEffect(() => {
    if (!complete || scanning || !result) return;
    window.dispatchEvent(new CustomEvent(COURSE_RECOMMEND_EVENT, { detail: { courseId: result.course.id, plan: result.plan } }));
  }, [complete, scanning, result]);

  const answered = Object.values(answers).filter(Boolean).length;
  const choose = (key: FinderKey, value: string) => {
    setAnswers((current) => ({ ...current, [key]: value }));
  };

  return (
    <Section id="finder">
      <Head
        eyebrow={props.eyebrow ?? "Course finder"}
        heading={props.heading ?? "Three taps to <em>your course</em>."}
        lead={props.lead ?? "Tell us what the English is for, when you need it and roughly where you are. We match a course, a plan and an honest timeline."}
        mid
      />
      <div className="cf2 rv" id="crsFind">
        <div className="cf2-q">
          {FINDER_QUESTIONS.map((question, qi) => (
            <div className={`cf2-step${answers[question.key] ? " ok" : ""}`} data-k={question.key} key={question.key}>
              <div className="lb"><i>{qi + 1}</i>{question.title}</div>
              <div className="cf2-ch">
                {question.options.map(([value, icon, label]) => (
                  <button
                    type="button"
                    data-v={value}
                    className={answers[question.key] === value ? "on" : undefined}
                    onClick={() => choose(question.key, value)}
                    key={value}
                  >
                    <FA name={icon} />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="cf2-r" aria-live="polite">
          <canvas aria-hidden="true" />
          <span className="cf2-orb o1" />
          <span className="cf2-orb o2" />
          <div className="eb">Your recommendation</div>
          <div id="cfOut" style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column" }}>
            {scanning ? (
              <div className="cf2-scan">
                <div>
                  <div className="bars">{[0, 1, 2, 3, 4, 5, 6].map((i) => <i style={{ animationDelay: `${i * -0.11}s`}} key={i} />)}</div>
                  Matching six courses against your answers…
                </div>
              </div>
            ) : !result ? (
              <div className="cf2-wait">
                <div>
                  <div className="ring">
                    <span className="tk" />
                    <svg viewBox="0 0 88 88">
                      <circle cx="44" cy="44" r="40" stroke="rgba(255,255,255,.12)" />
                      <circle className="fg" cx="44" cy="44" r="40" style={{ strokeDashoffset: 251 * (1 - answered / 3) }} />
                    </svg>
                    <b>{answered}/3</b>
                  </div>
                  Answer three quick questions and we will match you to a course, a plan and a realistic timeline.
                  <div className="cf2-chips">
                    {(["Goal", "Deadline", "Level"] as const).map((label, i) => (
                      <span className={answers[(["goal", "when", "lvl"] as const)[i]] ? "on" : undefined} key={label}>{label}</span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="cf2-res">
                <div className="match">
                  <div className="mic" style={{ background: result.tone }}><FA name={result.meta.ic} /></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{ margin: 0 }}>{result.course.name}</h3>
                    <div style={{ color: "var(--leaf-300)", fontWeight: 800, fontSize: 13, marginTop: 3 }}>on the {result.plan} plan</div>
                  </div>
                  <div className="mring">
                    <svg viewBox="0 0 66 66">
                      <defs>
                        <linearGradient id="cfG" x1="0" x2="1">
                          <stop offset="0" stopColor="#7fba7c" />
                          <stop offset="1" stopColor="#f0a13a" />
                        </linearGradient>
                      </defs>
                      <circle cx="33" cy="33" r="28" stroke="rgba(255,255,255,.12)" />
                      <circle className="fg" cx="33" cy="33" r="28" style={cssVars({ "--o": Math.round(176 * (1 - result.score / 100)) })} />
                    </svg>
                    <b>{result.score}%</b>
                  </div>
                </div>
                <p>{result.why}{answers.lvl === "unsure" ? " The free placement test will confirm your level in 25 minutes." : ""}</p>
                <div className="cf2-tl">
                  <div className="ln"><i /></div>
                  {[
                    ["0", "Today", 0],
                    ["15", "Placement", 0.5],
                    ["50", "Mock 1", 0.9],
                    ["100", `Exam · wk ${result.weeks}`, 1.3],
                  ].map(([left, label, delay]) => (
                    <span className={`pt${left === "100" ? " end" : ""}`} style={{ left: `${left}%`, animationDelay: `${Number(delay) + 0.4}s` }} key={label}>
                      <span>{label}</span>
                    </span>
                  ))}
                </div>
                <div className="cf2-kv">
                  <div><span>Estimate</span><b>~{result.weeks} wks</b></div>
                  <div><span>Level</span><b>{result.course.level}</b></div>
                  <div><span>Plan</span><b>{result.plan}</b></div>
                </div>
                <div className="act">
                  <a className="btn btn-white" href={`/login?mode=signup&plan=${result.plan.toUpperCase()}`}><FA name="seedling" /> Free placement test</a>
                  {result.meta.exam ? (
                    <a className="btn btn-line" href={`/packages?exam=${result.meta.exam}#build`}><FA name="sliders" /> Or build a package</a>
                  ) : (
                    <a className="btn btn-line" href="#catalogue">See the course</a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ═══ Course catalogue ═══ */

const COURSE_FILTERS = [
  ["all", "All"],
  ["study", "University"],
  ["migrate", "Migration"],
  ["health", "Healthcare"],
  ["everyday", "Everyday English"],
] as const;

const SKILL_COLORS = { L: "#3899d4", R: "#7a5cd6", W: "#ef6a5a", S: "#f0a13a" } as const;

function courseSkillMix(name: string): { mix: number[]; exam: ExamId | null } {
  const n = name.toLowerCase();
  if (/oet|medic/.test(n)) return { mix: [20, 20, 30, 30], exam: "oet" };
  if (/general training/.test(n)) return { mix: [25, 25, 25, 25], exam: "ielts" };
  if (/ielts/.test(n)) return { mix: [20, 20, 35, 25], exam: "ielts" };
  if (/toefl/.test(n)) return { mix: [25, 25, 25, 25], exam: "toefl" };
  if (/pte/.test(n)) return { mix: [20, 25, 25, 30], exam: null };
  return { mix: [30, 10, 15, 45], exam: null };
}

export interface CourseCatalogueProps {
  courses?: readonly Course[];
  eyebrow?: string;
  heading?: string;
  lead?: string;
}

export function CourseCatalogueSection({ props }: { props: CourseCatalogueProps }) {
  const courses = props.courses ?? publishedCourses;
  const [filter, setFilter] = useState<(typeof COURSE_FILTERS)[number][0]>("all");
  const [matchId, setMatchId] = useState<string | null>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    setSeen(true);
    const onRecommend = (event: Event) => {
      const detail = (event as CustomEvent<{ courseId?: string }>).detail;
      if (detail?.courseId) {
        setMatchId(detail.courseId);
        setFilter("all");
      }
    };
    window.addEventListener(COURSE_RECOMMEND_EVENT, onRecommend);
    return () => window.removeEventListener(COURSE_RECOMMEND_EVENT, onRecommend);
  }, []);

  return (
    <Section id="catalogue" variant="paper">
      <Head
        eyebrow={props.eyebrow ?? "Every course we run"}
        heading={props.heading ?? "Six programmes, <em>one platform</em>."}
        lead={props.lead ?? "Whichever exam you are sitting, the labs, the School and the study plan are the same. Only the content and the scoring change."}
        mid
      />
      <div className="cc-filt" id="crsFilt">
        {COURSE_FILTERS.map(([key, label]) => {
          const count = key === "all" ? courses.length : courses.filter((course) => courseMeta(course).goal.includes(key)).length;
          return (
            <button
              type="button"
              data-g={key}
              className={filter === key ? "on" : undefined}
              onClick={() => {
                setFilter(key);
                setMatchId(null);
              }}
              key={key}
            >
              {label} <span>{count}</span>
            </button>
          );
        })}
      </div>
      <div className="cc-g" id="crsCat">
        {courses.map((course, i) => {
          const meta = courseMeta(course);
          const range = courseRange(course.level);
          const dim = filter !== "all" && !meta.goal.includes(filter);
          const skill = courseSkillMix(course.name);
          const tutors = skill.exam ? facultyFor(skill.exam, []) : publishedStaff;
          return (
            <article
              className={`cc${dim ? " dim" : ""}${matchId === course.id ? " match" : ""}${seen ? " seen" : ""}`}
              data-id={course.id}
              data-goal={meta.goal.join(" ")}
              key={course.id}
            >
              <div className="cc-top" style={{ background: TONES[i % TONES.length] }}>
                <ImageSlot className="cc-photo" shape="rect" placeholder="Drop a class photo" />
                <span className="cc-tint" style={{ background: TONES[i % TONES.length] }} />
                <div className="ic"><FA name={meta.ic} /></div>
                <div className="wk"><b>{course.weeks}</b><span>weeks</span></div>
              </div>
              <div className="cc-bd">
                <div className="cc-for">{meta.who}</div>
                <h3>{course.name}</h3>
                <p>{course.blurb}</p>
                <div className="cc-cefr">
                  <div className="lbs">
                    {CEFR_LEVELS.map((level, levelIndex) => (
                      <span className={levelIndex >= range[0] && levelIndex <= range[1] ? "in" : undefined} key={level}>{level}</span>
                    ))}
                  </div>
                  <div className="trk"><i style={{ left: `${(range[0] / 6) * 100}%`, width: `${((range[1] - range[0] + 1) / 6) * 100}%` }} /></div>
                </div>
                <div className="cc-viz">
                  <div className="k"><span>Skill focus</span><span>L · R · W · S</span></div>
                  <div className="cc-sk">
                    {(["L", "R", "W", "S"] as const).map((letter, skillIndex) => (
                      <div key={letter}>
                        <i
                          style={cssVars({ "--h": `${(skill.mix[skillIndex] / 45) * 40 + 4}px`, "--i": skillIndex, background: SKILL_COLORS[letter] })}
                          title={`${skill.mix[skillIndex]}%`}
                        />
                        <span>{letter}</span>
                      </div>
                    ))}
                  </div>
                  <TutorStack tutors={tutors} limit={3} title={`${tutors.length} tutors`} sub="teach this course" />
                </div>
                <div className="cc-ft">
                  <div className="tier"><b>Included in</b>{course.tier}</div>
                  {meta.exam && <a className="btn btn-ghost" href={`/packages?exam=${meta.exam}#build`}><FA name="sliders" /> Build</a>}
                  <a className="btn btn-p" href="#pricing">Plans</a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}

/* ═══ A week on each plan ═══ */

type WeekPlan = "Core" | "Plus" | "Premium";
type WeekBlockKey = "gc" | "self" | "ev" | "sp" | "mk" | "mk2" | "one1" | "one" | "rv" | "mi";

const WEEK_BLOCKS: Record<WeekBlockKey, [string, string, string]> = {
  gc: ["users", "Group class", "60 min live"],
  self: ["book-open", "Self-study", "School + labs"],
  ev: ["marker", "Essay marked", "feedback"],
  sp: ["microphone", "Speaking evaluated", "recorded"],
  mk: ["stopwatch", "Full mock", "2 h 45"],
  mk2: ["stopwatch", "Full mock", "alternate weeks"],
  one1: ["user", "1-to-1", "week 1 of 4"],
  one: ["user", "1-to-1", "45 min"],
  rv: ["route", "Plan review", "with tutor"],
  mi: ["user-tie", "Mock interview", "examiner"],
};

const WEEK_SCHEDULE: Record<WeekPlan, WeekBlockKey[][]> = {
  Core: [["gc", "self"], ["self"], ["gc", "self"], ["self"], ["gc"], ["mk2"], []],
  Plus: [["gc", "ev"], ["self", "sp"], ["gc", "ev"], ["one1", "self"], ["gc", "sp"], ["mk"], ["ev"]],
  Premium: [["gc", "ev"], ["sp", "self"], ["gc", "ev"], ["one", "mi"], ["gc", "ev", "sp"], ["mk", "rv"], ["self"]],
};

const WEEK_SUMMARY: Record<WeekPlan, [string, string][]> = {
  Core: [["3", "live classes"], ["0", "marked essays"], ["0", "1-to-1s"], ["½", "mock"]],
  Plus: [["3", "live classes"], ["3", "marked essays"], ["¼", "1-to-1"], ["1", "mock"]],
  Premium: [["3", "live classes"], ["3", "essays · 12h"], ["1", "1-to-1"], ["1", "mock + interview"]],
};

const WEEK_HOURS = [
  ["gc", "Live group classes", 1, "#a9d3ee"],
  ["self", "Self-study", 1, "#d9ddd6"],
  ["ev", "Marked work", 0.5, "#f6c98a"],
  ["one", "One-to-one", 0.75, "#f2a99e"],
  ["mk", "Mocks", 2.75, "#2f6b3a"],
  ["pr", "Plan review", 0.5, "#b7a8ec"],
] as const;

const WEEK_CLASS: Partial<Record<WeekBlockKey, string>> = {
  sp: "ev",
  mi: "one",
  one1: "one",
  mk2: "mk",
  rv: "pr",
};

function weekClass(key: WeekBlockKey): string {
  return WEEK_CLASS[key] ?? key;
}

function formatHours(hours: number): string {
  return (Math.round(hours * 4) / 4).toString().replace(".25", "¼").replace(".5", "½").replace(".75", "¾");
}

export interface WeekPlanProps {
  initialPlan?: WeekPlan;
  eyebrow?: string;
  heading?: string;
  lead?: string;
}

export function WeekPlanSection({ props }: { props: WeekPlanProps }) {
  const [active, setActive] = useState<WeekPlan>(props.initialPlan ?? "Plus");
  const buttonRefs = useRef<Partial<Record<WeekPlan, HTMLButtonElement | null>>>({});
  const [pill, setPill] = useState({ left: 4, width: 72 });

  useLayoutEffect(() => {
    const update = () => {
      const button = buttonRefs.current[active];
      if (button) setPill({ left: button.offsetLeft, width: button.offsetWidth });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [active]);

  const today = (new Date().getDay() + 6) % 7;
  const flattened = WEEK_SCHEDULE[active].flat();
  const hourRows = WEEK_HOURS.map(([kind, label, hours, color]) => {
    const count = flattened.filter((key) => weekClass(key) === kind).length;
    return { kind, label, hours: count * hours, color };
  });
  const totalHours = hourRows.reduce((sum, row) => sum + row.hours, 0);
  const circumference = 326.7;
  let donutOffset = 0;
  let itemIndex = 0;
  const tutor = publishedStaff[0];

  return (
    <Section id="week" variant="paper">
      <Head
        eyebrow={props.eyebrow ?? "A week on each plan"}
        heading={props.heading ?? "What your week <em>actually</em> looks like."}
        lead={props.lead ?? "Switch plans and watch the timetable change — live classes, marked work, mocks and one-to-ones."}
        mid
      />
      <div className="rv" style={{ textAlign: "center" }}>
        <div className="wk2-tabs" id="crsWeekTabs">
          <span className="pill" style={{ left: pill.left, width: pill.width }} />
          {(Object.keys(WEEK_SCHEDULE) as WeekPlan[]).map((plan) => (
            <button
              type="button"
              data-p={plan}
              className={active === plan ? "on" : undefined}
              ref={(el) => { buttonRefs.current[plan] = el; }}
              onClick={() => setActive(plan)}
              key={plan}
            >
              {plan}
            </button>
          ))}
        </div>
      </div>
      <div className="wk2 rv" id="crsWeek">
        {WEEK_SCHEDULE[active].map((day, dayIndex) => (
          <div className={`wk2-d${dayIndex === today ? " today" : ""}`} key={`${active}-${dayIndex}`}>
            <div className="h"><span>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][dayIndex]}</span><span>{day.length || ""}</span></div>
            {day.length ? day.map((key) => {
              const block = WEEK_BLOCKS[key];
              const cls = weekClass(key);
              const content = (
                <div className={`wk2-b ${cls}`} style={cssVars({ "--i": itemIndex++ })} key={key}>
                  <span><FA name={block[0]} /> {block[1]}</span>
                  <small>{block[2]}</small>
                  {cls === "one" && tutor && (
                    <span className="tav">
                      <span><ImageSlot shape="circle" placeholder="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", aspectRatio: "auto" }} /></span>
                      <em>{tutor.name.split(" ").slice(-1)[0]}</em>
                    </span>
                  )}
                </div>
              );
              return content;
            }) : <div style={{ margin: "auto", fontSize: 11, color: "var(--ink-4)", textAlign: "center" }}>Rest</div>}
          </div>
        ))}
      </div>
      <div className="wk2-lg rv">
        <span><i style={{ background: "var(--sky-soft)" }} />Live group class</span>
        <span><i style={{ background: "var(--amber-soft)" }} />Marked writing or speaking</span>
        <span><i style={{ background: "var(--coral-soft)" }} />One-to-one</span>
        <span><i style={{ background: "var(--leaf-700)" }} />Full mock</span>
        <span><i style={{ background: "#ece7fb" }} />Plan review</span>
        <span><i style={{ background: "var(--paper)", border: "1px dashed var(--line-2)" }} />Self-study</span>
      </div>
      <div className="wk2-viz rv in">
        <div className="wk2-dn">
          <svg viewBox="0 0 132 132">
            {hourRows.map((row) => {
              const length = totalHours ? (row.hours / totalHours) * circumference : 0;
              const dashOffset = -donutOffset;
              donutOffset += length;
              return (
                <circle
                  cx="66"
                  cy="66"
                  r="52"
                  stroke={row.color}
                  style={{ strokeDasharray: `${Math.max(0, length - (length > 2 ? 2 : 0))} ${circumference}`, strokeDashoffset: dashOffset }}
                  key={row.kind}
                />
              );
            })}
          </svg>
          <div className="c"><div><b id="wkH">{formatHours(totalHours)}</b><span>hours / week</span></div></div>
        </div>
        <div className="wk2-hl">
          {hourRows.map((row) => row.hours ? (
            <div key={row.kind}><i style={{ background: row.color }} />{row.label}<b>{Math.round(row.hours * 100) / 100} h</b></div>
          ) : null)}
        </div>
      </div>
      <div className="wk2-sum rv" id="crsWeekSum">
        {WEEK_SUMMARY[active].map(([value, label]) => <div key={label}><b>{value}</b><span>{label} / week</span></div>)}
      </div>
    </Section>
  );
}

/* ═══ Package pricing data and quote helpers ═══ */

const PKG_SKILLS: Record<string, string> = {
  listening: "Listening",
  reading: "Reading",
  writing: "Writing",
  speaking: "Speaking",
  language: "Grammar & vocabulary",
  mocks: "Mocks & analysis",
};

function selectedSkills(examId: ExamId | null, moduleIds: readonly string[]): string[] {
  const exam = examId ? pkg.exams[examId] : undefined;
  if (!exam) return [];
  const out: string[] = [];
  exam.modules.filter((m) => moduleIds.includes(m.id)).forEach((module) => {
    module.sk.forEach((skill) => {
      if (!out.includes(skill)) out.push(skill);
    });
  });
  return out;
}

interface PackageSelection {
  exam: ExamId | null;
  variant: string;
  level: Level["id"] | null;
  mods: string[];
  pack: number | null;
  fac: string;
  adds: Record<string, number>;
}

interface QuoteLine {
  k: string;
  label: string;
  sub: string;
  amt: number;
}

interface PackageQuote {
  lines: QuoteLine[];
  subtotal: number;
  vat: number;
  total: number;
  deposit: number;
  classes: number;
}

function quotePackage(sel: PackageSelection): PackageQuote {
  const lines: QuoteLine[] = [];
  const exam = sel.exam ? pkg.exams[sel.exam] : undefined;
  const level = pkg.levels.find((l) => l.id === sel.level);
  const multiplier = level?.mult ?? 1;
  const pack = pkg.packs.find((p) => p.n === Number(sel.pack));
  const classCount = Number(sel.pack) || 0;
  if (exam && classCount) {
    const rate = exam.rate * multiplier;
    lines.push({
      k: "classes",
      label: `${classCount} live one-to-one classes`,
      sub: `${classCount} × ${money(rate)} · ${exam.name}${level ? `, ${level.name}${level.mult !== 1 ? ` ×${level.mult}` : ""}` : ""}`,
      amt: classCount * rate,
    });
    if (pack?.disc) lines.push({ k: "disc", label: `${pack.label} package saving`, sub: `${pack.disc}% off classes`, amt: -classCount * rate * pack.disc / 100 });
    const faculty = sel.fac !== "auto" ? facultyConfig(sel.fac) : undefined;
    const staff = sel.fac !== "auto" ? prototypeContent.staff.find((s) => s.id === sel.fac) : undefined;
    if (faculty?.premium) lines.push({ k: "fac", label: `Faculty selection · ${staff?.name ?? ""}`, sub: `${classCount} × ${money(faculty.premium)} per class`, amt: classCount * faculty.premium });
  }
  if (exam && sel.mods.length) {
    const modules = exam.modules.filter((m) => sel.mods.includes(m.id));
    const sum = modules.reduce((acc, module) => acc + module.fee, 0);
    const all = modules.length === exam.modules.length;
    lines.push({
      k: "mods",
      label: all ? "Complete programme" : `${modules.length} skill module${modules.length > 1 ? "s" : ""}`,
      sub: modules.map((m) => m.name).join(" · "),
      amt: sum,
    });
    if (all && pkg.settings.bundlePct) lines.push({ k: "bundle", label: "Complete programme saving", sub: `${pkg.settings.bundlePct}% off modules`, amt: -sum * pkg.settings.bundlePct / 100 });
  }
  Object.entries(sel.adds).forEach(([id, quantity]) => {
    const service = pkg.services.find((s) => s.id === id);
    if (!service || !quantity) return;
    lines.push({ k: `add-${id}`, label: service.name, sub: `${quantity} × ${money(service.price)} ${service.unit}`, amt: quantity * service.price });
  });
  const subtotal = lines.reduce((sum, line) => sum + line.amt, 0);
  const vat = pkg.settings.vatPct ? subtotal * pkg.settings.vatPct / 100 : 0;
  const total = subtotal + vat;
  return {
    lines,
    subtotal,
    vat,
    total,
    deposit: pkg.settings.depositPct ? Math.round(total * pkg.settings.depositPct) / 100 : 0,
    classes: classCount,
  };
}

function PriceCurve() {
  const entries = examEntries();
  const level = pkg.levels.find((l) => l.mult === 1) ?? pkg.levels[0];
  const packs = [...pkg.packs].sort((a, b) => a.n - b.n);
  const pointSets = entries.map(([, exam]) => packs.map((pack) => exam.rate * level.mult * (1 - pack.disc / 100)));
  const all = pointSets.flat();
  if (!all.length) return null;
  const high = Math.max(...all) * 1.06;
  const low = Math.min(...all) * 0.9;
  const width = 600;
  const height = 190;
  const left = 44;
  const right = 70;
  const top = 14;
  const bottom = 30;
  const x = (i: number) => left + (packs.length > 1 ? i / (packs.length - 1) : 0) * (width - left - right);
  const y = (value: number) => top + (high - value) / (high - low) * (height - top - bottom);
  const colors: Record<string, string> = { leaf: "#2f6b3a", sky: "#1f6e9e", cor: "#c4513f" };
  const ticks = [0, 1, 2, 3].map((i) => low + (high - low) * i / 3);
  return (
    <div className="pk-curve in">
      <div className="hd"><div><h4>The more you book, the less each class costs</h4><p>Price per live class at {level.name} level, by package size — straight from current pricing.</p></div></div>
      <svg viewBox={`0 0 ${width} ${height}`}>
        {ticks.map((value) => (
          <g key={value}>
            <line className="gl" x1={left} x2={width - right} y1={y(value)} y2={y(value)} />
            <text className="ax" x={left - 8} y={y(value) + 3} textAnchor="end">{money(Math.round(value))}</text>
          </g>
        ))}
        {packs.map((pack, i) => <text className="ax" x={x(i)} y={height - 8} textAnchor="middle" key={pack.id}>{pack.n} classes</text>)}
        {entries.map(([id, exam], examIndex) => {
          const color = colors[exam.tone] ?? "#2f6b3a";
          const points = pointSets[examIndex];
          const path = points.map((value, i) => `${i ? "L" : "M"}${x(i)} ${y(value)}`).join(" ");
          return (
            <g key={id}>
              <path className="ln" d={path} stroke={color} style={{ transitionDelay: `${examIndex * 0.25}s` }} />
              {points.map((value, i) => (
                <circle className="pt" cx={x(i)} cy={y(value)} r="5" fill="#fff" stroke={color} strokeWidth="2.5" style={cssVars({ "--i": i })} key={i}>
                  <title>{exam.name} · {packs[i].n} classes · {money(value)}</title>
                </circle>
              ))}
              <text className="lb pt" x={x(packs.length - 1) + 12} y={y(points[points.length - 1]) + 4} fill={color} style={cssVars({ "--i": packs.length })}>{exam.name}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ═══ Courses-page package teaser ═══ */

export interface PackageTeaserProps {
  eyebrow?: string;
  heading?: string;
  lead?: string;
}

export function PackageTeaserSection({ props }: { props: PackageTeaserProps }) {
  const services = pkg.services.filter((service) => service.on);
  const lowest = Math.min(...services.map((service) => service.price));
  return (
    <Section id="flexible">
      <Head
        eyebrow={props.eyebrow ?? "Flexible English Test Preparation Packages"}
        heading={props.heading ?? "Or build <em>your own</em> programme."}
        lead={props.lead ?? "Smaller tutoring packages for IELTS, TOEFL iBT and OET. Choose the skills, the number of live classes and your teacher — priced line by line."}
        mid
      />
      <div className="pk-cats" id="pkgCats">
        {examEntries().map(([id, exam]) => {
          const rates = pkg.levels.map((level) => exam.rate * level.mult);
          const max = Math.max(...rates);
          const tutors = facultyFor(id, []);
          const toneGradient = { leaf: "linear-gradient(180deg,#7fba7c,#2f6b3a)", sky: "linear-gradient(180deg,#7cc0e8,#1f6e9e)", cor: "linear-gradient(180deg,#f2a99e,#c4513f)" }[exam.tone] ?? "var(--leaf-600)";
          return (
            <article className="pk-cat rv in" key={id}>
              <div className="hd">
                <div className={`pk-ic ${exam.tone || "leaf"}`}><FA name={exam.ic} /></div>
                <div><h3>{exam.name}</h3><div className="full">{exam.full}</div></div>
              </div>
              <p>{exam.blurb}</p>
              <div className="pk-mods">{exam.modules.map((module) => <span key={module.id}>{module.name}</span>)}</div>
              <div className="pk-lv">
                {pkg.levels.map((level, levelIndex) => (
                  <div key={level.id}>
                    <b>{money(rates[levelIndex])}</b>
                    <i style={cssVars({ "--h": `${(rates[levelIndex] / max) * 34 + 6}px`, "--i": levelIndex, background: toneGradient })} />
                    <span>{level.name}</span>
                  </div>
                ))}
              </div>
              <TutorStack tutors={tutors} limit={4} title={`${tutors.length} tutors available`} sub="choose yours in step 5" />
              <div className="pk-from"><span>from</span><b>{money(Math.round(packageFromRate(exam)))}</b><span>per live class</span></div>
              <a className="btn btn-p" style={{ justifyContent: "center" }} href={`/packages?exam=${id}#build`}>Build my {exam.name} package <FA name="arrow-right" /></a>
            </article>
          );
        })}
      </div>
      <div className="head mid rv" style={{ margin: "64px auto 28px" }}>
        <h3 style={{ fontSize: 24 }}>Choose how many live classes</h3>
        <p className="lead" style={{ marginInline: "auto", fontSize: 15 }}>One-to-one, 60 minutes each. The more you book, the less each class costs.</p>
      </div>
      <div className="pk-packs in" id="pkgPacks">
        {pkg.packs.map((pack) => (
          <a className="pk-pack rv in" href={`/packages?pack=${pack.n}#build`} style={{ color: "inherit" }} key={pack.id}>
            <div className="n">{pack.n}</div><div className="l">classes</div>
            <div className="t">{pack.label}</div><div className="d">{pack.note || ""}</div>
            <div className="dots">{Array.from({ length: pack.n }, (_, i) => <i style={cssVars({ "--i": i })} key={i} />)}</div>
            {pack.disc ? <span className="sv">Save {pack.disc}%</span> : <span className="sv" style={{ background: "var(--paper)", color: "var(--ink-3)" }}>Standard rate</span>}
          </a>
        ))}
      </div>
      <PriceCurve />
      <div className="rv" style={{ display: "flex", gap: 14, justifyContent: "center", alignItems: "center", flexWrap: "wrap", marginTop: 34 }}>
        <a className="btn btn-p btn-lg" href="/packages#build"><FA name="sliders" /> Open the package builder</a>
        <a className="btn btn-ghost btn-lg" href="/packages#services"><span id="pkgSvcCount">{services.length} individual services from {money(lowest)}</span> <FA name="arrow-right" /></a>
      </div>
    </Section>
  );
}

/* ═══ Package builder ═══ */

const BUILDER_STEPS = ["Exam", "Level", "Skills", "Classes", "Faculty", "Add-ons", "Review", "Confirm"] as const;
const BUILDER_HINTS = ["Choose an exam", "Choose a level", "Select at least one skill", "Choose a class package", "", "", "Name, email and phone are needed", ""] as const;

interface BuilderWho {
  name: string;
  email: string;
  phone: string;
  country: string;
  start: string;
  notes: string;
}

type PayChoice = "deposit" | "full" | "later";

export interface PackageBuilderProps {
  initialExam?: ExamId;
  initialPack?: number;
}

function emptySelection(): PackageSelection {
  return { exam: null, variant: "", level: null, mods: [], pack: null, fac: "auto", adds: {} };
}

function initialBuilderSelection(props: PackageBuilderProps): { selection: PackageSelection; step: number } {
  const selection = emptySelection();
  const params = new URLSearchParams(window.location.search);
  const queryExam = props.initialExam ?? (params.get("exam") as ExamId | null);
  const queryPack = props.initialPack ?? Number(params.get("pack") || 0);
  if (queryExam && pkg.exams[queryExam]?.on) {
    selection.exam = queryExam;
    selection.variant = pkg.exams[queryExam].variants[0] ?? "";
  }
  if (queryPack && pkg.packs.some((pack) => pack.n === queryPack)) selection.pack = queryPack;
  return { selection, step: selection.exam ? 1 : 0 };
}

function validBuilderStep(step: number, sel: PackageSelection, who: BuilderWho): boolean {
  const exam = sel.exam ? pkg.exams[sel.exam] : undefined;
  if (step === 0) return Boolean(exam && (!exam.variants.length || (exam.variants as readonly string[]).includes(sel.variant)));
  if (step === 1) return Boolean(sel.level);
  if (step === 2) return sel.mods.length > 0;
  if (step === 3) return Boolean(sel.pack);
  if (step === 6) return who.name.trim().length > 1 && /\S+@\S+\.\S+/.test(who.email) && who.phone.trim().length > 5;
  return true;
}

function builderReach(sel: PackageSelection, who: BuilderWho): number {
  let step = 0;
  while (step < 7 && validBuilderStep(step, sel, who)) step += 1;
  return step;
}

function BuilderOption({
  on,
  className = "",
  children,
  onClick,
}: {
  on: boolean;
  className?: string;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button type="button" className={`pb-opt ${className} ${on ? "on" : ""}`} onClick={onClick}>
      <span className="ck"><FA name="check" /></span>
      {children}
    </button>
  );
}

function BuilderStepHead({ n, title, sub }: { n: number; title: string; sub: string }) {
  return (
    <>
      <div className="pb-q">Step {n} of 8</div>
      <h2><Inline text={title} /></h2>
      <p className="lead">{sub}</p>
    </>
  );
}

export function PackageBuilderSection({ props = {} }: { props?: PackageBuilderProps }) {
  const initial = useMemo(() => initialBuilderSelection(props), [props]);
  const [sel, setSel] = useState<PackageSelection>(initial.selection);
  const [who, setWho] = useState<BuilderWho>({ name: "", email: "", phone: "", country: "", start: "", notes: "" });
  const [step, setStep] = useState(initial.step);
  const [direction, setDirection] = useState(1);
  const [pay, setPay] = useState<PayChoice>("deposit");
  const [terms, setTerms] = useState(false);
  const [termsError, setTermsError] = useState(false);
  const [done, setDone] = useState<{ ref: string; firstName: string; faculty: string } | null>(null);
  const quote = useMemo(() => quotePackage(sel), [sel]);
  const reach = builderReach(sel, who);
  const exam = sel.exam ? pkg.exams[sel.exam] : undefined;
  const level = pkg.levels.find((l) => l.id === sel.level);
  const skills = selectedSkills(sel.exam, sel.mods);
  const facultyList = facultyFor(sel.exam, skills);
  const selectedFaculty = sel.fac !== "auto" ? prototypeContent.staff.find((s) => s.id === sel.fac) : undefined;

  const updateSelection = (updater: (current: PackageSelection) => PackageSelection) => {
    setSel((current) => {
      const next = updater({ ...current, mods: [...current.mods], adds: { ...current.adds } });
      if (next.fac !== "auto" && !facultyFor(next.exam, selectedSkills(next.exam, next.mods)).some((f) => f.id === next.fac)) next.fac = "auto";
      return next;
    });
  };

  const go = (target: number) => {
    const bounded = Math.max(0, Math.min(7, target));
    if (bounded > builderReach(sel, who)) return;
    setDirection(bounded >= step ? 1 : -1);
    setStep(bounded);
  };

  const submit = () => {
    if (!terms) {
      setTermsError(true);
      return;
    }
    const faculty = sel.fac === "auto" ? "Bloom to match" : selectedFaculty?.name ?? "Bloom to match";
    setDone({ ref: `ENQ-${String(Date.now()).slice(-5)}`, firstName: who.name.trim().split(" ")[0] || "there", faculty });
  };

  const next = () => {
    if (!validBuilderStep(step, sel, who)) return;
    if (step === 7) submit();
    else go(step + 1);
  };

  const examBody = (
    <>
      <BuilderStepHead n={1} title="Which <em>exam</em> are you preparing for?" sub="Each exam has its own modules, faculty and per-class rate." />
      <div className="pb-grid g3">
        {examEntries().map(([id, examOption]) => (
          <BuilderOption
            on={sel.exam === id}
            onClick={() => updateSelection((current) => ({
              ...current,
              exam: id,
              variant: pkg.exams[id].variants[0] ?? "",
              mods: current.exam === id ? current.mods : [],
              fac: current.exam === id ? current.fac : "auto",
              adds: current.exam === id ? current.adds : {},
            }))}
            key={id}
          >
            <div className={`pk-ic ${examOption.tone}`}><FA name={examOption.ic} /></div>
            <b>{examOption.name}</b>
            <div className="s">{examOption.full}</div>
            <div className="m">from {money(Math.round(packageFromRate(examOption)))} / class</div>
          </BuilderOption>
        ))}
      </div>
      {exam?.variants.length ? (
        <div className="pb-var">
          <div className="lb">{sel.exam === "oet" ? "Your profession" : "Which module?"}</div>
          {exam.variants.map((variant) => (
            <button type="button" className={sel.variant === variant ? "on" : undefined} onClick={() => updateSelection((current) => ({ ...current, variant }))} key={variant}>{variant}</button>
          ))}
        </div>
      ) : null}
    </>
  );

  const levelBody = exam ? (
    <>
      <BuilderStepHead n={2} title="Where are you <em>starting</em> from?" sub="Your level sets the pace and the per-class rate. Not sure? The free placement test tells you in 25 minutes." />
      <div className="pb-grid g3">
        {pkg.levels.map((levelOption) => (
          <BuilderOption on={sel.level === levelOption.id} onClick={() => updateSelection((current) => ({ ...current, level: levelOption.id }))} key={levelOption.id}>
            <div className="cefr">CEFR {levelOption.cefr}</div>
            <b>{levelOption.name}</b>
            <div className="s">{levelOption.desc}</div>
            <div className="m">{money(exam.rate * levelOption.mult)} / class</div>
          </BuilderOption>
        ))}
      </div>
      <div style={{ marginTop: 14, fontSize: 12.5, color: "var(--ink-4)" }}><FA name="seedling" /> <a href="/login?mode=signup">Take the free placement test</a> if you are unsure.</div>
    </>
  ) : null;

  const skillsBody = exam ? (() => {
    const core = exam.modules.filter((m) => "core" in m && m.core).map((m) => m.id);
    const all = exam.modules.map((m) => m.id);
    const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x));
    return (
      <>
        <BuilderStepHead n={3} title="Which <em>skills</em> do you want to improve?" sub="Pick individual modules, or take the full programme. Each module adds its materials and marking fee." />
        <div className="pb-quick">
          <button type="button" className={same(sel.mods, core) ? "on" : undefined} onClick={() => updateSelection((current) => ({ ...current, mods: [...core] }))}><FA name="layer-group" /> All four skills</button>
          <button type="button" className={same(sel.mods, all) ? "on" : undefined} onClick={() => updateSelection((current) => ({ ...current, mods: [...all] }))}><FA name="star" /> Complete programme{pkg.settings.bundlePct ? ` · save ${pkg.settings.bundlePct}%` : ""}</button>
          {sel.mods.length ? <button type="button" onClick={() => updateSelection((current) => ({ ...current, mods: [] }))}><FA name="rotate-left" /> Clear</button> : null}
        </div>
        <div className="pb-grid g2">
          {exam.modules.map((module) => (
            <BuilderOption
              on={sel.mods.includes(module.id)}
              className="pb-mod"
              onClick={() => updateSelection((current) => ({
                ...current,
                mods: current.mods.includes(module.id) ? current.mods.filter((id) => id !== module.id) : [...current.mods, module.id],
              }))}
              key={module.id}
            >
              <div className="pk-ic"><FA name={module.ic} /></div>
              <div className="tx">{"core" in module && module.core ? <div className="core">Core skill</div> : null}<b>{module.name}</b><div className="s">+{money(module.fee)}</div></div>
            </BuilderOption>
          ))}
        </div>
      </>
    );
  })() : null;

  const classesBody = exam ? (
    <>
      <BuilderStepHead n={4} title="How many <em>live classes</em>?" sub={`One-to-one, ${pkg.settings.classMins} minutes each. Larger packages lower the per-class price.`} />
      <div className="pb-grid g4">
        {pkg.packs.map((pack) => {
          const rate = exam.rate * (level?.mult ?? 1);
          return (
            <BuilderOption on={sel.pack === pack.n} className="pb-pack" onClick={() => updateSelection((current) => ({ ...current, pack: pack.n }))} key={pack.id}>
              {"pop" in pack && pack.pop ? <span className="rib">Most chosen</span> : null}
              <div className="n">{pack.n}</div>
              <b style={{ fontSize: 15 }}>{pack.label}</b>
              <div className="s">{pack.note || ""}</div>
              <div className="m">{money(rate * (1 - pack.disc / 100))} / class{pack.disc ? <><br /><span style={{ color: "var(--ink-4)", fontWeight: 600 }}>save {pack.disc}%</span></> : null}</div>
            </BuilderOption>
          );
        })}
      </div>
      <p style={{ fontSize: 12.5, color: "var(--ink-4)", marginTop: 14 }}>{pkg.settings.note || ""}</p>
    </>
  ) : null;

  const facultyBody = exam ? (
    <>
      <BuilderStepHead n={5} title="Choose your <em>teacher</em>" sub={`Showing only faculty who teach ${exam.name} and at least one of your selected skills — best match first.`} />
      <div className="pb-grid" style={{ gap: 12 }}>
        <BuilderOption on={sel.fac === "auto"} onClick={() => updateSelection((current) => ({ ...current, fac: "auto" }))}>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <div className="pk-ic leaf"><FA name="wand-magic-sparkles" /></div>
            <div><b>Let Bloom match me</b><div className="s">We assign the best-matched teacher with availability for your start date. No faculty premium.</div></div>
          </div>
        </BuilderOption>
        {facultyList.map((faculty) => (
          <button type="button" className={`pb-opt pb-fac ${sel.fac === faculty.id ? "on" : ""}`} onClick={() => updateSelection((current) => ({ ...current, fac: faculty.id }))} key={faculty.id}>
            <span className="ck"><FA name="check" /></span>
            <div className="ph"><ImageSlot shape="rect" placeholder={faculty.name} /></div>
            <div className="bd">
              <b>{faculty.name}</b>
              <div className="rl">{faculty.role}</div>
              <div className="ql"><FA name="certificate" /><span>{faculty.f.quals || ""}</span></div>
              <div className="bio">{faculty.bio}</div>
              <div className="chips">
                {faculty.f.skills.map((skill) => <span className={skills.includes(skill) ? "hit" : undefined} key={skill}>{PKG_SKILLS[skill] ?? skill}</span>)}
                {(faculty.f.expertise || []).map((item) => <span key={item}>{item}</span>)}
              </div>
              <div className="meta">
                <span><b>{faculty.years}</b> years teaching</span>
                <span>Covers <b>{faculty.match}/{skills.length}</b> of your skills</span>
                <span>{faculty.f.premium ? <>+<b>{money(faculty.f.premium)}</b> / class</> : <b>No premium</b>}</span>
                <span>{faculty.f.exams.map((x) => pkg.exams[x as ExamId]?.name).filter(Boolean).join(" · ")}</span>
              </div>
            </div>
          </button>
        ))}
        {!facultyList.length && <div style={{ padding: 18, textAlign: "center", fontSize: 13, color: "var(--ink-4)" }}>No individual teacher covers this combination yet — Bloom will match you.</div>}
      </div>
    </>
  ) : null;

  const addOnsBody = exam ? (
    <>
      <BuilderStepHead n={6} title="Add <em>extra feedback</em>" sub="Optional. Marked scripts, recorded evaluations and full mocks, on top of your live classes." />
      <div className="pb-grid" style={{ gap: 10 }}>
        {pkg.services.filter((service) => service.on && (service.exam === sel.exam || service.exam === "all")).map((service) => {
          const quantity = sel.adds[service.id] || 0;
          return (
            <div className={`pb-add ${quantity ? "on" : ""}`} key={service.id}>
              <div className={`pk-ic ${service.exam === "all" ? "amb" : exam.tone || "leaf"}`} style={{ width: 36, height: 36, flex: "0 0 36px", fontSize: 14, borderRadius: 11 }}><FA name={service.ic || "star"} /></div>
              <div className="tx"><b>{service.name}</b><span>{service.desc || ""}</span></div>
              <div className="pr">{money(service.price)}<small>{service.unit}</small></div>
              <div className="pb-qty">
                <button type="button" aria-label={`Fewer ${service.name}`} onClick={() => updateSelection((current) => {
                  const nextQty = Math.max(0, Math.min(20, (current.adds[service.id] || 0) - 1));
                  const adds = { ...current.adds };
                  if (nextQty) adds[service.id] = nextQty;
                  else delete adds[service.id];
                  return { ...current, adds };
                })}><FA name="minus" /></button>
                <span>{quantity}</span>
                <button type="button" aria-label={`More ${service.name}`} onClick={() => updateSelection((current) => ({
                  ...current,
                  adds: { ...current.adds, [service.id]: Math.max(0, Math.min(20, (current.adds[service.id] || 0) + 1)) },
                }))}><FA name="plus" /></button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  ) : null;

  const reviewBody = exam && level ? (() => {
    const row = (label: string, value: ReactNode, target: number) => (
      <div className="rw"><div className="k">{label}</div><div className="v">{value}</div><button type="button" className="ed" onClick={() => go(target)}>Change</button></div>
    );
    const addSummary = Object.entries(sel.adds).filter(([, quantity]) => quantity).map(([id, quantity]) => `${quantity} × ${pkg.services.find((service) => service.id === id)?.name ?? id}`);
    const field = (id: keyof BuilderWho, label: string, type: string, full = false, extra?: Record<string, string>) => (
      <div className={full ? "full" : undefined}>
        <label htmlFor={`w_${id}`}>{label}</label>
        {type === "textarea" ? (
          <textarea id={`w_${id}`} rows={3} value={who[id]} onChange={(event) => setWho((current) => ({ ...current, [id]: event.target.value }))} />
        ) : (
          <input id={`w_${id}`} type={type} value={who[id]} onChange={(event) => setWho((current) => ({ ...current, [id]: event.target.value }))} {...extra} />
        )}
      </div>
    );
    return (
      <>
        <BuilderStepHead n={7} title="Review your <em>programme</em>" sub="Check every choice, then tell us who you are. The price on the right updates with any change." />
        <div className="pb-review">
          {row("Exam", `${exam.full}${sel.variant ? ` · ${sel.variant}` : ""}`, 0)}
          {row("Level", `${level.name} · CEFR ${level.cefr}`, 1)}
          {row("Skills", sel.mods.map((id) => exam.modules.find((m) => m.id === id)?.name).filter(Boolean).join(" · "), 2)}
          {row("Live classes", `${sel.pack} × ${pkg.settings.classMins} min, one-to-one`, 3)}
          {row("Faculty", sel.fac === "auto" ? "Bloom will match you" : selectedFaculty?.name ?? "", 4)}
          {row("Add-ons", addSummary.length ? addSummary.map((line) => <div key={line}>{line}</div>) : <span style={{ color: "var(--ink-4)" }}>None</span>, 5)}
        </div>
        <div className="pb-form">
          {field("name", "Full name", "text", true, { autoComplete: "name" })}
          {field("email", "Email", "email", false, { autoComplete: "email" })}
          {field("phone", "Phone / WhatsApp", "tel", false, { autoComplete: "tel" })}
          {field("country", "Country", "text", false, { autoComplete: "country-name" })}
          {field("start", "Preferred start date", "date")}
          {field("notes", "Anything we should know? Target score, exam date, weak areas", "textarea", true)}
        </div>
      </>
    );
  })() : null;

  const confirmBody = (
    <>
      <BuilderStepHead n={8} title="Confirm your <em>enrolment enquiry</em>" sub="Reserve your teacher and start date request. No card is collected here — an adviser confirms the timetable and sends a secure payment link only after you approve it." />
      <div className="pb-pay">
        <BuilderOption on={pay === "deposit"} onClick={() => setPay("deposit")}>
          <b>Reserve with deposit</b><div className="s">{pkg.settings.depositPct}% when your timetable is confirmed, the balance before your first class.</div><div className="m">{money(quote.deposit)} by secure link</div>
        </BuilderOption>
        <BuilderOption on={pay === "full"} onClick={() => setPay("full")}>
          <b>Pay in full later</b><div className="s">Settle the whole programme through a secure payment link after confirmation.</div><div className="m">{money(quote.total)} total</div>
        </BuilderOption>
        <BuilderOption on={pay === "later"} onClick={() => setPay("later")}>
          <b>Submit enquiry</b><div className="s">No payment now — an adviser confirms availability and answers your questions first.</div><div className="m">No payment taken</div>
        </BuilderOption>
      </div>
      <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 12.5, color: termsError ? "var(--coral)" : "var(--ink-3)", cursor: "pointer" }}>
        <input type="checkbox" id="pbTerms" checked={terms} onChange={(event) => { setTerms(event.target.checked); setTermsError(false); }} style={{ marginTop: 3 }} />
        <span>I accept the <a href="/terms" target="_blank">terms</a> — free cancellation up to 14 days before the first class; unused classes valid for 6 months. I understand this form sends an enquiry and does not charge a card.</span>
      </label>
    </>
  );

  const bodies = [examBody, levelBody, skillsBody, classesBody, facultyBody, addOnsBody, reviewBody, confirmBody];
  const valid = validBuilderStep(step, sel, who);
  const selectedSummary = [
    exam && `${exam.name}${sel.variant ? ` ${sel.variant}` : ""}`,
    level?.name,
    sel.pack ? `${sel.pack} classes` : null,
  ].filter(Boolean).join(" · ");

  return (
    <Section id="build" variant="tight" padTop={20}>
      <div id="pkgBuilder">
        <div className="pb-rail" id="pbRail">
          <span className="fill" style={{ width: `calc(${(done ? 7 : step) / 7} * (100% - 100%/8))` }} />
          {BUILDER_STEPS.map((label, index) => (
            <button
              type="button"
              className={`pb-dot ${index === step && !done ? "on" : ""} ${index < step || done ? "done" : ""}`}
              data-go={index}
              disabled={index > reach}
              onClick={() => go(index)}
              key={label}
            >
              <i>{index < step || done ? <span className="fa-solid fa-check" /> : index + 1}</i><span>{label}</span>
            </button>
          ))}
        </div>
        <div className="pb">
          <div className="pb-panel" id="pbPanel">
            {done ? (
              <div className="pb-step">
                <div className="pb-done">
                  <div className="ring"><FA name="check" /></div>
                  <div className="eb" style={{ justifyContent: "center" }}>Enquiry submitted</div>
                  <h2>Welcome to Bloom, {done.firstName}.</h2>
                  <p className="lead" style={{ margin: "10px auto 0" }}>
                    No payment has been taken and no card details were collected. Your adviser will confirm the timetable{done.faculty !== "Bloom to match" ? ` with ${done.faculty}` : ""} within one working day by email and WhatsApp, then send a secure payment link only if you choose to proceed.
                  </p>
                  <div className="ref">Reference {done.ref}</div>
                  <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                    <a className="btn btn-p" href="/login?mode=signup"><FA name="seedling" /> Create my account</a>
                    <button className="btn btn-ghost" type="button" onClick={() => { setDone(null); setStep(0); setSel(emptySelection()); setTerms(false); }}>Build another package</button>
                  </div>
                </div>
              </div>
            ) : (
              <div className={`pb-step ${direction < 0 ? "back" : ""}`}>
                {bodies[step]}
                <div className="pb-nav">
                  <span className="hint">{valid ? (step === 4 || step === 5 ? "Optional — you can skip this step" : "") : BUILDER_HINTS[step]}</span>
                  {step ? <button type="button" className="btn btn-ghost" onClick={() => go(step - 1)}><FA name="arrow-left" /> Back</button> : null}
                  <button type="button" className="btn btn-p" id="pbNext" disabled={!valid} onClick={next}>
                    {step !== 7 ? <>Continue <FA name="arrow-right" /></> : <><FA name="paper-plane" /> Submit enrolment enquiry</>}
                  </button>
                </div>
              </div>
            )}
          </div>
          <aside className="pb-sum" id="pbSum" aria-live="polite">
            <div className="eb">Your package</div>
            <h3>{exam ? exam.full : "Start by choosing an exam"}</h3>
            <div className="sel">{selectedSummary || "Your itemised price builds here as you choose."}</div>
            <div className="pb-lines">
              {quote.lines.length ? quote.lines.map((line) => (
                <div className={`pb-line ${line.amt < 0 ? "neg" : ""}`} key={line.k}>
                  <div className="tx"><b>{line.label}</b><span>{line.sub}</span></div>
                  <div className="a">{money(line.amt)}</div>
                </div>
              )) : <div className="pb-empty">Nothing selected yet</div>}
            </div>
            <div className="pb-tot"><span>Subtotal</span><b>{money(quote.subtotal)}</b></div>
            {pkg.settings.vatPct ? <div className="pb-tot"><span>{pkg.settings.vatLabel || "VAT"} {pkg.settings.vatPct}%</span><b>{money(quote.vat)}</b></div> : null}
            <div className="pb-big"><span>Total</span><b id="pbTotal">{money(quote.total)}</b></div>
            {quote.total && pkg.settings.depositPct ? <div className="pb-dep"><span>Deposit to reserve ({pkg.settings.depositPct}%)</span><b>{money(quote.deposit)}</b></div> : null}
            <div className="pb-fine">{quote.classes ? `Effective ${money(quote.total / quote.classes)} per class including everything. ` : ""}Prices set by Bloom and shown {pkg.settings.vatPct ? "with VAT itemised" : "tax-inclusive"}. Checkout is enquiry-only in this preview; no card details are collected.</div>
          </aside>
        </div>
        <div className={`pb-bar ${quote.total > 0 && !done ? "on" : ""}`} id="pbBar">
          <div><div className="t">{money(quote.total)}</div><small>{quote.lines.length} item{quote.lines.length === 1 ? "" : "s"} · tap for breakdown</small></div>
          <button className="btn btn-white btn-sm" type="button" onClick={() => document.getElementById("pbSum")?.scrollIntoView({ behavior: "smooth", block: "start" })}>Breakdown <FA name="chevron-up" /></button>
        </div>
      </div>
    </Section>
  );
}

/* ═══ Individual services ═══ */

export interface PackageServicesProps {
  eyebrow?: string;
  heading?: string;
  lead?: string;
}

function serviceQuote(service: Service, quantity: number) {
  const subtotal = service.price * quantity;
  const vat = pkg.settings.vatPct ? subtotal * pkg.settings.vatPct / 100 : 0;
  return { subtotal, vat, total: subtotal + vat };
}

export function PackageServicesSection({ props }: { props: PackageServicesProps }) {
  const [filter, setFilter] = useState<"all" | ExamId>("all");
  const [selected, setSelected] = useState<Service | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [sentRef, setSentRef] = useState<string | null>(null);
  const services = pkg.services.filter((service) => service.on && (filter === "all" || service.exam === filter || service.exam === "all"));

  useEffect(() => {
    if (!selected) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const openService = (service: Service) => {
    setSelected(service);
    setQuantity(1);
    setAttempted(false);
    setSentRef(null);
  };

  const validName = name.trim().length > 1;
  const validEmail = /\S+@\S+\.\S+/.test(email);
  const selectedQuote = selected ? serviceQuote(selected, quantity) : null;

  return (
    <Section id="services" variant="paper">
      <Head
        eyebrow={props.eyebrow ?? "Individual services"}
        heading={props.heading ?? "Need <em>one thing</em> marked?"}
        lead={props.lead ?? "Every service can be requested on its own — no course, no subscription. A tutor contacts you within one working day to schedule it."}
      />
      <div className="pk-filt" id="pkgSvcFilt">
        <button type="button" className={filter === "all" ? "on" : undefined} onClick={() => setFilter("all")}>All services</button>
        {examEntries().map(([id, exam]) => <button type="button" className={filter === id ? "on" : undefined} onClick={() => setFilter(id)} key={id}>{exam.name}</button>)}
      </div>
      <div className="pk-svcs" id="pkgSvcs">
        {services.map((service) => {
          const tone = service.exam === "all" ? "amb" : pkg.exams[service.exam as ExamId]?.tone || "leaf";
          return (
            <article className="pk-svc" key={service.id}>
              <div className="top">
                <div className={`pk-ic ${tone}`}><FA name={service.ic || "star"} /></div>
                <div><b>{service.name}</b><div className="ex">{serviceExamLabel(service)}</div></div>
              </div>
              <p>{service.desc || ""}</p>
              <div className="ft">
                <div className="pr">{money(service.price)}<small>{service.unit}</small></div>
                <button className="btn btn-p" type="button" data-buy={service.id} onClick={() => openService(service)}><FA name="bag-shopping" /> Enquire</button>
              </div>
            </article>
          );
        })}
      </div>
      {selected && selectedQuote && (
        <div className="pk-ov" onClick={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <div className="pk-dlg" role="dialog" aria-modal="true" aria-label={selected.name}>
            <div className="hd"><div className="pk-ic leaf"><FA name={selected.ic || "star"} /></div><h3>{selected.name}</h3><button className="x" type="button" aria-label="Close" onClick={() => setSelected(null)}><FA name="xmark" /></button></div>
            {sentRef ? (
              <div className="bd pb-done">
                <div className="ring"><FA name="check" /></div>
                <h3 style={{ fontSize: 22 }}>Enquiry received</h3>
                <p style={{ fontSize: 13.5, color: "var(--ink-3)", marginTop: 8 }}>{selected.name} × {quantity}. No payment has been taken; a tutor will contact you within one working day to schedule it and share a secure payment link only after confirmation.</p>
                <div className="ref">{sentRef}</div>
                <div><button className="btn btn-p" type="button" onClick={() => setSelected(null)}>Done</button></div>
              </div>
            ) : (
              <>
                <div className="bd">
                  <p style={{ fontSize: 13.5, color: "var(--ink-3)", marginBottom: 16 }}>{selected.desc || ""}</p>
                  <div className="pb-add on" style={{ marginBottom: 18 }}>
                    <div className="tx"><b>Quantity</b><span>{money(selected.price)} {selected.unit}</span></div>
                    <div className="pb-qty">
                      <button type="button" aria-label="Fewer" onClick={() => setQuantity((q) => Math.max(1, q - 1))}><FA name="minus" /></button>
                      <span id="svQ">{quantity}</span>
                      <button type="button" aria-label="More" onClick={() => setQuantity((q) => Math.min(20, q + 1))}><FA name="plus" /></button>
                    </div>
                  </div>
                  <div className="pb-form">
                    <div className="full"><label htmlFor="svName">Full name</label><input id="svName" className={attempted && !validName ? "err" : undefined} value={name} onChange={(event) => setName(event.target.value)} /></div>
                    <div><label htmlFor="svEmail">Email</label><input id="svEmail" type="email" className={attempted && !validEmail ? "err" : undefined} value={email} onChange={(event) => setEmail(event.target.value)} /></div>
                    <div><label htmlFor="svPhone">Phone / WhatsApp</label><input id="svPhone" value={phone} onChange={(event) => setPhone(event.target.value)} /></div>
                  </div>
                  <div id="svTot" style={{ marginTop: 16 }}>
                    <div className="pk-sumrow"><span>Subtotal</span><b>{money(selectedQuote.subtotal)}</b></div>
                    {pkg.settings.vatPct ? <div className="pk-sumrow"><span>{pkg.settings.vatLabel || "VAT"} {pkg.settings.vatPct}%</span><b>{money(selectedQuote.vat)}</b></div> : null}
                    <div className="pk-sumrow big"><span>Total</span><b>{money(selectedQuote.total)}</b></div>
                  </div>
                </div>
                <div className="ft">
                  <button className="btn btn-ghost" type="button" onClick={() => setSelected(null)}>Cancel</button>
                  <button className="btn btn-p" type="button" onClick={() => {
                    setAttempted(true);
                    if (!validName || !validEmail) return;
                    setSentRef(`SVC-ENQ-${String(Date.now()).slice(-5)}`);
                  }}>Send enquiry <FA name="arrow-right" /></button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </Section>
  );
}

/* ═══ Results experience ═══ */

interface CertificateStory {
  name: string;
  org: string;
  score: string;
  sub: string;
  bands: [string, string][];
  date: string;
  from: string;
  dest: string;
  tease: string;
  turn: string;
}

const CERTIFICATES: CertificateStory[] = [
  {
    name: "Priya Sharma", org: "IELTS Academic · Test Report Form", score: "7.5", sub: "C1 · Advanced",
    bands: [["Listening", "8.0"], ["Reading", "8.0"], ["Writing", "7.0"], ["Speaking", "7.0"]], date: "12 Jul 2026",
    from: "6.0", dest: "Manchester MSc",
    tease: "Sat IELTS twice. Writing stuck at 6.0 both times. Then her teacher spotted one pattern in her very first essay…",
    turn: "Her position drifted in every body paragraph. One structural fix in one essay — and Writing went from 6.0 to 7.0.",
  },
  {
    name: "Li Chen", org: "IELTS Academic · Test Report Form", score: "7.5", sub: "C1 · Advanced",
    bands: [["Listening", "8.5"], ["Reading", "7.5"], ["Writing", "7.0"], ["Speaking", "7.0"]], date: "28 Jun 2026",
    from: "6.5", dest: "UNSW Engineering",
    tease: "Understood every reading passage perfectly — and still never finished the paper. The problem was not his English…",
    turn: "He was reading, not locating. Skim-and-scan drills cut his time per passage from 24 to 17 minutes. Reading: 7.5.",
  },
  {
    name: "Yusuf Demir", org: "IELTS General Training · TRF", score: "7.0", sub: "C1 · Advanced",
    bands: [["Listening", "8.0"], ["Reading", "7.5"], ["Writing", "7.0"], ["Speaking", "7.0"]], date: "3 Aug 2026",
    from: "5.5", dest: "Canada PR",
    tease: "Three attempts at self-study, no teacher, no plan, and a visa deadline. What changed was not the material…",
    turn: "He stopped deciding what to study each morning. 34 days on the plan without a break — mock scores rose every fortnight.",
  },
  {
    name: "Aisha Khan", org: "IELTS Academic · Test Report Form", score: "7.5", sub: "C1 · Advanced",
    bands: [["Listening", "7.5"], ["Reading", "7.5"], ["Writing", "7.0"], ["Speaking", "7.5"]], date: "19 Jul 2026",
    from: "6.0", dest: "NHS registration",
    tease: "Needed 7.0 in every band to work as a nurse in the UK. Speaking failed her twice — always at the same moment…",
    turn: "She was stopping at seventy seconds in Part 2. Four extension techniques later, Speaking came back at 7.5.",
  },
];

const DEPARTURE_ROWS = [
  ["PRIYA SHARMA", "DELHI", "6.0>7.5", "IELTS", "MANCHESTER", "BOARDED"],
  ["LI CHEN", "SHANGHAI", "6.5>7.5", "IELTS", "SYDNEY", "BOARDED"],
  ["AISHA KHAN", "LAHORE", "6.0>7.5", "IELTS", "NHS · UK", "REGISTERED"],
  ["NGUYEN TRAN", "HANOI", "6.0>7.0", "IELTS", "DELFT", "OFFER"],
  ["YUSUF DEMIR", "ISTANBUL", "5.5>7.0", "IELTS GT", "TORONTO", "PR GRANTED"],
  ["FATIMA AHMED", "DHAKA", "4.5>7.0", "IELTS", "LONDON", "BOARDED"],
  ["DR S HADDAD", "CAIRO", "OET B", "OET", "GMC · UK", "REGISTERED"],
  ["RAHUL VERMA", "PUNE", "6.0>7.0", "IELTS", "DUBLIN", "OFFER"],
  ["MEI WONG", "SHANGHAI", "58>79", "PTE", "MELBOURNE", "VISA OK"],
  ["OMAR FAROOQ", "KARACHI", "7.0", "IELTS", "TORONTO", "ARRIVED"],
  ["LINH PHAM", "HO CHI MINH", "5.5>6.5", "IELTS", "AUCKLAND", "OFFER"],
  ["ANA REYES", "MANILA", "OET B", "OET", "NMC · UK", "REGISTERED"],
  ["KARAN MEHTA", "NAGPUR", "88>104", "TOEFL", "BOSTON", "BOARDED"],
  ["SARA NASSER", "MUSCAT", "6.5>7.5", "IELTS", "MILAN", "BOARDED"],
] as const;

const FLAP_WIDTHS = [13, 11, 7, 8, 11, 10] as const;

function padFlap(value: string, length: number): string {
  return `${value.toUpperCase()}${" ".repeat(length)}`.slice(0, length);
}

function FlapCell({ value, width, className = "", tick }: { value: string; width: number; className?: string; tick: number }) {
  const padded = padFlap(value, width);
  return (
    <div className={`fb-cell ${className}`}>
      {Array.from({ length: width }, (_, i) => <span className="fb-ch fl" key={`${i}-${padded[i]}-${tick}`}>{padded[i]}</span>)}
    </div>
  );
}

function DepartureBoard() {
  const [rows, setRows] = useState<number[]>([0, 1, 2, 3, 4, 5]);
  const [tick, setTick] = useState(0);
  const [clock, setClock] = useState("");
  const rowSlot = useRef(0);
  const poolIndex = useRef(6);

  useEffect(() => {
    const updateClock = () => setClock(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    updateClock();
    const clockTimer = window.setInterval(updateClock, 1000);
    const rowTimer = window.setInterval(() => {
      const slot = rowSlot.current;
      const next = poolIndex.current % DEPARTURE_ROWS.length;
      setRows((current) => current.map((value, index) => index === slot ? next : value));
      rowSlot.current = (slot + 1) % 6;
      poolIndex.current += 1;
      setTick((value) => value + 1);
    }, 3200);
    return () => {
      window.clearInterval(clockTimer);
      window.clearInterval(rowTimer);
    };
  }, []);

  return (
    <div className="fb" aria-label="Recent student results">
      <div className="fb-hd"><FA name="plane-departure" />BLOOM DEPARTURES · RESULTS<span className="clk" id="fbClock">{clock}</span></div>
      <div className="fb-th"><span>PASSENGER</span><span>FROM</span><span>BAND</span><span>EXAM</span><span>DESTINATION</span><span>STATUS</span></div>
      <div id="fbRows">
        {rows.map((rowIndex, i) => {
          const row = DEPARTURE_ROWS[rowIndex % DEPARTURE_ROWS.length];
          return (
            <div className="fb-row" key={`${i}-${rowIndex}`}>
              {row.map((value, cellIndex) => (
                <FlapCell
                  value={value}
                  width={FLAP_WIDTHS[cellIndex]}
                  className={cellIndex === 2 ? "up" : cellIndex === 5 ? "st" : ""}
                  tick={tick}
                  key={cellIndex}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface ConfettiParticle {
  id: number;
  x: number;
  y: number;
  dx: string;
  dy: string;
  rotate: string;
  color: string;
  duration: string;
}

const CONFETTI_COLORS = ["#5da35f", "#a3d199", "#f0a13a", "#ef6a5a", "#3899d4", "#fde9cb"];

function makeConfetti(x: number, y: number, count: number): ConfettiParticle[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = Math.random() * Math.PI * 2;
    const velocity = 120 + Math.random() * 260;
    return {
      id: Date.now() + i,
      x,
      y,
      dx: `${Math.cos(angle) * velocity}px`,
      dy: `${Math.sin(angle) * velocity + 220}px`,
      rotate: `${Math.random() * 900 - 450}deg`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      duration: `${1.1 + Math.random() * 0.8}s`,
    };
  });
}

function ConfettiLayer({ particles }: { particles: ConfettiParticle[] }) {
  return (
    <>
      {particles.map((particle) => (
        <i
          className="cf"
          style={{
            left: particle.x,
            top: particle.y,
            background: particle.color,
            animationDuration: particle.duration,
            ...cssVars({ "--x": particle.dx, "--y": particle.dy, "--r": particle.rotate }),
          }}
          key={particle.id}
        />
      ))}
    </>
  );
}

function SealedCertificate({
  certificate,
  index,
  open,
  onOpen,
}: {
  certificate: CertificateStory;
  index: number;
  open: boolean;
  onOpen: (event: MouseEvent<HTMLDivElement> | KeyboardEvent<HTMLDivElement>) => void;
}) {
  const [score, setScore] = useState(certificate.score);

  useEffect(() => {
    if (!open) return;
    const from = parseFloat(certificate.from);
    const to = parseFloat(certificate.score);
    if (!from || !to || !window.requestAnimationFrame) {
      setScore(certificate.score);
      return;
    }
    setScore(from.toFixed(1));
    let frame = 0;
    const timer = window.setTimeout(() => {
      const started = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - started) / 1100);
        const eased = 1 - Math.pow(1 - progress, 3);
        setScore((Math.round((from + (to - from) * eased) * 2) / 2).toFixed(1));
        if (progress < 1) frame = window.requestAnimationFrame(tick);
        else setScore(certificate.score);
      };
      frame = window.requestAnimationFrame(tick);
    }, 350);
    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
    };
  }, [open, certificate.from, certificate.score]);

  const keyOpen = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onOpen(event);
  };

  return (
    <div className="rs-wrap rv in">
      <div
        className={`rs${open ? " open" : ""}`}
        tabIndex={0}
        role="button"
        aria-label={`Reveal the result for ${certificate.name}`}
        aria-pressed={open}
        onClick={onOpen}
        onKeyDown={keyOpen}
      >
        <div className="rs-front" style={cssVars({ "--g": `${index * 1.1}s` })}>
          <div className="rs-seal"><FA name="seedling" /></div>
          <div className="who">
            <div className="k">{certificate.org.split("·")[0].trim()} · sealed result</div>
            <h4>{certificate.name}</h4>
            <div className="tease">{certificate.tease}</div>
            <div className="from"><span>Started at</span><b>{certificate.from}</b><FA name="arrow-right" /><span className="rq">?</span></div>
          </div>
          <div className="tap"><FA name="envelope-open-text" /> Open the result</div>
        </div>
        <div className="cert rs-back">
          <div className="cert-face"><div className="cert-in">
            <div className="cert-org">{certificate.org}</div>
            <div className="cert-nm">{certificate.name}</div>
            <div className="cert-for">Overall Band Score</div>
            <div className="cert-score">{score}</div>
            <div className="cert-sub">{certificate.sub}</div>
            <div className="cert-seal"><FA name="award" /></div>
          </div></div>
          <div className="cert-body">
            {certificate.bands.map(([label, value]) => <div className="r" key={label}><span>{label}</span><b>{value}</b></div>)}
            <div className="r"><span>Test date</span><b>{certificate.date}</b></div>
          </div>
          <div className="turn"><b>The turning point</b>{certificate.turn} <span style={{ fontWeight: 700, color: "var(--leaf-700)" }}>→ {certificate.dest}</span></div>
        </div>
      </div>
    </div>
  );
}

interface GuessQuestion {
  parts: { text: string; mark?: "bad" | "good" }[];
  answer: string;
  why: string;
}

const GUESS_QUESTIONS: GuessQuestion[] = [
  {
    parts: [
      { text: "Nowadays, many people " },
      { text: "thinks", mark: "bad" },
      { text: " that technology " },
      { text: "are", mark: "bad" },
      { text: " making our lives " },
      { text: "more easier", mark: "bad" },
      { text: " than before." },
    ],
    answer: "5.5",
    why: "The meaning is clear, but three basic errors in one sentence — two agreement mistakes and a double comparative. At Band 5–5.5, errors are frequent but rarely stop the reader understanding.",
  },
  {
    parts: [
      { text: "Although", mark: "good" },
      { text: " remote work offers flexibility, it can " },
      { text: "blur the boundary", mark: "good" },
      { text: " between professional and personal life, " },
      { text: "which", mark: "good" },
      { text: " some employees find difficult to manage." },
    ],
    answer: "7.5",
    why: "A complex sentence fully under control: a concessive opener, a precise collocation and a relative clause, with no errors. That is exactly what “a wide range of structures, the majority error-free” describes.",
  },
  {
    parts: [
      { text: "In my opinion, the government should spend money on public transport because it is " },
      { text: "good for people", mark: "bad" },
      { text: " and it is " },
      { text: "also good", mark: "bad" },
      { text: " for the environment." },
    ],
    answer: "6.0",
    why: "Error-free — so why only 6.0? The vocabulary is general and repeated (“good… also good”). Accurate but simple language caps Lexical Resource at around 6. One precise phrase would lift it.",
  },
];

const GUESS_OPTIONS = ["5.5", "6.0", "6.5", "7.5"] as const;

function GuessTheBand({ onConfetti }: { onConfetti: (x: number, y: number, count: number) => void }) {
  const [round, setRound] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const question = GUESS_QUESTIONS[Math.min(round, GUESS_QUESTIONS.length - 1)];
  const correct = answers.filter(Boolean).length;

  const choose = (option: string, event: MouseEvent<HTMLButtonElement>) => {
    if (selected) return;
    const isRight = option === question.answer;
    setSelected(option);
    setAnswers((current) => [...current, isRight]);
    if (isRight) onConfetti(event.clientX, event.clientY, 36);
  };

  const next = () => {
    if (round >= GUESS_QUESTIONS.length - 1) {
      setFinished(true);
      if (correct >= 2) {
        const rect = document.getElementById("gb")?.getBoundingClientRect();
        if (rect) onConfetti(rect.left + rect.width / 2, rect.top + 120, 120);
      }
      return;
    }
    setRound((value) => value + 1);
    setSelected(null);
  };

  const reset = () => {
    setRound(0);
    setAnswers([]);
    setSelected(null);
    setFinished(false);
  };

  if (finished) {
    const message = correct === 3
      ? <>Examiner-level. Now let’s see what <em>your</em> writing scores.</>
      : correct === 2
        ? "Sharp eye. Most candidates get one of these."
        : "Harder than it looks — which is exactly why marked feedback matters.";
    return (
      <div className="gb" id="gb">
        <div className="gb-card" style={{ gridColumn: "1/-1", textAlign: "center", padding: "44px 28px" }}>
          <div className="k" style={{ justifyContent: "center" }}>Your score</div>
          <div style={{ fontFamily: "var(--display)", fontSize: 76, fontWeight: 800, letterSpacing: -3, color: "var(--leaf-700)", lineHeight: 1, margin: "14px 0" }}>{correct}<span style={{ color: "var(--ink-4)", fontSize: 40 }}>/3</span></div>
          <h3 style={{ fontSize: 22, maxWidth: 520, margin: "0 auto" }}>{message}</h3>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 24 }}>
            <a className="btn btn-p btn-lg" href="/login?mode=signup"><FA name="seedling" /> Get my real band — free</a>
            <button type="button" className="btn btn-ghost btn-lg" onClick={reset}>Play again</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`gb${selected ? " done" : ""}`} id="gb">
      <div className="gb-card">
        <div className="k">
          <span>Round {round + 1} of {GUESS_QUESTIONS.length} · one sentence from a real script</span>
          <span className="gb-dots">
            {GUESS_QUESTIONS.map((_, i) => (
              <i className={i < answers.length ? (answers[i] ? "ok" : "no") : i === round ? "on" : ""} key={i} />
            ))}
          </span>
        </div>
        <div className="gb-q">“{question.parts.map((part, i) => part.mark ? <mark className={part.mark} key={i}>{part.text}</mark> : <span key={i}>{part.text}</span>)}”</div>
        <div style={{ fontSize: 12.5, color: "var(--ink-3)", fontWeight: 700, marginBottom: 10 }}>What band does this sentence show?</div>
        <div className="gb-opts">
          {GUESS_OPTIONS.map((option) => (
            <button
              type="button"
              data-o={option}
              disabled={Boolean(selected)}
              className={selected ? (option === question.answer ? "right" : option === selected ? "wrong" : "") : ""}
              onClick={(event) => choose(option, event)}
              key={option}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
      <div className="gb-why">
        <div className="k">The examiner’s verdict</div>
        {!selected ? (
          <div className="locked"><div><FA name="lock" /><div style={{ marginTop: 12 }}>Make your guess to unlock the explanation</div></div></div>
        ) : (
          <>
            <div className="ans">
              <b className="big">{question.answer}</b>
              <div style={{ fontWeight: 800, color: selected === question.answer ? "var(--leaf-300)" : "var(--amber)", marginTop: 6 }}>
                {selected === question.answer ? "Spot on — that is examiner thinking." : `Not quite — you said ${selected}.`}
              </div>
              <p>{question.why}</p>
            </div>
            <div className="nx"><button type="button" className="btn btn-white" onClick={next}>{round < GUESS_QUESTIONS.length - 1 ? <>Next sentence <FA name="arrow-right" /></> : <>See my score <FA name="flag-checkered" /></>}</button></div>
          </>
        )}
      </div>
    </div>
  );
}

export interface ResultsExperienceProps {
  certificates?: readonly CertificateStory[];
}

export function ResultsExperienceSection({ props = {} }: { props?: ResultsExperienceProps }) {
  const certificates = props.certificates ?? CERTIFICATES;
  const [opened, setOpened] = useState<string[]>([]);
  const [confetti, setConfetti] = useState<ConfettiParticle[]>([]);

  const burst = (x: number, y: number, count: number) => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const particles = makeConfetti(x, y, count);
    setConfetti((current) => [...current, ...particles]);
    window.setTimeout(() => {
      const ids = new Set(particles.map((particle) => particle.id));
      setConfetti((current) => current.filter((particle) => !ids.has(particle.id)));
    }, 2100);
  };

  const openCertificate = (certificate: CertificateStory) => (event: MouseEvent<HTMLDivElement> | KeyboardEvent<HTMLDivElement>) => {
    if (opened.includes(certificate.name)) return;
    const next = [...opened, certificate.name];
    setOpened(next);
    const point = "clientX" in event
      ? { x: event.clientX, y: event.clientY }
      : (() => { const rect = event.currentTarget.getBoundingClientRect(); return { x: rect.left + rect.width / 2, y: rect.top + rect.height * 0.3 }; })();
    burst(point.x, point.y, next.length === certificates.length ? 140 : 60);
  };

  return (
    <>
      <header className="rz" id="top">
        <div className="wrap">
          <div className="rz-top">
            <div>
              <div className="eb" style={{ color: "var(--leaf-300)" }}>Results</div>
              <h1>Every result hides a <em>turning point</em>.</h1>
              <p className="lead">Live from the Bloom departures board — where our students started, the band they left with, and where it took them. Open a sealed result below to find out what changed.</p>
            </div>
            <div className="rz-prog" id="rzProg">
              <div className="k">Sealed results opened</div>
              <b>{opened.length} of {certificates.length}</b>
              <div className="bar"><i style={{ width: `${(opened.length / certificates.length) * 100}%` }} /></div>
              <small>{opened.length === certificates.length ? <>All unlocked — <a href="/login?mode=signup" style={{ color: "var(--amber)", fontWeight: 700 }}>yours is next</a></> : opened.length ? `Keep going — ${certificates.length - opened.length} still sealed` : "Every result hides a turning point"}</small>
            </div>
          </div>
          <DepartureBoard />
        </div>
      </header>

      <section className="sec paper" id="certificates">
        <div className="wrap">
          <div className="head mid rv">
            <div className="eb">IELTS certificates</div>
            <h2>Four sealed results. <em>Open them</em>.</h2>
            <p className="lead" style={{ marginInline: "auto" }}>Official Test Report Forms achieved by Bloom students this year — each one sealed with the story behind it. Every entry corresponds to a certificate we have seen.</p>
          </div>
          <div className="certs sealed">
            {certificates.map((certificate, index) => (
              <SealedCertificate
                certificate={certificate}
                index={index}
                open={opened.includes(certificate.name)}
                onOpen={openCertificate(certificate)}
                key={certificate.name}
              />
            ))}
          </div>
          <div className="grid g4" style={{ marginTop: 50 }}>
            {[
              ["7.2", "Average overall band", "achieved this year"],
              ["92%", "Reached or exceeded", "their target band"],
              ["68%", "Achieved Band 7.0", "or above"],
              ["1.4", "Average band gain", "from placement"],
            ].map(([value, line1, line2]) => (
              <div className="feat rv" style={{ textAlign: "center", padding: 24 }} key={value}>
                <div style={{ fontFamily: "var(--display)", fontSize: 36, fontWeight: 800, letterSpacing: -1.8, color: "var(--leaf-700)", lineHeight: 1 }} className="odo-src">{value}</div>
                <div style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 9, fontWeight: 600 }}>{line1}<br />{line2}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" id="guess">
        <div className="wrap">
          <div className="head mid rv"><div className="eb">Think like an examiner</div><h2>Can you <em>guess the band</em>?</h2><p className="lead" style={{ marginInline: "auto" }}>Three sentences from real student scripts. Pick the band each one shows — then see how an examiner reads it.</p></div>
          <GuessTheBand onConfetti={burst} />
        </div>
      </section>
      <ConfettiLayer particles={confetti} />
    </>
  );
}
