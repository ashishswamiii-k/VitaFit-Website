import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  FlaskConical,
  Heart,
  Leaf,
  PackageCheck,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiRequest } from '../../services/api';
import type { FaqEntry, Ingredient, ReviewRecord } from '../../types';
import { EditorialReveal, MagneticButton, TiltFrame } from '../../animations/MotionPrimitives';
import { StackedPanel, StackedScrollGroup } from '../../animations/StackedScrollGroup';
import { BotanicalLineLeaf, FloatingBotanicalBackdrop, LeafMascotSvg } from '../../illustrations/BotanicalArt';
import { InteractiveBrewing } from '../../components/InteractiveBrewing';
import { AccordionList } from '../../components/ui/Accordion';
import { Dialog } from '../../components/ui/Dialog';
import { StarDisplay } from '../../components/ui/StarRating';
import { formatDate, formatPaise, statusLabel } from '../../utilities/format';

gsap.registerPlugin(ScrollTrigger);

const MANUFACTURING_STEPS = [
  'Supplier qualification',
  'Ingredient authentication',
  'Cleaning & sorting',
  'Controlled grinding',
  'Sieving',
  'Accurate weighing',
  'Uniform blending',
  'Pouch filling',
  'Sealing',
  'Quality assessment',
  'Packaging',
];

