import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  CalendarClock,
  Database,
  Download,
  Inbox,
  Leaf,
  MessageSquare,
  Package,
  Plus,
  Rocket,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiRequest } from '../../services/api';
import {
  exportRowsToCsv,
  formatDateTime,
  formatPaiseExact,
  statusLabel,
} from '../../utilities/format';
import type {
  EnquiryRecord,
  FeedbackRecord,
  Ingredient,
  JournalPost,
  OrderRecord,
  Product,
  ReviewRecord,
  WebsiteSetting,
} from '../../types';

type AdminTab =
  | 'overview'
  | 'products'
  | 'ingredients'
  | 'orders'
  | 'customers'
  | 'reviews'
  | 'enquiries'
  | 'coupons'
  | 'journal'
  | 'settings'
  | 'backups';

interface OverviewMetrics {
  totalProducts: number;
  totalOrders: number;
  demoRevenuePaise: number;
  pendingOrders: number;
  customersCount: number;
  totalInventoryUnits: number;
  waitlistCount: number;
  feedbackCount: number;
  approvedReviewsCount: number;
  averageApprovedRating: number;
  enquiriesCount: number;
}

interface BackupMeta {
  fileName: string;
  schemaVersion: string;
  createdAt: string;
  sizeBytes: number;
  createdBy?: string;
}

