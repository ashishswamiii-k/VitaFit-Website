import React, { useEffect, useState } from 'react';
import { ImagePlus, Search } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useApp } from '../../context/AppContext';
import type { ReviewRecord } from '../../types';
import { StarDisplay, StarRatingInput } from '../../components/ui/StarRating';
import { LeafMascotSvg } from '../../illustrations/BotanicalArt';
import { formatDate } from '../../utilities/format';

const CATEGORIES = [
  'Product concept',
  'Website design',
  'Packaging',
  'Preparation concept',
  'General suggestions',
  'Complaints',
  'Product experience',
  'Delivery experience',
];

export function FeedbackPage() {
  const { products, user, notify } = useApp();
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [searchQ, setSearchQ] = useState('');
  const [catFilter, setCatFilter] = useState('all');

  const [productId, setProductId] = useState('');
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState('Product concept');
  const [authorName, setAuthorName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [message, setMessage] = useState('');
  const [isPublicConsent, setIsPublicConsent] = useState(true);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    apiRequest<{ reviews: ReviewRecord[] }>('/reviews')
      .then((res) => setReviews(res.reviews))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      if (productId) formData.append('productId', productId);
      formData.append('rating', String(rating));
      formData.append('category', category);
      formData.append('authorName', authorName);
      if (email) formData.append('email', email);
      formData.append('message', message);
      formData.append('isPublicConsent', String(isPublicConsent));
      formData.append('isAnonymous', String(isAnonymous));
      if (file) formData.append('attachment', file);

      const res = await apiRequest<{ message: string }>('/feedback', {
        method: 'POST',
        body: formData,
      });
      setSubmitted(true);
      setMessage('');
      setFile(null);
      notify(res.message, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to submit feedback.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredReviews = reviews.filter((r) => {
    if (catFilter !== 'all' && r.category !== catFilter) return false;
    if (!searchQ.trim()) return true;
    const q = searchQ.toLowerCase();
    return r.comment.toLowerCase().includes(q) || r.authorName.toLowerCase().includes(q);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="max-w-3xl space-y-2">
        <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">LOCAL FEEDBACK & REVIEWS</span>
        <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold">
          Customer & Concept Feedback
        </h1>
        <p className="text-sm text-[var(--vf-muted)]">
          Share feedback on the VitaFit product concept, pouch design, or website experience. Public display requires explicit consent and moderation approval. We do not publish fake testimonials or encourage consumption of unvalidated prototypes.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-10 items-start">
        {/* Submission Form */}
        <div className="lg:col-span-5 vf-card p-6 sm:p-8">
          {submitted ? (
            <div className="text-center py-6 space-y-4">
              <LeafMascotSvg mood="happy" className="w-24 h-24 mx-auto" />
              <h2 className="font-serif-editorial text-3xl font-semibold">Feedback Recorded</h2>
              <p className="text-sm text-[var(--vf-muted)]">
                Your entry has been recorded. If you selected public display, it will appear once approved by our team.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-2.5 text-sm font-semibold"
              >
                Submit Another Entry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-serif-editorial text-2xl font-semibold">Submit Feedback</h2>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Rating</label>
                <StarRatingInput value={rating} onChange={setRating} />
              </div>

              <div>
                <label htmlFor="fb-cat" className="block text-sm font-medium mb-1">Category *</label>
                <select
                  id="fb-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="fb-prod" className="block text-sm font-medium mb-1">Related Product (optional)</label>
                <select
                  id="fb-prod"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
                >
                  <option value="">General / Website</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="fb-name" className="block text-sm font-medium mb-1">Name (optional)</label>
                  <input
                    id="fb-name"
                    type="text"
                    value={authorName}
                    disabled={isAnonymous}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm disabled:opacity-50"
                  />
                </div>
                <div>
                  <label htmlFor="fb-email" className="block text-sm font-medium mb-1">Email (optional)</label>
                  <input
                    id="fb-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="For follow-up"
                    className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="fb-msg" className="block text-sm font-medium mb-1">Your Feedback *</label>
                <textarea
                  id="fb-msg"
                  required
                  minLength={5}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share constructive feedback..."
                  className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="fb-file" className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer text-[#12382A] dark:text-[#B99A56]">
                  <ImagePlus className="w-4 h-4" aria-hidden="true" />
                  <span>{file ? `Attached: ${file.name}` : 'Attach local image (JPG/PNG/WebP, max 3 MB)'}</span>
                </label>
                <input
                  id="fb-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="block mt-1.5 text-xs"
                />
              </div>

              <div className="space-y-2 pt-1 text-xs">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="mt-0.5 accent-[#12382A]"
                  />
                  <span>Submit anonymously</span>
                </label>
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublicConsent}
                    onChange={(e) => setIsPublicConsent(e.target.checked)}
                    className="mt-0.5 accent-[#12382A]"
                  />
                  <span>Allow public display after administrator moderation</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#12382A] text-[#F7F4EB] py-3 text-sm font-semibold hover:bg-[#0F261A] transition"
              >
                {submitting ? 'Saving...' : 'Submit Feedback'}
              </button>
            </form>
          )}
        </div>

        {/* Approved Public Reviews */}
        <div className="lg:col-span-7 space-y-5">
          <div className="vf-card p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--vf-muted)]" aria-hidden="true" />
              <label htmlFor="rev-search" className="vf-visually-hidden">Search approved reviews</label>
              <input
                id="rev-search"
                type="search"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search approved feedback..."
                className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] pl-9 pr-3 py-2 text-sm"
              />
            </div>
            <select
              aria-label="Filter feedback category"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-xs"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {filteredReviews.length === 0 ? (
            <div className="vf-card p-10 text-center space-y-3">
              <LeafMascotSvg mood="curious" className="w-20 h-20 mx-auto" />
              <h3 className="font-serif-editorial text-2xl font-semibold">No Approved Public Entries Yet</h3>
              <p className="text-sm text-[var(--vf-muted)] max-w-md mx-auto">
                We only display genuine, moderated feedback from real visitors. Be the first to share your thoughts using the form.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReviews.map((rev) => (
                <article key={rev.id} className="vf-card p-6 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StarDisplay rating={rev.rating} />
                    <span className="text-xs text-[var(--vf-muted)]">
                      {rev.category} • {formatDate(rev.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed">“{rev.comment}”</p>
                  <div className="text-xs text-[var(--vf-muted)] flex items-center justify-between">
                    <span>— {rev.authorName}</span>
                    {rev.product?.name && <span>{rev.product.name}</span>}
                  </div>
                  {rev.adminResponse && (
                    <div className="rounded-xl bg-[#82977B]/12 p-3 text-xs">
                      <strong>Admin Response:</strong> {rev.adminResponse}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
