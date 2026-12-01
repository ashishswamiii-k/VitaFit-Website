import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Scale, Search, ShoppingBag, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatPaise, statusLabel } from '../../utilities/format';
import { SkeletonCard } from '../../animations/MotionPrimitives';

export function ShopPage() {
  const {
    products,
    settings,
    wishlistIds,
    compareIds,
    recentlyViewedIds,
    toggleWishlist,
    toggleCompare,
    addToCart,
  } = useApp();

  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'available_for_sale' | 'coming_soon'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'name' | 'ingredients'>('default');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (filterType === 'available_for_sale' && p.status !== 'available_for_sale') return false;
      if (filterType === 'coming_soon' && p.status !== 'coming_soon' && p.status !== 'development_stage') return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.ingredients.some((i) => i.ingredient.traditionalName.toLowerCase().includes(q))
      );
    });
    if (sortBy === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'ingredients') return [...list].sort((a, b) => b.ingredients.length - a.ingredients.length);
    // Default: Launched (available_for_sale) products first for primary visibility
    return [...list].sort((a, b) => {
      if (a.status === 'available_for_sale' && b.status !== 'available_for_sale') return -1;
      if (b.status === 'available_for_sale' && a.status !== 'available_for_sale') return 1;
      return 0;
    });
  }, [products, filterType, query, sortBy]);

  const recentlyViewed = products.filter((p) => recentlyViewedIds.includes(p.id));
  const isPreLaunch = settings?.appMode === 'pre_launch' || !settings?.checkoutEnabled;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">VITAFIT CATALOG</span>
          <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold mt-2">
            VitaFit Formulations
          </h1>
          <p className="text-sm text-[var(--vf-muted)] mt-2 max-w-2xl">
            <strong>VitaFit Aarogya</strong> is our first launched product with previous local selling experience (local demonstration ordering enabled). <strong>VitaFit Shwas</strong> is launching soon.
          </p>
        </div>

        <Link
          to="/comparison"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--vf-border)] px-5 py-2.5 text-sm font-semibold hover:border-[#B99A56] self-start"
        >
          <Scale className="w-4 h-4 text-[#B99A56]" aria-hidden="true" />
          Compare Shwas vs Aarogya
        </Link>
      </div>

      {/* Search & Filters */}
      <search className="vf-card p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--vf-muted)]" aria-hidden="true" />
          <label htmlFor="shop-search" className="vf-visually-hidden">Search products or ingredients</label>
          <input
            id="shop-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name or ingredient (e.g. Shwas, Tulsi, Shilajit)..."
            className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] pl-10 pr-4 py-2.5 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(['all', 'available_for_sale', 'coming_soon'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterType(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                filterType === tab
                  ? 'bg-[#12382A] text-[#F7F4EB]'
                  : 'border border-[var(--vf-border)] text-[var(--vf-muted)]'
              }`}
            >
              {tab === 'all' ? 'All Products' : tab === 'available_for_sale' ? 'Launched / Available Now' : 'Launching Soon'}
            </button>
          ))}

          <label htmlFor="shop-sort" className="vf-visually-hidden">Sort products</label>
          <select
            id="shop-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-xs font-medium"
          >
            <option value="default">Sort: Featured</option>
            <option value="name">Sort: Name (A–Z)</option>
            <option value="ingredients">Sort: Ingredient Count</option>
          </select>
        </div>
      </search>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="grid md:grid-cols-2 gap-6">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-8">
          {filtered.map((product) => {
            const firstApproved = product.variants.find((v) => v.isFounderApproved && v.pricePaise > 0);
            const canBuy =
              !isPreLaunch &&
              product.status === 'available_for_sale' &&
              Boolean(firstApproved) &&
              (firstApproved?.inventory?.stockQuantity ?? 0) > 0;

            return (
              <article
                key={product.id}
                className={`vf-card overflow-hidden flex flex-col justify-between ${
                  product.isDemoRecord ? 'border-dashed border-[#B99A56]' : ''
                }`}
              >
                <div>
                  <div className="relative h-64 overflow-hidden bg-[#12382A]/5">
                    <img
                      src={product.images[0]?.url || '/images/original/item-inside-box.jpg'}
                      alt={product.images[0]?.altText || product.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                      {product.status === 'available_for_sale' ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#12382A] text-[#F7F4EB] px-3 py-1 text-[11px] font-bold">
                          <span className="w-2 h-2 rounded-full bg-[#82977B] vf-launch-dot" aria-hidden="true" />
                          Launched • Available Now
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#0F261A]/90 border border-[#B99A56]/50 text-[#F7E8B5] vf-shimmer-gold px-3 py-1 text-[11px] font-bold">
                          {statusLabel(product.status)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-serif-editorial text-3xl font-semibold">{product.name}</h2>
                        <p className="text-xs text-[#B99A56] font-semibold uppercase tracking-wider mt-0.5">
                          {product.subtitle}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleCompare(product.id)}
                          aria-label={`Compare ${product.name}`}
                          className={`p-2 rounded-full border transition ${
                            compareIds.includes(product.id)
                              ? 'border-[#B99A56] bg-[#B99A56]/15 text-[#B99A56]'
                              : 'border-[var(--vf-border)]'
                          }`}
                        >
                          <Scale className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          aria-label={`Wishlist ${product.name}`}
                          className="p-2 rounded-full border border-[var(--vf-border)]"
                        >
                          <Heart
                            className={`w-4 h-4 ${wishlistIds.includes(product.id) ? 'fill-[#B99A56] text-[#B99A56]' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-[var(--vf-muted)] leading-relaxed">{product.shortDescription}</p>

                    <div className="flex flex-wrap gap-2 text-xs pt-1">
                      <span className="rounded-full bg-[#82977B]/15 px-3 py-1">
                        {product.ingredients.length} Ingredients
                      </span>
                      <span className="rounded-full bg-[#82977B]/15 px-3 py-1">
                        {product.pouchWeightGrams}g Proposed Pouch
                      </span>
                      <span className="rounded-full bg-[#82977B]/15 px-3 py-1">
                        {firstApproved ? `From ${formatPaise(firstApproved.pricePaise)}` : 'Pricing Pending Approval'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-[var(--vf-border)] flex flex-wrap gap-3 items-center justify-between">
                  <Link
                    to={`/products/${product.slug}`}
                    className="rounded-full border border-[#12382A] dark:border-[#B99A56] px-5 py-2.5 text-sm font-semibold hover:bg-[#12382A] hover:text-[#F7F4EB] transition"
                  >
                    View Full Details
                  </Link>

                  {canBuy && firstApproved ? (
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          variantId: firstApproved.id,
                          productId: product.id,
                          productSlug: product.slug,
                          productName: product.name,
                          variantLabel: firstApproved.label,
                          pouchCount: firstApproved.pouchCount,
                          unitPricePaise: firstApproved.pricePaise,
                          quantity: 1,
                          isDemoRecord: product.isDemoRecord,
                          imageUrl: product.images[0]?.url,
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-full bg-[#B99A56] text-[#0F261A] px-5 py-2.5 text-sm font-bold hover:bg-[#cbb070] transition"
                    >
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      Add to Cart
                    </button>
                  ) : (
                    <Link
                      to={`/products/${product.slug}#notify`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#12382A] text-[#F7F4EB] px-5 py-2.5 text-sm font-semibold"
                    >
                      <Sparkles className="w-4 h-4 text-[#B99A56]" aria-hidden="true" />
                      Notify Me
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {recentlyViewed.length > 0 && (
        <section aria-labelledby="recent-heading" className="pt-6 border-t border-[var(--vf-border)]">
          <h2 id="recent-heading" className="font-serif-editorial text-2xl font-semibold mb-4">
            Recently Viewed
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {recentlyViewed.map((p) => (
              <Link key={p.id} to={`/products/${p.slug}`} className="vf-card p-4 flex items-center gap-3 hover:border-[#B99A56]">
                <img
                  src={p.images[0]?.url || '/images/original/item-inside-box.jpg'}
                  alt={p.name}
                  className="w-14 h-14 rounded-xl object-cover"
                />
                <div>
                  <div className="font-semibold text-sm">{p.name}</div>
                  <div className="text-xs text-[var(--vf-muted)]">{statusLabel(p.status)}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
