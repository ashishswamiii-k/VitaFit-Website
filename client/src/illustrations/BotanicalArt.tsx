
export function BotanicalLineLeaf({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 66C14 34 38 14 66 14C66 42 46 66 14 66Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 66L58 22M30 50H46M39 41V27"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MortarPestleArt({ active = false }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 100 90" className="w-20 h-20 text-[#12382A] dark:text-[#F7F4EB]" fill="none" aria-hidden="true">
      {/* Pestle */}
      <g className={active ? 'origin-[52px_45px] animate-[vf-float_1.6s_ease-in-out_infinite]' : ''}>
        <path
          d="M54 16L66 12L52 48L44 45L54 16Z"
          fill="#B99A56"
          fillOpacity="0.35"
          stroke="#B99A56"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>
      {/* Mortar Bowl */}
      <path
        d="M22 44H78C76 62 66 72 50 72C34 72 24 62 22 44Z"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <ellipse cx="50" cy="44" rx="28" ry="6" stroke="currentColor" strokeWidth="2" fill="#82977B" fillOpacity="0.22" />
      <rect x="34" y="72" width="32" height="6" rx="3" fill="currentColor" fillOpacity="0.85" />
    </svg>
  );
}

export function CinnamonBotanicalArt() {
  return (
    <svg viewBox="0 0 90 90" className="w-16 h-16" fill="none" aria-hidden="true">
      <rect x="20" y="24" width="46" height="12" rx="6" transform="rotate(-18 20 24)" fill="#8B5A3C" stroke="#B99A56" strokeWidth="1.5" />
      <rect x="26" y="46" width="48" height="12" rx="6" transform="rotate(14 26 46)" fill="#6E442B" stroke="#B99A56" strokeWidth="1.5" />
      <circle cx="64" cy="22" r="4.5" fill="#12382A" stroke="#B99A56" strokeWidth="1.5" />
      <circle cx="25" cy="53" r="4" fill="#12382A" stroke="#B99A56" strokeWidth="1.5" />
    </svg>
  );
}

export function LeafMascotSvg({ mood = 'warm', className = 'w-20 h-20' }: { mood?: 'warm' | 'happy' | 'curious'; className?: string }) {
  return (
    <svg viewBox="0 0 96 96" className={className} role="img" aria-label="VitaFit botanical leaf mascot illustration">
      <circle cx="48" cy="52" r="36" fill="#82977B" fillOpacity="0.16" />
      {/* Leaf Body */}
      <path
        d="M48 16C68 24 76 44 70 63C64 78 52 82 48 82C44 82 32 78 26 63C20 44 28 24 48 16Z"
        fill="#12382A"
        stroke="#B99A56"
        strokeWidth="2.2"
      />
      {/* Stem & Vein */}
      <path d="M48 22V86" stroke="#B99A56" strokeWidth="1.8" strokeLinecap="round" />
      {/* Eyes */}
      <circle cx="39" cy="48" r="2.6" fill="#F7F4EB" />
      <circle cx="57" cy="48" r="2.6" fill="#F7F4EB" />
      {/* Smile */}
      {mood === 'curious' ? (
        <circle cx="48" cy="58" r="2.8" stroke="#F7F4EB" strokeWidth="1.8" fill="none" />
      ) : (
        <path
          d={mood === 'happy' ? 'M41 55C44 61 52 61 55 55' : 'M43 56C46 59 50 59 53 56'}
          stroke="#F7F4EB"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {/* Tiny gold sprout */}
      <path d="M48 16C52 10 58 9 62 12C57 15 53 16 48 16Z" fill="#B99A56" />
    </svg>
  );
}

export function FloatingBotanicalBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="vf-float-slow absolute -top-8 right-10 text-[#82977B]/20">
        <BotanicalLineLeaf className="w-36 h-36 rotate-12" />
      </div>
      <div className="vf-float-slow absolute bottom-10 left-8 text-[#B99A56]/20" style={{ animationDelay: '2.5s' }}>
        <BotanicalLineLeaf className="w-28 h-28 -rotate-45" />
      </div>
    </div>
  );
}

export function EmptyCartIllustration() {
  return (
    <div className="flex flex-col items-center justify-center py-6">
      <div className="relative">
        <LeafMascotSvg mood="curious" className="w-24 h-24" />
        <div className="absolute -right-2 -bottom-1 rounded-full bg-[#F7F4EB] border border-[#B99A56] px-2 py-0.5 text-[10px] font-semibold text-[#12382A]">
          Empty
        </div>
      </div>
    </div>
  );
}
