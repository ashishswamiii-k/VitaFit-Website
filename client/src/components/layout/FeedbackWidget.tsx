import React, { useState } from 'react';
import { MessageSquareHeart } from 'lucide-react';
import { Dialog } from '../ui/Dialog';
import { StarRatingInput } from '../ui/StarRating';
import { apiRequest } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { LeafMascotSvg } from '../../illustrations/BotanicalArt';

export function FeedbackWidget() {
  const { notify } = useApp();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState('Website design');
  const [message, setMessage] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [isPublicConsent, setIsPublicConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/feedback', {
        method: 'POST',
        body: JSON.stringify({
          rating,
          category,
          message,
          authorName,
          isPublicConsent,
          isAnonymous: !authorName.trim(),
        }),
      });
      setSubmitted(true);
      notify('Thank you! Your feedback has been submitted.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to submit feedback.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSubmitted(false);
          setOpen(true);
        }}
        className="fixed bottom-5 right-5 z-[110] inline-flex items-center gap-2 rounded-full bg-[#B99A56] text-[#0F261A] px-4 py-2.5 text-xs font-bold shadow-xl hover:bg-[#cbb070] transition"
        aria-label="Open local feedback widget"
      >
        <MessageSquareHeart className="w-4 h-4" aria-hidden="true" />
        <span className="hidden sm:inline">Feedback</span>
      </button>

      <Dialog open={open} onClose={() => setOpen(false)} title="Share Concept or Website Feedback">
        {submitted ? (
          <div className="text-center py-6 space-y-3">
            <LeafMascotSvg mood="happy" className="w-20 h-20 mx-auto" />
            <h2 className="font-serif-editorial text-2xl font-semibold">Thank You!</h2>
            <p className="text-sm text-[var(--vf-muted)]">
              Your feedback has been received. Publicly consented entries appear only after team review.
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-2.5 text-sm font-semibold"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Rating</label>
              <StarRatingInput value={rating} onChange={setRating} />
            </div>
            <div>
              <label htmlFor="wf-cat" className="block text-sm font-medium mb-1">Category</label>
              <select
                id="wf-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
              >
                <option value="Website design">Website design</option>
                <option value="Product concept">Product concept</option>
                <option value="Packaging">Packaging</option>
                <option value="Preparation concept">Preparation concept</option>
                <option value="General feedback">General feedback</option>
                <option value="Suggestions">Suggestions</option>
              </select>
            </div>
            <div>
              <label htmlFor="wf-name" className="block text-sm font-medium mb-1">Your Name (optional)</label>
              <input
                id="wf-name"
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Leave blank to post anonymously"
                className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="wf-msg" className="block text-sm font-medium mb-1">Feedback *</label>
              <textarea
                id="wf-msg"
                required
                minLength={5}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share thoughts on the layout, preparation demo, or product concepts..."
                className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <label className="flex items-start gap-2.5 text-xs text-[var(--vf-muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={isPublicConsent}
                onChange={(e) => setIsPublicConsent(e.target.checked)}
                className="mt-0.5 accent-[#12382A]"
              />
              <span>I consent to displaying this feedback publicly if approved by an administrator.</span>
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#12382A] text-[#F7F4EB] py-3 text-sm font-semibold hover:bg-[#0F261A] transition disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        )}
      </Dialog>
    </>
  );
}
