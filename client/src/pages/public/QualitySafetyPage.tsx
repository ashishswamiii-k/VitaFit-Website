import { AlertTriangle, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';

export function QualitySafetyPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">RESPONSIBLE DEVELOPMENT</span>
        <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold">
          Quality, Safety & Regulatory Pathway
        </h1>
        <p className="text-sm text-[var(--vf-muted)] leading-relaxed">
          VitaFit separates early prototype exploration from commercial readiness. No fabricated certifications, laboratory reports, or medical claims are published on this platform.
        </p>
      </div>

      {/* Completed vs Planned */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="vf-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#12382A] dark:text-[#B99A56]">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            Completed Early Activities
          </div>
          <ul className="space-y-2.5 text-sm text-[var(--vf-muted)]">
            <li>• Physical muslin pouch prototypes & early packaging mockups (2023–24)</li>
            <li>• Business Blasters 2023–24 participation & local selling feedback</li>
            <li>• Literature review leads compiled from PCIM&H, AYUSH EDL, CCRAS & PubMed</li>
            <li>• Clear separation of VitaFit Shwas and VitaFit Aarogya dossiers</li>
          </ul>
        </div>

        <div className="vf-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B99A56]">
            <Clock className="w-4 h-4" aria-hidden="true" />
            Required Prior to Commercial Launch
          </div>
          <ul className="space-y-2.5 text-sm text-[var(--vf-muted)]">
            <li>• Regulatory classification confirmation (FSSAI food / Ayurveda Aahara / AYUSH)</li>
            <li>• Botanical authentication & plant-part specification per monograph</li>
            <li>• Third-party contaminant screening (heavy metals, microbes, pesticides, aflatoxins)</li>
            <li>• Stability & shelf-life evidence (historical 18-month claim is unvalidated)</li>
          </ul>
        </div>
      </div>

      {/* Shilajit Dedicated Focus */}
      <div className="rounded-3xl bg-[#12382A] text-[#F7F4EB] border border-[#B99A56]/50 p-8 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#B99A56]">
          <AlertTriangle className="w-4 h-4" aria-hidden="true" />
          DEDICATED SAFETY FOCUS — SHILAJIT IN VITAFIT AAROGYA
        </div>
        <h2 className="font-serif-editorial text-3xl font-semibold">Why Shilajit Requires Separate Assessment</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {[
            { t: 'Material Identity', d: 'Organic-mineral substance, not an ordinary botanical leaf or spice.' },
            { t: 'Purity & Heavy Metals', d: 'Requires supplier identity, purification proof, and heavy-metal testing.' },
            { t: 'Regulatory Eligibility', d: 'Must confirm legal permissibility in the chosen Indian product category.' },
            { t: 'Serving & Interactions', d: 'Purified status alone does not prove safety; establish exact serving limits.' },
          ].map((box) => (
            <div key={box.t} className="rounded-2xl bg-[#0F261A] border border-white/10 p-4">
              <div className="font-semibold text-[#B99A56]">{box.t}</div>
              <p className="text-[#F7F4EB]/80 mt-1.5 leading-relaxed">{box.d}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Indian Regulatory Pathways */}
      <div className="grid md:grid-cols-3 gap-5">
        {[
          {
            title: 'FSSAI Route',
            body: 'Regulates food and herbal beverage products including licensing, packaging, mandatory labeling, and permissible claims.',
          },
          {
            title: 'AYUSH Route',
            body: 'Applies to classical or proprietary Ayurvedic medicinal products under Drugs & Cosmetics Rules and GMP requirements.',
          },
          {
            title: 'Ayurveda Aahara',
            body: 'Distinct food category tied to authoritative classical sources; every herbal blend does not automatically qualify.',
          },
        ].map((route) => (
          <div key={route.title} className="vf-card p-6 space-y-2">
            <ShieldCheck className="w-5 h-5 text-[#B99A56]" aria-hidden="true" />
            <h3 className="font-serif-editorial text-2xl font-semibold">{route.title}</h3>
            <p className="text-xs text-[var(--vf-muted)] leading-relaxed">{route.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
