import { useState } from 'react';
import { Star } from 'lucide-react';

export function StarRatingInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (rating: number) => void;
}) {
  const [hovered, setHovered] = useState(0);
  const active = hovered || value;

  return (
    <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Rating out of 5 stars">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
          onClick={() => onChange(star)}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          className="p-1.5 rounded-full transition-transform hover:scale-110 active:scale-95"
        >
          <Star
            className={`w-6 h-6 transition-colors ${
              star <= active ? 'fill-[#B99A56] text-[#B99A56]' : 'text-[#82977B]/50'
            }`}
          />
        </button>
      ))}
      <span className="ml-2 text-xs font-medium text-[var(--vf-muted)]">
        {value > 0 ? `${value} / 5` : 'Select rating'}
      </span>
    </div>
  );
}

export function StarDisplay({ rating }: { rating: number }) {
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`w-4 h-4 ${n <= rating ? 'fill-[#B99A56] text-[#B99A56]' : 'text-[#82977B]/35'}`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}
