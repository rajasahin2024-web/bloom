import { useEffect, useRef, useState } from "react";
import { Inline } from "./shared";
import { prototypeContent } from "@/site/prototypeContent";

type Fx = "exams" | "courses" | "abroad" | "medical" | "blog" | "about" | "careers";
type Btn = { label: string; href: string; icon?: string; style?: "white" | "line" };
interface ExamSkill {
  name: string;
  score: string;
  percent: number;
}
interface ExamSpec {
  name: string;
  value: string;
  progress: number;
  skills: ExamSkill[];
  scale: string;
  cefr: string;
  cefr_label: string;
}
export interface ExamStageSpec {
  exams?: ExamSpec[];
  timer_label?: string;
  timer_questions_label?: string;
  answer_sheet_label?: string;
  answer_count?: number;
  cefr_label?: string;
  cefr_levels?: string[];
}
export interface AnimatedHeroProps {
  tint?: string;
  eyebrow?: string;
  heading?: string;
  lead?: string;
  primary_btn?: Btn;
  secondary_btn?: Btn;
  fx?: Fx;
  stats?: { value: string; label: string; prefix?: string; suffix?: string }[];
  marquee?: string[];
  exam_stage?: ExamStageSpec;
}

const TONES = [
  "linear-gradient(150deg,#2f6b3a,#14351d)",
  "linear-gradient(150deg,#2b7fb0,#164a6b)",
  "linear-gradient(150deg,#c9781a,#7a4508)",
  "linear-gradient(150deg,#c4513f,#6e2318)",
  "linear-gradient(150deg,#6a4fc4,#33246e)",
  "linear-gradient(150deg,#3d8a73,#173f33)",
];
const cx = (...v: Array<string | false | undefined>) => v.filter(Boolean).join(" ");
const icon = (n = "seedling") => <i className={`fa-solid fa-${n}`} aria-hidden="true" />;

function useInterval(fn: () => void, ms: number) {
  const callback = useRef(fn);
  useEffect(() => {
    callback.current = fn;
  }, [fn]);
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") callback.current();
    }, ms);
    return () => window.clearInterval(id);
  }, [ms]);
}

