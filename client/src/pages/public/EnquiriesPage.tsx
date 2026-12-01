import React, { useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useApp } from '../../context/AppContext';

type EnquiryMode = 'general' | 'support' | 'bulk' | 'retailer' | 'distributor' | 'partnership' | 'investor_mentor';

export function EnquiriesPage({ defaultType = 'general' }: { defaultType?: EnquiryMode }) {
  const { settings, user, notify } = useApp();
  const [enquiryType, setEnquiryType] = useState<EnquiryMode>(defaultType);
  const [name, setName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [city, setCity] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<string | null>(null);

  const titles: Record<EnquiryMode, string> = {
    general: 'Contact & General Enquiries',
    support: 'Customer Support Desk',
    bulk: 'Bulk Purchase Interest',
    retailer: 'Retailer Enquiries',
    distributor: 'Distributor Enquiries',
    partnership: 'Business Partnership Enquiries',
    investor_mentor: 'Investor & Mentor Enquiries',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/enquiries', {
        method: 'POST',
        body: JSON.stringify({ enquiryType, name, email, phone, organization, city, message }),
      });
      setReceipt('Your enquiry has been recorded by the VitaFit team.');
      setMessage('');
      notify('Enquiry submitted successfully.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save enquiry.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-12 gap-10 items-start">
      <div className="lg:col-span-5 space-y-5">
        <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">VITAFIT DESK</span>
        <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold">{titles[enquiryType]}</h1>
        <p className="text-sm text-[var(--vf-muted)] leading-relaxed">
          Reach out for general questions, retail or distribution interest, bulk enquiries, partnerships, or mentorship.
        </p>

        {(settings?.brandEmail || settings?.brandWhatsapp) && (
          <div className="vf-card p-5 space-y-2.5 text-xs">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-[#B99A56] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                {settings?.brandEmail && (
                  <p><strong>Official Contact Email:</strong> {settings.brandEmail}</p>
                )}
                {settings?.brandWhatsapp && (
                  <p className="mt-1"><strong>Business WhatsApp:</strong> {settings.brandWhatsapp}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-7 vf-card p-6 sm:p-8">
        {receipt ? (
          <div className="text-center py-8 space-y-4">
            <CheckCircle2 className="w-12 h-12 text-[#12382A] dark:text-[#B99A56] mx-auto" aria-hidden="true" />
            <h2 className="font-serif-editorial text-3xl font-semibold">Enquiry Received</h2>
            <p className="text-sm text-[var(--vf-muted)]">{receipt}</p>
            <button
              type="button"
              onClick={() => setReceipt(null)}
              className="rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-2.5 text-sm font-semibold"
            >
              Submit Another Enquiry
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="enq-type" className="block text-sm font-medium mb-1">Enquiry Type</label>
              <select
                id="enq-type"
                value={enquiryType}
                onChange={(e) => setEnquiryType(e.target.value as EnquiryMode)}
                className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
              >
                <option value="general">General Enquiry</option>
                <option value="support">Customer Support</option>
                <option value="retailer">Retailer Enquiry</option>
                <option value="distributor">Distributor Enquiry</option>
                <option value="bulk">Bulk Purchase Interest</option>
                <option value="partnership">Business Partnership</option>
                <option value="investor_mentor">Investor / Mentor</option>
              </select>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="enq-name" className="block text-sm font-medium mb-1">Full Name *</label>
                <input
                  id="enq-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="enq-email" className="block text-sm font-medium mb-1">Email Address *</label>
                <input
                  id="enq-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="enq-phone" className="block text-sm font-medium mb-1">Phone</label>
                <input
                  id="enq-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="enq-org" className="block text-sm font-medium mb-1">Organization</label>
                <input
                  id="enq-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="enq-city" className="block text-sm font-medium mb-1">City</label>
                <input
                  id="enq-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="enq-msg" className="block text-sm font-medium mb-1">Message *</label>
              <textarea
                id="enq-msg"
                required
                minLength={10}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your interest or question..."
                className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#12382A] text-[#F7F4EB] py-3 text-sm font-semibold hover:bg-[#0F261A] transition"
            >
              {submitting ? 'Submitting...' : 'Submit Enquiry'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
