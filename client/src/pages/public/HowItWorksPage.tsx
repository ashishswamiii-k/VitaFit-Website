import { InteractiveBrewing } from '../../components/InteractiveBrewing';

export function HowItWorksPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">PREPARATION CONCEPT</span>
        <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold">
          How VitaFit Simplifies Preparation
        </h1>
        <p className="text-sm text-[var(--vf-muted)] leading-relaxed">
          Experience the proposed 6-stage preparation flow interactively below. Note the important technical distinction between a boiled <strong>decoction (Kashayam)</strong> and a steeped <strong>infusion</strong>.
        </p>
      </div>

      <InteractiveBrewing />

      <div className="grid md:grid-cols-2 gap-6">
        <div className="vf-card p-6 space-y-2">
          <h2 className="font-serif-editorial text-2xl font-semibold">Kadha / Kashayam (Decoction)</h2>
          <p className="text-sm text-[var(--vf-muted)] leading-relaxed">
            Traditionally made by boiling coarse botanicals in water and reducing the liquid volume over heat.
          </p>
        </div>
        <div className="vf-card p-6 space-y-2">
          <h2 className="font-serif-editorial text-2xl font-semibold">Herbal Pouch Infusion (Proposed)</h2>
          <p className="text-sm text-[var(--vf-muted)] leading-relaxed">
            Prepared by steeping pre-measured herbs in hot water. Steeping may extract a different compound mixture than boiling — so extraction equivalence must be tested before making any equivalence claims.
          </p>
        </div>
      </div>
    </div>
  );
}
