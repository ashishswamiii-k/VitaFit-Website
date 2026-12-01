import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Tag, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiRequest } from '../../services/api';
import { formatPaiseExact } from '../../utilities/format';
import { EmptyCartIllustration } from '../../illustrations/BotanicalArt';

export function CartPage() {
  const { cart, settings, updateCartQty, removeFromCart, notify } = useApp();
  const [couponCode, setCouponCode] = useState('');
  const [discountPaise, setDiscountPaise] = useState(0);
  const [appliedCode, setAppliedCode] = useState('');

  const subtotalPaise = cart.reduce((s, i) => s + i.unitPricePaise * i.quantity, 0);
  const netPaise = Math.max(0, subtotalPaise - discountPaise);
  const freeThreshold = settings?.freeShippingPaise ?? 49900;
  const shippingFee = netPaise === 0 || netPaise >= freeThreshold ? 0 : (settings?.shippingFeePaise ?? 4900);
  const taxPaise = Math.round((netPaise * (settings?.taxRateBps ?? 500)) / 10000);
  const totalPaise = netPaise + shippingFee + taxPaise;

  const applyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ valid: boolean; discountPaise: number; reason?: string }>('/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code: couponCode, subtotalPaise }),
      });
      if (!res.valid) {
        setDiscountPaise(0);
        setAppliedCode('');
        notify(res.reason || 'Coupon invalid.', 'error');
      } else {
        setDiscountPaise(res.discountPaise);
        setAppliedCode(couponCode.trim().toUpperCase());
        notify(`Applied ${couponCode.trim().toUpperCase()}!`, 'success');
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to validate coupon.', 'error');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <EmptyCartIllustration />
        <h1 className="font-serif-editorial text-4xl font-semibold">Your Cart Is Empty</h1>
        <p className="text-sm text-[var(--vf-muted)]">
          Visit the Shop to explore VitaFit Shwas and VitaFit Aarogya or test checkout with Demonstration Test Packs.
        </p>
        <Link to="/shop" className="inline-block rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-3 text-sm font-semibold">
          Explore Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold">Shopping Cart</h1>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => (
            <div key={item.variantId} className="vf-card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={item.imageUrl || '/images/original/item-inside-box.jpg'}
                  alt={item.productName}
                  className="w-20 h-20 rounded-xl object-cover border border-[var(--vf-border)]"
                />
                <div>
                  <Link to={`/products/${item.productSlug}`} className="font-serif-editorial text-2xl font-semibold hover:underline">
                    {item.productName}
                  </Link>
                  <p className="text-xs text-[var(--vf-muted)]">{item.variantLabel} • {formatPaiseExact(item.unitPricePaise)} each</p>
                  {item.isDemoRecord && (
                    <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#B99A56]/20 text-[#8A6D2D]">
                      Demonstration Test Record
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 self-end sm:self-center">
                <div className="inline-flex items-center rounded-full border border-[var(--vf-border)]">
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.variantId, item.quantity - 1)}
                    aria-label="Decrease quantity"
                    className="p-2"
                  >
                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span className="px-3 text-sm font-semibold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.variantId, item.quantity + 1)}
                    aria-label="Increase quantity"
                    className="p-2"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="font-semibold text-sm w-20 text-right">
                  {formatPaiseExact(item.unitPricePaise * item.quantity)}
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.variantId)}
                  aria-label="Remove item"
                  className="p-2 text-[var(--vf-muted)] hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4 vf-card p-6 space-y-5">
          <h2 className="font-serif-editorial text-2xl font-semibold">Order Summary</h2>

          <form onSubmit={applyCoupon} className="flex gap-2">
            <label htmlFor="cart-coupon" className="vf-visually-hidden">Coupon code</label>
            <input
              id="cart-coupon"
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Coupon (e.g. VITAFITDEMO10)"
              className="flex-1 rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-xs uppercase"
            />
            <button type="submit" className="rounded-xl bg-[#12382A] text-[#F7F4EB] px-3.5 py-2 text-xs font-semibold">
              <Tag className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />
              Apply
            </button>
          </form>

          <dl className="space-y-2 text-sm border-t border-[var(--vf-border)] pt-4">
            <div className="flex justify-between">
              <dt className="text-[var(--vf-muted)]">Subtotal</dt>
              <dd>{formatPaiseExact(subtotalPaise)}</dd>
            </div>
            {discountPaise > 0 && (
              <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                <dt>Discount ({appliedCode})</dt>
                <dd>-{formatPaiseExact(discountPaise)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-[var(--vf-muted)]">Simulated Shipping</dt>
              <dd>{shippingFee === 0 ? 'Free' : formatPaiseExact(shippingFee)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--vf-muted)]">Estimated Tax (5%)</dt>
              <dd>{formatPaiseExact(taxPaise)}</dd>
            </div>
            <div className="flex justify-between text-base font-bold pt-2 border-t border-[var(--vf-border)]">
              <dt>Estimated Total</dt>
              <dd>{formatPaiseExact(totalPaise)}</dd>
            </div>
          </dl>

          <Link
            to={`/checkout${appliedCode ? `?coupon=${encodeURIComponent(appliedCode)}` : ''}`}
            className="block text-center rounded-full bg-[#B99A56] text-[#0F261A] py-3.5 text-sm font-bold hover:bg-[#cbb070] transition"
          >
            Proceed to Checkout
          </Link>
        </aside>
      </div>
    </div>
  );
}
