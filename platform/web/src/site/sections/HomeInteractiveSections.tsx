import {
  createElement,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import { ImageSlot } from "./ImageSlot";
import {
  prototypeContent,
  type PrototypeCourse,
  type PrototypeTestimonial,
} from "../prototypeContent";

function motionIsReduced(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(motionIsReduced);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

function cssVars(vars: Record<string, string>): CSSProperties {
  return vars as CSSProperties;
}

const ROTATING_PHRASES = [
  "boarding gate.",
  "Band 7.5.",
  "visa interview.",
  "dream university.",
] as const;

const HERO_STATS = [
  { to: 2840, decimals: 0, prefix: "", suffix: "", label: "students taught" },
  { to: 1.4, decimals: 1, prefix: "+", suffix: "", label: "average band gain" },
  { to: 340, decimals: 0, prefix: "", suffix: "", label: "placements abroad" },
  { to: 96, decimals: 0, prefix: "", suffix: "%", label: "visa approval" },
] as const;

const LIVE_TILES = [
  { initials: "FA", name: "Fatima", color: "#3899d4" },
  { initials: "LC", name: "Li Chen", color: "#7a5cd6" },
  { initials: "YD", name: "Yusuf", color: "#ef6a5a" },
  { initials: "PS", name: "Priya", color: "#f0a13a" },
] as const;

const CHAT_MESSAGES = [
  { author: "Fatima · Dhaka", text: "Can I use “whereas” to open the second paragraph?", teacher: false },
  { author: "Dr. Elena", text: "Yes — and it signals the contrast the examiner wants to see.", teacher: true },
  { author: "Li Chen · Shanghai", text: "My Task Response went 6.0 → 7.0 on the last essay!", teacher: false },
  { author: "Yusuf · Istanbul", text: "Is “a number of” singular or plural?", teacher: false },
  { author: "Dr. Elena", text: "Plural verb: “a number of students are…”", teacher: true },
  { author: "Priya · Delhi", text: "Uploading my rewrite now", teacher: false },
  { author: "Aisha · Lahore", text: "The paraphrase trick finally makes sense", teacher: false },
  { author: "Dr. Elena", text: "Two developed ideas beat four listed ones. Every time.", teacher: true },
] as const;

const REACTIONS = [
  { icon: "fa-heart", color: "#ef6a5a" },
  { icon: "fa-hands-clapping", color: "#f0a13a" },
  { icon: "fa-thumbs-up", color: "#7fba7c" },
  { icon: "fa-star", color: "#f0a13a" },
  { icon: "fa-fire", color: "#ef6a5a" },
] as const;

const TICKETS = [
  { code: "MAN", city: "Manchester", course: "MSc Data Science", band: "7.5", seat: "7A" },
  { code: "YYZ", city: "Toronto", course: "MA Economics", band: "7.0", seat: "12C" },
  { code: "SYD", city: "Sydney", course: "MEng Civil", band: "7.5", seat: "3F" },
  { code: "MXP", city: "Milan", course: "MSc Finance", band: "7.0", seat: "9B" },
  { code: "LHR", city: "London", course: "MSc Public Health", band: "7.5", seat: "1A" },
  { code: "DUB", city: "Dublin", course: "MSc Computer Science", band: "7.0", seat: "14D" },
] as const;

const CUE_CARDS = [
  "Describe a teacher who changed the way you think.",
  "Describe a journey you would like to make.",
  "Describe a skill you learned outside school.",
  "Describe a time you had to speak in public.",
] as const;

const BAND_VALUES = [6.0, 6.5, 7.0, 7.5] as const;

const JOINERS = [
  { name: "Fatima", place: "Dhaka", action: "joined the Writing masterclass" },
  { name: "Nguyen", place: "Hanoi", action: "booked a 1-to-1 with Michael" },
  { name: "Rahul", place: "Pune", action: "scored Band 7.0 on a mock" },
  { name: "Aisha", place: "Lahore", action: "got her NMC registration" },
  { name: "Omar", place: "Karachi", action: "received a Toronto offer" },
  { name: "Mei", place: "Shanghai", action: "started an OET package" },
] as const;

const ROUTES = [
  { id: "hxR0", d: "M980,520 Q800,220 620,250", cx: 620, cy: 250, x: 628, y: 242, code: "MAN" },
  { id: "hxR1", d: "M980,520 Q640,120 300,300", cx: 300, cy: 300, x: 308, y: 292, code: "YYZ" },
  { id: "hxR2", d: "M980,520 Q1180,560 1300,700", cx: 1300, cy: 700, x: 1308, y: 692, code: "SYD" },
  { id: "hxR3", d: "M980,520 Q850,300 720,330", cx: 720, cy: 330, x: 728, y: 322, code: "MXP" },
  { id: "hxR4", d: "M980,520 Q1110,330 1220,400", cx: 1220, cy: 400, x: 1228, y: 392, code: "PVG" },
  { id: "hxR5", d: "M980,520 Q940,470 900,470", cx: 900, cy: 470, x: 908, y: 462, code: "MCT" },
] as const;

const PLANE_MOTIONS = [
  { route: "hxR0", dur: "9s", begin: undefined },
  { route: "hxR1", dur: "12s", begin: "-4s" },
  { route: "hxR2", dur: "8s", begin: "-2s" },
] as const;

const MARQUEE_DESTINATIONS = [
  ["Manchester", "MAN", "IELTS 6.5"],
  ["Toronto", "YYZ", "IELTS 7.0"],
  ["Sydney", "SYD", "IELTS 6.5"],
  ["London", "LHR", "IELTS 7.0"],
  ["Delft", "AMS", "IELTS 6.5"],
  ["Dublin", "DUB", "IELTS 6.5"],
  ["Milan", "MXP", "IMAT · B2"],
  ["Melbourne", "MEL", "IELTS 6.5"],
  ["Aachen", "DUS", "IELTS 6.5"],
  ["NHS · UK", "GMC", "OET B"],
] as const;

const FALLBACK_ROTATING_PHRASES = ROTATING_PHRASES;
const FALLBACK_HERO_STATS = HERO_STATS;
const FALLBACK_CHAT_MESSAGES = CHAT_MESSAGES;
const FALLBACK_REACTIONS = REACTIONS;
const FALLBACK_TICKETS = TICKETS;
const FALLBACK_CUE_CARDS = CUE_CARDS;
const FALLBACK_BAND_VALUES = BAND_VALUES;
const FALLBACK_JOINERS = JOINERS;

interface ChatMessage {
  id: number;
  author: string;
  text: string;
  teacher: boolean;
}

interface HeroReaction {
  id: number;
  icon: string;
  color: string;
  left: number;
  dx: number;
}

type HeroStat = {
  to: number;
  decimals: number;
  prefix: string;
  suffix: string;
  label: string;
};

type HeroLiveTile = { initials: string; name: string; color: string };
type HeroChatSource = { author: string; text: string; teacher: boolean };
type HeroReactionSource = { icon: string; color: string };
type HeroTicket = { code: string; city: string; course: string; band: string; seat: string };
type HeroJoiner = { name: string; place: string; action: string };
type HeroAvatar = { label: string; color: string };

export interface HomeHeroSectionProps {
  placementHref?: string;
  packageHref?: string;
  teacherPhotoUrl?: string;
  brandLogoUrl?: string;
  liveBadgeText?: string;
  liveTagText?: string;
  headingStart?: string;
  lead?: string;
  placementLabel?: string;
  packageLabel?: string;
  teacherName?: string;
  teacherPhotoAlt?: string;
  liveClassTitle?: string;
  bandCardLabel?: string;
  ticketBrandLabel?: string;
  originCode?: string;
  originCity?: string;
  passengerName?: string;
  passengerLabel?: string;
  ticketBandLabel?: string;
  seatLabel?: string;
  programmeLabel?: string;
  interviewTitle?: string;
  interviewerLine?: string;
  cueCardLabel?: string;
  recordingText?: string;
  joinerOverflowLabel?: string;
  rotatingPhrases?: readonly string[];
  heroStats?: readonly HeroStat[];
  liveTiles?: readonly HeroLiveTile[];
  chatMessageSources?: readonly HeroChatSource[];
  reactionSources?: readonly HeroReactionSource[];
  tickets?: readonly HeroTicket[];
  cueCards?: readonly string[];
  bandValues?: readonly number[];
  joiners?: readonly HeroJoiner[];
  joinerAvatars?: readonly HeroAvatar[];
  marqueeDestinations?: readonly (readonly string[] | { city: string; code: string; requirement: string })[];
}

function formatLiveTime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours ? `${hours}:` : ""}${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function formatStat(value: number, decimals: number): string {
  return value.toLocaleString("en-GB", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function CountUpStat({
  to,
  decimals,
  prefix,
  suffix,
  reduced,
}: {
  to: number;
  decimals: number;
  prefix: string;
  suffix: string;
  reduced: boolean;
}) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (reduced || typeof window.requestAnimationFrame !== "function") {
      setValue(to);
      return;
    }
    let frame = 0;
    let start: number | null = null;
    const timeout = window.setTimeout(() => {
      const step = (timestamp: number) => {
        if (start === null) start = timestamp;
        const progress = Math.min(1, (timestamp - start) / 1800);
        const eased = 1 - Math.pow(1 - progress, 4);
        setValue(to * eased);
        if (progress < 1) frame = window.requestAnimationFrame(step);
      };
      frame = window.requestAnimationFrame(step);
    }, 500);
    return () => {
      window.clearTimeout(timeout);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reduced, to]);

  return (
    <b data-to={String(to)} data-pre={prefix} data-suf={suffix}>
      {prefix}{formatStat(value, decimals)}{suffix}
    </b>
  );
}

function useHeroStarCanvas(
  heroRef: RefObject<HTMLElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  reduced: boolean,
): void {
  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    if (!hero || !canvas || reduced) return;

    let context: CanvasRenderingContext2D | null = null;
    try {
      context = canvas.getContext("2d");
    } catch {
      return;
    }
    if (!context || typeof window.requestAnimationFrame !== "function") return;

    interface Star {
      x: number;
      y: number;
      radius: number;
      velocity: number;
      phase: number;
      amber: boolean;
    }

    let stars: Star[] = [];
    let width = 0;
    let height = 0;
    let mouseX = -999;
    let mouseY = -999;
    let visible = true;
    let frame = 0;

    const resize = () => {
      const rect = hero.getBoundingClientRect();
      const density = Math.min(2, window.devicePixelRatio || 1);
      width = rect.width;
      height = rect.height;
      canvas.width = width * density;
      canvas.height = height * density;
      context?.setTransform(density, 0, 0, density, 0, 0);
      stars = Array.from({ length: Math.round((width * height) / 9000) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.6 + 0.3,
        velocity: Math.random() * 0.25 + 0.05,
        phase: Math.random() * 6.3,
        amber: Math.random() < 0.12,
      }));
    };

    const draw = () => {
      if (visible && document.visibilityState === "visible" && context) {
        context.clearRect(0, 0, width, height);
        stars.forEach((star) => {
          star.y -= star.velocity;
          star.phase += 0.03;
          if (star.y < -4) {
            star.y = height + 4;
            star.x = Math.random() * width;
          }
          const dx = star.x - mouseX;
          const dy = star.y - mouseY;
          const distanceSquared = dx * dx + dy * dy;
          if (distanceSquared < 14000) {
            const force = ((14000 - distanceSquared) / 14000) * 1.4;
            const distance = Math.sqrt(distanceSquared + 1);
            star.x += (dx / distance) * force;
            star.y += (dy / distance) * force;
          }
          const alpha = 0.35 + Math.sin(star.phase) * 0.3;
          context?.beginPath();
          context?.arc(star.x, star.y, star.radius, 0, 6.283);
          if (context) {
            context.fillStyle = star.amber
              ? `rgba(240,161,58,${alpha})`
              : `rgba(201,229,190,${alpha})`;
            context.fill();
          }
        });
      }
      frame = window.requestAnimationFrame(draw);
    };

    const pointerMove = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      mouseX = event.clientX - rect.left;
      mouseY = event.clientY - rect.top;
    };
    const pointerLeave = () => {
      mouseX = -999;
      mouseY = -999;
    };

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      });
      observer.observe(hero);
    }

    resize();
    window.addEventListener("resize", resize);
    hero.addEventListener("pointermove", pointerMove, { passive: true });
    hero.addEventListener("pointerleave", pointerLeave);
    frame = window.requestAnimationFrame(draw);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      hero.removeEventListener("pointermove", pointerMove);
      hero.removeEventListener("pointerleave", pointerLeave);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [canvasRef, heroRef, reduced]);
}

