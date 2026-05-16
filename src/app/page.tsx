"use client";

/**
 * HairCard — Onboarding Quiz (Notebook / Diary style)
 *
 * Hairstyle recommendation quiz with scrapbook aesthetic.
 * Forked from facecard.click with hairstyle-focused content.
 *
 * Mounted at: /
 */

import { useState, useRef } from "react";
import Link from "next/link";
import { Caveat } from "next/font/google";

/* ─── Hand-written accent font ─── */
const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

/* ─── Types ─── */
type Gender = "cowok" | "cewek";
type QuizPhase = "intro" | "quiz" | "upload" | "processing";

interface QuizStep {
  id: string;
  question: string;
  type: "single" | "multi" | "scale";
  options: { label: string; value: string; icon?: string }[];
  condition?: (gender: Gender | null) => boolean;
  sublabel?: string;
}

/* ─── Quiz steps for hairstyle ─── */
function getQuizSteps(gender: Gender | null): QuizStep[] {
  const steps: QuizStep[] = [
    {
      id: "gender",
      question: "Kamu yang mana?",
      type: "single",
      options: [
        { label: "Cowok", value: "cowok", icon: "👦" },
        { label: "Cewek", value: "cewek", icon: "👧" },
      ],
    },
    {
      id: "hair-length",
      question: "Rambut kamu sekarang panjangnya gimana?",
      type: "single",
      options: [
        { label: "Pendek", value: "short", icon: "✂️" },
        { label: "Sebahu", value: "medium", icon: "💇" },
        { label: "Panjang", value: "long", icon: "💁‍♀️" },
      ],
    },
    {
      id: "face-shape",
      question: "Bentuk wajah kamu yang paling mirip mana?",
      type: "single",
      options: [
        { label: "Oval", value: "oval", icon: "🥚" },
        { label: "Bulat", value: "round", icon: "🔵" },
        { label: "Kotak", value: "square", icon: "⬜" },
        { label: "Hati", value: "heart", icon: "💗" },
        { label: "Panjang", value: "long", icon: "📏" },
        { label: "Gak yakin", value: "unsure", icon: "🤔" },
      ],
    },
    {
      id: "hair-texture",
      question: "Tekstur rambut kamu gimana?",
      type: "single",
      options: [
        { label: "Lurus", value: "straight", icon: "📏" },
        { label: "Wavy", value: "wavy", icon: "🌊" },
        { label: "Keriting", value: "curly", icon: "🌀" },
        { label: "Kribo", value: "coily", icon: "➰" },
      ],
    },
    {
      id: "hair-issue",
      question: "Masalah rambut yang paling bikin kamu bete?",
      type: "multi",
      options: [
        { label: "Rontok", value: "hair-loss", icon: "😢" },
        { label: "Berminyak", value: "oily", icon: "💧" },
        { label: "Kering / rusak", value: "dry", icon: "🏜️" },
        { label: "Ketombe", value: "dandruff", icon: "❄️" },
        { label: "Tipis / kurang volume", value: "thin", icon: "😟" },
        { label: "Sulit diatur", value: "unruly", icon: "😤" },
        { label: "Aman aja", value: "fine", icon: "✅" },
      ],
    },
    {
      id: "budget",
      question: "Budget perawatan rambut per bulan?",
      type: "scale",
      sublabel: "1 = hemat banget  ·  10 = gak masalah",
      options: Array.from({ length: 10 }, (_, i) => ({
        label: String(i + 1),
        value: String(i + 1),
      })),
    },
    {
      id: "lifestyle",
      question: "Gaya hidup kamu lebih ke mana?",
      type: "single",
      options: [
        { label: "Aktif / olahraga", value: "active", icon: "🏃" },
        { label: "Office worker", value: "office", icon: "💼" },
        { label: "Creative / casual", value: "creative", icon: "🎨" },
        { label: "Mix of everything", value: "mixed", icon: "🔄" },
      ],
    },
    {
      id: "change-level",
      question: "Mau potong rambut atau styling aja?",
      type: "single",
      options: [
        { label: "Mau potong!", value: "cut", icon: "✂️" },
        { label: "Styling aja", value: "style", icon: "💇" },
        { label: "Berani drastic", value: "drastic", icon: "🔥" },
      ],
    },
    {
      id: "experiment",
      question: "Berani experiment sejauh mana?",
      type: "scale",
      sublabel: "1 = aman-aman aja  ·  10 = berani gila-gilaan",
      options: Array.from({ length: 10 }, (_, i) => ({
        label: String(i + 1),
        value: String(i + 1),
      })),
    },
  ];

  return steps;
}

