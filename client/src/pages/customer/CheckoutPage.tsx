import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiRequest } from '../../services/api';
import { formatPaiseExact } from '../../utilities/format';
import type { OrderRecord } from '../../types';

export function CheckoutPage() {
  const { cart, user, settings, clearCart, notify } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [step, setStep] = useState<'details' | 'simulator'>('details');
  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [couponCode, setCouponCode] = useState(searchParams.get('coupon') || '');
  const [paymentMethod, setPaymentMethod] = useState<'simulated_upi' | 'simulated_card' | 'simulated_cod'>('simulated_upi');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null);
  const [simError, setSimError] = useState<string | null>(null);

  const idempotencyKey = useMemo(() => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, []);
  const subtotalPaise = cart.reduce((s, i) => s + i.unitPricePaise * i.quantity, 0);

  if (settings?.appMode === 'pre_launch' || !settings?.checkoutEnabled) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-[#B99A56] mx-auto" aria-hidden="true" />
        <h1 className="font-serif-editorial text-4xl font-semibold">Checkout Disabled in Pre-Launch Mode</h1>
        <p className="text-sm text-[var(--vf-muted)]">
          Purchasing is currently disabled while products are in Pre-Launch status.
        </p>
        <Link to="/shop" className="inline-block rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-3 text-sm font-semibold">
          Back to Shop
        </Link>
      </div>
    );
  }

  if (cart.length === 0 && !createdOrder) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif-editorial text-4xl font-semibold">No Items in Cart</h1>
        <Link to="/shop" className="inline-block rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-3 text-sm font-semibold">
          Browse Shop
        </Link>
      </div>
    );
  }

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSimError(null);
    try {
      const res = await apiRequest<{ order: OrderRecord }>('/checkout', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress: {
            label: 'Delivery',
            recipientName: customerName,
            phone: customerPhone,
            line1,
            city,
            state: stateName,
            postalCode,
            country: 'India',
          },
          items: cart.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
          couponCode: couponCode.trim() || undefined,
          paymentMethod,
          notes,
          idempotencyKey,
        }),
      });
      setCreatedOrder(res.order);
      if (paymentMethod === 'simulated_cod') {
        clearCart();
        navigate(`/order-confirmation/${res.order.orderNumber}`, { state: { order: res.order } });
      } else {
        setStep('simulator');
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Checkout failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSimulateOutcome = async (outcome: 'success' | 'failure' | 'cancelled') => {
    if (!createdOrder) return;
    setSubmitting(true);
    try {
      const res = await apiRequest<{ order: OrderRecord }>('/payments/simulate', {
        method: 'POST',
        body: JSON.stringify({
          orderId: createdOrder.id,
          outcome,
          failureReason: outcome === 'failure' ? 'Simulated test failure triggered by user' : undefined,
        }),
      });
      setCreatedOrder(res.order);
      if (outcome === 'success') {
        clearCart();
        notify('Simulated payment confirmed!', 'success');
        navigate(`/order-confirmation/${res.order.orderNumber}`, { state: { order: res.order } });
      } else if (outcome === 'failure') {
        setSimError('Simulated payment failed. You can retry payment or cancel below.');
        notify('Simulated payment failure recorded.', 'error');
      } else {
        clearCart();
        notify('Simulated order cancelled and demo stock restored.', 'info');
        navigate('/shop');
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Simulation failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {/* Mandatory Demo Banner */}
      <div className="rounded-2xl border border-[#B99A56] bg-[#12382A] text-[#F7F4EB] px-5 py-4 flex items-center gap-3">
        <AlertTriangle className="w-5 h-5 text-[#B99A56] shrink-0" aria-hidden="true" />
        <div className="text-xs sm:text-sm">
          <strong>DEMONSTRATION — NO REAL PAYMENT:</strong> Simulated checkout only. Do not enter real bank, card, or UPI PIN credentials.
        </div>
      </div>

      {/* Progress Tracker */}
      <nav aria-label="Checkout progress">
        <ol className="flex items-center gap-4 text-xs font-semibold">
          <li className={step === 'details' ? 'text-[#B99A56]' : 'text-[var(--vf-muted)]'}>
            1. Details & Address
          </li>
          <span>→</span>
          <li className={step === 'simulator' ? 'text-[#B99A56]' : 'text-[var(--vf-muted)]'}>
            2. Local Payment Simulator
          </li>
          <span>→</span>
          <li className="text-[var(--vf-muted)]">3. Confirmation</li>
        </ol>
      </nav>

      {step === 'details' ? (
        <form onSubmit={handleCreateOrder} className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 vf-card p-6 space-y-5">
            <h1 className="font-serif-editorial text-3xl font-semibold">Delivery & Payment Method</h1>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="chk-name" className="block text-sm font-medium mb-1">Full Name *</label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="chk-email" className="block text-sm font-medium mb-1">Email *</label>
                <input
                  id="chk-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="chk-phone" className="block text-sm font-medium mb-1">Phone *</label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="chk-coupon" className="block text-sm font-medium mb-1">Coupon Code (optional)</label>
                <input
                  id="chk-coupon"
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="VITAFITDEMO10"
                  className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm uppercase"
                />
              </div>
            </div>

            <div>
              <label htmlFor="chk-line1" className="block text-sm font-medium mb-1">Street Address (Demo) *</label>
              <input
                id="chk-line1"
                type="text"
                required
                autoComplete="street-address"
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="chk-city" className="block text-sm font-medium mb-1">City *</label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="chk-state" className="block text-sm font-medium mb-1">State *</label>
                <input
                  id="chk-state"
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="chk-pin" className="block text-sm font-medium mb-1">Postal Code</label>
                <input
                  id="chk-pin"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <fieldset className="space-y-2 pt-2">
              <legend className="text-sm font-semibold mb-1">Simulated Payment Method (No Real Charge)</legend>
              {[
                { id: 'simulated_upi', label: 'Simulated UPI (Demonstration)' },
                { id: 'simulated_card', label: 'Simulated Debit / Credit Card (No card details collected)' },
                { id: 'simulated_cod', label: 'Simulated Cash on Delivery' },
              ].map((opt) => (
                <label key={opt.id} className="flex items-center gap-2.5 rounded-xl border border-[var(--vf-border)] p-3 text-sm cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === opt.id}
                    onChange={() => setPaymentMethod(opt.id as typeof paymentMethod)}
                    className="accent-[#12382A]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </fieldset>

            <div>
              <label htmlFor="chk-notes" className="block text-sm font-medium mb-1">Order Notes</label>
              <textarea
                id="chk-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <aside className="lg:col-span-5 vf-card p-6 space-y-4">
            <h2 className="font-serif-editorial text-2xl font-semibold">Items ({cart.length})</h2>
            <ul className="space-y-2.5 text-sm border-b border-[var(--vf-border)] pb-4">
              {cart.map((item) => (
                <li key={item.variantId} className="flex justify-between gap-2">
                  <span>{item.productName} ({item.variantLabel}) × {item.quantity}</span>
                  <span className="font-semibold">{formatPaiseExact(item.unitPricePaise * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--vf-muted)]">Items Subtotal</span>
              <span className="font-semibold">{formatPaiseExact(subtotalPaise)}</span>
            </div>
            <p className="text-xs text-[var(--vf-muted)]">
              Final discount, shipping, and 5% tax are calculated strictly on the local Express backend when creating your order.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#B99A56] text-[#0F261A] py-3.5 text-sm font-bold hover:bg-[#cbb070] transition"
            >
              {submitting ? 'Creating Order...' : 'Continue to Payment Simulator'}
            </button>
          </aside>
        </form>
      ) : (
        createdOrder && (
          <div className="max-w-xl mx-auto vf-card p-8 space-y-6 text-center">
            <span className="inline-block rounded-full bg-[#B99A56]/20 text-[#8A6D2D] px-4 py-1 text-xs font-bold uppercase tracking-wider">
              DEMONSTRATION — NO REAL PAYMENT
            </span>
            <h1 className="font-serif-editorial text-4xl font-semibold">Local Payment Simulator</h1>
            <p className="text-sm text-[var(--vf-muted)]">
              Order <strong>{createdOrder.orderNumber}</strong> • Total calculated by backend:{' '}
              <strong>{formatPaiseExact(createdOrder.totalPaise)}</strong>
            </p>

            {simError && (
              <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-300 dark:border-red-800 p-3 text-xs text-red-700 dark:text-red-300">
                {simError}
              </div>
            )}

            <div className="grid gap-3 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSimulateOutcome('success')}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#12382A] text-[#F7F4EB] py-3.5 text-sm font-bold hover:bg-[#0F261A]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#B99A56]" aria-hidden="true" />
                Simulate Payment Success
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSimulateOutcome('failure')}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-amber-600 text-amber-700 dark:text-amber-300 py-3 text-sm font-semibold"
              >
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                Simulate Payment Failure (Test Retry)
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSimulateOutcome('cancelled')}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--vf-border)] py-3 text-sm font-medium text-[var(--vf-muted)]"
              >
                <XCircle className="w-4 h-4" aria-hidden="true" />
                Simulate Cancelled Payment (Restore Stock)
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}
