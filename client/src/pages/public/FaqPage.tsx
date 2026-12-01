import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { FaqEntry } from '../../types';
import { AccordionList } from '../../components/ui/Accordion';

export function FaqPage() {
  const { settings } = useApp();
  const [query, setQuery] = useState('');

  const faqs: FaqEntry[] = useMemo(() => {
    try {
      return settings?.faqJson ? (JSON.parse(settings.faqJson) as FaqEntry[]) : [];
    } catch {
      return [];
    }
  }, [settings?.faqJson]);

  const filtered = faqs.filter((f) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      f.question.toLowerCase().includes(q) ||
      f.answer.toLowerCase().includes(q) ||
      f.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">KNOWLEDGE BASE</span>
        <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold">Frequently Asked Questions</h1>
        <p className="text-sm text-[var(--vf-muted)]">
          Search answers about VitaFit Shwas, VitaFit Aarogya, preparation concepts, safety validation, and product availability.
        </p>
      </div>

      <search className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--vf-muted)]" aria-hidden="true" />
        <label htmlFor="faq-search" className="vf-visually-hidden">Search FAQ</label>
        <input
          id="faq-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search questions..."
          className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-surface)] pl-10 pr-4 py-3 text-sm"
        />
      </search>

      <AccordionList items={filtered} />
    </div>
  );
}