/* ─── Keyframes ─── */
const hcStyles = `
  @keyframes hc-floatScribble {
    0%, 100% { transform: translateY(0) rotate(var(--rot, 0deg)); }
    50%      { transform: translateY(-4px) rotate(calc(var(--rot, 0deg) + 2deg)); }
  }
  @keyframes hc-drawCheck {
    from { stroke-dashoffset: 24; }
    to   { stroke-dashoffset: 0; }
  }
  @keyframes hc-wiggle {
    0%, 100% { transform: rotate(var(--tilt, 0deg)); }
    50%      { transform: rotate(calc(var(--tilt, 0deg) + 1.2deg)) translateY(-1px); }
  }
  @keyframes hc-fadeUp {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .hc-float    { animation: hc-floatScribble 5s ease-in-out infinite; }
  .hc-fade-up  { animation: hc-fadeUp 0.45s ease-out forwards; }
  .hc-check    { stroke-dasharray: 24; stroke-dashoffset: 24; animation: hc-drawCheck 0.4s ease-out forwards; }
  .hc-card-tilt-l { --tilt: -0.6deg; transform: rotate(var(--tilt)); }
  .hc-card-tilt-r { --tilt: 0.6deg;  transform: rotate(var(--tilt)); }
  .hc-card-tilt-l:hover, .hc-card-tilt-r:hover { animation: hc-wiggle 0.6s ease-in-out; }
  .hc-paper {
    background-color: #faf6ec;
    background-image:
      repeating-linear-gradient(180deg, transparent 0, transparent 31px, rgba(196, 122, 158, 0.08) 32px),
      radial-gradient(circle at 18% 12%, rgba(232, 196, 216, 0.35), transparent 30%),
      radial-gradient(circle at 82% 30%, rgba(184, 220, 230, 0.32), transparent 28%),
      radial-gradient(circle at 8% 78%, rgba(212, 222, 184, 0.28), transparent 26%),
      radial-gradient(circle at 88% 88%, rgba(216, 207, 232, 0.32), transparent 28%);
  }
  .hc-paper-margin {
    background-image: linear-gradient(90deg, transparent 0, transparent 31px, rgba(201, 160, 176, 0.5) 32px, rgba(201, 160, 176, 0.5) 32.5px, transparent 33px);
  }
  .hc-tape {
    background: repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0.55) 4px, rgba(255, 255, 255, 0.25) 4px, rgba(255, 255, 255, 0.25) 8px);
    box-shadow: 0 1px 2px rgba(45, 42, 51, 0.08);
  }
`;

/* ─── Decorative subcomponents ─── */
function NotebookBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]">
      <div className="hc-paper hc-paper-margin absolute inset-0" />
      {[
        { c: "♡", x: "8%",  y: "9%",  s: 22, col: "#c47a9e", rot: -14, dur: 6 },
        { c: "✦", x: "86%", y: "12%", s: 24, col: "#5a5164", rot: 12,  dur: 7 },
        { c: "✂", x: "14%", y: "44%", s: 18, col: "#c4e0d0", rot: -6,  dur: 5.5 },
        { c: "★", x: "88%", y: "52%", s: 20, col: "#f0d4c0", rot: 8,   dur: 6.4 },
        { c: "✧", x: "9%",  y: "78%", s: 24, col: "#b8dce6", rot: 18,  dur: 5.2 },
        { c: "♡", x: "82%", y: "82%", s: 20, col: "#d8cfe8", rot: -12, dur: 6.8 },
      ].map((d, i) => (
        <span
          key={i}
          className="hc-float absolute select-none font-bold leading-none"
          style={{
            left: d.x,
            top: d.y,
            color: d.col,
            fontSize: d.s,
            // @ts-expect-error custom property
            "--rot": `${d.rot}deg`,
            animationDuration: `${d.dur}s`,
            transform: `rotate(${d.rot}deg)`,
            opacity: 0.55,
          }}
        >
          {d.c}
        </span>
      ))}
    </div>
  );
}

