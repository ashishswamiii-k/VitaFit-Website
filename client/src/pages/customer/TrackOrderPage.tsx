import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useApp } from '../../context/AppContext';
import type { OrderRecord } from '../../types';
import { formatDateTime, formatPaiseExact, statusLabel } from '../../utilities/format';

export function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const { user, notify } = useApp();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('orderNumber') || '');
  const [email, setEmail] = useState(user?.email || '');
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [searching, setSearching] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearching(true);
    try {
      const res = await apiRequest<{ order: OrderRecord }>(
        `/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(email)}`
      );
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      notify(err instanceof Error ? err.message : 'Order not found.', 'error');
    } finally {
      setSearching(false);
    }
  };

  const timeline: Array<{ status: string; note: string; timestamp: string }> = (() => {
    try {
      return order?.shipment?.timelineJson ? JSON.parse(order.shipment.timelineJson) : [];
    } catch {
      return [];
    }
  })();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">ORDER STATUS</span>
        <h1 className="font-serif-editorial text-4xl font-semibold">Track Your Order</h1>
        <p className="text-xs text-[var(--vf-muted)]">
          Simulated shipment timeline for demonstration orders — not connected to a live courier service.
        </p>
      </div>

      <form onSubmit={handleTrack} className="vf-card p-6 grid sm:grid-cols-3 gap-3 items-end">
        <div>
          <label htmlFor="trk-num" className="block text-xs font-semibold mb-1">Order Number</label>
          <input
            id="trk-num"
            type="text"
            required
            placeholder="VF-SIM-2026-..."
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2.5 text-sm font-mono"
          />
        </div>
        <div>
          <label htmlFor="trk-email" className="block text-xs font-semibold mb-1">Order Email</label>
          <input
            id="trk-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2.5 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={searching}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#12382A] text-[#F7F4EB] px-5 py-2.5 text-sm font-semibold"
        >
          <PackageSearch className="w-4 h-4 text-[#B99A56]" aria-hidden="true" />
          {searching ? 'Checking...' : 'Track'}
        </button>
      </form>

      {order && (
        <div className="vf-card p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--vf-border)] pb-4">
            <div>
              <div className="font-mono font-bold text-lg">{order.orderNumber}</div>
              <div className="text-xs text-[var(--vf-muted)]">
                Simulated Total: {formatPaiseExact(order.totalPaise)} • {statusLabel(order.status)}
              </div>
            </div>
            <span className="rounded-full bg-[#B99A56]/20 text-[#8A6D2D] px-3 py-1 text-xs font-bold">
              SIMULATED SHIPMENT
            </span>
          </div>

          <ol className="space-y-4 border-l-2 border-[#B99A56]/50 pl-5">
            {timeline.map((ev, i) => (
              <li key={`${ev.timestamp}-${i}`} className="relative">
                <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-[#B99A56]" aria-hidden="true" />
                <div className="text-sm font-semibold">{statusLabel(ev.status)}</div>
                <div className="text-xs text-[var(--vf-muted)]">{ev.note}</div>
                <div className="text-[11px] text-[var(--vf-muted)] mt-0.5">{formatDateTime(ev.timestamp)}</div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
