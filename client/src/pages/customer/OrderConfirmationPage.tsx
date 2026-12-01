import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import type { OrderRecord } from '../../types';
import { formatPaiseExact, statusLabel } from '../../utilities/format';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const order = (location.state as { order?: OrderRecord } | null)?.order;

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
      <CheckCircle2 className="w-14 h-14 text-[#12382A] dark:text-[#B99A56] mx-auto" aria-hidden="true" />
      <span className="inline-block rounded-full bg-[#B99A56]/20 text-[#8A6D2D] px-4 py-1 text-xs font-bold uppercase tracking-wider">
        DEMONSTRATION — NO REAL PAYMENT
      </span>
      <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold">
        Demo Order Recorded
      </h1>
      <p className="text-sm text-[var(--vf-muted)]">
        Order Reference: <strong className="font-mono">{orderNumber}</strong>
      </p>

      {order && (
        <div className="vf-card p-6 text-left space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--vf-muted)]">Status</span>
            <span className="font-semibold">{statusLabel(order.status)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--vf-muted)]">Payment Method</span>
            <span>{statusLabel(order.paymentMethod)}</span>
          </div>
          <div className="flex justify-between font-bold border-t border-[var(--vf-border)] pt-2">
            <span>Demo Total</span>
            <span>{formatPaiseExact(order.totalPaise)}</span>
          </div>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        <Link
          to={`/track-order?orderNumber=${encodeURIComponent(orderNumber || '')}`}
          className="rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-3 text-sm font-semibold"
        >
          Track Simulated Order
        </Link>
        <Link to="/shop" className="rounded-full border border-[var(--vf-border)] px-6 py-3 text-sm font-semibold">
          Continue Browsing
        </Link>
      </div>
    </div>
  );
}