function useHeroParallax(
  heroRef: RefObject<HTMLElement | null>,
  reduced: boolean,
): void {
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || reduced) return;
    const cards = Array.from(hero.querySelectorAll<HTMLElement>("[data-depth]"));
    let resetTimer = 0;

    const pointerMove = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      cards.forEach((card) => {
        const depth = Number(card.dataset.depth ?? 0);
        card.style.transform = `translate3d(${-px * depth * 40}px,${-py * depth * 30}px,0) rotateY(${px * depth * 10}deg) rotateX(${-py * depth * 8}deg)`;
      });
    };
    const pointerLeave = () => {
      cards.forEach((card) => {
        card.style.transition = "transform .8s cubic-bezier(.2,.9,.3,1)";
        card.style.transform = "";
      });
      resetTimer = window.setTimeout(() => {
        cards.forEach((card) => {
          card.style.transition = "";
        });
      }, 800);
    };

    hero.addEventListener("pointermove", pointerMove, { passive: true });
    hero.addEventListener("pointerleave", pointerLeave);
    return () => {
      hero.removeEventListener("pointermove", pointerMove);
      hero.removeEventListener("pointerleave", pointerLeave);
      window.clearTimeout(resetTimer);
      cards.forEach((card) => {
        card.style.transition = "";
        card.style.transform = "";
      });
    };
  }, [heroRef, reduced]);
}

