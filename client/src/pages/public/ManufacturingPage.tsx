import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, FileWarning } from 'lucide-react';

const PROPOSED_WORKFLOW = [
  { step: '01', title: 'Supplier Qualification', detail: 'Verify species, plant part, lot traceability, and supplier documentation.' },
  { step: '02', title: 'Ingredient Authentication', detail: 'Confirm botanical identity; never procure by common name alone.' },
  { step: '03', title: 'Cleaning & Sorting', detail: 'Quarantine rejected lots; remove foreign matter under clean conditions.' },
  { step: '04', title: 'Controlled Grinding', detail: 'Mill coarse roots, barks, and spices to controlled particle size.' },
  { step: '05', title: 'Sieving', detail: 'Standardize particle distribution for clean muslin retention and infusion.' },
  { step: '06', title: 'Accurate Weighing', detail: 'Target 5g proposed fill weight per batch record once finalized.' },
  { step: '07', title: 'Uniform Blending', detail: 'Blend according to approved batch records for pouch-to-pouch consistency.' },
  { step: '08', title: 'Pouch Filling', detail: 'Fill proposed untreated, unbleached food-contact-grade cotton muslin.' },
  { step: '09', title: 'Sealing / Stitching', detail: 'Food-contact-suitable stitching or sealing — strictly no ordinary glue.' },
  { step: '10', title: 'Quality Assessment', detail: 'Verify fill mass, seal integrity, moisture, microbes, heavy metals & aflatoxins.' },
  { step: '11', title: 'Packaging & Release', detail: 'Batch-code, store, and release strictly against approved specifications.' },
];

const QUALITY_PILLARS = [
  'Botanical identity & accepted taxon verification',
  'Correct medicinal plant parts (root vs fruit vs bark)',
  'Ingredient purity & absence of adulterants',
  'Contaminant testing (microbial, heavy metals, pesticides, aflatoxins)',
  'Moisture control & microbial stability',
  'Blend uniformity & fill-mass consistency',
  'Pouch integrity & zero fiber shedding in hot water',
  'Food-contact packaging suitability documentation',
  'Evidence-based stability & shelf-life assessment',
];

export function ManufacturingPage() {
  const prefersReduced = useReducedMotion();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-16">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">PROPOSED PRODUCTION PLAN</span>
        <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold">
          Proposed Manufacturing & Pouch Engineering
        </h1>
        <p className="text-sm text-[var(--vf-muted)] leading-relaxed">
          Clearly identified as a <strong>proposed manufacturing workflow</strong> — not yet a validated or certified commercial production line. Original prototype photographs below document our early physical muslin pouches.
        </p>
      </div>

      {/* Original Prototype Photographs */}
      <div className="grid md:grid-cols-2 gap-6">
        <figure className="vf-card overflow-hidden">
          <img
            src="/images/original/item-inside-box.jpg"
            alt="Original stitched cotton muslin VitaFit pouches"
            className="w-full h-80 object-cover"
          />
          <figcaption className="p-5 text-xs text-[var(--vf-muted)]">
            <strong>Original Muslin Pouch Prototypes:</strong> Real prototype photograph showing stitched cotton pouches. Food-contact material certification and hot-water fibre-shedding checks remain required before commercial use.
          </figcaption>
        </figure>

        <figure className="vf-card overflow-hidden">
          <img
            src="/images/original/box-after-opening.jpg"
            alt="Historical prototype box opened showing early insert card"
            className="w-full h-80 object-cover"
          />
          <figcaption className="p-5 text-xs text-[var(--vf-muted)] flex items-start gap-2">
            <FileWarning className="w-4 h-4 text-[#B99A56] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Historical Label Reference:</strong> The card inside the early box lists 150 ml, 2–3 minutes, 1 pouch/day, and 18-month shelf life. Per our compliance policy, these are historical prototype records — not approved commercial labels or claims.
            </span>
          </figcaption>
        </figure>
      </div>

      {/* Animated 11-Step Proposed Workflow */}
      <section aria-labelledby="workflow-heading" className="space-y-6">
        <h2 id="workflow-heading" className="font-serif-editorial text-3xl sm:text-4xl font-semibold">
          11-Step Proposed Production Sequence
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PROPOSED_WORKFLOW.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.04 }}
              className="vf-card p-5 space-y-2"
            >
              <div className="text-xs font-bold uppercase tracking-widest text-[#B99A56]">Step {item.step}</div>
              <h3 className="font-serif-editorial text-2xl font-semibold">{item.title}</h3>
              <p className="text-xs text-[var(--vf-muted)] leading-relaxed">{item.detail}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Quality Considerations */}
      <section aria-labelledby="qc-heading" className="vf-card p-8 space-y-5">
        <h2 id="qc-heading" className="font-serif-editorial text-3xl font-semibold">
          9 Pre-Commercialization Quality Considerations
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
          {QUALITY_PILLARS.map((item) => (
            <div key={item} className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--vf-ivory-elevated)] border border-[var(--vf-border)]">
              <CheckCircle2 className="w-4 h-4 text-[#12382A] dark:text-[#B99A56] shrink-0 mt-0.5" aria-hidden="true" />
              <span className="text-xs">{item}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