export function AdminDashboardPage() {
  const { user, authLoading, refreshCatalog, notify } = useApp();
  const [tab, setTab] = useState<AdminTab>('overview');

  const [metrics, setMetrics] = useState<OverviewMetrics | null>(null);
  const [auditLogs, setAuditLogs] = useState<Array<{ id: string; actorEmail: string; action: string; entityType: string; entityId?: string; createdAt: string }>>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [customers, setCustomers] = useState<Array<{ id: string; email: string; fullName: string; role: string; ordersCount: number; createdAt: string }>>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [waitlist, setWaitlist] = useState<Array<{ id: string; email: string; fullName?: string; city?: string; product?: { name: string } | null; createdAt: string }>>([]);
  const [coupons, setCoupons] = useState<Array<{ id: string; code: string; description: string; discountType: string; discountValue: number; isActive: boolean }>>([]);
  const [posts, setPosts] = useState<JournalPost[]>([]);
  const [backups, setBackups] = useState<BackupMeta[]>([]);
  const [settingsForm, setSettingsForm] = useState<WebsiteSetting | null>(null);

  // Quick forms
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDesc, setNewCouponDesc] = useState('');
  const [newCouponVal, setNewCouponVal] = useState(10);

  const [postTitle, setPostTitle] = useState('');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postCat, setPostCat] = useState('Traditional Kadha Culture');
  const [addingVariantForId, setAddingVariantForId] = useState<string | null>(null);
  const [newVariantPouchCount, setNewVariantPouchCount] = useState(15);
  const [newVariantPricePaise, setNewVariantPricePaise] = useState(39900);
  const [newVariantStockQty, setNewVariantStockQty] = useState(20);
  const [newVariantApproved, setNewVariantApproved] = useState(true);
  const [postStatus, setPostStatus] = useState<'draft' | 'published'>('published');
  const [postMd, setPostMd] = useState('');

  const [restoreConfirm, setRestoreConfirm] = useState(false);

  const loadAdminData = useCallback(async () => {
    try {
      const [ov, pr, ing, ord, cust, rev, fb, enq, wl, cp, jr, st, bk] = await Promise.all([
        apiRequest<{ metrics: OverviewMetrics; recentAuditLogs: typeof auditLogs }>('/admin/overview'),
        apiRequest<{ products: Product[] }>('/products?includeArchived=true'),
        apiRequest<{ ingredients: Ingredient[] }>('/ingredients'),
        apiRequest<{ orders: OrderRecord[] }>('/admin/orders'),
        apiRequest<{ customers: typeof customers }>('/admin/customers'),
        apiRequest<{ reviews: ReviewRecord[] }>('/admin/reviews'),
        apiRequest<{ feedback: FeedbackRecord[] }>('/admin/feedback'),
        apiRequest<{ enquiries: EnquiryRecord[] }>('/admin/enquiries'),
        apiRequest<{ waitlist: typeof waitlist }>('/admin/waitlist'),
        apiRequest<{ coupons: typeof coupons }>('/admin/coupons'),
        apiRequest<{ posts: JournalPost[] }>('/admin/journal'),
        apiRequest<{ settings: WebsiteSetting }>('/settings'),
        apiRequest<{ backups: BackupMeta[] }>('/admin/backups'),
      ]);
      setMetrics(ov.metrics);
      setAuditLogs(ov.recentAuditLogs);
      setProducts(pr.products);
      setIngredients(ing.ingredients);
      setOrders(ord.orders);
      setCustomers(cust.customers);
      setReviews(rev.reviews);
      setFeedbacks(fb.feedback);
      setEnquiries(enq.enquiries);
      setWaitlist(wl.waitlist);
      setCoupons(cp.coupons);
      setPosts(jr.posts);
      setSettingsForm(st.settings);
      setBackups(bk.backups);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to load admin workspace.', 'error');
    }
  }, [notify]);

  useEffect(() => {
    if (user?.role === 'admin') loadAdminData();
  }, [user, loadAdminData]);

  // Keyboard shortcuts for administrators (Alt+1..5)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      if (e.key === '1') setTab('overview');
      if (e.key === '2') setTab('products');
      if (e.key === '3') setTab('orders');
      if (e.key === '4') setTab('reviews');
      if (e.key === '5') setTab('backups');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (authLoading) return <div className="p-12 text-center text-sm">Verifying session...</div>;
  if (!user || user.role !== 'admin') return <Navigate to="/login" replace />;

  const updateProductStatus = async (productId: string, status: string) => {
    await apiRequest(`/admin/products/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await Promise.all([loadAdminData(), refreshCatalog()]);
    notify(`Updated product status to ${statusLabel(status)}.`, 'success');
  };

  const updateProductLaunchDate = async (productId: string, launchDate: string | null) => {
    await apiRequest(`/admin/products/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify({ launchDate }),
    });
    await Promise.all([loadAdminData(), refreshCatalog()]);
    notify(launchDate ? 'Launch date updated.' : 'Launch date cleared.', 'success');
  };

  const addProductVariant = async (productId: string, slug: string) => {
    const skuPrefix = slug.toUpperCase().replace(/[^A-Z0-9]+/g, '-');
    await apiRequest(`/admin/products/${productId}/variants`, {
      method: 'POST',
      body: JSON.stringify({
        sku: `${skuPrefix}-${newVariantPouchCount}-${Date.now().toString().slice(-4)}`,
        label: `${newVariantPouchCount} Pouches`,
        pouchCount: newVariantPouchCount,
        pricePaise: newVariantPricePaise,
        stockQuantity: newVariantStockQty,
        isFounderApproved: newVariantApproved,
      }),
    });
    setAddingVariantForId(null);
    await Promise.all([loadAdminData(), refreshCatalog()]);
    notify('Added pack size variant.', 'success');
  };

  const deactivateVariant = async (variantId: string) => {
    await apiRequest(`/admin/variants/${variantId}`, { method: 'DELETE' });
    await Promise.all([loadAdminData(), refreshCatalog()]);
    notify('Pack size deactivated.', 'success');
  };

  const uploadProductPhoto = async (productId: string, file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    fd.append('altText', 'Founder uploaded VitaFit product photograph');
    fd.append('isOriginalPhoto', 'true');
    await apiRequest(`/admin/products/${productId}/images`, { method: 'POST', body: fd });
    await Promise.all([loadAdminData(), refreshCatalog()]);
    notify('Uploaded product photograph to local storage.', 'success');
  };

  const updateVariantQuick = async (
    variantId: string,
    patch: { pricePaise?: number; stockQuantity?: number; isFounderApproved?: boolean }
  ) => {
    await apiRequest(`/admin/variants/${variantId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    await Promise.all([loadAdminData(), refreshCatalog()]);
    notify('Variant updated.', 'success');
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    await apiRequest(`/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note: `Admin updated status to ${status}` }),
    });
    await loadAdminData();
    notify(`Order updated to ${statusLabel(status)}.`, 'success');
  };

  const moderateReview = async (id: string, moderationStatus: 'approved' | 'rejected', adminResponse?: string) => {
    await apiRequest(`/admin/reviews/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ moderationStatus, adminResponse }),
    });
    await loadAdminData();
    notify(`Review ${moderationStatus}.`, 'success');
  };

  const replyFeedback = async (id: string, adminReply: string) => {
    await apiRequest(`/admin/feedback/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'resolved', adminReply }),
    });
    await loadAdminData();
    notify('Reply saved and customer notified in-app.', 'success');
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    await apiRequest('/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify(settingsForm),
    });
    await Promise.all([loadAdminData(), refreshCatalog()]);
    notify('Website settings & launch controls saved.', 'success');
  };

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/coupons', {
      method: 'POST',
      body: JSON.stringify({
        code: newCouponCode,
        description: newCouponDesc,
        discountType: 'percentage',
        discountValue: newCouponVal,
        isActive: true,
      }),
    });
    setNewCouponCode('');
    setNewCouponDesc('');
    await loadAdminData();
    notify('Coupon saved.', 'success');
  };

  const savePost = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/journal', {
      method: 'POST',
      body: JSON.stringify({
        title: postTitle,
        excerpt: postExcerpt,
        category: postCat,
        status: postStatus,
        contentMarkdown: postMd,
      }),
    });
    setPostTitle('');
    setPostExcerpt('');
    setPostMd('');
    await loadAdminData();
    notify('Journal post saved.', 'success');
  };

  const createBackup = async () => {
    const res = await apiRequest<{ backup: BackupMeta; backups: BackupMeta[] }>('/admin/backups', { method: 'POST' });
    setBackups(res.backups);
    notify(`Created SQLite backup: ${res.backup.fileName}`, 'success');
  };

  const restoreBackup = async (fileName: string) => {
    if (!restoreConfirm) {
      notify('Check the explicit restore confirmation checkbox first.', 'error');
      return;
    }
    await apiRequest('/admin/backups/restore', {
      method: 'POST',
      body: JSON.stringify({ fileName, confirmRestore: true }),
    });
    setRestoreConfirm(false);
    await loadAdminData();
    notify(`Restored ${fileName} (pre-restore snapshot created automatically).`, 'success');
  };

  const exportDataset = async (dataset: string) => {
    const res = await apiRequest<{ rows: Array<Record<string, unknown>> }>(`/admin/export/${dataset}`);
    exportRowsToCsv(`vitafit-${dataset}.csv`, res.rows);
    notify(`Exported ${dataset} CSV.`, 'success');
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview (Alt+1)', icon: BarChart3 },
    { id: 'products', label: 'Products & Stock (Alt+2)', icon: Package },
    { id: 'ingredients', label: 'Ingredients', icon: Leaf },
    { id: 'orders', label: 'Orders (Alt+3)', icon: ShoppingCart },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'reviews', label: 'Reviews & Feedback (Alt+4)', icon: MessageSquare },
    { id: 'enquiries', label: 'Enquiries & Waitlist', icon: Inbox },
    { id: 'coupons', label: 'Coupons', icon: Tag },
    { id: 'journal', label: 'Journal CMS', icon: BookOpen },
    { id: 'settings', label: 'Launch & Settings', icon: Settings },
    { id: 'backups', label: 'Backups & CSV (Alt+5)', icon: Database },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--vf-border)] pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#B99A56]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            ROLE-PROTECTED ADMIN CONSOLE
          </span>
          <h1 className="font-serif-editorial text-4xl font-semibold mt-1">VitaFit 3.0 Command Center</h1>
        </div>
        <Link to="/" className="rounded-full border border-[var(--vf-border)] px-4 py-2 text-xs font-semibold hover:border-[#B99A56]">
          View Storefront
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
              tab === t.id ? 'bg-[#12382A] text-[#F7F4EB]' : 'border border-[var(--vf-border)] hover:border-[#B99A56]'
            }`}
          >
            <t.icon className="w-3.5 h-3.5" aria-hidden="true" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && metrics && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Products', val: metrics.totalProducts },
              { label: 'Local Orders', val: metrics.totalOrders },
              { label: 'Demo Revenue (Simulated)', val: formatPaiseExact(metrics.demoRevenuePaise) },
              { label: 'Pending Orders', val: metrics.pendingOrders },
              { label: 'Customers', val: metrics.customersCount },
              { label: 'Inventory Units', val: metrics.totalInventoryUnits },
              { label: 'Waitlist Signups', val: metrics.waitlistCount },
              { label: 'Feedback / Approved Avg', val: `${metrics.feedbackCount} / ${metrics.averageApprovedRating || '—'}` },
            ].map((m) => (
              <div key={m.label} className="vf-card p-5">
                <div className="text-xs text-[var(--vf-muted)]">{m.label}</div>
                <div className="font-serif-editorial text-3xl font-bold mt-1">{m.val}</div>
              </div>
            ))}
          </div>

          <div className="vf-card p-6 space-y-3">
            <h2 className="font-serif-editorial text-2xl font-semibold">Recent Security & Admin Audit Logs</h2>
            <div className="space-y-2 text-xs">
              {auditLogs.length === 0 ? (
                <p className="text-[var(--vf-muted)]">No admin audit entries recorded yet.</p>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="flex flex-wrap justify-between border-b border-[var(--vf-border)] py-2">
                    <span><strong>{log.action}</strong> • {log.entityType} {log.entityId || ''}</span>
                    <span className="text-[var(--vf-muted)]">{log.actorEmail} • {formatDateTime(log.createdAt)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-6">
          {products.map((p) => (
            <div key={p.id} className="vf-card p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-[#B99A56] uppercase">{p.formulaCode}</span>
                  <h2 className="font-serif-editorial text-3xl font-semibold">{p.name}</h2>
                  <p className="text-xs text-[var(--vf-muted)]">{p.subtitle}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {(p.status === 'coming_soon' || p.status === 'development_stage') && (
                    <button
                      type="button"
                      onClick={() => updateProductStatus(p.id, 'available_for_sale')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 text-white px-3 py-2 text-xs font-bold hover:bg-emerald-800 transition"
                    >
                      <Rocket className="w-3.5 h-3.5" aria-hidden="true" />
                      Set Available Now
                    </button>
                  )}

                  <select
                    aria-label={`Status for ${p.name}`}
                    value={p.status}
                    onChange={(e) => updateProductStatus(p.id, e.target.value)}
                    className="rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-xs font-semibold"
                  >
                    <option value="coming_soon">Coming Soon</option>
                    <option value="available_for_sale">Available for Sale (Launched)</option>
                    <option value="out_of_stock">Out of Stock</option>
                    <option value="development_stage">Development Stage</option>
                    <option value="archived">Archived</option>
                  </select>

                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--vf-border)] bg-[var(--vf-surface)] px-3 py-1.5 text-xs">
                    <CalendarClock className="w-3.5 h-3.5 text-[#B99A56]" aria-hidden="true" />
                    <span className="text-[var(--vf-muted)]">Launch Date:</span>
                    <input
                      type="date"
                      aria-label={`Launch date for ${p.name}`}
                      value={p.launchDate ? p.launchDate.slice(0, 10) : ''}
                      onChange={(e) => updateProductLaunchDate(p.id, e.target.value || null)}
                      className="bg-transparent text-xs font-semibold outline-none"
                    />
                    {p.launchDate && (
                      <button
                        type="button"
                        onClick={() => updateProductLaunchDate(p.id, null)}
                        className="text-[11px] font-bold text-[#B99A56] hover:underline ml-1"
                      >
                        Clear
                      </button>
                    )}
                  </label>

                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#12382A] text-[#F7F4EB] px-3 py-2 text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#B99A56]" aria-hidden="true" />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadProductPhoto(p.id, f);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {p.variants.map((v) => (
                  <div key={v.id} className="rounded-xl border border-[var(--vf-border)] p-3.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-semibold">{v.label}</div>
                      {p.variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deactivateVariant(v.id)}
                          aria-label={`Deactivate ${v.label}`}
                          className="p-1 text-red-600 hover:bg-red-500/10 rounded"
                          title="Deactivate pack size"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <div className="text-[var(--vf-muted)]">SKU: {v.sku}</div>
                    <div className="flex items-center justify-between">
                      <span>Price (paise):</span>
                      <input
                        type="number"
                        defaultValue={v.pricePaise}
                        onBlur={(e) => updateVariantQuick(v.id, { pricePaise: Number(e.target.value) })}
                        className="w-24 rounded border border-[var(--vf-border)] px-2 py-1 text-right"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Stock:</span>
                      <input
                        type="number"
                        defaultValue={v.inventory?.stockQuantity ?? 0}
                        onBlur={(e) => updateVariantQuick(v.id, { stockQuantity: Number(e.target.value) })}
                        className="w-24 rounded border border-[var(--vf-border)] px-2 py-1 text-right"
                      />
                    </div>
                    <label className="flex items-center gap-2 pt-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={v.isFounderApproved}
                        onChange={(e) => updateVariantQuick(v.id, { isFounderApproved: e.target.checked })}
                      />
                      <span>Founder Approved</span>
                    </label>
                  </div>
                ))}

                {addingVariantForId === p.id ? (
                  <div className="rounded-xl border border-dashed border-[#B99A56] p-3.5 space-y-2 text-xs">
                    <div className="font-semibold text-[#B99A56]">New Pack Size</div>
                    <div className="flex items-center justify-between">
                      <span>Pouches:</span>
                      <input
                        type="number"
                        min={1}
                        value={newVariantPouchCount}
                        onChange={(e) => setNewVariantPouchCount(Number(e.target.value))}
                        className="w-20 rounded border border-[var(--vf-border)] px-2 py-1 text-right"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Price (paise):</span>
                      <input
                        type="number"
                        min={0}
                        value={newVariantPricePaise}
                        onChange={(e) => setNewVariantPricePaise(Number(e.target.value))}
                        className="w-20 rounded border border-[var(--vf-border)] px-2 py-1 text-right"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Stock:</span>
                      <input
                        type="number"
                        min={0}
                        value={newVariantStockQty}
                        onChange={(e) => setNewVariantStockQty(Number(e.target.value))}
                        className="w-20 rounded border border-[var(--vf-border)] px-2 py-1 text-right"
                      />
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newVariantApproved}
                        onChange={(e) => setNewVariantApproved(e.target.checked)}
                      />
                      <span>Founder Approved</span>
                    </label>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => addProductVariant(p.id, p.slug)}
                        className="flex-1 rounded-lg bg-[#12382A] text-[#F7F4EB] py-1.5 font-bold"
                      >
                        Save Pack
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddingVariantForId(null)}
                        className="px-2.5 rounded-lg border border-[var(--vf-border)]"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingVariantForId(p.id)}
                    className="rounded-xl border border-dashed border-[var(--vf-border)] hover:border-[#B99A56] p-4 flex flex-col items-center justify-center gap-1.5 text-xs font-semibold text-[var(--vf-muted)] hover:text-[#B99A56] transition min-h-[140px]"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Add Pack Size
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'ingredients' && (
        <div className="grid md:grid-cols-2 gap-4">
          {ingredients.map((ing) => (
            <div key={ing.id} className="vf-card p-5 space-y-2 text-xs">
              <div className="font-serif-editorial text-2xl font-semibold">{ing.traditionalName}</div>
              <div className="italic text-[var(--vf-muted)]">{ing.botanicalName || ing.commonName} • {ing.category}</div>
              <p className="text-[var(--vf-muted)]">{ing.safetyConsiderations}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="vf-card p-8 text-center text-sm text-[var(--vf-muted)]">No orders recorded in SQLite yet.</div>
          ) : (
            orders.map((o) => (
              <div key={o.id} className="vf-card p-5 space-y-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold">{o.orderNumber}</span>
                    <span className="ml-2 text-xs text-[var(--vf-muted)]">{o.customerName} ({o.customerEmail})</span>
                  </div>
                  <select
                    aria-label={`Order status for ${o.orderNumber}`}
                    value={o.status}
                    onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                    className="rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-1.5 text-xs font-semibold"
                  >
                    {[
                      'pending_payment',
                      'payment_failed',
                      'payment_confirmed',
                      'processing',
                      'packed',
                      'shipped',
                      'out_for_delivery',
                      'delivered',
                      'cancelled',
                      'refund_requested',
                      'refunded',
                    ].map((st) => (
                      <option key={st} value={st}>{statusLabel(st)}</option>
                    ))}
                  </select>
                </div>
                <div className="text-xs text-[var(--vf-muted)]">
                  Total (Simulated): {formatPaiseExact(o.totalPaise)} • {o.items.map((i) => `${i.productName} × ${i.quantity}`).join(', ')}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'customers' && (
        <div className="vf-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--vf-border)] text-left text-xs uppercase text-[var(--vf-muted)]">
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Orders</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--vf-border)]">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="p-4 font-medium">{c.fullName}</td>
                  <td className="p-4 text-xs">{c.email}</td>
                  <td className="p-4 text-xs">{c.role}</td>
                  <td className="p-4 text-xs">{c.ordersCount}</td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await apiRequest<{ recoveryCode: string }>(`/admin/customers/${c.id}/reset-recovery`, { method: 'POST' });
                        notify(`New offline recovery code for ${c.email}: ${res.recoveryCode}`, 'info');
                      }}
                      className="text-xs font-semibold text-[#B99A56] underline"
                    >
                      Generate Recovery Code
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h2 className="font-serif-editorial text-2xl font-semibold">Public Review Queue ({reviews.length})</h2>
            {reviews.map((r) => (
              <div key={r.id} className="vf-card p-4 space-y-2 text-xs">
                <div className="flex justify-between font-semibold">
                  <span>{r.authorName} ({r.rating}★)</span>
                  <span>{statusLabel(r.moderationStatus)}</span>
                </div>
                <p className="text-sm">{r.comment}</p>
                <div className="flex gap-2 pt-1">
                  <button type="button" onClick={() => moderateReview(r.id, 'approved', 'Thank you for your feedback!')} className="rounded-full bg-[#12382A] text-[#F7F4EB] px-3 py-1">
                    Approve
                  </button>
                  <button type="button" onClick={() => moderateReview(r.id, 'rejected')} className="rounded-full border border-red-500 text-red-600 px-3 py-1">
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-3">
            <h2 className="font-serif-editorial text-2xl font-semibold">All Feedback Submissions ({feedbacks.length})</h2>
            {feedbacks.map((f) => (
              <div key={f.id} className="vf-card p-4 space-y-2 text-xs">
                <div className="flex justify-between font-semibold">
                  <span>{f.authorName} • {f.category}</span>
                  <span>{statusLabel(f.status)}</span>
                </div>
                <p className="text-sm">{f.message}</p>
                <button
                  type="button"
                  onClick={() => replyFeedback(f.id, 'Thank you! Reviewed by the VitaFit team.')}
                  className="text-[#B99A56] font-semibold underline"
                >
                  Send Quick Team Reply
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h2 className="font-serif-editorial text-2xl font-semibold">Enquiries ({enquiries.length})</h2>
            {enquiries.map((e) => (
              <div key={e.id} className="vf-card p-4 space-y-1.5 text-xs">
                <div className="flex justify-between font-semibold">
                  <span>{e.name} ({e.enquiryType})</span>
                  <span>{statusLabel(e.status)}</span>
                </div>
                <div className="text-[var(--vf-muted)]">{e.email} • {e.organization || 'Individual'}</div>
                <p className="text-sm pt-1">{e.message}</p>
              </div>
            ))}
          </div>
          <div className="space-y-3">
            <h2 className="font-serif-editorial text-2xl font-semibold">Waitlist ({waitlist.length})</h2>
            {waitlist.map((w) => (
              <div key={w.id} className="vf-card p-4 text-xs flex justify-between">
                <div>
                  <div className="font-semibold">{w.email}</div>
                  <div className="text-[var(--vf-muted)]">{w.fullName || 'Subscriber'} • {w.product?.name || 'General'}</div>
                </div>
                <span className="text-[var(--vf-muted)]">{formatDateTime(w.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'coupons' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={createCoupon} className="lg:col-span-4 vf-card p-5 space-y-3">
            <h2 className="font-serif-editorial text-2xl font-semibold">Create Coupon</h2>
            <input type="text" required placeholder="Code (e.g. SAVE15)" value={newCouponCode} onChange={(e) => setNewCouponCode(e.target.value)} className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm uppercase" />
            <input type="text" required placeholder="Description" value={newCouponDesc} onChange={(e) => setNewCouponDesc(e.target.value)} className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
            <input type="number" min={1} max={90} value={newCouponVal} onChange={(e) => setNewCouponVal(Number(e.target.value))} className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
            <button type="submit" className="w-full rounded-full bg-[#12382A] text-[#F7F4EB] py-2.5 text-xs font-semibold">
              Save Coupon
            </button>
          </form>
          <div className="lg:col-span-8 space-y-3">
            {coupons.map((c) => (
              <div key={c.id} className="vf-card p-4 flex items-center justify-between text-xs">
                <div>
                  <div className="font-mono font-bold text-sm">{c.code}</div>
                  <div className="text-[var(--vf-muted)]">{c.description} ({c.discountValue}% off)</div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/admin/coupons/${c.id}`, { method: 'DELETE' });
                    loadAdminData();
                  }}
                  className="text-red-600 underline"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'journal' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={savePost} className="lg:col-span-5 vf-card p-5 space-y-3">
            <h2 className="font-serif-editorial text-2xl font-semibold">Create Journal Post</h2>
            <input type="text" required placeholder="Article Title" value={postTitle} onChange={(e) => setPostTitle(e.target.value)} className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
            <input type="text" required placeholder="Short Excerpt" value={postExcerpt} onChange={(e) => setPostExcerpt(e.target.value)} className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <select value={postCat} onChange={(e) => setPostCat(e.target.value)} className="rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-xs">
                <option>Traditional Kadha Culture</option>
                <option>Herbal Ingredient Education</option>
                <option>VitaFit's Journey</option>
                <option>Packaging Development</option>
                <option>Product Preparation Concepts</option>
                <option>Responsible Wellness</option>
              </select>
              <select value={postStatus} onChange={(e) => setPostStatus(e.target.value as 'draft' | 'published')} className="rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-xs">
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <textarea required rows={5} placeholder="Markdown content..." value={postMd} onChange={(e) => setPostMd(e.target.value)} className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm" />
            <button type="submit" className="w-full rounded-full bg-[#12382A] text-[#F7F4EB] py-2.5 text-xs font-semibold">
              Save Article
            </button>
          </form>
          <div className="lg:col-span-7 space-y-3">
            {posts.map((p) => (
              <div key={p.id} className="vf-card p-4 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-sm">{p.title}</div>
                  <div className="text-[var(--vf-muted)]">{p.category} • {p.status}</div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/admin/journal/${p.id}`, { method: 'DELETE' });
                    loadAdminData();
                  }}
                  className="text-red-600 underline shrink-0"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'settings' && settingsForm && (
        <form onSubmit={saveSettings} className="vf-card p-6 space-y-4 max-w-3xl">
          <h2 className="font-serif-editorial text-2xl font-semibold">Application Launch Mode & Website Content</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="st-mode" className="block text-xs font-semibold mb-1">Application Launch Mode</label>
              <select
                id="st-mode"
                value={settingsForm.appMode}
                onChange={(e) => setSettingsForm({ ...settingsForm, appMode: e.target.value })}
                className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2.5 text-sm"
              >
                <option value="local_demonstration">Local Demonstration Mode (Demo packs testable)</option>
                <option value="pre_launch">Pre-Launch Mode (Waitlist only, checkout locked)</option>
                <option value="future_production">Future Production Mode</option>
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsForm.checkoutEnabled}
                  onChange={(e) => setSettingsForm({ ...settingsForm, checkoutEnabled: e.target.checked })}
                />
                <span>Enable Local Checkout</span>
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="st-ann" className="block text-xs font-semibold mb-1">Announcement Bar Text</label>
            <input
              id="st-ann"
              type="text"
              value={settingsForm.announcementText}
              onChange={(e) => setSettingsForm({ ...settingsForm, announcementText: e.target.value })}
              className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="st-hero" className="block text-xs font-semibold mb-1">Hero Headline</label>
            <input
              id="st-hero"
              type="text"
              value={settingsForm.heroHeadline}
              onChange={(e) => setSettingsForm({ ...settingsForm, heroHeadline: e.target.value })}
              className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="st-email" className="block text-xs font-semibold mb-1">Official Contact Email</label>
              <input
                id="st-email"
                type="email"
                value={settingsForm.brandEmail}
                onChange={(e) => setSettingsForm({ ...settingsForm, brandEmail: e.target.value })}
                placeholder="Confirm before publishing"
                className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="st-wa" className="block text-xs font-semibold mb-1">Official Business WhatsApp</label>
              <input
                id="st-wa"
                type="text"
                value={settingsForm.brandWhatsapp}
                onChange={(e) => setSettingsForm({ ...settingsForm, brandWhatsapp: e.target.value })}
                placeholder="Optional"
                className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button type="submit" className="rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-3 text-sm font-semibold">
            Save Settings
          </button>
        </form>
      )}

      {tab === 'backups' && (
        <div className="space-y-6">
          <div className="vf-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif-editorial text-2xl font-semibold">SQLite Database Backup & Restore</h2>
                <p className="text-xs text-[var(--vf-muted)]">Stored locally inside `/backups` with schema version metadata.</p>
              </div>
              <button
                type="button"
                onClick={createBackup}
                className="rounded-full bg-[#12382A] text-[#F7F4EB] px-5 py-2.5 text-xs font-semibold"
              >
                Create SQLite Backup Now
              </button>
            </div>

            <label className="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
              <input type="checkbox" checked={restoreConfirm} onChange={(e) => setRestoreConfirm(e.target.checked)} />
              <span>I explicitly confirm restoring a backup will replace the active database (auto-snapshot taken first).</span>
            </label>

            <div className="space-y-2">
              {backups.length === 0 ? (
                <p className="text-xs text-[var(--vf-muted)]">No backups created yet.</p>
              ) : (
                backups.map((b) => (
                  <div key={b.fileName} className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--vf-border)] py-2.5 text-xs">
                    <div>
                      <span className="font-mono font-semibold">{b.fileName}</span>
                      <span className="ml-2 text-[var(--vf-muted)]">
                        Schema {b.schemaVersion} • {Math.round(b.sizeBytes / 1024)} KB • {formatDateTime(b.createdAt)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => restoreBackup(b.fileName)}
                      className="rounded-full border border-amber-700 text-amber-800 dark:text-amber-300 px-3 py-1 font-semibold"
                    >
                      Restore
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="vf-card p-6 space-y-3">
            <h2 className="font-serif-editorial text-2xl font-semibold">Export Business Records (CSV)</h2>
            <div className="flex flex-wrap gap-2.5">
              {['products', 'orders', 'customers', 'feedback', 'enquiries'].map((ds) => (
                <button
                  key={ds}
                  type="button"
                  onClick={() => exportDataset(ds)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--vf-border)] px-4 py-2 text-xs font-semibold hover:border-[#B99A56]"
                >
                  <Download className="w-3.5 h-3.5 text-[#B99A56]" aria-hidden="true" />
                  Export {ds}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
