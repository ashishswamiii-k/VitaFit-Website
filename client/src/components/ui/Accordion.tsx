import { ChevronDown } from 'lucide-react';
import type { FaqEntry } from '../../types';

export function AccordionList({ items, labelId }: { items: FaqEntry[]; labelId?: string }) {
  return (
    <div className="space-y-3" aria-labelledby={labelId}>
      {items.map((item) => (
        <details
          key={item.id}
          className="group vf-card overflow-hidden transition-colors open:border-[#B99A56]/60"
        >
          <summary className="flex items-center justify-between gap-4 px-5 py-4 text-left font-medium text-base select-none">
            <span className="flex items-center gap-3">
              <ChevronDown
                className="w-4 h-4 shrink-0 text-[#B99A56] transition-transform duration-200 group-open:rotate-180"
                aria-hidden="true"
              />
              <span>{item.question}</span>
            </span>
            <span className="text-[11px] uppercase tracking-wider text-[var(--vf-muted)] shrink-0">
              {item.category}
            </span>
          </summary>
          <div className="px-5 pb-5 pt-1 text-sm leading-relaxed text-[var(--vf-muted)] border-t border-[var(--vf-border)]">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}
