import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Bell, Heart, LogOut, MapPin, MessageSquare, Package, Settings, User as UserIcon } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiRequest } from '../../services/api';
import type { Address, FeedbackRecord, NotificationItem, OrderRecord } from '../../types';
import { formatDate, formatPaiseExact, statusLabel } from '../../utilities/format';

type TabId = 'overview' | 'orders' | 'addresses' | 'wishlist' | 'feedback' | 'notifications' | 'settings';

export function AccountDashboardPage({ initialTab = 'overview' }: { initialTab?: TabId }) {
  const { user, authLoading, products, wishlistIds, toggleWishlist, logout, refreshSession, notify } = useApp();
  const [tab, setTab] = useState<TabId>(initialTab);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Profile & Address form states
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [marketingOptIn, setMarketingOptIn] = useState(Boolean(user?.marketingOptIn));
  const [orderUpdatesOptIn, setOrderUpdatesOptIn] = useState(user?.orderUpdatesOptIn ?? true);

  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrRecipient, setAddrRecipient] = useState(user?.fullName || '');
  const [addrPhone, setAddrPhone] = useState(user?.phone || '');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPin, setAddrPin] = useState('');

  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName);
    setPhone(user.phone || '');
    setMarketingOptIn(Boolean(user.marketingOptIn));
    setOrderUpdatesOptIn(user.orderUpdatesOptIn ?? true);

    Promise.all([
      apiRequest<{ orders: OrderRecord[] }>('/customer/orders'),
      apiRequest<{ addresses: Address[] }>('/customer/addresses'),
      apiRequest<{ feedback: FeedbackRecord[] }>('/customer/feedback'),
      apiRequest<{ notifications: NotificationItem[] }>('/customer/notifications'),
    ])
      .then(([o, a, f, n]) => {
        setOrders(o.orders);
        setAddresses(a.addresses);
        setFeedbacks(f.feedback);
        setNotifications(n.notifications);
      })
      .catch(() => {});
  }, [user]);

  if (authLoading) return <div className="p-12 text-center text-sm">Loading account...</div>;
  if (!user) return <Navigate to="/login" replace />;

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ fullName, phone, marketingOptIn, orderUpdatesOptIn }),
      });
      await refreshSession();
      notify('Profile updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const addAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ addresses: Address[] }>('/customer/addresses', {
        method: 'POST',
        body: JSON.stringify({
          label: addrLabel,
          recipientName: addrRecipient || user.fullName,
          phone: addrPhone || '0000000000',
          line1: addrLine1,
          city: addrCity,
          state: addrState,
          postalCode: addrPin,
          isDefault: addresses.length === 0,
        }),
      });
      setAddresses(res.addresses);
      setAddrLine1('');
      setAddrCity('');
      setAddrState('');
      setAddrPin('');
      notify('Address saved.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save address.', 'error');
    }
  };

  const deleteAddress = async (id: string) => {
    const res = await apiRequest<{ addresses: Address[] }>(`/customer/addresses/${id}`, { method: 'DELETE' });
    setAddresses(res.addresses);
  };

  const requestOrderAction = async (orderId: string, action: 'cancelled' | 'refund_requested') => {
    const res = await apiRequest<{ order: OrderRecord }>(`/customer/orders/${orderId}/request-action`, {
      method: 'POST',
      body: JSON.stringify({ action, reason: 'Requested from customer portal' }),
    });
    setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
    notify(`Order updated: ${statusLabel(action)}`, 'info');
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: curPwd, newPassword: newPwd }),
      });
      setCurPwd('');
      setNewPwd('');
      notify('Password updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to change password.', 'error');
    }
  };

  const requestDeletion = async () => {
    await apiRequest('/auth/request-deletion', { method: 'POST' });
    await refreshSession();
    notify('Account deletion request logged locally.', 'info');
  };

  const markRead = async (id: string) => {
    await apiRequest(`/customer/notifications/${id}/read`, { method: 'POST' });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const wishlistedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--vf-border)] pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#82977B]">CUSTOMER PORTAL</span>
          <h1 className="font-serif-editorial text-4xl font-semibold mt-1">Welcome, {user.fullName}</h1>
          <p className="text-xs text-[var(--vf-muted)]">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {user.role === 'admin' && (
            <Link to="/admin" className="rounded-full bg-[#B99A56] text-[#0F261A] px-4 py-2 text-xs font-bold">
              Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--vf-border)] px-4 py-2 text-xs font-semibold hover:border-red-500"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview', label: 'Overview', icon: UserIcon },
          { id: 'orders', label: `My Orders (${orders.length})`, icon: Package },
          { id: 'addresses', label: `My Addresses (${addresses.length})`, icon: MapPin },
          { id: 'wishlist', label: `Wishlist (${wishlistedProducts.length})`, icon: Heart },
          { id: 'feedback', label: `My Feedback (${feedbacks.length})`, icon: MessageSquare },
          { id: 'notifications', label: `Notifications (${notifications.filter((n) => !n.isRead).length})`, icon: Bell },
          { id: 'settings', label: 'Profile & Security', icon: Settings },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TabId)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
              tab === t.id ? 'bg-[#12382A] text-[#F7F4EB]' : 'border border-[var(--vf-border)]'
            }`}
          >
            <t.icon className="w-3.5 h-3.5" aria-hidden="true" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid sm:grid-cols-4 gap-4">
          <div className="vf-card p-5">
            <div className="text-xs text-[var(--vf-muted)]">Demonstration Orders</div>
            <div className="font-serif-editorial text-3xl font-bold mt-1">{orders.length}</div>
          </div>
          <div className="vf-card p-5">
            <div className="text-xs text-[var(--vf-muted)]">Saved Addresses</div>
            <div className="font-serif-editorial text-3xl font-bold mt-1">{addresses.length}</div>
          </div>
          <div className="vf-card p-5">
            <div className="text-xs text-[var(--vf-muted)]">Wishlist Items</div>
            <div className="font-serif-editorial text-3xl font-bold mt-1">{wishlistedProducts.length}</div>
          </div>
          <div className="vf-card p-5">
            <div className="text-xs text-[var(--vf-muted)]">Feedback Submitted</div>
            <div className="font-serif-editorial text-3xl font-bold mt-1">{feedbacks.length}</div>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="vf-card p-8 text-center text-sm text-[var(--vf-muted)]">
              No demonstration orders yet. <Link to="/shop" className="text-[#B99A56] underline">Explore Shop</Link>.
            </div>
          ) : (
            orders.map((o) => (
              <div key={o.id} className="vf-card p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold">{o.orderNumber}</span>
                    <span className="ml-2 text-xs text-[var(--vf-muted)]">{formatDate(o.createdAt)}</span>
                  </div>
                  <span className="rounded-full bg-[#12382A] text-[#B99A56] px-3 py-1 text-xs font-bold">
                    {statusLabel(o.status)}
                  </span>
                </div>
                <div className="text-xs text-[var(--vf-muted)]">
                  {o.items.map((i) => `${i.productName} (${i.variantLabel}) × ${i.quantity}`).join(', ')}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--vf-border)] text-xs">
                  <span className="font-semibold">Demo Total: {formatPaiseExact(o.totalPaise)}</span>
                  <div className="flex flex-wrap gap-2">
                    <Link to={`/track-order?orderNumber=${encodeURIComponent(o.orderNumber)}`} className="underline text-[#B99A56]">
                      Track Order
                    </Link>
                    {!['cancelled', 'refunded', 'refund_requested'].includes(o.status) && (
                      <>
                        <button
                          type="button"
                          onClick={() => requestOrderAction(o.id, 'cancelled')}
                          className="underline text-amber-700 dark:text-amber-300"
                        >
                          Cancel Order
                        </button>
                        <button
                          type="button"
                          onClick={() => requestOrderAction(o.id, 'refund_requested')}
                          className="underline text-[var(--vf-muted)]"
                        >
                          Request Simulated Refund
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={addAddress} className="lg:col-span-5 vf-card p-6 space-y-3">
            <h2 className="font-serif-editorial text-2xl font-semibold">Add Address</h2>
            <input type="text" required placeholder="Label (Home / Hostel)" value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
            <input type="text" required placeholder="Recipient Name" value={addrRecipient} onChange={(e) => setAddrRecipient(e.target.value)} className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
            <input type="tel" required placeholder="Phone" value={addrPhone} onChange={(e) => setAddrPhone(e.target.value)} className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
            <input type="text" required placeholder="Address Line 1" value={addrLine1} onChange={(e) => setAddrLine1(e.target.value)} className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
            <div className="grid grid-cols-3 gap-2">
              <input type="text" required placeholder="City" value={addrCity} onChange={(e) => setAddrCity(e.target.value)} className="rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
              <input type="text" required placeholder="State" value={addrState} onChange={(e) => setAddrState(e.target.value)} className="rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
              <input type="text" placeholder="PIN" value={addrPin} onChange={(e) => setAddrPin(e.target.value)} className="rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="w-full rounded-full bg-[#12382A] text-[#F7F4EB] py-2.5 text-sm font-semibold">
              Save Address
            </button>
          </form>
          <div className="lg:col-span-7 space-y-3">
            {addresses.map((a) => (
              <div key={a.id} className="vf-card p-5 flex items-start justify-between gap-3">
                <div className="text-sm">
                  <div className="font-semibold">{a.label} — {a.recipientName}</div>
                  <div className="text-xs text-[var(--vf-muted)]">{a.line1}, {a.city}, {a.state} {a.postalCode}</div>
                  <div className="text-xs text-[var(--vf-muted)]">{a.phone}</div>
                </div>
                <button type="button" onClick={() => deleteAddress(a.id)} className="text-xs text-red-600 underline">
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {wishlistedProducts.length === 0 ? (
            <p className="text-sm text-[var(--vf-muted)]">No saved items yet.</p>
          ) : (
            wishlistedProducts.map((p) => (
              <div key={p.id} className="vf-card p-5 space-y-3">
                <h3 className="font-serif-editorial text-2xl font-semibold">{p.name}</h3>
                <p className="text-xs text-[var(--vf-muted)]">{p.shortDescription}</p>
                <div className="flex justify-between items-center text-xs pt-2">
                  <Link to={`/products/${p.slug}`} className="font-semibold text-[#B99A56] underline">View Product</Link>
                  <button type="button" onClick={() => toggleWishlist(p.id)} className="text-red-600 underline">Remove</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'feedback' && (
        <div className="space-y-3">
          {feedbacks.map((f) => (
            <div key={f.id} className="vf-card p-5 space-y-2 text-sm">
              <div className="flex justify-between text-xs text-[var(--vf-muted)]">
                <span>{f.category}</span>
                <span>{statusLabel(f.status)} • {formatDate(f.createdAt)}</span>
              </div>
              <p>{f.message}</p>
              {f.adminReply && (
                <div className="rounded-xl bg-[#82977B]/12 p-3 text-xs">
                  <strong>Team Reply:</strong> {f.adminReply}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'notifications' && (
        <div className="space-y-3">
          {notifications.length === 0 ? (
            <p className="text-sm text-[var(--vf-muted)]">No notifications yet.</p>
          ) : (
            notifications.map((n) => (
              <div key={n.id} className={`vf-card p-4 flex items-center justify-between gap-4 ${!n.isRead ? 'border-[#B99A56]' : ''}`}>
                <div>
                  <div className="font-semibold text-sm">{n.title}</div>
                  <div className="text-xs text-[var(--vf-muted)]">{n.body}</div>
                </div>
                {!n.isRead && (
                  <button type="button" onClick={() => markRead(n.id)} className="text-xs font-semibold text-[#B99A56] underline shrink-0">
                    Mark read
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'settings' && (
        <div className="grid md:grid-cols-2 gap-6">
          <form onSubmit={saveProfile} className="vf-card p-6 space-y-4">
            <h2 className="font-serif-editorial text-2xl font-semibold">Profile & Notification Preferences</h2>
            <div>
              <label htmlFor="prof-name" className="block text-xs font-medium mb-1">Full Name</label>
              <input id="prof-name" type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="prof-phone" className="block text-xs font-medium mb-1">Phone</label>
              <input id="prof-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={orderUpdatesOptIn} onChange={(e) => setOrderUpdatesOptIn(e.target.checked)} className="accent-[#12382A]" />
              <span>In-app order & shipment updates</span>
            </label>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={marketingOptIn} onChange={(e) => setMarketingOptIn(e.target.checked)} className="accent-[#12382A]" />
              <span>Product launch announcements</span>
            </label>
            <button type="submit" className="rounded-full bg-[#12382A] text-[#F7F4EB] px-5 py-2.5 text-xs font-semibold">
              Save Preferences
            </button>
          </form>

          <div className="space-y-6">
            <form onSubmit={changePassword} className="vf-card p-6 space-y-3">
              <h2 className="font-serif-editorial text-2xl font-semibold">Change Password</h2>
              <input type="password" required placeholder="Current Password" value={curPwd} onChange={(e) => setCurPwd(e.target.value)} className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
              <input type="password" required minLength={8} placeholder="New Password (8+ chars)" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
              <button type="submit" className="rounded-full bg-[#12382A] text-[#F7F4EB] px-5 py-2.5 text-xs font-semibold">
                Update Password
              </button>
            </form>

            <div className="vf-card p-6 space-y-2 border-red-400/40">
              <h2 className="font-serif-editorial text-xl font-semibold text-red-700 dark:text-red-400">Account Deletion Request</h2>
              <p className="text-xs text-[var(--vf-muted)]">
                {user.deletionRequestedAt
                  ? `Deletion requested on ${formatDate(user.deletionRequestedAt)}.`
                  : 'Request account deletion review.'}
              </p>
              {!user.deletionRequestedAt && (
                <button type="button" onClick={requestDeletion} className="rounded-full border border-red-600 text-red-700 dark:text-red-400 px-4 py-2 text-xs font-semibold">
                  Request Account Deletion
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