function Count({ value, prefix = "", suffix = "" }: { value: string; prefix?: string; suffix?: string }) {
  const n = Number.parseFloat(value.replace(/,/g, ""));
  const animated = Number.isFinite(n) && /^\d/.test(value);
  const [text, setText] = useState(animated ? `${prefix}0${suffix}` : `${prefix}${value}${suffix}`);
  useEffect(() => {
    if (!animated || (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      setText(`${prefix}${value}${suffix}`);
      return;
    }
    let raf = 0;
    let t0 = 0;
    const decimals = value.includes(".") ? 1 : 0;
    const timer = window.setTimeout(() => {
      const tick = (t: number) => {
        t0 ||= t;
        const progress = Math.min(1, (t - t0) / 1700);
        const eased = 1 - Math.pow(1 - progress, 4);
        setText(`${prefix}${(n * eased).toLocaleString("en-GB", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`);
        if (progress < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, 350);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [animated, n, prefix, suffix, value]);
  return <b>{text}</b>;
}

/** Starfield canvas + pointer parallax shared by all .pgx heroes. */
function usePgxMotion(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const hero = root.current;
    const canvas = hero?.querySelector("canvas");
    if (!hero || !canvas || (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    type Star = { x: number; y: number; r: number; v: number; t: number; gold: boolean };
    let stars: Star[] = [];
    let width = 0;
    let height = 0;
    let mx = -999;
    let my = -999;
    let visible = true;
    let raf = 0;
    const size = () => {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.round((width * height) / 9500) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.5 + 0.3,
        v: Math.random() * 0.22 + 0.05,
        t: Math.random() * 6.3,
        gold: Math.random() < 0.12,
      }));
    };
    const draw = () => {
      if (visible && document.visibilityState === "visible") {
        ctx.clearRect(0, 0, width, height);
        stars.forEach((star) => {
          star.y -= star.v;
          star.t += 0.03;
          if (star.y < -4) {
            star.y = height + 4;
            star.x = Math.random() * width;
          }
          const dx = star.x - mx;
          const dy = star.y - my;
          const dist = dx * dx + dy * dy;
          if (dist < 12000) {
            const force = ((12000 - dist) / 12000) * 1.3;
            const q = Math.sqrt(dist + 1);
            star.x += (dx / q) * force;
            star.y += (dy / q) * force;
          }
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
          ctx.fillStyle = `${star.gold ? "rgba(240,161,58," : "rgba(201,229,190,"}${0.35 + Math.sin(star.t) * 0.3})`;
          ctx.fill();
        });
      }
      raf = requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      mx = event.clientX - rect.left;
      my = event.clientY - rect.top;
      const px = mx / rect.width - 0.5;
      const py = my / rect.height - 0.5;
      hero.querySelectorAll<HTMLElement>(".gx").forEach((card, index) => {
        const depth = 0.5 + (index % 3) * 0.45;
        card.style.transform = `translate3d(${-px * depth * 34}px,${-py * depth * 26}px,0) rotateY(${px * depth * 8}deg) rotateX(${-py * depth * 6}deg)`;
      });
    };
    const leave = () => {
      mx = -999;
      my = -999;
      hero.querySelectorAll<HTMLElement>(".gx").forEach((card) => {
        card.style.transition = "transform .8s cubic-bezier(.2,.9,.3,1)";
        card.style.transform = "";
        window.setTimeout(() => {
          card.style.transition = "";
        }, 800);
      });
    };
    const observer = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    observer.observe(hero);
    size();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", size);
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
    };
  }, [root]);
}

const DEFAULT_EXAM_STAGE: Required<ExamStageSpec> = {
  exams: [
    { name: "IELTS", value: "7.5", progress: 0.83, skills: [
      { name: "Listening", score: "8.0", percent: 89 },
      { name: "Reading", score: "7.5", percent: 83 },
      { name: "Writing", score: "7.0", percent: 78 },
      { name: "Speaking", score: "7.0", percent: 78 },
    ], scale: "Band 0–9 · in half bands", cefr: "C1", cefr_label: "Advanced" },
    { name: "TOEFL", value: "102", progress: 0.85, skills: [
      { name: "Reading", score: "27", percent: 90 },
      { name: "Listening", score: "26", percent: 87 },
      { name: "Speaking", score: "24", percent: 80 },
      { name: "Writing", score: "25", percent: 83 },
    ], scale: "Score 0–120 · four sections of 30", cefr: "C1", cefr_label: "Advanced" },
    { name: "PTE", value: "79", progress: 0.88, skills: [
      { name: "Speaking", score: "82", percent: 91 },
      { name: "Writing", score: "78", percent: 87 },
      { name: "Reading", score: "76", percent: 84 },
      { name: "Listening", score: "80", percent: 89 },
    ], scale: "Score 10–90 · computer-marked in 48h", cefr: "C1", cefr_label: "Advanced" },
    { name: "OET", value: "B", progress: 0.72, skills: [
      { name: "Listening", score: "380", percent: 76 },
      { name: "Reading", score: "360", percent: 72 },
      { name: "Writing", score: "350", percent: 70 },
      { name: "Speaking", score: "390", percent: 78 },
    ], scale: "Grade A–E · 350+ for UK registration", cefr: "B2", cefr_label: "Upper-intermediate" },
    { name: "Duolingo", value: "135", progress: 0.84, skills: [
      { name: "Literacy", score: "140", percent: 88 },
      { name: "Comprehension", score: "135", percent: 84 },
      { name: "Conversation", score: "125", percent: 78 },
      { name: "Production", score: "120", percent: 75 },
    ], scale: "Score 10–160 · results in 48h", cefr: "C1", cefr_label: "Advanced" },
  ],
  timer_label: "Reading · Passage 3",
  timer_questions_label: "Questions 27–40",
  answer_sheet_label: "Answer sheet",
  answer_count: 8,
  cefr_label: "CEFR level",
  cefr_levels: ["A1", "A2", "B1", "B2", "C1", "C2"],
};

function ExamsStage({ spec }: { spec?: ExamStageSpec }) {
  const exams = spec?.exams?.length ? spec.exams : DEFAULT_EXAM_STAGE.exams;
  const timerLabel = spec?.timer_label ?? DEFAULT_EXAM_STAGE.timer_label;
  const timerQuestionsLabel = spec?.timer_questions_label ?? DEFAULT_EXAM_STAGE.timer_questions_label;
  const answerSheetLabel = spec?.answer_sheet_label ?? DEFAULT_EXAM_STAGE.answer_sheet_label;
  const answerCount = Math.max(1, Math.round(spec?.answer_count ?? DEFAULT_EXAM_STAGE.answer_count));
  const cefrLabel = spec?.cefr_label ?? DEFAULT_EXAM_STAGE.cefr_label;
  const cefrLevels = spec?.cefr_levels?.length ? spec.cefr_levels : DEFAULT_EXAM_STAGE.cefr_levels;
  const [index, setIndex] = useState(0);
  const [shownIndex, setShownIndex] = useState<number | null>(null);
  const [swapping, setSwapping] = useState(false);
  const [barsVisible, setBarsVisible] = useState(false);
  const [seconds, setSeconds] = useState(3600);
  const [answers, setAnswers] = useState<{ q: number; ok: number; picks: number[] }>({ q: 0, ok: 0, picks: [] });
  useEffect(() => {
    const id = window.setTimeout(() => setShownIndex(0), 600);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    if (shownIndex === null || index === shownIndex) return;
    setSwapping(true);
    const id = window.setTimeout(() => {
      setShownIndex(index);
      setSwapping(false);
    }, 330);
    return () => window.clearTimeout(id);
  }, [index, shownIndex]);
  useEffect(() => {
    if (shownIndex === null) {
      setBarsVisible(false);
      return;
    }
    setBarsVisible(false);
    const id = window.setTimeout(() => setBarsVisible(true), 420);
    return () => window.clearTimeout(id);
  }, [shownIndex]);
  useEffect(() => {
    setAnswers({ q: 0, ok: 0, picks: [] });
  }, [answerCount]);
  useInterval(() => setIndex((i) => (i + 1) % exams.length), 3400);
  useInterval(() => setSeconds((s) => (s > 0 ? s - 7 : 3600)), 1000);
  useInterval(() => {
    setAnswers((current) => {
      if (current.q >= answerCount) return { q: 0, ok: 0, picks: [] };
      const pick = Math.floor(Math.random() * 4);
      return {
        q: current.q + 1,
        ok: current.ok + (Math.random() > 0.15 ? 1 : 0),
        picks: [...current.picks, pick],
      };
    });
  }, 700);
  const activeIndex = index % exams.length;
  const exam = shownIndex === null ? null : exams[shownIndex % exams.length];
  const initialExam = exams[0];
  const progress = exam ? Math.max(0, Math.min(1, exam.progress)) : 0;
  const cefrIndex = exam ? cefrLevels.indexOf(exam.cefr) : -1;
  const levelHeights = [18, 30, 42, 56, 70, 86];
  return (
    <>
      <div className="gx dk ex-gauge">
        <div className="ex-tabs">{exams.map((item, i) => <span key={item.name} className={cx(i === activeIndex && "on")}>{item.name}</span>)}</div>
        <div className="ex-dial">
          <div className="ctr">
            <svg viewBox="0 0 160 160"><defs><linearGradient id="exG" x1="0" x2="1"><stop offset="0" stopColor="#f0a13a" /><stop offset="1" stopColor="#7fba7c" /></linearGradient></defs><circle className="bg" cx="80" cy="80" r="70" /><circle className="fg" cx="80" cy="80" r="70" style={{ strokeDashoffset: 440 * (1 - progress) }} /></svg>
            <b className={cx("gx-swap", swapping && "out")}>{exam?.value ?? "—"}</b>
          </div>
          <div className={cx("ex-sk gx-swap", swapping && "out")}>{exam?.skills.map((skill) => <div key={skill.name}><div className="lb"><span>{skill.name}</span><span style={{ fontFamily: "var(--mono)" }}>{skill.score}</span></div><div className="gx-bar"><i style={{ width: `${barsVisible ? skill.percent : 0}%`, background: "linear-gradient(90deg,var(--leaf-500),var(--amber))" }} /></div></div>)}</div>
        </div>
        <div className={cx("ex-scale gx-swap", swapping && "out")}>{exam?.scale}</div>
      </div>
      <div className="gx ex-timer"><div className="gx-k">{timerLabel}</div><div className="gx-big">{String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}</div><div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 4 }}>{timerQuestionsLabel}</div></div>
      <div className="gx ex-sheet"><div className="gx-row"><div className="gx-k" style={{ flex: 1 }}>{answerSheetLabel}</div><span className="gx-pill">{answers.ok}/{answerCount}</span></div><div className="ex-bub">{Array.from({ length: answerCount }, (_, q) => <span key={q} style={{ display: "contents" }}><span>{q + 1}</span>{Array.from({ length: 4 }, (_, c) => <i key={c} className={cx(q < answers.q && c === answers.picks[q] && "f")} />)}</span>)}</div></div>
      <div className="gx ex-cefr"><div className="gx-k">{cefrLabel}</div><div className="gx-t">{(exam ?? initialExam).cefr} · {(exam ?? initialExam).cefr_label}</div><div className="ld">{cefrLevels.map((level, i) => <i key={level} className={cx(i <= cefrIndex && "on")} style={{ height: `${levelHeights[i] ?? levelHeights[levelHeights.length - 1]}%` }} />)}</div><div className="lbs">{cefrLevels.map((level) => <span key={level}>{level}</span>)}</div></div>
    </>
  );
}
function courseIcon(name: string) {
  const n = name.toLowerCase();
  return icon(/oet|medic/.test(n) ? "stethoscope" : /toefl/.test(n) ? "building-columns" : /pte/.test(n) ? "laptop" : /general|spoken/.test(n) ? "comments" : "seedling");
}