export function HomeHeroSection({
  placementHref = "/login?mode=signup",
  packageHref = "/packages",
  teacherPhotoUrl = "/site/staff-em.webp",
  brandLogoUrl = "/assets/bloom-mark.png",
  liveBadgeText = "Live classes running now · 4 time zones",
  liveTagText = "LIVE",
  headingStart = "From your first class to your",
  lead = "Bloom is an English school and a study platform in one — examiner-led live classes, one-to-one tutors, mock interviews, and a team that takes you all the way to the university and the flight.",
  placementLabel = "Take the free placement test",
  packageLabel = "Build your package",
  teacherName = "Dr. Elena Marchetti",
  teacherPhotoAlt = "Dr. Elena Marchetti teaching",
  liveClassTitle = "Writing Task 2 masterclass · 24 students",
  bandCardLabel = "Estimated band",
  ticketBrandLabel = "Bloom · Boarding pass",
  originCode = "IXU",
  originCity = "Chh. Sambhajinagar",
  passengerName = "P. SHARMA",
  passengerLabel = "Passenger",
  ticketBandLabel = "Band",
  seatLabel = "Seat",
  programmeLabel = "Programme",
  interviewTitle = "Mock interview · Part 2",
  interviewerLine = "Michael Chen is listening",
  cueCardLabel = "Cue card",
  recordingText = "Recording · fluency, vocabulary, grammar, pronunciation",
  joinerOverflowLabel = "+21",
  rotatingPhrases = ROTATING_PHRASES,
  heroStats = HERO_STATS,
  liveTiles = LIVE_TILES,
  chatMessageSources = CHAT_MESSAGES,
  reactionSources = REACTIONS,
  tickets = TICKETS,
  cueCards = CUE_CARDS,
  bandValues = BAND_VALUES,
  joiners = JOINERS,
  joinerAvatars = [
    { label: "FA", color: "#3899d4" },
    { label: "NT", color: "#7a5cd6" },
    { label: "RV", color: "#ef6a5a" },
  ],
  marqueeDestinations = MARQUEE_DESTINATIONS,
}: HomeHeroSectionProps = {}) {
  const ROTATING_PHRASES = rotatingPhrases.length ? rotatingPhrases : FALLBACK_ROTATING_PHRASES;
  const HERO_STATS = heroStats.length ? heroStats : FALLBACK_HERO_STATS;
  const LIVE_TILES = liveTiles;
  const CHAT_MESSAGES = chatMessageSources.length ? chatMessageSources : FALLBACK_CHAT_MESSAGES;
  const REACTIONS = reactionSources.length ? reactionSources : FALLBACK_REACTIONS;
  const TICKETS = tickets.length ? tickets : FALLBACK_TICKETS;
  const CUE_CARDS = cueCards.length ? cueCards : FALLBACK_CUE_CARDS;
  const BAND_VALUES = bandValues.length ? bandValues : FALLBACK_BAND_VALUES;
  const JOINERS = joiners.length ? joiners : FALLBACK_JOINERS;
  const MARQUEE_DESTINATIONS = marqueeDestinations.map((item) =>
    "city" in item
      ? [item.city, item.code, item.requirement]
      : item,
  );
  const reduced = usePrefersReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rotation, setRotation] = useState({ active: 0, outgoing: -1 });
  const [liveSeconds, setLiveSeconds] = useState(42 * 60 + 13);
  const [speakerIndex, setSpeakerIndex] = useState(0);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: 0, ...CHAT_MESSAGES[0] },
  ]);
  const [reactions, setReactions] = useState<HeroReaction[]>([]);
  const [ticketIndex, setTicketIndex] = useState(0);
  const [ticketSwapping, setTicketSwapping] = useState(false);
  const [interviewLeft, setInterviewLeft] = useState(120);
  const [cueIndex, setCueIndex] = useState(0);
  const [bandIndex, setBandIndex] = useState(0);
  const [joinerIndex, setJoinerIndex] = useState(0);
  const chatCursor = useRef(1);
  const chatId = useRef(1);
  const reactionId = useRef(0);
  const ticketCursor = useRef(0);
  const cueCursor = useRef(0);
  const interviewRemaining = useRef(120);
  const speakerCursor = useRef(0);
  const joinerCursor = useRef(0);

  useHeroStarCanvas(heroRef, canvasRef, reduced);
  useHeroParallax(heroRef, reduced);

  useEffect(() => {
    if (reduced) return;
    const interval = window.setInterval(() => {
      setRotation(({ active }) => ({
        active: (active + 1) % ROTATING_PHRASES.length,
        outgoing: active,
      }));
    }, 2900);
    return () => window.clearInterval(interval);
  }, [reduced, ROTATING_PHRASES.length]);

  useEffect(() => {
    if (reduced) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") setLiveSeconds((value) => value + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const interval = window.setInterval(() => {
      speakerCursor.current =
        (speakerCursor.current + 1 + Math.floor(Math.random() * LIVE_TILES.length)) %
        (LIVE_TILES.length + 1);
      setSpeakerIndex(speakerCursor.current);
    }, 2600);
    return () => window.clearInterval(interval);
  }, [reduced, LIVE_TILES.length]);

  useEffect(() => {
    if (reduced) return;
    const pushMessage = () => {
      const source = CHAT_MESSAGES[chatCursor.current % CHAT_MESSAGES.length];
      chatCursor.current += 1;
      const message = { id: chatId.current++, ...source };
      setChatMessages((messages) => [...messages, message].slice(-2));
    };
    const first = window.setTimeout(pushMessage, 900);
    const interval = window.setInterval(pushMessage, 3000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
    };
  }, [reduced, CHAT_MESSAGES]);

  useEffect(() => {
    if (reduced) return;
    const timeouts: number[] = [];
    const interval = window.setInterval(() => {
      const source = REACTIONS[Math.floor(Math.random() * REACTIONS.length)];
      const reaction = {
        id: reactionId.current++,
        icon: source.icon,
        color: source.color,
        left: Math.random() * 60 - 30,
        dx: Math.random() * 60 - 30,
      };
      setReactions((items) => [...items, reaction]);
      timeouts.push(
        window.setTimeout(() => {
          setReactions((items) => items.filter((item) => item.id !== reaction.id));
        }, 2500),
      );
    }, 900);
    return () => {
      window.clearInterval(interval);
      timeouts.forEach((timeout) => window.clearTimeout(timeout));
    };
  }, [reduced, REACTIONS]);

  useEffect(() => {
    if (reduced) return;
    let swapTimer = 0;
    const interval = window.setInterval(() => {
      setTicketSwapping(true);
      swapTimer = window.setTimeout(() => {
        ticketCursor.current = (ticketCursor.current + 1) % TICKETS.length;
        setTicketIndex(ticketCursor.current);
        setTicketSwapping(false);
      }, 380);
    }, 4200);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(swapTimer);
    };
  }, [reduced, TICKETS.length]);

  useEffect(() => {
    if (reduced) return;
    const interval = window.setInterval(() => {
      interviewRemaining.current -= 3;
      if (interviewRemaining.current <= 0) {
        interviewRemaining.current = 120;
        cueCursor.current = (cueCursor.current + 1) % CUE_CARDS.length;
        setCueIndex(cueCursor.current);
      }
      setInterviewLeft(interviewRemaining.current);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [reduced, CUE_CARDS.length]);

  useEffect(() => {
    if (reduced) return;
    const interval = window.setInterval(() => {
      setBandIndex((index) => (index + 1) % BAND_VALUES.length);
    }, 2400);
    return () => window.clearInterval(interval);
  }, [reduced, BAND_VALUES.length]);

  useEffect(() => {
    if (reduced) return;
    const interval = window.setInterval(() => {
      joinerCursor.current = (joinerCursor.current + 1) % JOINERS.length;
      setJoinerIndex(joinerCursor.current);
    }, 3600);
    return () => window.clearInterval(interval);
  }, [reduced, JOINERS.length]);

  const ticket = TICKETS[ticketIndex];
  const band = BAND_VALUES[bandIndex];
  const joiner = JOINERS[joinerIndex];
  const bandOffset = 157 * (1 - (band - 4) / 5);
  const interviewOffset = 151 * (1 - interviewLeft / 120);
  const interviewTime = `${Math.floor(interviewLeft / 60)}:${String(interviewLeft % 60).padStart(2, "0")}`;
  const marqueeItems = [...MARQUEE_DESTINATIONS, ...MARQUEE_DESTINATIONS];

  return (
    <>
      <header className="hx" id="top" ref={heroRef}>
        <canvas aria-hidden="true" ref={canvasRef} />
        <div className="hx-aur a1" />
        <div className="hx-aur a2" />
        <div className="hx-aur a3" />
        <svg className="hx-routes" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="hxComet" x1="0" x2="1">
              <stop offset="0" stopColor="#a3d199" stopOpacity="0" />
              <stop offset="1" stopColor="#fde9cb" />
            </linearGradient>
          </defs>
          {ROUTES.map((route) => (
            <path key={route.id} className="rt" id={route.id} d={route.d} />
          ))}
          {ROUTES.map((route, index) => (
            <path
              key={`${route.id}-comet`}
              className="cm"
              d={route.d}
              style={{ animationDelay: `${[-0, -1.4, -2.8, -4.2, -5.6, -3.5][index]}s` }}
            />
          ))}
          {ROUTES.map((route) => (
            <g key={`${route.id}-city`}>
              <circle className="city" cx={route.cx} cy={route.cy} r="3" />
              <circle className="ping" cx={route.cx} cy={route.cy} r="3" />
              <text x={route.x} y={route.y}>{route.code}</text>
            </g>
          ))}
          <circle className="city" cx="980" cy="520" r="3" />
          <circle className="ping" cx="980" cy="520" r="3" />
          <text x="988" y="512">{originCode}</text>
          {PLANE_MOTIONS.map((plane) => (
            <g key={plane.route}>
              <path
                d="M9 0 L-5 -2.2 L-3 0 L-5 2.2 Z M2 0 L-2 -7 L-4 -7 L-1 0 L-4 7 L-2 7 Z"
                fill="#fff"
              />
              <animateMotion dur={plane.dur} begin={plane.begin} repeatCount="indefinite" rotate="auto">
                {createElement("mpath", { href: `#${plane.route}` })}
              </animateMotion>
            </g>
          ))}
        </svg>

        <div className="wrap hx-in">
          <div>
            <div className="hx-live-badge">
              <span className="hx-dot" />{liveBadgeText}
            </div>
            <h1>
              {headingStart}{" "}
              <span className="hx-rot">
                {ROTATING_PHRASES.map((phrase, index) => (
                  <span
                    key={phrase}
                    className={index === rotation.active ? "on" : index === rotation.outgoing ? "out" : ""}
                  >
                    {phrase}
                  </span>
                ))}
              </span>
            </h1>
            <p className="lead">
              {lead}
            </p>
            <div className="hx-cta">
              <a className="btn btn-white btn-lg" href={placementHref}>
<i className="fa-solid fa-seedling" /> {placementLabel}
              </a>
              <a className="btn btn-line btn-lg" href={packageHref}>
<i className="fa-solid fa-sliders" /> {packageLabel}
              </a>
            </div>
            <div className="hx-stats">
              {HERO_STATS.map((stat) => (
                <div key={stat.label}>
                  <CountUpStat
                    to={stat.to}
                    decimals={stat.decimals}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                    reduced={reduced}
                  />
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="hx-stage" aria-hidden="true">
            <div className="hx-c hx-band bob" data-depth="1.3">
              <svg viewBox="0 0 120 70">
                <defs>
                  <linearGradient id="hxBandG" x1="0" x2="1">
                    <stop offset="0" stopColor="#f0a13a" />
                    <stop offset="1" stopColor="#3d7a44" />
                  </linearGradient>
                </defs>
                <path className="trk" d="M10 62 A50 50 0 0 1 110 62" />
                <path
                  className="val"
                  d="M10 62 A50 50 0 0 1 110 62"
                  style={{ strokeDashoffset: bandOffset }}
                />
              </svg>
              <div className="n">{band.toFixed(1)}</div>
              <div className="l">{bandCardLabel}</div>
            </div>

            <div className="hx-c hx-live" data-depth=".6">
              <div className="hd">
                <span className="tagl"><i />{liveTagText}</span>
<span className="tt">{liveClassTitle}</span>
                <span className="tm" id="hxTimer">{formatLiveTime(liveSeconds)}</span>
              </div>
              <div className="hx-grid">
                <div className={`hx-tile big${speakerIndex === 0 ? " spk" : ""}`}>
                  <ImageSlot
                    shape="rect"
                    placeholder="Teacher photo"
                    src={teacherPhotoUrl}
                    alt={teacherPhotoAlt}
                    style={{ position: "absolute", inset: 0, aspectRatio: "auto" }}
                  />
                  <div className="nm">
                    <span className="hx-wave" style={{ visibility: speakerIndex === 0 ? "visible" : "hidden" }}>
                      <i /><i /><i /><i />
                    </span>
                    {teacherName}
                  </div>
                </div>
                {LIVE_TILES.map((tile, index) => {
                  const tileIndex = index + 1;
                  return (
                    <div key={tile.name} className={`hx-tile${speakerIndex === tileIndex ? " spk" : ""}`}>
                      <div className="av" style={{ background: tile.color }}>{tile.initials}</div>
                      <div className="nm">
                        <span
                          className="hx-wave"
                          style={{ visibility: speakerIndex === tileIndex ? "visible" : "hidden" }}
                        >
                          <i /><i /><i /><i />
                        </span>
                        {tile.name}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="hx-react">
                {reactions.map((reaction) => (
                  <i
                    key={reaction.id}
                    className={`fa-solid ${reaction.icon}`}
                    style={{
                      color: reaction.color,
                      left: reaction.left,
                      ...cssVars({ "--dx": `${reaction.dx}px` }),
                    }}
                  />
                ))}
              </div>
              <div className="hx-chat">
                {chatMessages.map((message) => (
                  <div key={message.id} className={`hx-msg${message.teacher ? " t" : ""}`}>
                    <b>{message.author}</b>{message.text}
                  </div>
                ))}
              </div>
            </div>

            <div
              className={`hx-c hx-ticket bob${ticketSwapping ? " swap" : ""}`}
              data-depth="1.6"
              style={{ animationDelay: ".45s,1.4s" }}
            >
              <div className="main">
                <div className="air"><img src={brandLogoUrl} alt="" />{ticketBrandLabel}</div>
                <div className="rt flip">
                  <b>{originCode}</b>
                  <div className="pl"><i className="fa-solid fa-plane" /></div>
                  <b id="tkTo">{ticket.code}</b>
                </div>
                <div className="cty flip"><span>{originCity}</span><span id="tkCity">{ticket.city}</span></div>
                <div className="flds flip">
                  <div><span>{passengerLabel}</span><b>{passengerName}</b></div>
                  <div><span>{ticketBandLabel}</span><b id="tkBand">{ticket.band}</b></div>
                  <div><span>{seatLabel}</span><b id="tkSeat">{ticket.seat}</b></div>
                  <div style={{ gridColumn: "1/-1" }}>
                    <span>{programmeLabel}</span>
                    <b id="tkCrs" style={{ fontFamily: "var(--sans)" }}>{ticket.course}</b>
                  </div>
                </div>
              </div>
              <div className="stub">
                <div className="bd flip" id="tkStub">{ticket.code}</div>
                <div className="bars">
                  {[1.5, 3, 1.5, 2, 1, 3, 1.5, 1, 2.5, 1, 2, 1.5, 3, 1].map((width, index) => (
                    <i key={index} style={{ width }} />
                  ))}
                </div>
              </div>
            </div>

            <div className="hx-c hx-int bob" data-depth="1.1" style={{ animationDelay: ".7s,2s" }}>
              <div className="hd">
                <div className="hx-ring">
                  <svg viewBox="0 0 54 54">
                    <circle className="bg" cx="27" cy="27" r="24" />
                    <circle className="fg" cx="27" cy="27" r="24" style={{ strokeDashoffset: interviewOffset }} />
                  </svg>
                  <b>{interviewTime}</b>
                </div>
                <div>
                  <div className="k">{interviewTitle}</div>
                  <div className="t">{interviewerLine}</div>
                </div>
              </div>
              <div className="cue"><b>{cueCardLabel}</b><span id="hxCue">{CUE_CARDS[cueIndex]}</span></div>
              <div className="rec">
                <span className="hx-wave"><i /><i /><i /><i /></span>
                {recordingText}
              </div>
            </div>

            <div className="hx-c hx-join bob" data-depth="1.4" style={{ animationDelay: "1.1s,2.6s" }}>
              <div className="hx-avs">
                {joinerAvatars.map((avatar) => (
                  <i key={avatar.label} style={{ background: avatar.color }}>{avatar.label}</i>
                ))}
                <i style={{ background: "#3d7a44" }}>{joinerOverflowLabel}</i>
              </div>
              <div className="tx">
                <b>{joiner.name} · {joiner.place}</b>
                <span>{joiner.action}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="hx-marq" aria-hidden="true">
        <div className="tr">
          {marqueeItems.map(([city, code, requirement], index) => (
            <span key={`${city}-${index}`}>
              <i className="fa-solid fa-plane-departure" />{city}<b>{code}</b><b>{requirement}</b>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

export interface JourneyStep {
  icon: string;
  title: string;
  body: string;
  miniIcon: string;
  mini: string;
}

export interface JourneySectionProps {
  eyebrow?: string;
  headingStart?: string;
  headingEmphasis?: string;
  headingEnd?: string;
  lead?: string;
  steps?: readonly JourneyStep[];
}

const DEFAULT_JOURNEY_STEPS: readonly JourneyStep[] = [
  {
    icon: "fa-seedling",
    title: "Placement test",
    body: "Twenty-five minutes for an honest CEFR level and a band for each skill.",
    miniIcon: "fa-chart-simple",
    mini: "Band 6.0 · target 7.5 · 18 weeks",
  },
  {
    icon: "fa-chalkboard-user",
    title: "Live classroom & tutors",
    body: "Examiner-led live classes plus one-to-one sessions on your weakest skill.",
    miniIcon: "fa-video",
    mini: "3 live classes · 1-to-1 every Thursday",
  },
  {
    icon: "fa-microphone-lines",
    title: "Mocks & interviews",
    body: "Full mock exams, speaking interviews and visa interview rehearsal.",
    miniIcon: "fa-stopwatch",
    mini: "Mock 4 · Band 7.5 · ready to book",
  },
  {
    icon: "fa-plane-departure",
    title: "Boarding gate",
    body: "Applications, visa and arrival through FMA Overseas — 96% visa approval.",
    miniIcon: "fa-ticket",
    mini: "IXU → MAN · MSc · Sept intake",
  },
];

export function JourneySection({
  eyebrow = "Your journey",
  headingStart = "From the classroom to the",
  headingEmphasis = "boarding gate",
  headingEnd = ".",
  lead = "Four stages, one team. Scroll and watch the route fill in.",
  steps = DEFAULT_JOURNEY_STEPS,
}: JourneySectionProps = {}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [progress, setProgress] = useState(0);
  const [lit, setLit] = useState<boolean[]>(() => steps.map(() => false));

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const update = () => {
      const rect = section.getBoundingClientRect();
      const viewport = window.innerHeight;
      const nextProgress = Math.max(0, Math.min(1, (viewport * 0.78 - rect.top) / (rect.height * 0.9 || 1)));
      const mobile = window.innerWidth <= 900;
      setProgress(nextProgress);
      setLit(
        steps.map((_, index) =>
          nextProgress >= index / (steps.length - 1) - 0.02 ||
          (mobile && (stepRefs.current[index]?.getBoundingClientRect().top ?? viewport) < viewport * 0.8),
        ),
      );
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [steps]);

  return (
    <section className="sec jr" id="journey" ref={sectionRef}>
      <div className="wrap">
        <div className="head mid rv">
          <div className="eb">{eyebrow}</div>
          <h2>{headingStart} <em>{headingEmphasis}</em>{headingEnd}</h2>
          <p className="lead" style={{ marginInline: "auto" }}>
            {lead}
          </p>
        </div>
        <div className="jr-track">
          <div className="jr-line" style={cssVars({ "--p": progress.toFixed(3) })}>
            <div className="fill" />
            <div className="pln"><i className="fa-solid fa-plane" /></div>
          </div>
          {steps.map((step, index) => (
            <div
              key={step.title}
              className={`jr-st rv${lit[index] ? " lit" : ""}`}
              ref={(element) => {
                stepRefs.current[index] = element;
              }}
            >
              <div className="ic"><i className={`fa-solid ${step.icon}`} /></div>
              <span className="n">{String(index + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
              <div className="mini"><i className={`fa-solid ${step.miniIcon}`} />{step.mini}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export interface TestimonialScrollSectionProps {
  eyebrow?: string;
  headingStart?: string;
  headingEmphasis?: string;
  headingEnd?: string;
  lead?: string;
  bandLabel?: string;
  progressPrefix?: string;
  verifiedLabel?: string;
  testimonials?: readonly PrototypeTestimonial[];
}

const TESTIMONIAL_COLORS = ["#3899d4", "#7a5cd6", "#ef6a5a", "#f0a13a", "#3d8a73", "#2f6b3a"] as const;
const LADDER_BANDS = [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9] as const;

function initialsFor(name: string): string {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2);
}

export function TestimonialScrollSection({
  eyebrow = "Student stories",
  headingStart = "Keep scrolling.",
  headingEmphasis = "Watch the band move",
  headingEnd = ".",
  lead = "Real students, verified results. Each story climbs from where they started to the band that got them on the plane.",
  bandLabel = "Band",
  progressPrefix = "from",
  verifiedLabel = "Verified test result",
  testimonials = prototypeContent.testimonials,
}: TestimonialScrollSectionProps = {}) {
  const reduced = usePrefersReducedMotion();
  const stories = testimonials.filter((testimonial) => testimonial.status === "published");
  const sectionRef = useRef<HTMLElement | null>(null);
  const [sectionHeight, setSectionHeight] = useState<number | undefined>();
  const [mobile, setMobile] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !stories.length) return;
    const timeouts: number[] = [];

    const update = () => {
      if (window.innerWidth <= 900) {
        setProgress(0);
        return;
      }
      const rect = section.getBoundingClientRect();
      const span = section.offsetHeight - window.innerHeight;
      const next = span > 0 ? Math.max(0, Math.min(1, -rect.top / span)) : 0;
      setProgress(next);
    };
    const measure = () => {
      const nextMobile = window.innerWidth <= 900;
      setMobile(nextMobile);
      setSectionHeight(nextMobile ? undefined : Math.ceil(window.innerHeight * (stories.length * 0.75 + 1)));
      timeouts.push(window.setTimeout(update, 0));
    };

    measure();
    timeouts.push(window.setTimeout(measure, 500));
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      timeouts.forEach((timeout) => window.clearTimeout(timeout));
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
    };
  }, [stories.length]);

  if (!stories.length) return null;

  const frame = progress * stories.length;
  const activeIndex = Math.min(stories.length - 1, Math.floor(frame));
  const localProgress = Math.min(1, frame - activeIndex);
  const active = stories[activeIndex];
  const bandProgress = Math.min(1, localProgress / 0.6);
  const bandValue = Math.round((active.start + (active.end - active.start) * bandProgress) * 2) / 2;

  const cardStyle = (index: number): CSSProperties | undefined => {
    if (mobile) return undefined;
    const distance = index - activeIndex;
    if (distance > 0) {
      const incoming = distance === 1 ? Math.max(0, (localProgress - 0.72) / 0.28) : 0;
      return {
        zIndex: index + 1,
        opacity: incoming ? 1 : 0,
        transform: `translateY(${(1 - incoming) * 110}%) rotate(${(1 - incoming) * 6}deg)`,
      };
    }
    if (distance === 0) {
      const outgoing = localProgress > 0.72 ? (localProgress - 0.72) / 0.28 : 0;
      return {
        zIndex: index + 1,
        opacity: 1,
        transform: `translateY(${-outgoing * 26}px) scale(${1 - outgoing * 0.06})`,
        filter: `brightness(${1 - outgoing * 0.06})`,
      };
    }
    const depth = Math.min(3, -distance);
    return {
      zIndex: index + 1,
      opacity: depth > 2 ? 0 : 1,
      transform: `translateY(${-26 - depth * 20}px) scale(${0.94 - depth * 0.04})`,
      filter: `brightness(${0.92 - depth * 0.05})`,
    };
  };

  return (
    <section
      className="tst"
      id="stories"
      ref={sectionRef}
      style={sectionHeight ? { height: sectionHeight } : undefined}
    >
      <div className="tst-pin">
        <div className="wrap tst-in">
          <div className="tst-side">
            <div className="eb">{eyebrow}</div>
            <h2>{headingStart} <em>{headingEmphasis}</em>{headingEnd}</h2>
            <p className="lead">
              {lead}
            </p>
            <div className="tst-meter">
              <div>
                <div className="lb">{bandLabel}</div>
                <div className="tst-band">{bandValue.toFixed(1)}</div>
              </div>
              <div>
                <div className="fr">
                  {progressPrefix} {active.start.toFixed(1)} → <b>{active.end.toFixed(1)}</b> · {active.name.split(" ")[0]}
                </div>
              </div>
            </div>
            <div className="tst-ladder" aria-hidden="true">
              {LADDER_BANDS.map((band, index) => (
                <i
                  key={band}
                  data-b={band}
                  className={band === bandValue ? "top" : band < bandValue ? "on" : ""}
                  style={{ height: `${14 + index * 8.6}%` }}
                />
              ))}
            </div>
            <div className="tst-dots" aria-hidden="true">
              {stories.map((story, index) => (
                <i key={story.id} className={index === activeIndex ? "on" : index < activeIndex ? "done" : ""} />
              ))}
            </div>
          </div>

          <div className="tst-stage">
            {stories.map((story, index) => {
              const words = story.quote.split(/\s+/);
              const litWords =
                reduced || mobile || index < activeIndex
                  ? words.length
                  : index === activeIndex
                    ? Math.ceil(words.length * Math.min(1, localProgress / 0.6))
                    : 0;
              return (
                <article
                  key={story.id}
                  className="tst-c"
                  style={cardStyle(index)}
                  aria-hidden={!mobile && index !== activeIndex}
                >
                  <span className="out"><i className="fa-solid fa-plane-departure" />{story.outcome}</span>
                  <div className="qm">“</div>
                  <blockquote>
                    {words.map((word, wordIndex) => (
                      <span key={`${story.id}-${wordIndex}`} className={`w${wordIndex < litWords ? " lit" : ""}`}>
                        {word}{wordIndex < words.length - 1 ? " " : ""}
                      </span>
                    ))}
                  </blockquote>
                  <div className="who">
                    <div className="av" style={{ background: TESTIMONIAL_COLORS[index % TESTIMONIAL_COLORS.length] }}>
                      {initialsFor(story.name)}
                    </div>
                    <div className="nm">
                      <b>{story.name}</b>
                      <span>{story.from}</span>
                      <div className="ver"><i className="fa-solid fa-circle-check" />{verifiedLabel}</div>
                    </div>
                    <div className="jp">
                      <s>{story.start.toFixed(1)}</s>
                      <i className="fa-solid fa-arrow-right" style={{ fontSize: 11, color: "var(--ink-4)" }} />
                      <b>{story.end.toFixed(1)}</b>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export interface CourseRailSectionProps {
  eyebrow?: string;
  headingStart?: string;
  headingEmphasis?: string;
  headingEnd?: string;
  endTitle?: string;
  endBody?: string;
  endBadges?: readonly string[];
  endCtaLabel?: string;
  cardCtaLabel?: string;
  levelPrefix?: string;
  weeksSuffix?: string;
  courses?: readonly PrototypeCourse[];
  courseHref?: string;
  packageHref?: string;
}

const RAIL_TONES = [
  "linear-gradient(150deg,#2f6b3a,#14351d)",
  "linear-gradient(150deg,#2b7fb0,#164a6b)",
  "linear-gradient(150deg,#c9781a,#7a4508)",
  "linear-gradient(150deg,#c4513f,#6e2318)",
  "linear-gradient(150deg,#6a4fc4,#33246e)",
  "linear-gradient(150deg,#3d8a73,#173f33)",
] as const;

function courseIcon(name: string): string {
  const lower = name.toLowerCase();
  if (/oet|medic/.test(lower)) return "fa-stethoscope";
  if (/toefl/.test(lower)) return "fa-building-columns";
  if (/pte/.test(lower)) return "fa-laptop";
  if (/general|spoken/.test(lower)) return "fa-comments";
  if (/duolingo/.test(lower)) return "fa-mobile-screen";
  return "fa-seedling";
}

interface RailMotion {
  mobile: boolean;
  height?: number;
  progress: number;
  over: number;
  index: number;
}

export function CourseRailSection({
  eyebrow = "Courses",
  headingStart = "Keep scrolling —",
  headingEmphasis = "every course",
  headingEnd = " slides by.",
  endTitle = "Build your own package",
  endBody = "IELTS, TOEFL or OET. Pick the skills, the number of live classes and your teacher — priced line by line.",
  endBadges = ["From 4 classes", "Choose your tutor"],
  endCtaLabel = "Open the builder",
  cardCtaLabel = "See the course",
  levelPrefix = "CEFR",
  weeksSuffix = "weeks",
  courses = prototypeContent.courses,
  courseHref = "/courses",
  packageHref = "/packages",
}: CourseRailSectionProps = {}) {
  const reduced = usePrefersReducedMotion();
  const published = courses.filter((course) => course.status === "published");
  const railRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [motion, setMotion] = useState<RailMotion>({
    mobile: false,
    height: undefined,
    progress: 0,
    over: 0,
    index: 0,
  });

  useEffect(() => {
    const rail = railRef.current;
    const track = trackRef.current;
    if (!rail || !track) return;
    let mobile = false;
    let over = 0;
    let tiltFrame = 0;
    let resizeTimer = 0;
    let disposed = false;

    const resetCardMotion = () => {
      cardRefs.current.forEach((card) => {
        if (card) card.style.transform = "";
      });
    };
    const tiltCards = () => {
      if (reduced || mobile) {
        resetCardMotion();
        return;
      }
      cardRefs.current.forEach((card) => {
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const middle = (rect.left + rect.width / 2) / window.innerWidth - 0.5;
        card.style.transform = `translateY(${Math.abs(middle) * 40}px) rotate(${middle * 4}deg)`;
      });
    };
    const scheduleTilt = () => {
      if (tiltFrame || typeof window.requestAnimationFrame !== "function") return;
      tiltFrame = window.requestAnimationFrame(() => {
        tiltFrame = 0;
        tiltCards();
      });
    };
    const update = () => {
      if (mobile) {
        setMotion((current) =>
          current.mobile && current.progress === 0 && current.over === 0 && current.index === 0
            ? current
            : { ...current, mobile: true, height: undefined, progress: 0, over: 0, index: 0 },
        );
        resetCardMotion();
        return;
      }
      const rect = rail.getBoundingClientRect();
      const progress = over > 0 ? Math.max(0, Math.min(1, -rect.top / over)) : 0;
      const totalCards = published.length + 1;
      const index = Math.min(totalCards - 1, Math.round(progress * (totalCards - 1)));
      setMotion((current) => {
        if (
          current.mobile === mobile &&
          current.over === over &&
          Math.abs(current.progress - progress) < 0.001 &&
          current.index === index
        ) {
          return current;
        }
        return { ...current, mobile, over, progress, index };
      });
      scheduleTilt();
    };
    const measure = () => {
      mobile = window.innerWidth <= 760;
      over = mobile ? 0 : Math.max(0, track.scrollWidth - window.innerWidth + 80);
      setMotion((current) => ({
        ...current,
        mobile,
        over,
        height: mobile ? undefined : window.innerHeight + over,
      }));
      update();
    };

    measure();
    resizeTimer = window.setTimeout(measure, 600);
    const remeasure = () => {
      if (!disposed) measure();
    };
    void document.fonts?.ready.then(remeasure);
    window.addEventListener("load", remeasure);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      disposed = true;
      window.clearTimeout(resizeTimer);
      if (tiltFrame) window.cancelAnimationFrame(tiltFrame);
      window.removeEventListener("load", remeasure);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
      resetCardMotion();
    };
  }, [published.length, reduced]);

  if (!published.length) return null;

  const total = published.length + 1;
  const trackStyle: CSSProperties | undefined = motion.mobile
    ? undefined
    : { transform: `translate3d(${-motion.over * motion.progress}px,0,0)` };

  return (
    <section
      className="crl"
      id="course-rail"
      ref={railRef}
      style={motion.height ? { height: motion.height } : undefined}
    >
      <div className="crl-pin">
        <div className="wrap crl-hd">
          <div>
            <div className="eb">{eyebrow}</div>
            <h2>{headingStart} <em>{headingEmphasis}</em>{headingEnd}</h2>
          </div>
          <div className="crl-ct">
            <b id="crlN">{String(motion.index + 1).padStart(2, "0")}</b>
            <div className="crl-pb"><i style={{ width: `${motion.progress * 100}%` }} /></div>
          </div>
        </div>
        <div className="crl-track" ref={trackRef} style={trackStyle}>
          {published.map((course, index) => (
            <a
              key={course.id}
              className="crl-c"
              href={course.href ?? courseHref}
              style={{ background: RAIL_TONES[index % RAIL_TONES.length] }}
              ref={(element) => {
                cardRefs.current[index] = element;
              }}
            >
              <span className="n">{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
              <div className="ic"><i className={`fa-solid ${courseIcon(course.name)}`} /></div>
              <h3>{course.name}</h3>
              <p>{course.blurb}</p>
              <div className="mt">
                <span>{levelPrefix} {course.level}</span>
                <span>{course.weeks} {weeksSuffix}</span>
                <span>{course.tier}</span>
              </div>
              <span className="go">{cardCtaLabel} <i className="fa-solid fa-arrow-right" /></span>
            </a>
          ))}
          <a
            className="crl-c end"
            href={packageHref}
            ref={(element) => {
              cardRefs.current[published.length] = element;
            }}
          >
            <span className="n">{String(total).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
            <div className="ic"><i className="fa-solid fa-sliders" /></div>
            <h3>{endTitle}</h3>
            <p>{endBody}</p>
            <div className="mt">
              {endBadges.map((badge) => (
                <span key={badge} style={{ background: "var(--leaf-100)", color: "var(--leaf-800)" }}>{badge}</span>
              ))}
            </div>
            <span className="go">{endCtaLabel} <i className="fa-solid fa-arrow-right" /></span>
          </a>
        </div>
      </div>
    </section>
  );
}
