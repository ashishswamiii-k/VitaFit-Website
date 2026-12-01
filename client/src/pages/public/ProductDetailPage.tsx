import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bell,
  CalendarClock,
  Heart,
  Minus,
  Plus,
  Scale,
  ShieldAlert,
  ShoppingBag,
  ZoomIn,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useApp } from '../../context/AppContext';
import type { FaqEntry, Product, ReviewRecord } from '../../types';
import { formatDate, formatPaise, statusLabel } from '../../utilities/format';
import { Dialog } from '../../components/ui/Dialog';
import { AccordionList } from '../../components/ui/Accordion';
import { StarDisplay } from '../../components/ui/StarRating';
import { SkeletonCard } from '../../animations/MotionPrimitives';
import { LeafMascotSvg } from '../../illustrations/BotanicalArt';

export function ProductDetailPage({ forcedSlug }: { forcedSlug?: string }) {
  const params = useParams<{ slug: string }>();
  const slug = forcedSlug || params.slug || 'vitafit-shwas';
  const navigate = useNavigate();

  const {
    products,
    settings,
    wishlistIds,
    compareIds,
    recentlyViewedIds,
    toggleWishlist,
    toggleCompare,
    markRecentlyViewed,
    addToCart,
    notify,
  } = useApp();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [qty, setQty] = useState(1);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifyName, setNotifyName] = useState('');
  const [notifyCity, setNotifyCity] = useState('');
  const [notifying, setNotifying] = useState(false);
  const [waitlistDone, setWaitlistDone] = useState(false);

  useEffect(() => {
    setLoading(true);
    setActiveImageIdx(0);
    setQty(1);
    setWaitlistDone(false);
    apiRequest<{ product: Product; reviews: ReviewRecord[] }>(`/products/${slug}`)
      .then((res) => {
        setProduct(res.product);
        setReviews(res.reviews);
        setSelectedVariantId(res.product.variants[0]?.id || '');
        markRecentlyViewed(res.product.id);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug, markRecentlyViewed]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid md:grid-cols-2 gap-8">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif-editorial text-4xl font-semibold">Product Not Found</h1>
        <p className="text-sm text-[var(--vf-muted)]">The requested VitaFit product could not be found.</p>
        <Link to="/shop" className="inline-block rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-3 text-sm font-semibold">
          Return to Shop
        </Link>
      </div>
    );
  }

  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const activeImage = product.images[activeImageIdx] || product.images[0];
  const isPreLaunch = settings?.appMode === 'pre_launch' || !settings?.checkoutEnabled;
  const stockAvailable =
    (selectedVariant?.inventory?.stockQuantity ?? 0) - (selectedVariant?.inventory?.reservedQuantity ?? 0);
  const canPurchase =
    !isPreLaunch &&
    product.status === 'available_for_sale' &&
    Boolean(selectedVariant?.isFounderApproved) &&
    (selectedVariant?.pricePaise ?? 0) > 0 &&
    stockAvailable > 0;

  const handleAdd = (goCheckout: boolean) => {
    if (!canPurchase || !selectedVariant) return;
    addToCart({
      variantId: selectedVariant.id,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      variantLabel: selectedVariant.label,
      pouchCount: selectedVariant.pouchCount,
      unitPricePaise: selectedVariant.pricePaise,
      quantity: qty,
      isDemoRecord: product.isDemoRecord,
      imageUrl: activeImage?.url,
    });
    if (goCheckout) navigate('/checkout');
  };

  const handleNotifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotifying(true);
    try {
      await apiRequest('/waitlist', {
        method: 'POST',
        body: JSON.stringify({
          email: notifyEmail,
          fullName: notifyName,
          city: notifyCity,
          productId: product.id,
          interestType: 'product_availability',
        }),
      });
      setNotifyEmail('');
      setNotifyName('');
      setNotifyCity('');
      setWaitlistDone(true);
      notify(`Registered launch notification interest for ${product.name}.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to register interest.', 'error');
    } finally {
      setNotifying(false);
    }
  };

  const faqs: FaqEntry[] = (() => {
    try {
      return settings?.faqJson ? (JSON.parse(settings.faqJson) as FaqEntry[]).slice(0, 4) : [];
    } catch {
      return [];
    }
  })();

  const related = products.filter((p) => p.id !== product.id).slice(0, 2);
  const recent = products.filter((p) => recentlyViewedIds.includes(p.id) && p.id !== product.id).slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-16">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--vf-muted)] flex items-center gap-2">
        <Link to="/" className="hover:underline">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:underline">Shop</Link>
        <span>/</span>
        <span className="text-[var(--vf-charcoal)] font-medium">{product.name}</span>
      </nav>

      {/* Main Split View */}
      <div className="grid lg:grid-cols-12 gap-10 items-start">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative rounded-3xl overflow-hidden border border-[var(--vf-border)] bg-[var(--vf-surface)]">
            <img
              src={activeImage?.url || '/images/original/item-inside-box.jpg'}
              alt={activeImage?.altText || product.name}
              className="w-full h-[380px] sm:h-[460px] object-cover"
            />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom product photograph"
              className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-[#0F261A]/85 text-[#F7F4EB] px-3.5 py-2 text-xs font-semibold hover:bg-[#0F261A]"
            >
              <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
              Inspect Photo
            </button>
          </div>
          {activeImage?.caption && (
            <p className="text-xs text-[var(--vf-muted)] italic px-1">{activeImage.caption}</p>
          )}

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIdx(i)}
                  className={`rounded-xl overflow-hidden border-2 shrink-0 transition ${
                    i === activeImageIdx ? 'border-[#B99A56]' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt={img.altText} className="w-20 h-20 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Pack Configurator */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {product.status === 'available_for_sale' ? (
              <>
                <span className="rounded-full bg-[#12382A] text-[#B99A56] px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
                  {product.slug === 'vitafit-aarogya' ? 'Our First Launched Product' : 'Ready-to-Brew Kadha'}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#12382A] text-[#F7F4EB] px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 vf-launch-dot" aria-hidden="true" />
                  Launched • Available Now
                </span>
              </>
            ) : product.status === 'coming_soon' ? (
              <>
                <span className="rounded-full bg-[#12382A] text-[#B99A56] px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
                  Upcoming Herbal Blend
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B99A56]/20 border border-[#B99A56]/50 text-[#12382A] dark:text-[#F7F4EB] px-3.5 py-1 text-xs font-bold uppercase tracking-wider vf-shimmer-gold">
                  Launching Soon
                </span>
              </>
            ) : (
              <>
                <span className="rounded-full bg-[#12382A] text-[#B99A56] px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
                  Ready-to-Brew Kadha
                </span>
                <span className="rounded-full border border-[var(--vf-border)] px-3.5 py-1 text-xs font-semibold">
                  {statusLabel(product.status)}
                </span>
              </>
            )}
            {product.launchDate && product.status !== 'available_for_sale' && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#B99A56]/40 px-3 py-1 text-xs font-semibold text-[#12382A] dark:text-[#F7F4EB]">
                <CalendarClock className="w-3.5 h-3.5 text-[#B99A56]" aria-hidden="true" />
                Target Launch: {formatDate(product.launchDate)}
              </span>
            )}
          </div>

          <div>
            <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold">{product.name}</h1>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#82977B] mt-1">{product.subtitle}</p>
            {product.positioning && (
              <p className="text-xs font-medium text-[#B99A56] mt-1">{product.positioning}</p>
            )}
          </div>

          <p className="text-sm sm:text-base text-[var(--vf-muted)] leading-relaxed">{product.longDescription}</p>

          {product.slug === 'vitafit-aarogya' && product.status === 'available_for_sale' && (
            <div className="rounded-2xl border border-[#B99A56]/40 bg-[#82977B]/10 p-4 text-xs leading-relaxed">
              <span className="font-bold text-[#12382A] dark:text-[#F7F4EB]">Flagship Launched Blend: </span>
              VitaFit Aarogya builds on our previous local selling experience in ready-to-brew herbal Kadha. Prices and stock are configurable in this local demonstration environment; real commercial sales remain subject to applicable safety and regulatory requirements.
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="vf-card p-3.5">
              <div className="text-[var(--vf-muted)]">Proposed Fill Weight</div>
              <div className="font-semibold text-sm mt-0.5">{product.pouchWeightGrams}g / pouch</div>
            </div>
            <div className="vf-card p-3.5">
              <div className="text-[var(--vf-muted)]">Prototype Brew Ref</div>
              <div className="font-semibold text-sm mt-0.5">
                {product.brewingWaterMl} ml • {product.brewingMinutesMin}–{product.brewingMinutesMax} min
              </div>
            </div>
            <div className="vf-card p-3.5 col-span-2 sm:col-span-1">
              <div className="text-[var(--vf-muted)]">Pouch Material</div>
              <div className="font-semibold text-sm mt-0.5">Cotton Muslin (Proposed)</div>
            </div>
          </div>

          {/* Pack Size Selector */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--vf-muted)]">
              Configurable Pack Sizes
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {product.variants.map((v) => {
                const selected = v.id === selectedVariant?.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`text-left rounded-2xl border p-3.5 transition ${
                      selected
                        ? 'border-[#B99A56] bg-[#12382A] text-[#F7F4EB]'
                        : 'border-[var(--vf-border)] bg-[var(--vf-surface)] hover:border-[#B99A56]'
                    }`}
                  >
                    <div className="font-semibold text-sm">{v.label}</div>
                    <div className={`text-xs mt-1 ${selected ? 'text-[#B99A56]' : 'text-[var(--vf-muted)]'}`}>
                      {v.isFounderApproved && v.pricePaise > 0
                        ? formatPaise(v.pricePaise)
                        : 'Price Pending Founder Approval'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Purchase or Waitlist Action */}
          {canPurchase && selectedVariant ? (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between text-xs text-[var(--vf-muted)]">
                <span>Selected SKU: {selectedVariant.sku}</span>
                <span>Available Demo Stock: {stockAvailable}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-full border border-[var(--vf-border)] bg-[var(--vf-surface)]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-3 hover:bg-[#82977B]/15 rounded-l-full"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="px-4 text-sm font-semibold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(stockAvailable, Math.min(20, q + 1)))}
                    aria-label="Increase quantity"
                    className="p-3 hover:bg-[#82977B]/15 rounded-r-full"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleAdd(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-3.5 text-sm font-bold hover:bg-[#0F261A] transition"
                >
                  <ShoppingBag className="w-4 h-4 text-[#B99A56]" aria-hidden="true" />
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={() => handleAdd(true)}
                  className="inline-flex items-center justify-center rounded-full bg-[#B99A56] text-[#0F261A] px-6 py-3.5 text-sm font-bold hover:bg-[#cbb070] transition"
                >
                  Buy Now (Demo)
                </button>
              </div>
              <p className="text-[11px] font-medium text-[var(--vf-muted)]">
                DEMONSTRATION — NO REAL PAYMENT. Orders placed locally connect directly with inventory &amp; order tracking.
              </p>
            </div>
          ) : (
            <div id="notify" className="rounded-2xl border border-[#B99A56]/50 bg-[#82977B]/12 p-5 space-y-3">
              {waitlistDone ? (
                <div className="flex flex-col sm:flex-row items-center gap-4 py-2">
                  <LeafMascotSvg mood="happy" className="w-16 h-16 shrink-0" />
                  <div className="space-y-1 text-center sm:text-left">
                    <h2 className="font-serif-editorial text-2xl font-semibold">You&apos;re on the Waitlist!</h2>
                    <p className="text-xs text-[var(--vf-muted)]">
                      We have saved your notification request for {product.name} locally.
                    </p>
                    <button
                      type="button"
                      onClick={() => setWaitlistDone(false)}
                      className="text-xs font-bold text-[#B99A56] hover:underline pt-1"
                    >
                      Register another email
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start gap-2.5">
                    <Bell className="w-5 h-5 text-[#B99A56] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <h2 className="font-serif-editorial text-2xl font-semibold">
                        {product.status === 'coming_soon'
                          ? 'Launching Soon — Join the Waitlist'
                          : product.status === 'available_for_sale'
                            ? 'Selected Pack Temporarily Unavailable'
                            : 'Purchasing Disabled — Development Stage'}
                      </h2>
                      <p className="text-xs text-[var(--vf-muted)] mt-1">
                        {product.status === 'coming_soon'
                          ? `${product.name} is an upcoming herbal wellness blend. Register below to be notified as soon as it becomes available.${
                              product.launchDate ? ` Target Launch: ${formatDate(product.launchDate)}.` : ''
                            }`
                          : product.status === 'available_for_sale'
                            ? isPreLaunch
                              ? 'Checkout is currently paused in Pre-Launch Mode. Leave your details to receive availability updates.'
                              : 'This pack size currently has 0 local demonstration stock or is pending founder pricing approval. Choose another pack size or register for alerts.'
                            : 'This formulation is currently in development. Register below to be notified once it becomes available.'}
                      </p>
                    </div>
                  </div>
                  <form onSubmit={handleNotifySubmit} className="grid sm:grid-cols-3 gap-2.5 pt-1">
                    <input
                      type="text"
                      value={notifyName}
                      onChange={(e) => setNotifyName(e.target.value)}
                      placeholder="Your Name"
                      aria-label="Your Name"
                      className="rounded-xl border border-[var(--vf-border)] bg-[var(--vf-surface)] px-3.5 py-2.5 text-xs"
                    />
                    <input
                      type="email"
                      required
                      value={notifyEmail}
                      onChange={(e) => setNotifyEmail(e.target.value)}
                      placeholder="Email Address *"
                      aria-label="Email Address"
                      className="rounded-xl border border-[var(--vf-border)] bg-[var(--vf-surface)] px-3.5 py-2.5 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={notifying}
                      className="rounded-xl bg-[#12382A] text-[#F7F4EB] px-4 py-2.5 text-xs font-bold hover:bg-[#0F261A] transition"
                    >
                      {notifying ? 'Saving...' : 'Notify Me'}
                    </button>
                  </form>
                </>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--vf-border)] px-4 py-2 text-xs font-semibold hover:border-[#B99A56]"
            >
              <Heart className={`w-4 h-4 ${wishlistIds.includes(product.id) ? 'fill-[#B99A56] text-[#B99A56]' : ''}`} aria-hidden="true" />
              {wishlistIds.includes(product.id) ? 'Saved in Wishlist' : 'Save to Wishlist'}
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(product.id)}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--vf-border)] px-4 py-2 text-xs font-semibold hover:border-[#B99A56]"
            >
              <Scale className="w-4 h-4 text-[#B99A56]" aria-hidden="true" />
              {compareIds.includes(product.id) ? 'Added to Compare' : 'Compare'}
            </button>
          </div>

          {/* Safety & Storage Notes */}
          <div className="rounded-2xl border border-amber-700/30 bg-amber-50/70 dark:bg-amber-950/25 p-4 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-300">
              <ShieldAlert className="w-4 h-4" aria-hidden="true" />
              Safety & Compliance Notice
            </div>
            <p className="leading-relaxed">{product.safetyNotes}</p>
            <p className="text-[var(--vf-muted)]"><strong>Storage:</strong> {product.storageNotes}</p>
          </div>
        </div>
      </div>

      {/* Interactive Ingredient Breakdown */}
      <section aria-labelledby="prod-ing-heading" className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#82977B]">REFERENCE COMPOSITION</span>
          <h2 id="prod-ing-heading" className="font-serif-editorial text-3xl sm:text-4xl font-semibold mt-1">
            Ingredients ({product.ingredients.length})
          </h2>
          <p className="text-xs text-[var(--vf-muted)] mt-1">
            Traditional uses and botanical literature only — not finalized commercial ratios or proven finished-product clinical benefits.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {product.ingredients.map((pi) => (
            <details key={pi.ingredient.id} className="vf-card p-4">
              <summary className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#B99A56]">
                    {pi.groupLabel}
                  </span>
                  <div className="font-serif-editorial text-xl font-semibold">
                    {String(pi.displayOrder).padStart(2, '0')} • {pi.ingredient.traditionalName}
                  </div>
                  <div className="text-xs italic text-[var(--vf-muted)]">{pi.ingredient.botanicalName || pi.ingredient.commonName}</div>
                </div>
              </summary>
              <div className="mt-3 pt-3 border-t border-[var(--vf-border)] text-xs space-y-1.5 text-[var(--vf-muted)]">
                <p><strong>Traditional Applications:</strong> {pi.ingredient.traditionalApplications}</p>
                <p><strong>Preparation Note:</strong> {pi.ingredient.preparationNotes}</p>
                <p><strong>Safety:</strong> {pi.ingredient.safetyConsiderations}</p>
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Customer Reviews */}
      <section aria-labelledby="prod-rev-heading" className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 id="prod-rev-heading" className="font-serif-editorial text-3xl font-semibold">
            Approved Reviews ({reviews.length})
          </h2>
          <Link to="/feedback" className="text-sm font-semibold text-[#B99A56] underline">
            Submit Feedback →
          </Link>
        </div>
        {reviews.length === 0 ? (
          <div className="vf-card p-6 text-sm text-[var(--vf-muted)]">
            No approved reviews for this product yet. Approved local feedback appears here after moderation.
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            {reviews.map((r) => (
              <div key={r.id} className="vf-card p-5 space-y-2">
                <StarDisplay rating={r.rating} />
                <p className="text-sm">“{r.comment}”</p>
                <div className="text-xs text-[var(--vf-muted)]">— {r.authorName}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related & Recently Viewed */}
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="space-y-4">
          <h2 id="related-heading" className="font-serif-editorial text-3xl font-semibold">Explore Other Variants</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {related.map((rel) => (
              <Link key={rel.id} to={`/products/${rel.slug}`} className="vf-card p-5 flex items-center gap-4 hover:border-[#B99A56]">
                <img
                  src={rel.images[0]?.url || '/images/original/item-inside-box.jpg'}
                  alt={rel.name}
                  className="w-20 h-20 rounded-xl object-cover"
                />
                <div>
                  <div className="text-xs font-bold text-[#B99A56] uppercase">{statusLabel(rel.status)}</div>
                  <div className="font-serif-editorial text-2xl font-semibold">{rel.name}</div>
                  <div className="text-xs text-[var(--vf-muted)] line-clamp-1">{rel.subtitle}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section aria-labelledby="recent-pdp-heading" className="space-y-4">
          <h2 id="recent-pdp-heading" className="font-serif-editorial text-2xl font-semibold">Recently Viewed</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {recent.map((rp) => (
              <Link key={rp.id} to={`/products/${rp.slug}`} className="vf-card p-4 text-sm font-medium hover:border-[#B99A56]">
                {rp.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section aria-labelledby="pdp-faq-heading" className="space-y-4">
          <h2 id="pdp-faq-heading" className="font-serif-editorial text-3xl font-semibold">Product Questions</h2>
          <AccordionList items={faqs} labelId="pdp-faq-heading" />
        </section>
      )}

      {/* Image Zoom Dialog */}
      <Dialog open={zoomOpen} onClose={() => setZoomOpen(false)} title={product.name} maxWidthClass="max-w-3xl">
        <img
          src={activeImage?.url || '/images/original/item-inside-box.jpg'}
          alt={activeImage?.altText || product.name}
          className="w-full max-h-[70vh] object-contain rounded-xl"
        />
        {activeImage?.caption && <p className="text-xs text-[var(--vf-muted)] mt-3">{activeImage.caption}</p>}
      </Dialog>
    </div>
  );
}