function CoursesStage() {
  const courses = prototypeContent.courses.filter((course) => course.status === "published");
  const [top, setTop] = useState(0);
  const [left, setLeft] = useState(7);
  useInterval(() => setTop((i) => (i + 1) % courses.length), 2800);
  useInterval(() => setLeft((n) => (n <= 3 ? 8 : n - 1)), 3600);
  return (
    <>
      <div className="co-deck">{courses.map((course, index) => {
        const depth = (index - top + courses.length) % courses.length;
        return <div key={course.id} className="co-card" style={{ background: TONES[index % TONES.length], zIndex: 10 - depth, opacity: depth > 3 ? 0 : 1, filter: `brightness(${1 - depth * 0.12})`, transform: `translate(${depth * 22}px,${depth * -18}px) scale(${1 - depth * 0.06}) rotate(${depth * 2.5}deg)` }}><div className="ic">{courseIcon(course.name)}</div><h4>{course.name}</h4><p>{course.blurb}</p><div className="mt"><span>{course.level}</span><span>{course.weeks} weeks</span><span>{course.tier}</span></div></div>;
      })}</div>
      <div className="gx co-seats"><div className="gx-k">Autumn cohort · seats</div><div className="gx-row" style={{ marginTop: 4 }}><b className="gx-big" style={{ fontSize: 28 }}>{left}</b><span style={{ fontSize: 11, color: "var(--ink-3)" }}>of 16 left</span></div><div className="dots">{Array.from({ length: 16 }, (_, i) => <i key={i} className={cx(i >= 16 - left && "free")} />)}</div></div>
      <div className="gx co-cal"><div className="gx-k">Next intake starts in</div><div className="gx-row"><b className="gx-big">12</b><div style={{ fontSize: 12, color: "var(--ink-3)", lineHeight: 1.4 }}>days<br /><b style={{ color: "var(--ink)" }}>Placement test free</b></div></div></div>
      <div className="gx co-price"><div className="gx-k">One-to-one tutoring</div><div className="gx-big gx-swap">€29</div><div style={{ fontSize: 11, color: "var(--ink-3)" }}>per class, built your way</div></div>
    </>
  );
}

