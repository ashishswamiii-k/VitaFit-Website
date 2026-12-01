import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Dialog } from '../ui/Dialog';
import { useApp } from '../../context/AppContext';
import { apiRequest } from '../../services/api';
import type { Ingredient, JournalPost } from '../../types';

export function GlobalSearchDialog() {
  const { searchOpen, setSearchOpen, products } = useApp();
  const [query, setQuery] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [posts, setPosts] = useState<JournalPost[]>([]);

  useEffect(() => {
    if (!searchOpen) return;
    Promise.all([
      apiRequest<{ ingredients: Ingredient[] }>('/ingredients'),
      apiRequest<{ posts: JournalPost[] }>('/journal'),
    ])
      .then(([ingRes, postRes]) => {
        setIngredients(ingRes.ingredients);
        setPosts(postRes.posts);
      })
      .catch(() => {});
  }, [searchOpen]);

  const q = query.trim().toLowerCase();
  const matchedProducts = products.filter(
    (p) => !q || p.name.toLowerCase().includes(q) || p.shortDescription.toLowerCase().includes(q)
  );
  const matchedIngredients = ingredients.filter(
    (i) =>
      !q ||
      i.traditionalName.toLowerCase().includes(q) ||
      i.commonName.toLowerCase().includes(q) ||
      (i.botanicalName || '').toLowerCase().includes(q)
  );
  const matchedPosts = posts.filter(
    (p) => !q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q)
  );

  return (
    <Dialog open={searchOpen} onClose={() => setSearchOpen(false)} title="Search VitaFit" maxWidthClass="max-w-2xl">
      <search>
        <label htmlFor="global-search-input" className="block text-xs font-semibold uppercase tracking-wider text-[var(--vf-muted)] mb-1.5">
          Search products, traditional herbs, or journal articles
        </label>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--vf-muted)]" aria-hidden="true" />
          <input
            id="global-search-input"
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try Shwas, Aarogya, Dashamoola, Shilajit, Tulsi..."
            className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] pl-10 pr-4 py-3 text-sm"
          />
        </div>
      </search>

      <div className="mt-5 space-y-5">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#B99A56] mb-2">
            Products ({matchedProducts.length})
          </h2>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {matchedProducts.slice(0, 4).map((p) => (
              <Link
                key={p.id}
                to={`/products/${p.slug}`}
                onClick={() => setSearchOpen(false)}
                className="rounded-xl border border-[var(--vf-border)] p-3 hover:border-[#B99A56] transition"
              >
                <div className="font-semibold text-sm">{p.name}</div>
                <div className="text-xs text-[var(--vf-muted)] line-clamp-1">{p.subtitle}</div>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#B99A56] mb-2">
            Ingredient Library ({matchedIngredients.length})
          </h2>
          <div className="grid sm:grid-cols-2 gap-2">
            {matchedIngredients.slice(0, 6).map((ing) => (
              <Link
                key={ing.id}
                to={`/ingredients?q=${encodeURIComponent(ing.traditionalName)}`}
                onClick={() => setSearchOpen(false)}
                className="rounded-xl border border-[var(--vf-border)] p-2.5 hover:border-[#B99A56] transition"
              >
                <div className="font-semibold text-sm">{ing.traditionalName}</div>
                <div className="text-xs text-[var(--vf-muted)] italic">{ing.botanicalName || ing.commonName}</div>
              </Link>
            ))}
          </div>
        </div>

        {matchedPosts.length > 0 && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#B99A56] mb-2">
              Journal ({matchedPosts.length})
            </h2>
            <div className="space-y-2">
              {matchedPosts.slice(0, 3).map((post) => (
                <Link
                  key={post.id}
                  to={`/journal/${post.slug}`}
                  onClick={() => setSearchOpen(false)}
                  className="block rounded-xl border border-[var(--vf-border)] p-3 hover:border-[#B99A56] transition"
                >
                  <div className="font-semibold text-sm">{post.title}</div>
                  <div className="text-xs text-[var(--vf-muted)]">{post.category}</div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
}
