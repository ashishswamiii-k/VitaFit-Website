import { Link } from 'react-router-dom';
import { Check, Minus, AlertTriangle } from 'lucide-react';

export function ComparisonPage() {
  const rows = [
    {
      factor: 'Preparation Convenience',
      homemade: 'Low (Collect, grind, boil 15–20m, strain)',
      tea: 'High (Standard tea bag)',
      powder: 'Medium (Stirring, sediment remains)',
      shwas: 'High (Proposed 5g pre-measured pouch)',
      aarogya: 'High (Proposed 5g pre-measured pouch)',
    },
    {
      factor: 'Proposed Format',
      homemade: 'Decoction (Kashayam)',
      tea: 'Light herbal tea infusion',
      powder: 'Soluble / suspended powder',
      shwas: 'Proposed food-contact cotton muslin pouch',
      aarogya: 'Proposed food-contact cotton muslin pouch',
    },
    {
      factor: 'Traditional Reference',
      homemade: 'Varies by household',
      tea: 'Single or 2–3 herbs',
      powder: 'Commercial spice blend',
      shwas: 'Dashamoola–Katutraya Kashayam + Vasa (14)',
      aarogya: '8-ingredient general & seasonal concept',
    },
    {
      factor: 'Key Safety / Validation Gate',
      homemade: 'Household ingredient quality varies',
      tea: 'Standard food/tea rules',
      powder: 'Batch label & spice limits',
      shwas: 'Species/part monographs, extraction vs decoction, Vasa pregnancy safety',
      aarogya: 'Shilajit heavy-metal, purity, serving size & regulatory eligibility',
    },
    {
      factor: 'Commercial Status',
      homemade: 'DIY home kitchen',
      tea: 'Commercially sold',
      powder: 'Commercially sold',
      shwas: 'Development Stage (Not yet for sale)',
      aarogya: 'Development Stage (Not yet for sale)',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">RESPONSIBLE LANDSCAPE</span>
        <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold">
          Product & Beverage Comparison
        </h1>
        <p className="text-sm text-[var(--vf-muted)] leading-relaxed">
          Compare VitaFit Shwas and VitaFit Aarogya alongside traditional homemade Kadha, herbal teas, and instant powders — presented transparently without invented market rankings.
        </p>
      </div>

      <div className="vf-card overflow-x-auto">
        <table className="w-full text-sm border-collapse min-w-[780px]">
          <caption className="sr-only">Comparison of VitaFit formulations and traditional preparation formats</caption>
          <thead>
            <tr className="border-b border-[var(--vf-border)] bg-[#12382A] text-[#F7F4EB]">
              <th scope="col" className="text-left p-4 font-semibold">Factor</th>
              <th scope="col" className="text-left p-4 font-semibold">Homemade Kadha</th>
              <th scope="col" className="text-left p-4 font-semibold">Herbal Tea</th>
              <th scope="col" className="text-left p-4 font-semibold">Instant Powders</th>
              <th scope="col" className="text-left p-4 font-semibold text-[#B99A56]">VitaFit Shwas</th>
              <th scope="col" className="text-left p-4 font-semibold text-[#B99A56]">VitaFit Aarogya</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--vf-border)]">
            {rows.map((r) => (
              <tr key={r.factor}>
                <th scope="row" className="text-left p-4 font-semibold">{r.factor}</th>
                <td className="p-4 text-[var(--vf-muted)]">{r.homemade}</td>
                <td className="p-4 text-[var(--vf-muted)]">{r.tea}</td>
                <td className="p-4 text-[var(--vf-muted)]">{r.powder}</td>
                <td className="p-4 bg-[#12382A]/5 font-medium">{r.shwas}</td>
                <td className="p-4 bg-[#B99A56]/10 font-medium">{r.aarogya}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="vf-card p-6 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <Check className="w-4 h-4 text-[#12382A] dark:text-[#B99A56]" aria-hidden="true" />
            Shared Botanical Names Across Variants
          </div>
          <p className="text-xs text-[var(--vf-muted)] leading-relaxed">
            Both Shwas and Aarogya list <strong>Gokshura</strong>, <strong>Dry Ginger (Sonth)</strong>, and <strong>Black Pepper (Kali Mirch)</strong>. Same named botanicals do not imply identical plant parts or final quantities.
          </p>
        </div>
        <div className="vf-card p-6 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <AlertTriangle className="w-4 h-4 text-[#B99A56]" aria-hidden="true" />
            Unfinalized Daily Wellness Exploration
          </div>
          <p className="text-xs text-[var(--vf-muted)] leading-relaxed">
            As noted in the VitaFit Team Briefing Handbook, a mild Daily Wellness concept exploring Mulethi, Ashwagandha, and Shatavari is an early unfinalized exploration only.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to="/products/vitafit-shwas" className="rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-3 text-sm font-semibold">
          Explore VitaFit Shwas
        </Link>
        <Link to="/products/vitafit-aarogya" className="rounded-full border border-[#12382A] dark:border-[#B99A56] px-6 py-3 text-sm font-semibold">
          Explore VitaFit Aarogya
        </Link>
      </div>
      <Minus className="hidden" aria-hidden="true" />
    </div>
  );
}