function MiniCard({ className, kicker, title, children, style }: { className: string; kicker: string; title: string; children?: React.ReactNode; style?: React.CSSProperties }) {
  return <div className={`gx ${className}`} style={style}><div className="gx-k">{kicker}</div><div className="gx-t" style={{ marginTop: 5 }}>{title}</div>{children}</div>;
}

function GenericStage({ fx }: { fx: Fx }) {
  const [tick, setTick] = useState(0);
  useInterval(() => setTick((n) => n + 1), 2400);
  if (fx === "abroad") {
    const rows = [["MAN", "Manchester"], ["YYZ", "Toronto"], ["SYD", "Sydney"], ["MXP", "Milan"], ["DUB", "Dublin"], ["AMS", "Delft"]];
    const row = rows[tick % rows.length];
    return <>
      <MiniCard className="ab-pass" kicker="Passport · visas" title="Admitted" style={{ left: "8%", top: 58, width: 260, height: 300 }}>{rows.map((r, i) => <span key={r[0]} className="gx-pill" style={{ display: "inline-block", margin: "8px 6px 0 0", opacity: i <= tick % rows.length ? 1 : .35 }}>{r[0]}</span>)}</MiniCard>
      <MiniCard className="ab-visa" kicker={`Student visa · ${row[1]}`} title="Approved" style={{ right: "4%", top: 110, width: 220 }}><div className="gx-row" style={{ marginTop: 8, color: "var(--leaf-700)" }}>{icon("check")}<b>Offer + CAS ready</b></div></MiniCard>
      <MiniCard className="ab-tag" kicker="Bag tag · Bloom student" title={`IXU → ${row[0]}`} style={{ left: "35%", bottom: 20, width: 250 }}><div style={{ fontSize: 11, fontWeight: 700, marginTop: 6 }}>September intake</div></MiniCard>
    </>;
  }
  if (fx === "medical") {
    const regs = ["GMC", "NMC", "AHPRA", "DHA", "MCNZ"];
    return <>
      <div className="gx dk md-mon" style={{ left: "8%", top: 40, width: "76%", padding: 20 }}><div className="gx-row"><div style={{ flex: 1 }}><div className="gx-k">OET · clinical communication</div><div className="gx-t" style={{ marginTop: 4 }}>Role-play 2 · post-operative patient</div></div><b className="gx-big">{68 + (tick % 9)}</b></div><div className="gx-bar" style={{ margin: "18px 0" }}><i style={{ width: `${64 + (tick % 5) * 7}%`, background: "linear-gradient(90deg,var(--leaf-500),var(--amber))" }} /></div><div className="gx-row" style={{ justifyContent: "space-between" }}>{["Listening A", "Reading B", "Writing B", "Speaking A"].map((x) => <span key={x} className="gx-pill">{x}</span>)}</div></div>
      <MiniCard className="md-letter" kicker="Referral letter" title="Dear Dr Patel," style={{ left: 0, bottom: 12, width: 230 }}>{[92, 100, 84, 70].map((w) => <div key={w} style={{ height: 6, borderRadius: 3, background: "var(--paper-2)", width: `${w}%`, marginTop: 8 }} />)}</MiniCard>
      <MiniCard className="md-reg" kicker="Registration unlocked" title={regs[tick % regs.length]} style={{ right: "2%", bottom: 34, width: 190 }}><div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 5 }}>Grade B target</div></MiniCard>
    </>;
  }
  if (fx === "blog") {
    const posts = ["Band 6.5 to 7.0", "True / False / Not Given", "Why Part 2 runs out", "Articles for IELTS"];
    return <>
      <div className="gx bl-search" style={{ left: "18%", top: 18, width: "64%", display: "flex", alignItems: "center", gap: 10 }}>{icon("magnifying-glass")}<span style={{ flex: 1, color: "var(--ink-3)", fontSize: 13 }}>how to get band 7 in writing</span><span className="gx-pill">1 result</span></div>
      {posts.map((post, i) => <MiniCard key={post} className="bl-post" kicker={["Strategy", "Reading", "Speaking", "Grammar"][i]} title={post} style={{ left: `${[8, 52, 14, 56][i]}%`, top: [105, 88, 255, 246][i], width: 210, rotate: `${[-4, 5, 3, -3][i]}deg` }}><div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 8 }}>{5 + i} min read</div></MiniCard>)}
    </>;
  }
  if (fx === "about") {
    const cities = ["Muscat", "Milan", "Shanghai", "Chh. Sambhajinagar"];
    return <>
      {cities.map((city, i) => <MiniCard key={city} className="abt-card" kicker={i === 3 ? "Head office · 2025" : `Bloom centre · ${2021 + i}`} title={city} style={{ left: `${[8, 38, 64, 26][i]}%`, top: [70, 35, 120, 270][i], width: 205 }}><div className="gx-row" style={{ marginTop: 8 }}><span className="gx-pill">{i === 3 ? "today" : "established"}</span></div></MiniCard>)}
    </>;
  }
  const roles = ["Writing examiner", "IELTS tutor", "OET trainer", "Admissions operations"];
  return <>
    <div className="gx dk cr-clocks" style={{ left: "9%", top: 34, width: "76%", padding: 18 }}><div className="gx-k">Four offices · one standard</div><div className="gx-row" style={{ justifyContent: "space-between", marginTop: 14 }}>{["HQ", "Muscat", "Milan", "Shanghai"].map((x) => <span key={x} className="gx-pill">{x}</span>)}</div></div>
    <MiniCard className="cr-hire" kicker="We’re hiring" title={roles[tick % roles.length]} style={{ left: "10%", bottom: 70, width: 230 }}><div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 5 }}>Hybrid · examiner-led team</div></MiniCard>
    <MiniCard className="cr-award" kicker="Best Faculty · Q3" title="+1.6 average band gain" style={{ right: "6%", bottom: 34, width: 215 }}><div style={{ fontSize: 24, marginTop: 8, color: "var(--amber)" }}>{icon("trophy")}</div></MiniCard>
  </>;
}

