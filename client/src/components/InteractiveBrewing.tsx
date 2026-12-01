import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { MortarPestleArt } from '../illustrations/BotanicalArt';

type VariantChoice = 'shwas' | 'aarogya';

const PIPELINE_STEPS = [
  { id: 0, label: 'Raw Herbs', detail: 'Selected traditional botanicals' },
  { id: 1, label: 'Grinding', detail: 'Controlled coarse milling' },
  { id: 2, label: 'Blending', detail: 'Uniform dry mixture' },
  { id: 3, label: 'Pouch Filling', detail: '5g cotton muslin concept' },
  { id: 4, label: 'Hot Water', detail: '150 ml prototype water' },
  { id: 5, label: 'Herbal Infusion', detail: '2–3 min prototype steep' },
];

const TOTAL_SECONDS = 150; // 2 min 30 sec historical prototype midpoint

export function InteractiveBrewing() {
  const [variant, setVariant] = useState<VariantChoice>('shwas');
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [running, setRunning] = useState(false);
  const [activeStage, setActiveStage] = useState(4);

  const progress = useMemo(() => (TOTAL_SECONDS - secondsLeft) / TOTAL_SECONDS, [secondsLeft]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setActiveStage(5);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (progress > 0.75) setActiveStage(5);
    else if (progress > 0.15) setActiveStage(4);
  }, [progress]);

  const handleStart = () => {
    if (secondsLeft === 0) setSecondsLeft(TOTAL_SECONDS);
    setRunning(true);
    setActiveStage(4);
  };

  const handleReset = () => {
    setRunning(false);
    setSecondsLeft(TOTAL_SECONDS);
    setActiveStage(4);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  // Smooth liquid color shift from clear hot water -> warm herbal infusion
  const liquidStart = variant === 'shwas' ? '#E7DEC5' : '#EFE5C8';
  const liquidEnd = variant === 'shwas' ? '#7E4D22' : '#A96724';
  const dipDepth = running || progress > 0 ? 12 + Math.sin(progress * Math.PI * 3) * 4 : -10;

  return (
    <section
      aria-labelledby="brewing-experience-heading"
      className="relative overflow-hidden rounded-3xl border border-[#B99A56]/30 bg-[#12382A] text-[#F7F4EB] p-6 sm:p-10 shadow-2xl"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#B99A56]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Interactive Preparation Concept
          </span>
          <h2 id="brewing-experience-heading" className="font-serif-editorial text-3xl sm:text-4xl font-semibold mt-2 text-[#F7F4EB]">
            From Raw Botanicals to One Simple Steep
          </h2>
          <p className="text-sm text-[#F7F4EB]/80 max-w-2xl mt-2">
            Explore how VitaFit’s proposed ready-to-brew cotton muslin pouch simplifies traditional herbal preparation.
          </p>
        </div>

        {/* Variant Switcher */}
        <div className="inline-flex rounded-full bg-[#0F261A] p-1 border border-[#B99A56]/30 self-start" role="group" aria-label="Select variant for demonstration">
          <button
            type="button"
            onClick={() => {
              setVariant('shwas');
              handleReset();
            }}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
              variant === 'shwas' ? 'bg-[#B99A56] text-[#0F261A]' : 'text-[#F7F4EB]/80 hover:text-white'
            }`}
          >
            VitaFit Shwas
          </button>
          <button
            type="button"
            onClick={() => {
              setVariant('aarogya');
              handleReset();
            }}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
              variant === 'aarogya' ? 'bg-[#B99A56] text-[#0F261A]' : 'text-[#F7F4EB]/80 hover:text-white'
            }`}
          >
            VitaFit Aarogya
          </button>
        </div>
      </div>

      {/* 6-Stage Preparation Visual Sequence */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-8">
        {PIPELINE_STEPS.map((step) => {
          const isCurrent = activeStage === step.id;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveStage(step.id)}
              className={`text-left rounded-xl p-3 border transition ${
                isCurrent
                  ? 'bg-[#F7F4EB] text-[#12382A] border-[#B99A56]'
                  : 'bg-[#0F261A]/70 text-[#F7F4EB]/85 border-white/10 hover:border-[#B99A56]/40'
              }`}
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#B99A56]">
                0{step.id + 1}
              </div>
              <div className="font-semibold text-sm mt-0.5">{step.label}</div>
              <div className={`text-[11px] mt-0.5 ${isCurrent ? 'text-[#242822]/75' : 'text-[#F7F4EB]/65'}`}>
                {step.detail}
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Cup + Controls */}
      <div className="grid lg:grid-cols-12 gap-8 items-center">
        {/* Animated SVG Cup */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center rounded-2xl bg-[#0F261A]/80 border border-white/10 p-6 relative">
          <svg
            viewBox="0 0 260 220"
            className="w-full max-w-[280px] h-auto"
            role="img"
            aria-label={`Animated herbal infusion cup showing ${variant === 'shwas' ? 'VitaFit Shwas' : 'VitaFit Aarogya'} muslin pouch steeping`}
          >
            <defs>
              <linearGradient id="vf-liquid-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={progress > 0.05 ? liquidEnd : liquidStart} stopOpacity={0.35 + progress * 0.55} />
                <stop offset="100%" stopColor={liquidEnd} stopOpacity={0.25 + progress * 0.65} />
              </linearGradient>
              <clipPath id="vf-cup-clip">
                <path d="M56 84H194V135C194 170 165 190 125 190C85 190 56 170 56 135V84Z" />
              </clipPath>
            </defs>

            {/* Subtle rising steam */}
            {(running || progress > 0) && (
              <g stroke="#F7F4EB" strokeWidth="2" strokeLinecap="round" fill="none">
                <path d="M98 68C94 54 104 46 98 32" className="vf-steam-1" opacity="0.55" />
                <path d="M126 66C132 50 120 40 128 24" className="vf-steam-2" opacity="0.65" />
                <path d="M154 70C150 56 158 46 152 34" className="vf-steam-3" opacity="0.5" />
              </g>
            )}

            {/* Cup Liquid */}
            <g clipPath="url(#vf-cup-clip)">
              <rect x="50" y="96" width="150" height="100" fill="url(#vf-liquid-grad)" />
              {/* Ripples */}
              <ellipse
                cx="125"
                cy="98"
                rx={running ? 56 : 52}
                ry={running ? 5.5 : 4}
                fill="none"
                stroke="#F7F4EB"
                strokeOpacity={running ? 0.55 : 0.25}
                strokeWidth="1.5"
              />
              {running && (
                <ellipse
                  cx="125"
                  cy="98"
                  rx="32"
                  ry="3"
                  fill="none"
                  stroke="#B99A56"
                  strokeOpacity="0.6"
                  strokeWidth="1.2"
                />
              )}
            </g>

            {/* Muslin Pouch & String */}
            <g style={{ transform: `translateY(${dipDepth}px)`, transition: 'transform 0.6s ease-in-out' }}>
              <line x1="125" y1="36" x2="125" y2="96" stroke="#F7F4EB" strokeWidth="1.5" strokeDasharray="3 2" />
              <rect x="116" y="28" width="18" height="12" rx="3" fill="#B99A56" />
              <path
                d="M106 96H144L149 138C149 144 144 148 138 148H112C106 148 101 144 101 138L106 96Z"
                fill="#E8DFCA"
                fillOpacity="0.92"
                stroke="#B99A56"
                strokeWidth="1.6"
              />
              <circle cx="125" cy="122" r="7" fill="#12382A" fillOpacity="0.85" />
            </g>

            {/* Ceramic Cup Outline & Handle */}
            <path
              d="M56 84H194V135C194 170 165 190 125 190C85 190 56 170 56 135V84Z"
              fill="none"
              stroke="#F7F4EB"
              strokeWidth="3"
            />
            <path
              d="M194 98H208C219 98 226 106 226 118C226 130 219 138 208 138H194"
              fill="none"
              stroke="#F7F4EB"
              strokeWidth="3"
            />
            {/* Saucer */}
            <ellipse cx="125" cy="196" rx="86" ry="9" fill="#B99A56" fillOpacity="0.25" stroke="#B99A56" strokeWidth="1.6" />
          </svg>

          <div className="mt-3 flex items-center gap-3 text-xs text-[#F7F4EB]/80">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#B99A56]" />
            <span>
              {variant === 'shwas'
                ? 'Shwas (14-Herb Classical Reference)'
                : 'Aarogya (8-Ingredient Proposed Blend)'}
            </span>
          </div>
        </div>

        {/* Controls & Prototype Disclaimer */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl bg-[#0F261A]/75 border border-white/10 p-5 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-[#B99A56]">
                Prototype Timer (150 ml • 2–3 min)
              </div>
              <div className="font-serif-editorial text-5xl font-semibold tracking-wider mt-1" aria-live="off">
                {mm}:{ss}
              </div>
            </div>
            <MortarPestleArt active={running} />
          </div>

          {/* Progress Bar */}
          <div>
            <div className="flex justify-between text-xs text-[#F7F4EB]/75 mb-1.5">
              <span>Steeping Demonstration Progress</span>
              <span>{Math.round(progress * 100)}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-[#B99A56] transition-all duration-500"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {!running ? (
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-2 rounded-full bg-[#B99A56] text-[#0F261A] px-6 py-3 text-sm font-semibold hover:bg-[#cbb070] transition"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                {progress > 0 && secondsLeft > 0 ? 'Resume Demonstration' : 'Start Brewing Demo'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setRunning(false)}
                className="inline-flex items-center gap-2 rounded-full bg-[#F7F4EB] text-[#12382A] px-6 py-3 text-sm font-semibold transition"
              >
                <Pause className="w-4 h-4" aria-hidden="true" />
                Pause
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm font-medium text-[#F7F4EB] hover:bg-white/10 transition"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </button>
          </div>

          <p className="text-xs leading-relaxed text-[#F7F4EB]/75 border-l-2 border-[#B99A56] pl-3">
            <strong>Prototype Reference Only:</strong> 150 ml hot water and 2–3 minutes reflect historical prototype parameters, not finalized consumer directions. Steeping an infusion differs from boiling a decoction; extraction performance requires validation prior to commercialization.
          </p>
        </div>
      </div>
    </section>
  );
}
