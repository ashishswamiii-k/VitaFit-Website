import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, BookOpen, Search } from 'lucide-react';
import { apiRequest } from '../../services/api';
import type { Ingredient } from '../../types';
import { BotanicalLineLeaf } from '../../illustrations/BotanicalArt';

export function IngredientsPage() {
  const [searchParams] = useSearchParams();
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [q, setQ] = useState(() => searchParams.get('q') || '');
  const [variant, setVariant] = useState<'all' | 'vitafit-shwas' | 'vitafit-aarogya'>('all');

  useEffect(() => {
    apiRequest<{ ingredients: Ingredient[] }>('/ingredients')
      .then((res) => setIngredients(res.ingredients))
      .catch(() => {});
  }, []);

  const filtered = ingredients.filter((ing) => {
    const matchesVariant =
      variant === 'all' || ing.products?.some((p) => p.product.slug === variant);
    const term = q.trim().toLowerCase();
    const matchesQ =
      !term ||
      ing.traditionalName.toLowerCase().includes(term) ||
      ing.commonName.toLowerCase().includes(term) ||
      (ing.botanicalName || '').toLowerCase().includes(term) ||
      ing.category.toLowerCase().includes(term);
    return matchesVariant && matchesQ;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">EDUCATIONAL INGREDIENT LIBRARY</span>
        <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold">
          Botanical & Reference Ingredients
        </h1>
        <p className="text-sm text-[var(--vf-muted)] leading-relaxed">
          Compiled from the VitaFit Team Briefing Handbook. Traditional uses and ingredient-level research summaries do <strong>not</strong> constitute established clinical proof of any finished VitaFit pouch. Decorative leaf illustrations are artistic, not species-identification guides.
        </p>
      </div>

      <search className="vf-card p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--vf-muted)]" aria-hidden="true" />
          <label htmlFor="ing-search" className="vf-visually-hidden">Search ingredients</label>
          <input
            id="ing-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search traditional name, common name, or botanical taxon..."
            className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] pl-10 pr-4 py-2.5 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `All (${ingredients.length})` },
            { id: 'vitafit-shwas', label: 'Shwas (14)' },
            { id: 'vitafit-aarogya', label: 'Aarogya (8)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setVariant(tab.id as typeof variant)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                variant === tab.id ? 'bg-[#12382A] text-[#F7F4EB]' : 'border border-[var(--vf-border)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </search>

      <div className="grid md:grid-cols-2 gap-6">
        {filtered.map((ing) => (
          <article key={ing.id} className="vf-card p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#B99A56]">
                    {ing.category}
                  </span>
                  {ing.products
                    ?.filter((p) => !p.product.isDemoRecord)
                    .map((p) => (
                      <span
                        key={p.product.id}
                        className="rounded-full bg-[#82977B]/15 px-2.5 py-0.5 text-[10px] font-semibold"
                      >
                        {p.product.name}
                      </span>
                    ))}
                </div>
                <h2 className="font-serif-editorial text-3xl font-semibold mt-1">
                  {ing.traditionalName} {ing.hindiName ? <span className="text-lg font-normal text-[var(--vf-muted)]">({ing.hindiName})</span> : null}
                </h2>
                <p className="text-xs italic text-[var(--vf-muted)]">
                  {ing.botanicalName || ing.commonName}
                </p>
              </div>
              <BotanicalLineLeaf className="w-9 h-9 text-[#82977B]/50 shrink-0" />
            </div>

            <div className="space-y-2.5 text-xs leading-relaxed">
              <div>
                <strong className="text-[var(--vf-charcoal)]">Traditional Applications:</strong>{' '}
                <span className="text-[var(--vf-muted)]">{ing.traditionalApplications}</span>
              </div>
              <div>
                <strong className="text-[var(--vf-charcoal)]">Preparation & Monograph Notes:</strong>{' '}
                <span className="text-[var(--vf-muted)]">{ing.preparationNotes}</span>
              </div>
              <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-700/20 p-3 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Safety Consideration:</strong> {ing.safetyConsiderations}
                </span>
              </div>
              <div className="flex items-start gap-1.5 text-[11px] text-[var(--vf-muted)] pt-1">
                <BookOpen className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#B99A56]" aria-hidden="true" />
                <span><strong>Sources:</strong> {ing.referenceSources}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