function Stage({ fx = "exams", examStage }: { fx?: Fx; examStage?: ExamStageSpec }) {
  if (fx === "courses") return <CoursesStage />;
  if (fx === "exams") return <ExamsStage spec={examStage} />;
  return <GenericStage fx={fx} />;
}

export function AnimatedHeroSection({ props }: { props: AnimatedHeroProps }) {
  const root = useRef<HTMLElement | null>(null);
  usePgxMotion(root);
  const primary = props.primary_btn ?? { label: "Free placement test", href: "/login?mode=signup", icon: "seedling", style: "white" };
  const secondary = props.secondary_btn;
  return (
    <>
      <header className="pgx" ref={root} style={{ ["--pgx-tint" as string]: props.tint ?? "#3899d4" }}>
        <canvas aria-hidden="true" /><div className="pgx-aur a1" /><div className="pgx-aur a2" />
        <div className="wrap pgx-in">
          <div>
            {props.eyebrow && <div className="eb"><Inline text={props.eyebrow} /></div>}
            <h1><Inline text={props.heading} /></h1>
            {props.lead && <p className="lead"><Inline text={props.lead} /></p>}
            <div className="pgx-cta">
              <a className={`btn btn-${primary.style ?? "white"} btn-lg`} href={primary.href}>{icon(primary.icon)} {primary.label}</a>
              {secondary && <a className={`btn btn-${secondary.style ?? "line"} btn-lg`} href={secondary.href}>{icon(secondary.icon)} {secondary.label}</a>}
            </div>
            <div className="pgx-stats">{(props.stats ?? []).map((stat) => <div key={stat.label}><Count value={stat.value} prefix={stat.prefix} suffix={stat.suffix} /><span>{stat.label}</span></div>)}</div>
          </div>
          <div className="pgx-stage" data-fx={props.fx} aria-hidden="true"><Stage fx={props.fx} examStage={props.exam_stage} /></div>
        </div>
      </header>
      {(props.marquee ?? []).length > 0 && <div className="pgx-marq" aria-hidden="true"><div className="tr">{[...(props.marquee ?? []), ...(props.marquee ?? [])].map((item, i) => <span key={`${item}-${i}`}>{icon("seedling")}{item}</span>)}</div></div>}
    </>
  );
}
