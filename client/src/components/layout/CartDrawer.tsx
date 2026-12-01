import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { formatPaiseExact } from '../../utilities/format';
import { EmptyCartIllustration } from '../../illustrations/BotanicalArt';

export function CartDrawer() {
  const { cart, cartDrawerOpen, setCartDrawerOpen, updateCartQty, removeFromCart, settings } = useApp();

  const subtotalPaise = cart.reduce((s, item) => s + item.unitPricePaise * item.quantity, 0);
  const freeThreshold = settings?.freeShippingPaise ?? 49900;

  return (
    <AnimatePresence>
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-[150] flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart drawer">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartDrawerOpen(false)}
            className="fixed inset-0 bg-[#0F261A]/55 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-[var(--vf-surface)] text-[var(--vf-charcoal)] shadow-2xl border-l border-[var(--vf-border)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--vf-border)] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#B99A56]" aria-hidden="true" />
                <h2 className="font-serif-editorial text-2xl font-semibold">Your Cart</h2>
              </div>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                aria-label="Close cart drawer"
                className="p-2 rounded-full hover:bg-[#82977B]/15"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-8">
                  <EmptyCartIllustration />
                  <p className="font-serif-editorial text-2xl font-semibold mt-2">Your cart is empty</p>
                  <p className="text-sm text-[var(--vf-muted)] mt-1 max-w-xs mx-auto">
                    Explore VitaFit Shwas and VitaFit Aarogya ready-to-brew herbal Kadha concepts.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setCartDrawerOpen(false)}
                    className="mt-5 inline-flex items-center justify-center rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-2.5 text-sm font-medium hover:bg-[#0F261A] transition"
                  >
                    Browse Shop
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.variantId}
                    className="flex gap-3.5 rounded-2xl border border-[var(--vf-border)] p-3.5 bg-[var(--vf-ivory-elevated)]"
                  >
                    <img
                      src={item.imageUrl || '/images/original/item-inside-box.jpg'}
                      alt={item.productName}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[var(--vf-border)]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            to={`/products/${item.productSlug}`}
                            onClick={() => setCartDrawerOpen(false)}
                            className="font-semibold text-sm hover:underline line-clamp-1"
                          >
                            {item.productName}
                          </Link>
                          <p className="text-xs text-[var(--vf-muted)]">{item.variantLabel}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.variantId)}
                          aria-label={`Remove ${item.productName}`}
                          className="text-[var(--vf-muted)] hover:text-red-600 p-1"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                      {item.isDemoRecord && (
                        <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#B99A56]/20 text-[#8A6D2D]">
                          Demo Test Record
                        </span>
                      )}
                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center rounded-full border border-[var(--vf-border)] bg-[var(--vf-surface)]">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.variantId, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 hover:bg-[#82977B]/15 rounded-l-full"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.variantId, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 hover:bg-[#82977B]/15 rounded-r-full"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold">
                          {formatPaiseExact(item.unitPricePaise * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-[var(--vf-border)] p-6 space-y-3 bg-[var(--vf-ivory-elevated)]">
                <div className="text-xs text-[var(--vf-muted)]">
                  {subtotalPaise >= freeThreshold
                    ? '✓ Eligible for free simulated shipping'
                    : `Add ${formatPaiseExact(freeThreshold - subtotalPaise)} more for free simulated shipping`}
                </div>
                <div className="flex justify-between text-base font-semibold">
                  <span>Subtotal</span>
                  <span>{formatPaiseExact(subtotalPaise)}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <Link
                    to="/cart"
                    onClick={() => setCartDrawerOpen(false)}
                    className="text-center rounded-full border border-[#12382A] px-4 py-2.5 text-sm font-semibold hover:bg-[#12382A]/5 transition"
                  >
                    View Cart
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setCartDrawerOpen(false)}
                    className="text-center rounded-full bg-[#12382A] text-[#F7F4EB] px-4 py-2.5 text-sm font-semibold hover:bg-[#0F261A] transition"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