function WashiTape({
  className = "",
  color = "#e8c4d8",
  rotate = -4,
  width = 70,
  height = 22,
  style = {},
}: {
  className?: string;
  color?: string;
  rotate?: number;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}) {
  return (
    <span
      aria-hidden
      className={`hc-tape pointer-events-none absolute ${className}`}
      style={{
        width,
        height,
        backgroundColor: color,
        transform: `rotate(${rotate}deg)`,
        ...style,
      }}
    />
  );
}

function ScribbleCheck({ size = 20, color = "#c47a9e" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path className="hc-check" d="M4 13 L9.5 18 Q11 19 12 17.5 L20 6" />
    </svg>
  );
}

function ScribbleArrow({ size = 22, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12 Q10 9, 18 12.5" />
      <path d="M14 8 Q17 11, 18 12.5 Q16 14, 13 17" />
    </svg>
  );
}

/* ─── Main component ─── */
export default function LandingPage() {
  const [phase, setPhase] = useState<QuizPhase>("intro");
  const [gender, setGender] = useState<Gender | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allSteps = getQuizSteps(gender);
  const visibleSteps = allSteps.filter((s) => !s.condition || s.condition(gender));
  const totalSteps = visibleSteps.length;
  const step = visibleSteps[currentStep];

  const handleStartQuiz = () => {
    setPhase("quiz");
    setCurrentStep(0);
    setAnswers({});
    setGender(null);
  };

  const goToNextStep = () => {
    if (currentStep < visibleSteps.length - 1) {
      setCurrentStep((c) => c + 1);
    } else {
      setTimeout(() => setPhase("upload"), 300);
    }
  };

  const handleSingleAnswer = (stepId: string, value: string) => {
    if (stepId === "gender") setGender(value as Gender);
    setAnswers((prev) => ({ ...prev, [stepId]: value }));
    setTimeout(goToNextStep, 320);
  };

  const handleScaleAnswer = (stepId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [stepId]: value }));
    setTimeout(goToNextStep, 320);
  };

  const toggleMulti = (stepId: string, value: string) => {
    setAnswers((prev) => {
      const current = (prev[stepId] as string[]) || [];
      const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
      return { ...prev, [stepId]: next };
    });
  };

  const handleMultiNext = () => goToNextStep();
  const handleBack = () => {
    if (currentStep > 0) setCurrentStep((c) => c - 1);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhase("processing");
    // TODO: Upload selfie and process
  };

  /* ────────────────────────────────────────────── */
  /* INTRO PHASE                                    */
  /* ────────────────────────────────────────────── */
  if (phase === "intro") {
    return (
      <PaperShell>
        <NotebookBackground />
        <div className="relative z-10 flex items-center justify-between pl-12 pr-6 pb-4 pt-4">
          <Link href="/" className="flex items-center gap-2 text-[22px] font-extrabold tracking-[-0.04em] text-hc-ink">
            <span className="grid h-7 w-7 place-items-center rounded-[9px] border-[1.5px] border-hc-ink bg-hc-pink">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="fill-hc-ink stroke-hc-ink">
                <path d="M6 3v12" /><path d="M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" /><path d="M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" /><path d="M15 6a9 9 0 0 0-9 9" /><path d="M12 12l4 4" /><circle cx="18" cy="18" r="3" fill="none" />
              </svg>
            </span>
            <span>Hair<span className="text-hc-accent">Card</span></span>
          </Link>
        </div>

        <section className="relative z-10 pl-10 pr-6 pb-0 pt-1">
          <p className={`${caveat.className} text-[22px] leading-none text-hc-accent`} style={{ transform: "rotate(-2deg)", display: "inline-block" }}>
            Hai, sayang ✿
          </p>
          <h1 className="mt-2 max-w-none text-[clamp(30px,8.2vw,38px)] font-extrabold leading-[0.96] tracking-[-0.045em] text-hc-ink">
            Yuk catat dulu
            <br />
            <span className="relative inline-block">
              gaya rambut
              <span aria-hidden className="absolute -bottom-1 left-0 h-[6px] w-full" style={{ background: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 8'><path d='M2 5 Q30 1 60 4 T118 3' stroke='%23c47a9e' stroke-width='2.4' fill='none' stroke-linecap='round'/></svg>\") no-repeat center / 100% 100%" }} />
            </span>{" "}
            <span className={`${caveat.className} text-hc-accent`} style={{ fontSize: "1.05em", display: "inline-block", transform: "rotate(-3deg)" }}>
              ♡
            </span>
          </h1>
          <p className="max-w-[320px] pt-3 text-[14px] font-medium leading-[20px] text-hc-muted">
            Jawab beberapa pertanyaan kecil, terus upload selfie kamu — kami racik jadi rekomendasi gaya rambut yang bener-bener kamu banget.
          </p>
        </section>

        {/* Preview card */}
        <section className="relative z-10 flex min-h-0 flex-1 items-center justify-center pl-10 pr-6 py-3">
          <div className="relative flex h-[min(40dvh,360px)] min-h-[280px] w-[min(86%,300px)] flex-col items-stretch rounded-[4px] bg-white px-4 pb-10 pt-4 shadow-[3px_5px_0_rgba(45,42,51,0.12),6px_10px_24px_rgba(45,42,51,0.08)]" style={{ transform: "rotate(-2.5deg)" }}>
            <WashiTape color="#e8c4d8" rotate={-12} width={86} height={22} style={{ top: -10, left: "50%", marginLeft: -43, opacity: 0.92 }} />
            <div className="flex flex-1 flex-col items-center justify-center rounded-[2px] bg-gradient-to-br from-hc-pink/35 via-hc-peach/30 to-hc-lavender/35 p-4 text-center">
              <span className={`${caveat.className} text-[34px] leading-none text-hc-accent`} style={{ transform: "rotate(-3deg)" }}>
                Hair DNA
              </span>
              <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.18em] text-hc-ink/70">
                Preview Laporan
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {["Bob Layer", "Pixie", "French Bob", "Layer Panjang"].map((tag, i) => (
                  <span key={tag} className="rounded-full border border-dashed border-hc-ink/25 bg-white/80 px-2.5 py-1 text-[10px] font-bold text-hc-ink" style={{ transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)` }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <p className={`${caveat.className} mt-3 text-center text-[18px] leading-tight text-hc-ink/70`}>
              ✿ catatan untuk kamu ✿
            </p>
          </div>
        </section>

        <section className="relative z-10 pl-10 pr-6 pb-6 pt-1">
          <button onClick={handleStartQuiz} className="group relative flex w-full items-center justify-center gap-2 rounded-full bg-hc-ink px-6 py-[15px] text-[16px] font-extrabold text-white active:scale-[0.96] mx-3" type="button" style={{ touchAction: "manipulation" }}>
            <span>Buka buku kuisnya</span>
            <span className={`${caveat.className} text-[20px] text-hc-pink`} style={{ transform: "rotate(-4deg)" }}>yuk!</span>
            <ScribbleArrow size={20} color="#ffffff" />
          </button>
          <p className={`${caveat.className} mt-3 text-center text-[18px] leading-none text-hc-subtle`}>
            gratis · 2 menit · langsung jadi ✿
          </p>
        </section>
      </PaperShell>
    );
  }

  /* ────────────────────────────────────────────── */
  /* QUIZ PHASE                                     */
  /* ────────────────────────────────────────────── */
  if (phase === "quiz" && step) {
    const progress = (currentStep / totalSteps) * 100;
    const currentAnswer = answers[step.id];
    const isMulti = step.type === "multi";
    const isScale = step.type === "scale";
    const multiSelected = isMulti ? ((currentAnswer as string[]) || []) : [];
    const canProceedMulti = isMulti && multiSelected.length > 0;

    return (
      <PaperShell>
        <NotebookBackground />
        <Header />

        {/* Progress bar */}
        <div className="relative z-10 pl-10 pr-6 pb-3 pt-1">
          <div className="mb-1.5 flex items-center justify-between">
            <span className={`${caveat.className} text-[18px] leading-none text-hc-muted`}>
              halaman {currentStep + 1} <span className="text-hc-subtle/70">dari {totalSteps}</span>
            </span>
            <span className={`${caveat.className} text-[18px] leading-none text-hc-accent`}>
              {Math.round(progress)}% sudah ✓
            </span>
          </div>
          <div className="relative h-[14px] w-full">
            <div className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2" style={{ backgroundImage: "radial-gradient(circle, rgba(125, 116, 137, 0.5) 0.8px, transparent 1.5px)", backgroundSize: "8px 2px", backgroundRepeat: "repeat-x" }} />
            <div className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-hc-accent transition-[width] duration-500 ease-out" style={{ width: `${progress}%` }} />
            <div className="absolute top-1/2 -translate-y-1/2 transition-[left] duration-500 ease-out" style={{ left: `calc(${progress}% - 9px)` }}>
              <span className="block text-[14px] leading-none" style={{ transform: "rotate(35deg)", display: "inline-block" }} aria-hidden>✏️</span>
            </div>
          </div>
        </div>

        {/* Question */}
        <section className="relative z-10 flex flex-1 flex-col pl-10 pr-6 pt-2 overflow-y-auto">
          <div className="mb-3">
            <span className={`${caveat.className} inline-block text-[20px] leading-none text-hc-accent`} style={{ transform: "rotate(-3deg)" }}>
              pertanyaan #{currentStep + 1}
            </span>
          </div>
          <h2 className="mb-2 text-[clamp(21px,5.6vw,26px)] font-extrabold leading-[1.15] tracking-[-0.02em] text-hc-ink">
            {step.question}
          </h2>
          {step.sublabel && <p className={`${caveat.className} mb-5 text-[18px] leading-tight text-hc-subtle`}>{step.sublabel}</p>}
          {!step.sublabel && <div className="mb-4" />}

          {/* SINGLE */}
          {step.type === "single" && (
            <div className="flex-1 space-y-3 pb-5">
              {step.options.map((opt, i) => {
                const selected = currentAnswer === opt.value;
                const tiltClass = i % 2 === 0 ? "hc-card-tilt-l" : "hc-card-tilt-r";
                return (
                  <button key={opt.value} onClick={() => handleSingleAnswer(step.id, opt.value)} className={`relative flex w-full items-center gap-3 rounded-[14px] border-[1.5px] bg-white p-4 text-left transition-all ${tiltClass} ${selected ? "border-hc-accent shadow-[3px_4px_0_rgba(196,122,158,0.28)]" : "border-hc-ink/15 border-dashed shadow-[2px_3px_0_rgba(45,42,51,0.06)] hover:border-hc-ink/35"}`} style={{ borderStyle: selected ? "solid" : "dashed" }}>
                    {selected && <WashiTape color={i % 3 === 0 ? "#e8c4d8" : i % 3 === 1 ? "#b8dce6" : "#f0d4c0"} rotate={-8} width={42} height={14} style={{ top: -7, left: 14, opacity: 0.95 }} />}
                    {opt.icon && <span className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-full bg-hc-paper text-[20px]" style={{ boxShadow: "inset 0 0 0 1.5px rgba(45,42,51,0.12)" }}>{opt.icon}</span>}
                    <span className="flex-1 text-[14.5px] font-bold leading-[1.3] text-hc-ink">{opt.label}</span>
                    {selected && <span className="hc-fade-up"><ScribbleCheck size={22} color="#c47a9e" /></span>}
                  </button>
                );
              })}
            </div>
          )}

          {/* MULTI */}
          {isMulti && (
            <div className="flex-1 space-y-3 pb-5">
              {step.options.map((opt, i) => {
                const selected = multiSelected.includes(opt.value);
                return (
                  <button key={opt.value} onClick={() => toggleMulti(step.id, opt.value)} className={`relative flex w-full items-center gap-3 rounded-[14px] border-[1.5px] bg-white p-4 text-left transition-all ${i % 2 === 0 ? "hc-card-tilt-l" : "hc-card-tilt-r"} ${selected ? "border-hc-accent shadow-[3px_4px_0_rgba(196,122,158,0.28)]" : "border-hc-ink/15 border-dashed shadow-[2px_3px_0_rgba(45,42,51,0.06)] hover:border-hc-ink/35"}`} style={{ borderStyle: selected ? "solid" : "dashed" }}>
                    {opt.icon && <span className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-full bg-hc-paper text-[20px]" style={{ boxShadow: "inset 0 0 0 1.5px rgba(45,42,51,0.12)" }}>{opt.icon}</span>}
                    <span className="flex-1 text-[14.5px] font-bold leading-[1.3] text-hc-ink">{opt.label}</span>
                    {selected && <span className="hc-fade-up"><ScribbleCheck size={22} color="#c47a9e" /></span>}
                  </button>
                );
              })}
              <button onClick={handleMultiNext} disabled={!canProceedMulti} className={`mt-4 flex w-full items-center justify-center gap-2 rounded-full px-6 py-[14px] text-[15px] font-extrabold transition-all ${canProceedMulti ? "bg-hc-ink text-white active:scale-[0.96]" : "bg-hc-ink/20 text-hc-ink/40 cursor-not-allowed"}`}>
                Lanjut <ScribbleArrow size={18} color="currentColor" />
              </button>
            </div>
          )}

          {/* SCALE */}
          {isScale && (
            <div className="flex-1 pb-5">
              <div className="relative rounded-[14px] border-[1.5px] border-dashed border-hc-ink/20 bg-white/80 p-4" style={{ transform: "rotate(-0.6deg)" }}>
                <WashiTape color="#d8cfe8" rotate={-6} width={56} height={16} style={{ top: -8, left: 18, opacity: 0.95 }} />
                <WashiTape color="#c4e0d0" rotate={5} width={56} height={16} style={{ top: -8, right: 18, opacity: 0.95 }} />
                <div className="grid grid-cols-5 gap-2.5">
                  {step.options.map((opt) => {
                    const num = parseInt(opt.value);
                    const isSelected = currentAnswer === opt.value;
                    const hue = 0 + (num - 1) * 12;
                    return (
                      <button key={opt.value} onClick={() => handleScaleAnswer(step.id, opt.value)} className="relative flex flex-col items-center justify-center rounded-[12px] border-[1.5px] py-3.5 transition-all" style={{ backgroundColor: isSelected ? `hsl(${hue}, 50%, 90%)` : `hsl(${hue}, 30%, 97%)`, borderColor: isSelected ? `hsl(${hue}, 55%, 50%)` : `hsl(${hue}, 25%, 82%)`, borderStyle: isSelected ? "solid" : "dashed", transform: isSelected ? "scale(1.06) rotate(-1.5deg)" : "rotate(0deg)", boxShadow: isSelected ? "2px 3px 0 rgba(196,122,158,0.25)" : "1px 2px 0 rgba(45,42,51,0.05)" }}>
                        <span className={`${isSelected ? caveat.className : ""} font-extrabold`} style={{ color: isSelected ? `hsl(${hue}, 65%, 28%)` : `hsl(${hue}, 25%, 38%)`, fontSize: isSelected ? 28 : 22, lineHeight: 1 }}>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Back button */}
          {currentStep > 0 && (
            <button onClick={handleBack} className="mb-4 flex items-center gap-1 text-[13px] font-bold text-hc-subtle">
              ← Kembali
            </button>
          )}
        </section>
      </PaperShell>
    );
  }

  /* ────────────────────────────────────────────── */
  /* UPLOAD PHASE                                   */
  /* ────────────────────────────────────────────── */
  if (phase === "upload") {
    return (
      <PaperShell>
        <NotebookBackground />
        <Header />
        <section className="relative z-10 flex flex-1 flex-col items-center justify-center pl-10 pr-6 py-6">
          <span className={`${caveat.className} text-[26px] leading-none text-hc-accent`} style={{ transform: "rotate(-2deg)" }}>
            Hampir selesai! ✿
          </span>
          <h2 className="mt-3 text-[clamp(24px,7vw,32px)] font-extrabold leading-[1] tracking-[-0.04em] text-hc-ink text-center">
            Upload selfie kamu
          </h2>
          <p className="mt-3 max-w-[280px] text-center text-[14px] font-medium text-hc-muted">
            Biar AI kami bisa analisis bentuk wajah dan cari gaya rambut yang paling cocok.
          </p>

          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

          <button onClick={() => fileInputRef.current?.click()} className="mt-8 flex w-full max-w-[280px] items-center justify-center gap-2 rounded-full bg-hc-ink px-6 py-[15px] text-[16px] font-extrabold text-white active:scale-[0.96]">
            <span>Pilih foto selfie</span>
            <span className={`${caveat.className} text-[20px] text-hc-pink`} style={{ transform: "rotate(-4deg)" }}>📷</span>
          </button>

          <p className={`${caveat.className} mt-4 text-center text-[16px] text-hc-subtle`}>
            foto wajah close-up hasilnya lebih akurat ✿
          </p>
        </section>
      </PaperShell>
    );
  }

  /* ────────────────────────────────────────────── */
  /* PROCESSING PHASE                               */
  /* ────────────────────────────────────────────── */
  if (phase === "processing") {
    return (
      <PaperShell>
        <NotebookBackground />
        <Header />
        <section className="relative z-10 flex flex-1 flex-col items-center justify-center pl-10 pr-6 py-6">
          <div className="animate-spin text-[48px] mb-6">✂️</div>
          <h2 className="text-[clamp(22px,6vw,28px)] font-extrabold leading-[1.1] tracking-[-0.02em] text-hc-ink text-center">
            Sedang meracik rekomendasi...
          </h2>
          <p className="mt-3 max-w-[280px] text-center text-[14px] font-medium text-hc-muted">
            AI kami lagi menganalisis selfie kamu dan mencari gaya rambut yang paling cocok. Tunggu sebentar ya!
          </p>
          <p className={`${caveat.className} mt-6 text-[18px] text-hc-accent`} style={{ transform: "rotate(-2deg)" }}>
            ✿ almost there... ✿
          </p>
        </section>
      </PaperShell>
    );
  }

  return null;
}

/* ─── Shared shell ─── */
function PaperShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-[100dvh] bg-hc-paper text-hc-ink sm:px-4 sm:py-5">
      <style dangerouslySetInnerHTML={{ __html: hcStyles }} />
      <section className="relative mx-auto flex min-h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-hc-paper text-hc-ink sm:my-3 sm:rounded-[28px] sm:border-[1.5px] sm:border-hc-ink sm:shadow-[8px_8px_0_#2d2a33]" style={{ paddingBottom: "max(14px, env(safe-area-inset-bottom))", paddingTop: "max(14px, env(safe-area-inset-top))" }}>
        {children}
      </section>
    </main>
  );
}

function Header() {
  return (
    <div className="relative z-20 flex items-center justify-between pl-12 pr-6 pb-4 pt-4">
      <Link href="/" className="flex items-center gap-2 text-[22px] font-extrabold tracking-[-0.04em] text-hc-ink">
        <span className="grid h-7 w-7 place-items-center rounded-[9px] border-[1.5px] border-hc-ink bg-hc-pink">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="fill-hc-ink stroke-hc-ink">
            <path d="M6 3v12" /><path d="M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" /><path d="M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" /><path d="M15 6a9 9 0 0 0-9 9" /><path d="M12 12l4 4" /><circle cx="18" cy="18" r="3" fill="none" />
          </svg>
        </span>
        <span>Hair<span className="text-hc-accent">Card</span></span>
      </Link>
    </div>
  );
}
