
type PolicyKind = 'privacy' | 'terms' | 'shipping' | 'refund';

const POLICIES: Record<PolicyKind, { title: string; sections: Array<{ h: string; p: string }> }> = {
  privacy: {
    title: 'Privacy Policy',
    sections: [
      {
        h: '1. Data Storage & Privacy',
        p: 'Account profiles, saved addresses, feedback, waitlist registrations, and order records are stored securely for platform operation. Personal information is not shared with unauthorized third parties.',
      },
      {
        h: '2. Password Security & Account Deletion',
        p: 'Passwords and recovery codes are protected with strong cryptographic hashing. Signed-in customers may request account deletion from Account Settings.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    sections: [
      {
        h: '1. Product Development Status',
        p: 'VitaFit Shwas and VitaFit Aarogya are traditional herbal beverage concepts currently in development stage. Demonstration checkout orders use simulated payment steps labeled "DEMONSTRATION — NO REAL PAYMENT".',
      },
      {
        h: '2. Responsible Wellness Notice',
        p: 'Information on this website is educational and historical. VitaFit products are not intended to diagnose, treat, cure, or prevent any disease.',
      },
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    sections: [
      {
        h: '1. Commercial Shipping Pending Launch',
        p: 'Physical shipping is not active while formulations remain in Development Stage. Commercial dispatch timelines and courier partners will be published prior to retail launch.',
      },
    ],
  },
  refund: {
    title: 'Cancellation & Refund Policy',
    sections: [
      {
        h: '1. Order Cancellation & Refund Requests',
        p: 'Customers can request cancellations or refunds directly from My Orders in their account portal in accordance with order eligibility.',
      },
    ],
  },
};

export function PolicyPage({ kind }: { kind: PolicyKind }) {
  const doc = POLICIES[kind];
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold">{doc.title}</h1>
      <div className="space-y-6">
        {doc.sections.map((s) => (
          <section key={s.h} className="vf-card p-6 space-y-2">
            <h2 className="font-serif-editorial text-2xl font-semibold">{s.h}</h2>
            <p className="text-sm text-[var(--vf-muted)] leading-relaxed">{s.p}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