export function HomePage() {
  const { products, settings, wishlistIds, toggleWishlist, notify } = useApp();
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [activeIngTab, setActiveIngTab] = useState<'vitafit-aarogya' | 'vitafit-shwas'>('vitafit-aarogya');
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistSubmitting, setWaitlistSubmitting] = useState(false);

  // Shwas Notify Me modal state on Homepage
  const [notifyModalOpen, setNotifyModalOpen] = useState(false);
  const [notifyName, setNotifyName] = useState('');
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifyCity, setNotifyCity] = useState('');
  const [notifySuccess, setNotifySuccess] = useState(false);
  const [notifyLoading, setNotifyLoading] = useState(false);

  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([
      apiRequest<{ ingredients: Ingredient[] }>('/ingredients'),
      apiRequest<{ reviews: ReviewRecord[] }>('/reviews'),
    ])
      .then(([ingRes, revRes]) => {
        setIngredients(ingRes.ingredients);
        setReviews(revRes.reviews);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !timelineRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.vf-journey-node', {
        opacity: 0,
        y: 26,
        stagger: 0.14,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: timelineRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, timelineRef);
    return () => ctx.revert();
  }, []);

  const conceptProducts = useMemo(() => products.filter((p) => !p.isDemoRecord), [products]);
  const shwas = conceptProducts.find((p) => p.slug === 'vitafit-shwas');
  const aarogya = conceptProducts.find((p) => p.slug === 'vitafit-aarogya');

  const activeIngredients = useMemo(
    () =>
      ingredients.filter((ing) =>
        ing.products?.some((link) => link.product.slug === activeIngTab)
      ),
    [ingredients, activeIngTab]
  );

  const faqs: FaqEntry[] = useMemo(() => {
    try {
      return settings?.faqJson ? (JSON.parse(settings.faqJson) as FaqEntry[]) : [];
    } catch {
      return [];
    }
  }, [settings?.faqJson]);

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWaitlistSubmitting(true);
    try {
      await apiRequest('/waitlist', {
        method: 'POST',
        body: JSON.stringify({ email: waitlistEmail, interestType: 'launch_notify' }),
      });
      setWaitlistEmail('');
      notify('Registered on the launch waitlist!', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to register.', 'error');
    } finally {
      setWaitlistSubmitting(false);
    }
  };

  const handleShwasNotifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shwas) return;
    setNotifyLoading(true);
    try {
      await apiRequest('/waitlist', {
        method: 'POST',
        body: JSON.stringify({
          email: notifyEmail,
          fullName: notifyName,
          city: notifyCity,
          productId: shwas.id,
          interestType: 'shwas_launch_notify',
        }),
      });
      setNotifySuccess(true);
      setNotifyEmail('');
      setNotifyName('');
      setNotifyCity('');
      notify('Registered for VitaFit Shwas launch updates!', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to register.', 'error');
    } finally {
      setNotifyLoading(false);
    }
  };

  return (
    <StackedScrollGroup>
      {/* SECTION 1: CINEMATIC HERO */}
      <StackedPanel index={0} surfaceClass="bg-[#0F261A]" shadow={false}>
      <section className="relative overflow-hidden bg-[#0F261A] text-[#F7F4EB] pt-14 pb-20 lg:py-24">
        <FloatingBotanicalBackdrop />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-12 items-center relative z-10">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-3 rounded-full border border-[#B99A56]/40 bg-[#12382A]/90 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#B99A56]">
              <span>EST. 2023 • IN EVERY SIP!</span>
              <span className="h-1 w-1 rounded-full bg-[#B99A56]" aria-hidden="true" />
              <span>READY-TO-BREW HERBAL KADHA</span>
            </div>

            <h1 className="font-serif-editorial text-5xl sm:text-6xl lg:text-[4.25rem] font-semibold leading-[1.06] tracking-tight">
              {settings?.heroHeadline || 'Traditional Kadha. Reimagined for Today.'}
            </h1>

            <p className="text-base sm:text-lg text-[#F7F4EB]/82 max-w-xl leading-relaxed">
              {settings?.heroSubheadline ||
                'Discover a more convenient approach to traditional herbal wellness, thoughtfully designed for modern lifestyles.'}
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link to="/shop">
                <MagneticButton className="inline-flex items-center gap-2 rounded-full bg-[#B99A56] text-[#0F261A] px-7 py-3.5 text-sm font-bold hover:bg-[#cbb070] shadow-lg">
                  Explore Our Products
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </MagneticButton>
              </Link>
              <Link
                to="/our-story"
                className="inline-flex items-center gap-2 rounded-full border border-[#F7F4EB]/30 px-7 py-3.5 text-sm font-semibold text-[#F7F4EB] hover:bg-white/10 transition"
              >
                Discover Our Story
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/12 max-w-lg text-xs">
              <div>
                <div className="font-serif-editorial text-2xl text-[#B99A56] font-semibold">5g</div>
                <div className="text-[#F7F4EB]/70">Proposed muslin pouch</div>
              </div>
              <div>
                <div className="font-serif-editorial text-2xl text-[#B99A56] font-semibold">2 Variants</div>
                <div className="text-[#F7F4EB]/70">Shwas & Aarogya concepts</div>
              </div>
              <div>
                <div className="font-serif-editorial text-2xl text-[#B99A56] font-semibold">Est. 2023</div>
                <div className="text-[#F7F4EB]/70">Student-founded in India</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <TiltFrame className="relative rounded-3xl border border-[#B99A56]/40 bg-[#12382A] p-4 sm:p-5 shadow-2xl">
              <img
                src="/images/original/item-inside-box-2.jpg"
                alt="Original VitaFit prototype box, stitched cotton muslin pouches, and early insert card"
                className="w-full h-[360px] sm:h-[430px] object-cover rounded-2xl"
              />
              <div className="mt-4 flex items-center justify-between gap-4 px-1">
                <div className="flex items-center gap-3">
                  <img
                    src="/images/original/vitafit-logo.jpg"
                    alt="Original VitaFit circular seal"
                    className="w-11 h-11 rounded-full object-cover border border-[#B99A56]"
                  />
                  <div>
                    <div className="text-xs font-semibold text-[#B99A56] uppercase tracking-wider">
                      Original Physical Prototype
                    </div>
                    <div className="text-xs text-[#F7F4EB]/80">
                      Authentic cotton muslin pouch & early box photograph
                    </div>
                  </div>
                </div>
                <span className="rounded-full bg-[#0F261A] border border-[#B99A56]/40 px-3 py-1 text-[11px] font-semibold text-[#B99A56]">
                  Development Stage
                </span>
              </div>
            </TiltFrame>
          </div>
        </div>
      </section>
      </StackedPanel>

      {/* SECTION 2: PRODUCT COLLECTION (AAROGYA LAUNCHED FIRST + SHWAS LAUNCHING SOON) */}
      <StackedPanel index={1} surfaceClass="bg-[var(--vf-ivory)]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20" aria-labelledby="collection-heading">
        <EditorialReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">
              LAUNCHED & UPCOMING FORMULATIONS
            </span>
            <h2 id="collection-heading" className="font-serif-editorial text-4xl sm:text-5xl font-semibold mt-2">
              The VitaFit Collection
            </h2>
          </div>
          <p className="text-sm text-[var(--vf-muted)] max-w-md">
            <strong>VitaFit Aarogya</strong> is our flagship launched product with previous local selling experience. <strong>VitaFit Shwas</strong> is launching soon.
          </p>
        </EditorialReveal>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Primary Visibility: VitaFit Aarogya — Launched Product (Warm Ivory, Sage & Gold) */}
          {aarogya && (() => {
            const firstApproved = aarogya.variants.find((v) => v.isFounderApproved && v.pricePaise > 0);
            const isLaunched = aarogya.status === 'available_for_sale';
            return (
              <EditorialReveal>
                <article className="h-full rounded-3xl bg-[#FCFBF7] dark:bg-[#183324] text-[#242822] dark:text-[#F7F4EB] border-2 border-[#B99A56]/60 p-7 sm:p-9 flex flex-col justify-between shadow-xl">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-2 rounded-full bg-[#12382A] text-[#F7F4EB] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider">
                          <span className="w-2 h-2 rounded-full bg-[#82977B] vf-launch-dot" aria-hidden="true" />
                          OUR FIRST LAUNCHED PRODUCT
                        </span>
                        <span className="rounded-full bg-[#82977B]/20 border border-[#82977B]/40 px-3 py-1 text-[11px] font-semibold text-[#12382A] dark:text-[#B99A56]">
                          {isLaunched ? 'Launched • Available Now' : statusLabel(aarogya.status)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(aarogya.id)}
                        aria-label={`Save ${aarogya.name} to wishlist`}
                        className="p-2 rounded-full bg-[#82977B]/15 hover:bg-[#82977B]/25 transition"
                      >
                        <Heart
                          className={`w-4 h-4 ${wishlistIds.includes(aarogya.id) ? 'fill-[#B99A56] text-[#B99A56]' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <div className="mt-5 rounded-2xl overflow-hidden border border-[#82977B]/30">
                      <img
                        src={aarogya.images[0]?.url || '/images/original/box-from-outside.jpg'}
                        alt={aarogya.images[0]?.altText || aarogya.name}
                        className="w-full h-56 object-cover"
                      />
                    </div>

                    <div className="mt-6 flex items-baseline justify-between gap-3">
                      <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B99A56]">
                        {aarogya.name}
                      </span>
                      {firstApproved && (
                        <span className="text-sm font-semibold text-[#12382A] dark:text-[#B99A56]">
                          From {formatPaise(firstApproved.pricePaise)}
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif-editorial text-3xl sm:text-4xl font-semibold mt-1">
                      Tradition in Every Sip.
                    </h3>
                    <p className="text-sm text-[var(--vf-muted)] mt-3 leading-relaxed">
                      A distinctive blend of eight traditional ingredients, bringing Indian herbal wellness into a convenient ready-to-brew format.
                    </p>
                    <p className="text-xs text-[#82977B] font-medium mt-2">
                      Backed by our early physical prototypes and previous local selling experience.
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-[#82977B]/15 px-3 py-1">8 Traditional Ingredients</span>
                      <span className="rounded-full bg-[#82977B]/15 px-3 py-1">5g Proposed Pouch</span>
                      <span className="rounded-full bg-[#82977B]/15 px-3 py-1">5 / 10 / 20 / 30 Packs</span>
                    </div>
                  </div>

                  <div className="mt-8 pt-5 border-t border-[var(--vf-border)] flex flex-wrap items-center gap-3">
                    <Link
                      to={`/products/${aarogya.slug}`}
                      className="inline-flex items-center gap-2 rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-2.5 text-sm font-bold hover:bg-[#0F261A] transition"
                    >
                      Shop Aarogya
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/ingredients?q=Tulsi"
                      className="inline-flex items-center gap-2 rounded-full border border-[#12382A]/30 dark:border-[#B99A56]/40 px-5 py-2.5 text-sm font-semibold hover:border-[#B99A56] transition"
                    >
                      Explore Ingredients
                    </Link>
                  </div>
                </article>
              </EditorialReveal>
            );
          })()}

          {/* VitaFit Shwas — Launching Soon (Forest Green & Gold) */}
          {shwas && (() => {
            const isShwasLive = shwas.status === 'available_for_sale';
            return (
              <EditorialReveal delay={0.1}>
                <article className="h-full rounded-3xl bg-[#12382A] text-[#F7F4EB] border border-[#B99A56]/40 p-7 sm:p-9 flex flex-col justify-between shadow-xl">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`rounded-full border border-[#B99A56]/50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F7E8B5] ${
                          isShwasLive ? 'bg-[#0F261A]' : 'vf-shimmer-gold'
                        }`}
                      >
                        {isShwasLive ? 'Available Now' : 'LAUNCHING SOON'}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(shwas.id)}
                        aria-label={`Save ${shwas.name} to wishlist`}
                        className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition"
                      >
                        <Heart
                          className={`w-4 h-4 ${wishlistIds.includes(shwas.id) ? 'fill-[#B99A56] text-[#B99A56]' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <div className="mt-5 rounded-2xl overflow-hidden border border-white/15">
                      <img
                        src={shwas.images[0]?.url || '/images/original/item-inside-box.jpg'}
                        alt={shwas.images[0]?.altText || shwas.name}
                        className="w-full h-56 object-cover"
                      />
                    </div>

                    <div className="mt-6 flex items-baseline justify-between gap-3">
                      <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B99A56]">
                        {shwas.name}
                      </span>
                      {shwas.launchDate && !isShwasLive && (
                        <span className="text-xs text-[#B99A56]">
                          Target Launch: {formatDate(shwas.launchDate)}
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif-editorial text-3xl sm:text-4xl font-semibold mt-1">
                      A New Chapter in Traditional Wellness.
                    </h3>
                    <p className="text-sm text-[#F7F4EB]/82 mt-3 leading-relaxed">
                      Discover our upcoming herbal wellness blend inspired by the traditional Dashamoola–Katutraya Kashayam formulation.
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-[#0F261A] px-3 py-1">14 Reference Herbs</span>
                      <span className="rounded-full bg-[#0F261A] px-3 py-1">Dashamoola + Trikatu + Vasa</span>
                      <span className="rounded-full bg-[#0F261A] px-3 py-1">5g Proposed Pouch</span>
                    </div>
                  </div>

                  <div className="mt-8 pt-5 border-t border-white/12 flex flex-wrap items-center gap-3">
                    {isShwasLive ? (
                      <Link
                        to={`/products/${shwas.slug}`}
                        className="inline-flex items-center gap-2 rounded-full bg-[#B99A56] text-[#0F261A] px-6 py-2.5 text-sm font-bold hover:bg-[#cbb070] transition"
                      >
                        Shop Shwas
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setNotifySuccess(false);
                          setNotifyModalOpen(true);
                        }}
                        className="inline-flex items-center gap-2 rounded-full bg-[#B99A56] text-[#0F261A] px-6 py-2.5 text-sm font-bold hover:bg-[#cbb070] transition"
                      >
                        Notify Me
                      </button>
                    )}
                    <Link
                      to={`/products/${shwas.slug}`}
                      className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-[#F7F4EB] hover:bg-white/10 transition"
                    >
                      Discover Shwas
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </EditorialReveal>
            );
          })()}
        </div>
      </section>
      </StackedPanel>

      {/* SECTION 3: TRADITIONAL PROBLEM VS VITAFIT CONCEPT */}
      <StackedPanel index={2} surfaceClass="bg-[var(--vf-ivory)]">
      <section className="bg-[#82977B]/12 py-20 border-y border-[var(--vf-border)]" aria-labelledby="comparison-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <EditorialReveal className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">THE PREPARATION GAP</span>
            <h2 id="comparison-heading" className="font-serif-editorial text-4xl sm:text-5xl font-semibold mt-2">
              Traditional Kadha vs. VitaFit Concept
            </h2>
            <p className="text-sm text-[var(--vf-muted)] mt-3">
              The proposed innovation is the preparation format, consistency, and portability — not claiming to have invented Kadha or a new medicine.
            </p>
          </EditorialReveal>

          <div className="grid md:grid-cols-2 gap-8">
            <EditorialReveal className="vf-card p-8">
              <div className="text-xs font-bold uppercase tracking-widest text-[var(--vf-muted)]">
                Traditional Stovetop Preparation
              </div>
              <h3 className="font-serif-editorial text-2xl font-semibold mt-1 mb-5">Multi-Step Household Effort</h3>
              <ol className="space-y-4 text-sm">
                {[
                  'Collect and authenticate multiple loose herbs & spices',
                  'Measure and crush ingredients manually every serving',
                  'Boil and reduce water on a stove for 15–20 minutes',
                  'Filter coarse residue and clean cookware afterward',
                ].map((step, i) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#242822]/10 dark:bg-white/10 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </EditorialReveal>

            <EditorialReveal delay={0.1} className="rounded-2xl bg-[#12382A] text-[#F7F4EB] border border-[#B99A56]/50 p-8 shadow-xl">
              <div className="text-xs font-bold uppercase tracking-widest text-[#B99A56]">
                Proposed VitaFit Format
              </div>
              <h3 className="font-serif-editorial text-2xl font-semibold mt-1 mb-5">Standardized Ready-to-Brew Pouch</h3>
              <ol className="space-y-4 text-sm">
                {[
                  'Select a pre-measured 5g cotton muslin pouch',
                  'Steep in hot water using validated directions once finalized',
                  'Remove the sealed pouch — zero strainer or residue mess',
                  'Portable for student hostels, work desks, and travel',
                ].map((step, i) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#B99A56] text-[#0F261A] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </EditorialReveal>
          </div>
        </div>
      </section>
      </StackedPanel>

      {/* SECTION 4: INTERACTIVE BREWING EXPERIENCE */}
      <StackedPanel index={3} surfaceClass="bg-[var(--vf-ivory)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <InteractiveBrewing />
      </div>
      </StackedPanel>

      {/* SECTION 5: INTERACTIVE INGREDIENT EXPLORER */}
      <StackedPanel index={4} surfaceClass="bg-[var(--vf-ivory)]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20 pt-10" aria-labelledby="ing-explorer-heading">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">TRANSPARENT BOTANICAL ARCHIVE</span>
            <h2 id="ing-explorer-heading" className="font-serif-editorial text-4xl sm:text-5xl font-semibold mt-2">
              Explore Each Reference Ingredient
            </h2>
          </div>

          <div className="inline-flex rounded-full border border-[var(--vf-border)] bg-[var(--vf-surface)] p-1 self-start">
            <button
              type="button"
              onClick={() => setActiveIngTab('vitafit-aarogya')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                activeIngTab === 'vitafit-aarogya' ? 'bg-[#12382A] text-[#F7F4EB]' : 'text-[var(--vf-muted)]'
              }`}
            >
              Aarogya (8 Ingredients)
            </button>
            <button
              type="button"
              onClick={() => setActiveIngTab('vitafit-shwas')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                activeIngTab === 'vitafit-shwas' ? 'bg-[#12382A] text-[#F7F4EB]' : 'text-[var(--vf-muted)]'
              }`}
            >
              Shwas (14 Reference)
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeIngredients.slice(0, 9).map((ing) => (
            <details key={ing.id} className="vf-card p-5 group">
              <summary className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#B99A56]">
                    {ing.category}
                  </span>
                  <div className="font-serif-editorial text-2xl font-semibold mt-0.5">
                    {ing.traditionalName}
                  </div>
                  <div className="text-xs italic text-[var(--vf-muted)]">{ing.botanicalName || ing.commonName}</div>
                </div>
                <Leaf className="w-4 h-4 text-[#82977B] shrink-0 mt-1" aria-hidden="true" />
              </summary>
              <div className="mt-4 pt-3 border-t border-[var(--vf-border)] text-xs space-y-2 text-[var(--vf-muted)]">
                <p><strong>Traditional Context:</strong> {ing.traditionalApplications}</p>
                <p><strong>Safety Note:</strong> {ing.safetyConsiderations}</p>
              </div>
            </details>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/ingredients"
            className="inline-flex items-center gap-2 rounded-full border border-[#12382A] dark:border-[#B99A56] px-6 py-3 text-sm font-semibold hover:bg-[#12382A] hover:text-[#F7F4EB] transition"
          >
            Open Full Searchable Ingredient Library ({ingredients.length} Entries)
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
      </StackedPanel>

      {/* SECTION 6: WHY VITAFIT (5 PILLARS) */}
      <StackedPanel index={5} surfaceClass="bg-[#0F261A]">
      <section className="bg-[#0F261A] text-[#F7F4EB] py-20" aria-labelledby="why-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#B99A56]">OUR FIVE PILLARS</span>
            <h2 id="why-heading" className="font-serif-editorial text-4xl sm:text-5xl font-semibold mt-2">
              Why VitaFit
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {[
              { icon: Leaf, title: 'Tradition', desc: 'Rooted in classical Indian Kadha heritage without claiming to reinvent it.' },
              { icon: Clock, title: 'Convenience', desc: 'Pre-measured pouches built for busy students, desks, homes, and travel.' },
              { icon: ShieldCheck, title: 'Transparency', desc: 'Openly distinguishes traditional references from validated clinical evidence.' },
              { icon: PackageCheck, title: 'Consistency', desc: 'Standardized fill weight and particle sizing planned for repeatable brews.' },
              { icon: FlaskConical, title: 'Responsible Innovation', desc: 'Safety testing and regulatory review before any commercial sale.' },
            ].map((pillar) => (
              <div key={pillar.title} className="rounded-2xl bg-[#12382A] border border-white/10 p-6">
                <pillar.icon className="w-6 h-6 text-[#B99A56] mb-3" aria-hidden="true" />
                <h3 className="font-serif-editorial text-2xl font-semibold">{pillar.title}</h3>
                <p className="text-xs text-[#F7F4EB]/78 mt-2 leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      </StackedPanel>

      {/* SECTION 7: MANUFACTURING & ORIGINAL POUCH PHOTOS */}
      <StackedPanel index={6} surfaceClass="bg-[var(--vf-ivory)]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20" aria-labelledby="mfg-heading">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">PROPOSED PROCESS & PROTOTYPE</span>
            <h2 id="mfg-heading" className="font-serif-editorial text-4xl font-semibold">
              Muslin Pouch Engineering & Quality Workflow
            </h2>
            <p className="text-sm text-[var(--vf-muted)] leading-relaxed">
              Original prototype photographs show untreated cotton muslin pouches stitched without ordinary glue. Below is our proposed 11-step manufacturing workflow prior to commercialization.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <img
                src="/images/original/item-inside-box.jpg"
                alt="Original stitched cotton muslin pouches"
                className="rounded-2xl h-44 w-full object-cover border border-[var(--vf-border)]"
              />
              <img
                src="/images/original/box-from-outside.jpg"
                alt="Original VitaFit white prototype box"
                className="rounded-2xl h-44 w-full object-cover border border-[var(--vf-border)]"
              />
            </div>
            <Link to="/manufacturing" className="inline-flex items-center gap-2 text-sm font-semibold text-[#12382A] dark:text-[#B99A56] underline underline-offset-4 pt-2">
              View Complete 11-Step Manufacturing & Quality Plan
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-3">
            {MANUFACTURING_STEPS.map((step, index) => (
              <div key={step} className="vf-card px-4 py-3 flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#12382A] text-[#B99A56] text-xs font-bold flex items-center justify-center shrink-0">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="text-sm font-medium">{step}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      </StackedPanel>

      {/* SECTION 8: OUR JOURNEY (GSAP SCROLL-DRIVEN TIMELINE) */}
      <StackedPanel index={7} surfaceClass="bg-[var(--vf-ivory)]">
      <section ref={timelineRef} className="bg-[#82977B]/12 py-20 border-y border-[var(--vf-border)]" aria-labelledby="journey-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">FOUNDER-REPORTED MILESTONES</span>
            <h2 id="journey-heading" className="font-serif-editorial text-4xl sm:text-5xl font-semibold mt-2">
              From 2023 Origins to Today
            </h2>
          </div>

          <div className="grid md:grid-cols-4 gap-5">
            {[
              {
                era: '2023 • Inception',
                title: 'School-Year Concept',
                body: 'Founded in 2023 to simplify multi-ingredient household Kadha preparation.',
              },
              {
                era: '2023–24 • Business Blasters',
                title: 'Top-116 Team & Prototypes',
                body: 'Built stitched cotton muslin prototypes and recognized among the Top-116 teams in Business Blasters 2023–24 (team recognition, not product certification).',
              },
              {
                era: 'Local Selling & iStart',
                title: 'Community Feedback & Shortlist',
                body: 'Founder-reported local selling feedback; shortlisted for Seva First Innovation Challenge, iStart Rajasthan (Dec 2, 2026).',
              },
              {
                era: 'Next • Validation Gate',
                title: 'Testing & Regulatory Clearance',
                body: 'Botanical authentication, Shilajit heavy-metal review, packaging suitability & compliance prior to pilot sales.',
              },
            ].map((item) => (
              <div key={item.title} className="vf-journey-node vf-card p-6 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#B99A56]">{item.era}</span>
                  <h3 className="font-serif-editorial text-2xl font-semibold mt-1">{item.title}</h3>
                  <p className="text-xs text-[var(--vf-muted)] mt-3 leading-relaxed">{item.body}</p>
                </div>
                <Award className="w-5 h-5 text-[#82977B] mt-5" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
      </section>
      </StackedPanel>

      {/* SECTION 9 & 10: QUALITY & SAFETY + COMMUNITY FEEDBACK */}
      <StackedPanel index={8} surfaceClass="bg-[var(--vf-ivory)]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20" aria-labelledby="safety-heading">
        <div className="vf-card p-8 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#B99A56]">
              <ShieldAlert className="w-4 h-4" aria-hidden="true" />
              QUALITY & REGULATORY TRANSPARENCY
            </span>
            <h2 id="safety-heading" className="font-serif-editorial text-3xl sm:text-4xl font-semibold">
              Validation Before Commercial Claims
            </h2>
            <p className="text-sm text-[var(--vf-muted)] leading-relaxed">
              Early selling experience and historical labels do not establish that formulations are finalized, tested, or licensed. VitaFit commits to supplier qualification, contaminant screening, Shilajit heavy-metal testing, and FSSAI/AYUSH category alignment before commercial launch.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/quality-safety"
                className="inline-flex items-center gap-2 rounded-full bg-[#12382A] text-[#F7F4EB] px-5 py-2.5 text-sm font-semibold"
              >
                Read Quality & Safety Plan
              </Link>
              <Link
                to="/feedback"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--vf-border)] px-5 py-2.5 text-sm font-semibold"
              >
                Share Concept Feedback
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3 text-xs">
            {[
              'Zero fabricated laboratory certificates or clinical outcomes',
              'Dedicated Shilajit purity, heavy-metal & eligibility evaluation',
              'Historical 150 ml / 2–3 min / 18-month card text marked unvalidated',
              'Actual formulations remain locked from real purchase until cleared',
            ].map((point) => (
              <div key={point} className="flex items-start gap-2.5 rounded-xl bg-[var(--vf-ivory-elevated)] border border-[var(--vf-border)] p-3.5">
                <CheckCircle2 className="w-4 h-4 text-[#12382A] dark:text-[#B99A56] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: CUSTOMER FEEDBACK (GENUINE MODERATED ONLY) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20" aria-labelledby="feedback-home-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">COMMUNITY VOICE</span>
            <h2 id="feedback-home-heading" className="font-serif-editorial text-4xl font-semibold mt-1">
              Community Feedback
            </h2>
          </div>
          <Link to="/feedback" className="text-sm font-semibold text-[#B99A56] underline underline-offset-4">
            Submit Feedback or Read Guidelines →
          </Link>
        </div>

        {reviews.length === 0 ? (
          <div className="vf-card p-8 flex flex-col sm:flex-row items-center gap-6">
            <LeafMascotSvg mood="warm" className="w-20 h-20 shrink-0" />
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-serif-editorial text-2xl font-semibold">No Approved Public Reviews Yet</h3>
              <p className="text-sm text-[var(--vf-muted)] mt-1">
                We never publish invented testimonials. Share your feedback — once approved by our team, it appears here.
              </p>
            </div>
            <Link
              to="/feedback"
              className="rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-3 text-sm font-semibold shrink-0"
            >
              Be the First to Share Feedback
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-5">
            {reviews.slice(0, 6).map((rev) => (
              <article key={rev.id} className="vf-card p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <StarDisplay rating={rev.rating} />
                  <span className="text-[11px] uppercase tracking-wider text-[var(--vf-muted)]">{rev.category}</span>
                </div>
                <p className="text-sm leading-relaxed">“{rev.comment}”</p>
                <div className="text-xs text-[var(--vf-muted)] flex items-center justify-between pt-2 border-t border-[var(--vf-border)]">
                  <span>— {rev.authorName}</span>
                  {rev.isVerifiedPurchase && (
                    <span className="text-[#12382A] dark:text-[#B99A56] font-semibold">Verified Demo Order</span>
                  )}
                </div>
                {rev.adminResponse && (
                  <div className="rounded-xl bg-[#82977B]/12 p-3 text-xs">
                    <strong>VitaFit Reply:</strong> {rev.adminResponse}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
      </StackedPanel>

      {/* SECTION 11 & 12: FAQ + FINAL WAITLIST & CTA */}
      <StackedPanel index={9} surfaceClass="bg-[var(--vf-ivory)]">
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-20 pt-10" aria-labelledby="home-faq-heading">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">TRANSPARENT ANSWERS</span>
          <h2 id="home-faq-heading" className="font-serif-editorial text-4xl font-semibold mt-2">
            Frequently Asked Questions
          </h2>
        </div>
        <AccordionList items={faqs} labelId="home-faq-heading" />
      </section>

      {/* SECTION 12: FINAL WAITLIST & CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#12382A] text-[#F7F4EB] border border-[#B99A56]/40 p-8 sm:p-14 text-center">
          <BotanicalLineLeaf className="w-24 h-24 text-[#B99A56]/25 mx-auto mb-3" />
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.25em] text-[#B99A56]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            LAUNCH UPDATES
          </span>
          <h2 className="font-serif-editorial text-4xl sm:text-5xl font-semibold mt-2">
            Tradition, Thoughtfully Designed for Today.
          </h2>
          <p className="text-sm text-[#F7F4EB]/80 max-w-xl mx-auto mt-3">
            Register your interest to follow VitaFit’s progress toward validated commercialization and receive launch notifications.
          </p>

          <form onSubmit={handleWaitlistSubmit} className="mt-7 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <label htmlFor="home-waitlist-email" className="vf-visually-hidden">
              Email address for launch waitlist
            </label>
            <input
              id="home-waitlist-email"
              type="email"
              required
              value={waitlistEmail}
              onChange={(e) => setWaitlistEmail(e.target.value)}
              placeholder="Enter your email for waitlist..."
              className="flex-1 rounded-full bg-[#0F261A] border border-[#B99A56]/40 px-5 py-3 text-sm text-[#F7F4EB] placeholder:text-[#F7F4EB]/50"
            />
            <button
              type="submit"
              disabled={waitlistSubmitting}
              className="rounded-full bg-[#B99A56] text-[#0F261A] px-6 py-3 text-sm font-bold hover:bg-[#cbb070] transition disabled:opacity-60"
            >
              {waitlistSubmitting ? 'Saving...' : 'Join Waitlist'}
            </button>
          </form>
        </div>
      </section>
      </StackedPanel>

      {/* Shwas Notify Me / Waitlist Modal */}
      <Dialog
        open={notifyModalOpen}
        onClose={() => setNotifyModalOpen(false)}
        title="Notify Me — VitaFit Shwas"
      >
        {notifySuccess ? (
          <div className="text-center py-4 space-y-3">
            <LeafMascotSvg mood="happy" className="w-20 h-20 mx-auto" />
            <h2 className="font-serif-editorial text-2xl font-semibold">You’re on the Waitlist!</h2>
            <p className="text-sm text-[var(--vf-muted)]">
              Your launch notification interest for <strong>VitaFit Shwas</strong> has been saved.
            </p>
            <button
              type="button"
              onClick={() => setNotifyModalOpen(false)}
              className="rounded-full bg-[#12382A] text-[#F7F4EB] px-6 py-2.5 text-sm font-semibold"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleShwasNotifySubmit} className="space-y-4">
            <p className="text-xs text-[var(--vf-muted)] leading-relaxed">
              VitaFit Shwas is launching soon. Leave your details to be notified when it becomes available.
            </p>
            <div>
              <label htmlFor="shwas-wl-name" className="block text-sm font-medium mb-1">Full Name</label>
              <input
                id="shwas-wl-name"
                type="text"
                value={notifyName}
                onChange={(e) => setNotifyName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="shwas-wl-email" className="block text-sm font-medium mb-1">Email Address *</label>
              <input
                id="shwas-wl-email"
                type="email"
                required
                value={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="shwas-wl-city" className="block text-sm font-medium mb-1">City (optional)</label>
              <input
                id="shwas-wl-city"
                type="text"
                value={notifyCity}
                onChange={(e) => setNotifyCity(e.target.value)}
                placeholder="e.g. Jaipur / Delhi"
                className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={notifyLoading}
              className="w-full rounded-full bg-[#12382A] text-[#F7F4EB] py-3 text-sm font-bold hover:bg-[#0F261A] transition"
            >
              {notifyLoading ? 'Saving...' : 'Join the Waitlist'}
            </button>
          </form>
        )}
      </Dialog>
    </StackedScrollGroup>
  );
}
