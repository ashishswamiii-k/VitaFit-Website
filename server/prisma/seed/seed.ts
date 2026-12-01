import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const INGREDIENTS_SEED = [
  // Shwas Dashamoola (10)
  {
    slug: 'bilva',
    traditionalName: 'Bilva',
    hindiName: 'बेल (Bael)',
    commonName: 'Bael (Aegle marmelos)',
    botanicalName: 'Aegle marmelos',
    botanicalVerified: true,
    category: 'Dashamoola',
    traditionalApplications:
      'Used traditionally in inflammatory and digestive contexts as one of the Brihat Panchamoola roots in Dashamoola.',
    preparationNotes:
      'Note from Handbook: Fruit evidence must not be assumed to apply to root or bark; exact plant part requires confirmation.',
    safetyConsiderations:
      'Traditional reference ingredient only. Final commercial serving size, plant part, and suitability require formal verification.',
    referenceSources:
      'Dashamoola–Katutraya Kashayam reference; PCIM&H API/AFI Part I entry 4:9; Charaka Samhita Online.',
  },
  {
    slug: 'agnimantha',
    traditionalName: 'Agnimantha',
    hindiName: 'अग्निमंथ (Arni)',
    commonName: 'Clerodendrum / Premna taxa',
    botanicalName: 'Premna integrifolia / Clerodendrum phlomidis',
    botanicalVerified: true,
    category: 'Dashamoola',
    traditionalApplications:
      'Traditional use includes swelling and Vata-related complaints; anti-inflammatory activity is reported in botanical reviews.',
    preparationNotes:
      'Handbook Note: Botanical identity varies across sources. Never purchase by common name alone.',
    safetyConsiderations:
      'Accepted botanical species and plant part must be authenticated during supplier qualification.',
    referenceSources: 'Dashamoola–Katutraya Kashayam reference; CCRAS Dravya & IMPPAT databases.',
  },
  {
    slug: 'shyonaka',
    traditionalName: 'Shyonaka',
    hindiName: 'श्योनाक (Sona Patha)',
    commonName: 'Indian Trumpet Tree',
    botanicalName: 'Oroxylum indicum',
    botanicalVerified: true,
    category: 'Dashamoola',
    traditionalApplications:
      'Traditional inflammatory and digestive applications; laboratory studies report activity relating to inflammation and smooth-muscle responses.',
    preparationNotes:
      'Handbook Note: Research on laboratory extracts does not establish clinical effects of a brewed herbal pouch.',
    safetyConsiderations:
      'Requires sustainable sourcing verification, moisture control, and contaminant screening.',
    referenceSources: 'Dashamoola–Katutraya Kashayam reference; Pant S. & Goyal D.K. (IAMJ).',
  },
  {
    slug: 'patala',
    traditionalName: 'Patala',
    hindiName: 'पाटला (Padhal)',
    commonName: 'Fragrant Padri Tree',
    botanicalName: 'Stereospermum suaveolens',
    botanicalVerified: true,
    category: 'Dashamoola',
    traditionalApplications:
      'Reviews describe inflammatory and expectorant-related properties within classical Dashamoola contexts.',
    preparationNotes:
      'Handbook Note: Verify the accepted taxon and medicinal plant part before raw-material sourcing.',
    safetyConsiderations:
      'Requires heavy-metal, microbial, and pesticide residue screening before any commercial production.',
    referenceSources: 'Dashamoola–Katutraya Kashayam reference; PCIM&H monograph catalogue.',
  },
  {
    slug: 'gambhari',
    traditionalName: 'Gambhari',
    hindiName: 'गंभारी (Gamhar)',
    commonName: 'White Teak / Beechwood',
    botanicalName: 'Gmelina arborea',
    botanicalVerified: true,
    category: 'Dashamoola',
    traditionalApplications:
      'Traditional use in inflammatory and febrile contexts; anti-inflammatory activity has been reported in literature.',
    preparationNotes:
      'Handbook Note: No confirmed clinical benefit of the proposed VitaFit blend follows from ingredient literature.',
    safetyConsiderations:
      'Part-used standardization and raw-material batch CoAs are required prior to release.',
    referenceSources: 'Dashamoola–Katutraya Kashayam reference; CCRAS Dravya database.',
  },
  {
    slug: 'brihati',
    traditionalName: 'Brihati',
    hindiName: 'बृहती (Badi Kateri)',
    commonName: 'Indian Nightshade',
    botanicalName: 'Solanum indicum (traditional identity)',
    botanicalVerified: true,
    category: 'Dashamoola',
    traditionalApplications:
      'Traditionally associated with cough-related and digestive complaints; expectorant and inflammatory activities described in reviews.',
    preparationNotes:
      'Handbook Note: Confirm exact Solanum species and plant part; do not substitute another nightshade.',
    safetyConsiderations:
      'Alkaloid profile and species identity require strict regulatory and safety assessment.',
    referenceSources: 'Dashamoola–Katutraya Kashayam reference; AYUSH Essential Drug List.',
  },
  {
    slug: 'kantakari',
    traditionalName: 'Kantakari',
    hindiName: 'कंटकारी (Chhoti Kateri)',
    commonName: 'Yellow-Berried Nightshade',
    botanicalName: 'Solanum xanthocarpum / S. virginianum',
    botanicalVerified: true,
    category: 'Dashamoola',
    traditionalApplications:
      'Traditional respiratory applications include cough and mucus; expectorant-related activity has been reported.',
    preparationNotes:
      'Blended with warming spices in the classical reference; requires extraction comparison vs decoction.',
    safetyConsiderations:
      'Handbook Note: Not a substitute for prescribed respiratory medicines. Never claim to treat asthma or bronchitis.',
    referenceSources: 'Dashamoola–Katutraya Kashayam reference; AYUSH Essential Drug List.',
  },
  {
    slug: 'gokshura',
    traditionalName: 'Gokshura',
    hindiName: 'गोक्षुर (Gokhru)',
    commonName: 'Puncture Vine Fruit',
    botanicalName: 'Tribulus terrestris',
    botanicalVerified: true,
    category: 'Dashamoola',
    traditionalApplications:
      'Traditional urinary and vitality applications; diuretic activity is reported in reviews.',
    preparationNotes:
      'Handbook Note: Fruit and other plant parts have different monographs; same named ingredient in Shwas & Aarogya does not imply identical part or quantity.',
    safetyConsiderations:
      'Confirm specific plant part (fruit monograph) and regulatory limits under FSSAI / AYUSH.',
    referenceSources: 'PCIM&H monograph catalogue (Gokshura fruit); Dashamoola & Aarogya dossiers.',
  },
  {
    slug: 'shalaparni',
    traditionalName: 'Shalaparni',
    hindiName: 'शालपर्णी (Sarivan)',
    commonName: 'Sal-Leaved Desmodium',
    botanicalName: 'Desmodium gangeticum',
    botanicalVerified: true,
    category: 'Dashamoola',
    traditionalApplications:
      'Traditionally used in fever and inflammatory contexts; reviews describe catarrh-related applications (excess mucus in mucous membranes).',
    preparationNotes:
      'Lighter aerial/root plant material blended uniformly for infusion inside breathable muslin.',
    safetyConsiderations:
      'Requires macroscopic and microscopic authentication to prevent adulteration.',
    referenceSources: 'Dashamoola–Katutraya Kashayam reference; Charaka Samhita Online.',
  },
  {
    slug: 'prishnaparni',
    traditionalName: 'Prishnaparni',
    hindiName: 'पृश्नपर्णी (Pithvan)',
    commonName: 'Uraria Picta',
    botanicalName: 'Uraria picta',
    botanicalVerified: true,
    category: 'Dashamoola',
    traditionalApplications:
      'Traditional fever and inflammatory applications appear in the classical Dashamoola literature.',
    preparationNotes:
      'Handbook Note: Individual human clinical evidence is limited; confirm species and medicinal part.',
    safetyConsiderations:
      'Supplier qualification, conservation compliance, and contaminant screening required.',
    referenceSources: 'Dashamoola–Katutraya Kashayam reference; Pant S. & Goyal D.K. (IAMJ).',
  },
  // Trikatu (3)
  {
    slug: 'dry-ginger',
    traditionalName: 'Shunthi (Sonth)',
    hindiName: 'सोंठ (Dry Ginger)',
    commonName: 'Dry Ginger Rhizome',
    botanicalName: 'Zingiber officinale',
    botanicalVerified: true,
    category: 'Trikatu',
    traditionalApplications:
      'Dried rhizome traditionally used for digestive, throat comfort, and cold-related applications; studied for nausea and inflammatory pathways.',
    preparationNotes:
      'Handbook Note: Evidence for standalone ginger preparations is not evidence for finished VitaFit products.',
    safetyConsiderations:
      'Concentrated quantities can cause gastrointestinal discomfort; assess medicine interactions before setting serving amounts.',
    referenceSources: 'Trikatu classical triad; PMC10278442 review of common-cold herbs.',
  },
  {
    slug: 'black-pepper',
    traditionalName: 'Maricha (Kali Mirch)',
    hindiName: 'काली मिर्च',
    commonName: 'Black Pepper Fruit',
    botanicalName: 'Piper nigrum',
    botanicalVerified: true,
    category: 'Trikatu',
    traditionalApplications:
      'Dried fruit traditionally used in digestive and Kapha-related preparations; piperine is studied for absorption and metabolism effects.',
    preparationNotes:
      'Coarsely cracked to release warm aromatic notes in hot water without clouding.',
    safetyConsiderations:
      'Handbook Note: Review possible medicine interactions (via piperine) before setting final quantities.',
    referenceSources: 'Trikatu classical triad; Indian household Kadha practice.',
  },
  {
    slug: 'long-pepper',
    traditionalName: 'Pippali',
    hindiName: 'पिप्पली (Long Pepper)',
    commonName: 'Indian Long Pepper',
    botanicalName: 'Piper longum',
    botanicalVerified: true,
    category: 'Trikatu',
    traditionalApplications:
      'Fruit is a traditional ingredient in preparations for cough and digestive complaints.',
    preparationNotes:
      'Handbook Note: Fruit (Pippali) and root (Pippalimoola) are distinct medicinal materials; verify the chosen monograph.',
    safetyConsiderations:
      'Requires standardized ratio and safety review prior to commercial release.',
    referenceSources: 'PCIM&H monograph catalogue (Pippali); Dashamoola–Katutraya reference.',
  },
  // Shwas #14
  {
    slug: 'vrisha-vasa',
    traditionalName: 'Vasa / Vrisha (Adusa)',
    hindiName: 'वासा (अडूसा)',
    commonName: 'Malabar Nut Leaf',
    botanicalName: 'Justicia adhatoda (Adhatoda vasica)',
    botanicalVerified: true,
    category: 'Classical Herb',
    traditionalApplications:
      'Traditional respiratory applications; constituents such as vasicine have been investigated for airway and cough-related effects.',
    preparationNotes:
      'Handbook Note: Plant-part-specific evidence matters; confirm exact plant part used.',
    safetyConsiderations:
      'CRITICAL SAFETY NOTE: Confirm safety, particularly in pregnancy and vulnerable populations. Do not claim to cure asthma or bronchitis.',
    referenceSources: 'Justicia adhatoda ethnopharmacology & toxicity review (doi:10.1007/s44372-024-00042-x).',
  },
  // Aarogya remaining (Varun, Punarnava, Shilajit, Tulsi, Cinnamon)
  {
    slug: 'varun',
    traditionalName: 'Varun',
    hindiName: 'वरुण (Barna)',
    commonName: 'Three-Leaved Caper Bark',
    botanicalName: 'Crateva nurvala (verify accepted synonym)',
    botanicalVerified: true,
    category: 'Classical Herb',
    traditionalApplications:
      'Traditional urinary applications referenced in classical Indian texts.',
    preparationNotes:
      'Handbook Note: Verify bark identity and official monograph; do not make therapeutic claims.',
    safetyConsiderations:
      'Must never be claimed to dissolve kidney stones or treat urinary disease.',
    referenceSources: 'VitaFit Formula 2 (Aarogya) dossier & API/PCIM&H reference leads.',
  },
  {
    slug: 'punarnava',
    traditionalName: 'Punarnava',
    hindiName: 'पुनर्नवा',
    commonName: 'Spreading Hogweed',
    botanicalName: 'Boerhavia diffusa',
    botanicalVerified: true,
    category: 'Classical Herb',
    traditionalApplications:
      'Traditional use in fluid balance and urinary wellness contexts; diuretic and inflammatory effects investigated in literature.',
    preparationNotes:
      'Handbook Note: API has a root monograph; exact Aarogya plant part must be finalized and documented.',
    safetyConsiderations:
      'Traditional context only; requires batch quality and regulatory review.',
    referenceSources: 'PCIM&H monograph catalogue (Punarnava root); VitaFit Formula 2 dossier.',
  },
  {
    slug: 'shilajit',
    traditionalName: 'Shilajit',
    hindiName: 'शिलाजीत',
    commonName: 'Natural Organic-Mineral Material',
    botanicalName: 'Asphaltum punjabianum (organic-mineral exudate — non-plant)',
    botanicalVerified: true,
    category: 'Botanical Resin',
    traditionalApplications:
      'Traditionally classified as a rejuvenating substance (Rasayana); reviews discuss fulvic/humic composition and general vitality.',
    preparationNotes:
      'Must evaluate water solubility and uniform distribution inside a proposed 5g pouch.',
    safetyConsiderations:
      'CRITICAL FOCUS: Do not use raw, unverified material. Requires supplier identity, heavy-metal testing (lead, arsenic, mercury, cadmium), regulatory eligibility verification, and serving safety review.',
    referenceSources: 'PubMed 21530631 (Shilajit review); PubMed 38393486 (heavy-metal review).',
  },
  {
    slug: 'tulsi',
    traditionalName: 'Tulsi',
    hindiName: 'तुलसी (Holy Basil)',
    commonName: 'Holy Basil',
    botanicalName: 'Ocimum tenuiflorum / O. sanctum',
    botanicalVerified: true,
    category: 'Household Spice',
    traditionalApplications:
      'Traditionally used in seasonal wellness and comforting household beverages; extracts studied for antimicrobial and inflammatory pathways.',
    preparationNotes:
      'Confirm specified medicinal part (leaf/aerial); shade-dried leaves preserve aromatic oils.',
    safetyConsiderations:
      'Handbook Note: Do not promise immunity or describe Aarogya as a clinically proven immunity booster.',
    referenceSources: 'PCIM&H monograph catalogue (Tulasi); Indian household Kadha tradition.',
  },
  {
    slug: 'cinnamon',
    traditionalName: 'Dalchini',
    hindiName: 'दालचीनी (Cinnamon)',
    commonName: 'Cinnamon Bark',
    botanicalName: 'Cinnamomum verum (candidate identity)',
    botanicalVerified: true,
    category: 'Household Spice',
    traditionalApplications:
      'Bark commonly used as a warming spice in traditional digestive and seasonal beverages.',
    preparationNotes:
      'Adds natural sweet-woody warmth to round out earthy roots without added sugar.',
    safetyConsiderations:
      'Handbook Note: Verify cinnamon species (C. verum vs Cassia), as coumarin exposure differs substantially across species.',
    referenceSources: 'FSSAI spice standards & traditional Indian household Kadha practice.',
  },
];

const FAQ_DEFAULT = [
  {
    id: 'faq-1',
    category: 'Product & Status',
    question: 'What is the difference between VitaFit Shwas and VitaFit Aarogya?',
    answer:
      'VitaFit has one main Ready-to-Brew Herbal Kadha concept with two proposed variants: VitaFit Shwas (respiratory wellness concept inspired by the 14-ingredient Dashamoola–Katutraya Kashayam reference) and VitaFit Aarogya (general and seasonal wellness concept with 8 proposed ingredients).',
  },
  {
    id: 'faq-2',
    category: 'Safety & Launch',
    question: 'Are the actual VitaFit formulations currently approved for commercial sale?',
    answer:
      'No. Both VitaFit Shwas and VitaFit Aarogya remain in Development Stage until botanical authentication, contaminant testing, Shilajit evaluation, packaging suitability, stability studies, and Indian regulatory clearances (FSSAI / AYUSH) are completed.',
  },
  {
    id: 'faq-3',
    category: 'Preparation',
    question: 'Why are 150 ml water and 2–3 minutes labeled as prototype parameters?',
    answer:
      '150 ml hot water and 2–3 minutes of steeping reflect historical prototype testing parameters rather than finalized, validated consumer instructions. A herbal infusion differs from a boiled decoction, so extraction performance must be evaluated prior to commercialization.',
  },
  {
    id: 'faq-4',
    category: 'Safety & Claims',
    question: 'Does VitaFit claim to cure asthma, bronchitis, or boost immunity?',
    answer:
      'No. VitaFit does not claim to diagnose, treat, cure, or prevent any disease, does not claim to cure asthma or bronchitis, and does not market Aarogya as a clinically proven immunity booster.',
  },
  {
    id: 'faq-5',
    category: 'Shilajit & Safety',
    question: 'Why does Shilajit in VitaFit Aarogya have a special safety notice?',
    answer:
      'Shilajit is an organic-mineral material rather than a culinary herb. Before commercial use, it requires dedicated supplier verification, heavy-metal contamination testing, serving size validation, and regulatory eligibility confirmation.',
  },
  {
    id: 'faq-6',
    category: 'Checkout & Payments',
    question: 'Do demonstration checkout orders charge real money?',
    answer:
      'Never. Any demonstration checkout flow uses simulated transactions clearly marked "DEMONSTRATION — NO REAL PAYMENT". No real bank, UPI, or card credentials are collected or transmitted.',
  },
];

async function main() {
  // 1. Roles
  const [customerRole, adminRole, moderatorRole] = await Promise.all([
    prisma.role.upsert({
      where: { name: 'customer' },
      update: {},
      create: { name: 'customer', description: 'Standard customer role' },
    }),
    prisma.role.upsert({
      where: { name: 'admin' },
      update: {},
      create: { name: 'admin', description: 'Full platform administrator role' },
    }),
    prisma.role.upsert({
      where: { name: 'moderator' },
      update: {},
      create: { name: 'moderator', description: 'Content & review moderator role' },
    }),
  ]);
  void moderatorRole;

  // 2. Initial Admin & Demo Customer (no real personal info)
  const adminEmail = (process.env.ADMIN_SEED_EMAIL || 'admin@vitafit.local').toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'VitaFitAdmin!2026';
  const adminName = process.env.ADMIN_SEED_NAME || 'VitaFit Founder Admin';
  const adminHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { roleId: adminRole.id },
    create: {
      email: adminEmail,
      passwordHash: adminHash,
      fullName: adminName,
      roleId: adminRole.id,
      recoveryCodeHash: await bcrypt.hash('VF-ADMIN-RECOVER-2026', 10),
    },
  });

  const demoCustHash = await bcrypt.hash('CustomerDemo!2026', 12);
  await prisma.user.upsert({
    where: { email: 'demo-customer@vitafit.local' },
    update: {},
    create: {
      email: 'demo-customer@vitafit.local',
      passwordHash: demoCustHash,
      fullName: 'Demo Sandbox Customer',
      roleId: customerRole.id,
      recoveryCodeHash: await bcrypt.hash('VF-CUST-RECOVER-2026', 10),
    },
  });

  // 3. Website Settings
  await prisma.websiteSetting.upsert({
    where: { id: 1 },
    update: {
      announcementText: 'VitaFit Ready-to-Brew Herbal Kadha — Wellness rooted in tradition, designed for today.',
      announcementEnabled: false,
      faqJson: JSON.stringify(FAQ_DEFAULT),
    },
    create: {
      id: 1,
      appMode: process.env.APP_MODE || 'local_demonstration',
      announcementText:
        'VitaFit Ready-to-Brew Herbal Kadha — Wellness rooted in tradition, designed for today.',
      announcementEnabled: false,
      checkoutEnabled: true,
      taxRateBps: 500,
      freeShippingPaise: 49900,
      shippingFeePaise: 4900,
      brandEmail: process.env.BRAND_CONTACT_EMAIL || '',
      brandWhatsapp: process.env.BRAND_WHATSAPP_NUMBER || '',
      heroHeadline: 'Traditional Kadha. Reimagined for Today.',
      heroSubheadline:
        'A pre-measured ready-to-brew herbal pouch inspired by classical Indian preparations — thoughtfully designed for modern daily routines.',
      faqJson: JSON.stringify(FAQ_DEFAULT),
      policiesJson: JSON.stringify({
        privacyUpdated: '2026-12-01',
        termsUpdated: '2026-12-01',
      }),
    },
  });

  // 4. Ingredients
  const ingMap = new Map<string, string>();
  for (const ing of INGREDIENTS_SEED) {
    const record = await prisma.ingredient.upsert({
      where: { slug: ing.slug },
      update: ing,
      create: ing,
    });
    ingMap.set(ing.slug, record.id);
  }

  // 5. Actual VitaFit Products (Strictly Development Stage — Not Purchasable)
  const shwasActual = await prisma.product.upsert({
    where: { slug: 'vitafit-shwas' },
    update: {
      longDescription:
        'VitaFit Shwas explores adapting the 14-herb classical Dashamoola–Katutraya Kashayam reference into a convenient ready-to-brew format. Currently in Development Stage: commercial ratios, species/part monographs, extraction equivalence vs decoction, safety clearance, and regulatory classification are pending.',
    },
    create: {
      slug: 'vitafit-shwas',
      name: 'VitaFit Shwas',
      formulaCode: 'Formula 1',
      subtitle: 'Respiratory Wellness Herbal Beverage Concept',
      positioning:
        'Respiratory wellness herbal beverage concept inspired by traditional Dashamoola–Katutraya Kashayam.',
      traditionalReference: 'Dashamoola–Katutraya Kashayam',
      shortDescription:
        'Proposed 5g pre-measured cotton muslin pouch inspired by the 14-ingredient classical Dashamoola–Katutraya + Vrisha/Vasa reference.',
      longDescription:
        'VitaFit Shwas explores adapting the 14-herb classical Dashamoola–Katutraya Kashayam reference into a convenient ready-to-brew format. Currently in Development Stage: commercial ratios, species/part monographs, extraction equivalence vs decoction, safety clearance, and regulatory classification are pending.',
      pouchWeightGrams: 5,
      brewingWaterMl: 150,
      brewingMinutesMin: 2,
      brewingMinutesMax: 3,
      pouchMaterial: 'Proposed untreated, unbleached food-contact-grade cotton muslin',
      themeAccent: 'forest',
      status: 'development_stage',
      isDemoRecord: false,
      safetyNotes:
        'The 14 ingredients represent the traditional reference formulation only. Commercial recipe, exact ratios, serving safety, and shelf life are NOT finalized. Does not treat, cure, or prevent asthma, bronchitis, or respiratory disease. Vasa requires pregnancy safety review.',
      storageNotes: 'Validated storage conditions and shelf life pending stability studies.',
    },
  });

  const aarogyaActual = await prisma.product.upsert({
    where: { slug: 'vitafit-aarogya' },
    update: {
      longDescription:
        'VitaFit Aarogya is an 8-ingredient general and seasonal wellness beverage concept. Currently in Development Stage pending supplier authentication, heavy-metal and purity assessment (specifically for Shilajit), regulatory eligibility confirmation, and packaging validation.',
    },
    create: {
      slug: 'vitafit-aarogya',
      name: 'VitaFit Aarogya',
      formulaCode: 'Formula 2',
      subtitle: 'General & Seasonal Wellness Herbal Beverage Concept',
      positioning:
        'General and seasonal wellness herbal beverage concept combining 8 proposed botanicals and household spices.',
      traditionalReference: 'Traditional Household Spices & Classical Botanicals',
      shortDescription:
        'Proposed 5g pre-measured cotton muslin pouch combining Varun, Punarnava, Gokshura, Shilajit, Tulsi, Cinnamon, Dry Ginger, and Black Pepper.',
      longDescription:
        'VitaFit Aarogya is an 8-ingredient general and seasonal wellness beverage concept. Currently in Development Stage pending supplier authentication, heavy-metal and purity assessment (specifically for Shilajit), regulatory eligibility confirmation, and packaging validation.',
      pouchWeightGrams: 5,
      brewingWaterMl: 150,
      brewingMinutesMin: 2,
      brewingMinutesMax: 3,
      pouchMaterial: 'Proposed untreated, unbleached food-contact-grade cotton muslin',
      themeAccent: 'ivory',
      status: 'development_stage',
      isDemoRecord: false,
      safetyNotes:
        'Shilajit requires dedicated assessment of purity, heavy-metal contamination, exact quantity, safety, and regulatory eligibility before commercialization. Aarogya is NOT a clinically proven immunity booster.',
      storageNotes: 'Validated storage conditions and shelf life pending stability studies.',
    },
  });

  // 6. Separately Labeled Demonstration Products (for testing local e-commerce, cart, checkout & orders)
  const shwasDemo = await prisma.product.upsert({
    where: { slug: 'vitafit-shwas-demo' },
    update: {},
    create: {
      slug: 'vitafit-shwas-demo',
      name: 'VitaFit Shwas — Demonstration Pack',
      formulaCode: 'DEMO RECORD • Formula 1',
      subtitle: 'Local E-Commerce Sandbox Record (Not a Commercial Offering)',
      positioning:
        'Clearly labeled demonstration record used solely to test cart, checkout, coupon, inventory, and simulated order workflows offline.',
      traditionalReference: 'Dashamoola–Katutraya Kashayam (Sandbox Test Record)',
      shortDescription:
        'DEMONSTRATION RECORD: Simulated pack sizes and test pricing to verify local shopping cart, coupons, and offline payment simulation.',
      longDescription:
        'This is a clearly marked Demonstration Record created for offline localhost e-commerce verification. Actual VitaFit Shwas commercial packs, prices, and inventory have not been released.',
      pouchWeightGrams: 5,
      brewingWaterMl: 150,
      brewingMinutesMin: 2,
      brewingMinutesMax: 3,
      pouchMaterial: 'Proposed food-contact-grade cotton muslin (Demo Record)',
      themeAccent: 'forest',
      status: 'available_for_sale',
      isDemoRecord: true,
      safetyNotes: 'DEMONSTRATION RECORD ONLY — Prices and stock are synthetic values for local workflow testing.',
      storageNotes: 'Demonstration record.',
    },
  });

  const aarogyaDemo = await prisma.product.upsert({
    where: { slug: 'vitafit-aarogya-demo' },
    update: {},
    create: {
      slug: 'vitafit-aarogya-demo',
      name: 'VitaFit Aarogya — Demonstration Pack',
      formulaCode: 'DEMO RECORD • Formula 2',
      subtitle: 'Local E-Commerce Sandbox Record (Not a Commercial Offering)',
      positioning:
        'Clearly labeled demonstration record used solely to test cart, checkout, coupon, inventory, and simulated order workflows offline.',
      traditionalReference: '8-Ingredient Blend (Sandbox Test Record)',
      shortDescription:
        'DEMONSTRATION RECORD: Simulated pack sizes and test pricing to verify local shopping cart, coupons, and offline payment simulation.',
      longDescription:
        'This is a clearly marked Demonstration Record created for offline localhost e-commerce verification. Actual VitaFit Aarogya commercial packs, prices, and inventory have not been released.',
      pouchWeightGrams: 5,
      brewingWaterMl: 150,
      brewingMinutesMin: 2,
      brewingMinutesMax: 3,
      pouchMaterial: 'Proposed food-contact-grade cotton muslin (Demo Record)',
      themeAccent: 'ivory',
      status: 'available_for_sale',
      isDemoRecord: true,
      safetyNotes: 'DEMONSTRATION RECORD ONLY — Prices and stock are synthetic values for local workflow testing.',
      storageNotes: 'Demonstration record.',
    },
  });

  // Link Ingredients to both actual and demo products
  const shwasIngs: Array<[string, string, number]> = [
    ['bilva', 'Dashamoola (10 Classical Roots)', 1],
    ['agnimantha', 'Dashamoola (10 Classical Roots)', 2],
    ['shyonaka', 'Dashamoola (10 Classical Roots)', 3],
    ['patala', 'Dashamoola (10 Classical Roots)', 4],
    ['gambhari', 'Dashamoola (10 Classical Roots)', 5],
    ['brihati', 'Dashamoola (10 Classical Roots)', 6],
    ['kantakari', 'Dashamoola (10 Classical Roots)', 7],
    ['gokshura', 'Dashamoola (10 Classical Roots)', 8],
    ['shalaparni', 'Dashamoola (10 Classical Roots)', 9],
    ['prishnaparni', 'Dashamoola (10 Classical Roots)', 10],
    ['black-pepper', 'Trikatu (3 Pungent Spices)', 11],
    ['long-pepper', 'Trikatu (3 Pungent Spices)', 12],
    ['dry-ginger', 'Trikatu (3 Pungent Spices)', 13],
    ['vrisha-vasa', 'Additional Reference Herb', 14],
  ];

  const aarogyaIngs: Array<[string, string, number]> = [
    ['varun', 'Classical Botanicals', 1],
    ['punarnava', 'Classical Botanicals', 2],
    ['gokshura', 'Classical Botanicals', 3],
    ['shilajit', 'Organic-Mineral Material (Under Safety Review)', 4],
    ['tulsi', 'Household Herbs & Spices', 5],
    ['cinnamon', 'Household Herbs & Spices', 6],
    ['dry-ginger', 'Household Herbs & Spices', 7],
    ['black-pepper', 'Household Herbs & Spices', 8],
  ];

  for (const prodId of [shwasActual.id, shwasDemo.id]) {
    for (const [slug, groupLabel, order] of shwasIngs) {
      const ingId = ingMap.get(slug)!;
      await prisma.productIngredient.upsert({
        where: { productId_ingredientId: { productId: prodId, ingredientId: ingId } },
        update: { groupLabel, displayOrder: order },
        create: { productId: prodId, ingredientId: ingId, groupLabel, displayOrder: order },
      });
    }
  }

  for (const prodId of [aarogyaActual.id, aarogyaDemo.id]) {
    for (const [slug, groupLabel, order] of aarogyaIngs) {
      const ingId = ingMap.get(slug)!;
      await prisma.productIngredient.upsert({
        where: { productId_ingredientId: { productId: prodId, ingredientId: ingId } },
        update: { groupLabel, displayOrder: order },
        create: { productId: prodId, ingredientId: ingId, groupLabel, displayOrder: order },
      });
    }
  }

  // Attach Authentic Original Prototype Photos to Products
  const ensureImages = async (productId: string, imgs: Array<{ url: string; altText: string; caption: string; isPrimary: boolean; sortOrder: number }>) => {
    const existing = await prisma.productImage.count({ where: { productId } });
    if (existing === 0) {
      await prisma.productImage.createMany({
        data: imgs.map((i) => ({ ...i, productId, isOriginalPhoto: true })),
      });
    }
  };

  await ensureImages(shwasActual.id, [
    {
      url: '/images/original/item-inside-box.jpg',
      altText: 'Original VitaFit muslin pouch prototypes and branded sleeve',
      caption: 'Original physical prototype: stitched cotton muslin pouches and early branded card.',
      isPrimary: true,
      sortOrder: 1,
    },
    {
      url: '/images/original/box-from-outside.jpg',
      altText: 'Original VitaFit prototype outer box with circular seal',
      caption: 'Original prototype box displaying the VitaFit Est. 2023 crest.',
      isPrimary: false,
      sortOrder: 2,
    },
    {
      url: '/images/original/vitafit-shwas-guide.jpg',
      altText: 'VitaFit Shwas 14-ingredient traditional reference sheet',
      caption: 'Shwas Formula 1 reference overview (traditional uses only, pending validation).',
      isPrimary: false,
      sortOrder: 3,
    },
  ]);

  await ensureImages(aarogyaActual.id, [
    {
      url: '/images/original/item-inside-box-2.jpg',
      altText: 'Original VitaFit prototype box, wrapper, insert card, and muslin pouches flatlay',
      caption: 'Original prototype kit flatlay with early insert card and cotton muslin pouches.',
      isPrimary: true,
      sortOrder: 1,
    },
    {
      url: '/images/original/box-after-opening.jpg',
      altText: 'Opened VitaFit prototype box showing historical reference card',
      caption: 'Historical prototype label card inside box (reference material only — not an approved commercial label).',
      isPrimary: false,
      sortOrder: 2,
    },
    {
      url: '/images/original/vitafit-aarogya-guide.jpg',
      altText: 'VitaFit Aarogya 8-ingredient reference sheet',
      caption: 'Aarogya Formula 2 reference overview (traditional uses & Shilajit assessment note).',
      isPrimary: false,
      sortOrder: 3,
    },
  ]);

  await ensureImages(shwasDemo.id, [
    {
      url: '/images/original/item-inside-box.jpg',
      altText: 'Demonstration testing record using original VitaFit prototype pouch photo',
      caption: 'DEMONSTRATION RECORD — Uses original prototype photograph for local checkout testing.',
      isPrimary: true,
      sortOrder: 1,
    },
  ]);

  await ensureImages(aarogyaDemo.id, [
    {
      url: '/images/original/box-from-outside.jpg',
      altText: 'Demonstration testing record using original VitaFit prototype box photo',
      caption: 'DEMONSTRATION RECORD — Uses original prototype photograph for local checkout testing.',
      isPrimary: true,
      sortOrder: 1,
    },
  ]);

  // Variants for Actual Products (price 0, unapproved, 0 stock)
  const packCounts = [5, 10, 20, 30] as const;
  for (const [prefix, prod] of [
    ['SHWAS', shwasActual],
    ['AAROGYA', aarogyaActual],
  ] as const) {
    for (let idx = 0; idx < packCounts.length; idx++) {
      const count = packCounts[idx];
      const sku = `VF-${prefix}-${String(count).padStart(2, '0')}`;
      const variant = await prisma.productVariant.upsert({
        where: { sku },
        update: {},
        create: {
          productId: prod.id,
          sku,
          label: `${count} Pouches (Configurable Concept)`,
          pouchCount: count,
          pricePaise: 0,
          isFounderApproved: false,
          isActive: true,
          sortOrder: idx + 1,
        },
      });
      await prisma.inventory.upsert({
        where: { variantId: variant.id },
        update: {},
        create: { variantId: variant.id, stockQuantity: 0, reservedQuantity: 0 },
      });
    }
  }

  // Variants for Demonstration Records (synthetic test prices & stock for offline e-commerce testing)
  const demoPrices = { 5: 14900, 10: 27900, 20: 51900, 30: 74900 } as const;
  for (const [prefix, prod] of [
    ['SHWAS-DEMO', shwasDemo],
    ['AAROGYA-DEMO', aarogyaDemo],
  ] as const) {
    for (let idx = 0; idx < packCounts.length; idx++) {
      const count = packCounts[idx];
      const sku = `VF-${prefix}-${String(count).padStart(2, '0')}`;
      const variant = await prisma.productVariant.upsert({
        where: { sku },
        update: {},
        create: {
          productId: prod.id,
          sku,
          label: `${count} Pouches (Demo Test Pack)`,
          pouchCount: count,
          pricePaise: demoPrices[count],
          isFounderApproved: true,
          isActive: true,
          sortOrder: idx + 1,
        },
      });
      await prisma.inventory.upsert({
        where: { variantId: variant.id },
        update: {},
        create: { variantId: variant.id, stockQuantity: 50, reservedQuantity: 0 },
      });
    }
  }

  // Demo Coupon for testing local checkout
  await prisma.coupon.upsert({
    where: { code: 'VITAFITDEMO10' },
    update: {},
    create: {
      code: 'VITAFITDEMO10',
      description: 'Local Demonstration Test Coupon (10% off demo cart)',
      discountType: 'percentage',
      discountValue: 10,
      minOrderPaise: 10000,
      maxDiscountPaise: 20000,
      isActive: true,
    },
  });

  // Educational Journal Posts
  const posts = [
    {
      slug: 'decoction-vs-infusion-why-method-matters',
      title: 'Decoction vs. Infusion: Why Preparation Method Matters in Herbal Kadha',
      excerpt:
        'Understanding the technical distinction between traditional boiled Kashayam decoctions and hot-water pouch infusions.',
      category: 'Product Preparation Concepts',
      isFeatured: true,
      status: 'published',
      publishedAt: new Date('2026-02-10T10:00:00Z'),
      contentMarkdown: `## Traditional Kadha vs. Modern Steeping\n\nA traditional **Kadha (Kashayam)** is a decoction prepared by simmering botanicals in water and reducing the liquid volume. An **infusion**, by contrast, steeps pre-measured herbs in hot water.\n\n## Why Extraction Testing Comes First\n\nBecause steeping extracts a different profile of compounds than boiling, VitaFit treats our historical 150 ml and 2–3 minute steeping numbers strictly as prototype parameters. Before commercial release, particle size, muslin circulation, and extraction yield must be evaluated responsibly.`,
    },
    {
      slug: 'understanding-dashamoola-katutraya-shwas',
      title: 'Inside the Classical Reference Behind VitaFit Shwas',
      excerpt:
        'A transparent look at the 10 Dashamoola roots, the 3 Trikatu spices, and Vrisha / Vasa (Adhatoda vasica).',
      category: 'Herbal Ingredient Education',
      isFeatured: false,
      status: 'published',
      publishedAt: new Date('2026-03-01T10:00:00Z'),
      contentMarkdown: `## The 14-Ingredient Traditional Reference\n\n**VitaFit Shwas** draws inspiration from classical *Dashamoola–Katutraya Kashayam* with *Vrisha / Vasa*:\n\n- **Dashamoola (10)**: Bilva, Agnimantha, Shyonaka, Patala, Gambhari, Brihati, Kantakari, Gokshura, Shalaparni, Prishnaparni.\n- **Trikatu (3)**: Dry Ginger (Sonth), Black Pepper (Kali Mirch), Long Pepper (Pippali).\n- **Additional (1)**: Vrisha / Vasa (*Justicia adhatoda*).\n\n> Ingredient literature is educational context only — it does not constitute finished-product clinical proof.`,
    },
    {
      slug: 'from-school-prototype-2023-to-vitafit-3',
      title: 'From 2023 School Prototypes to Responsible Product Development',
      excerpt:
        'How VitaFit moved from early cotton muslin pouch prototypes to structured quality and regulatory preparation.',
      category: "VitaFit's Journey",
      isFeatured: false,
      status: 'published',
      publishedAt: new Date('2026-04-05T10:00:00Z'),
      contentMarkdown: `## Built From Real Household Friction\n\nVitaFit began in 2023 during the founders’ school years, progressing through physical unbleached cotton muslin prototypes, participation in **Business Blasters 2023–24** (Top-116 team recognition), community selling trials, and shortlisting at the **Seva First Innovation Challenge, iStart Rajasthan**.\n\n## Choosing Validation Before Claims\n\nRather than rushing into unverified marketing claims, VitaFit puts supplier qualification, heavy-metal screening (especially for Shilajit), regulatory classification, and food-contact pouch testing ahead of commercial launch.`,
    },
  ];

  for (const post of posts) {
    await prisma.journalPost.upsert({
      where: { slug: post.slug },
      update: {
        title: post.title,
        excerpt: post.excerpt,
        contentMarkdown: post.contentMarkdown,
      },
      create: post,
    });
  }

  console.log('✓ Seeded roles, initial admin/demo users, 2 actual products, 2 demo test records, 19 ingredients, and educational journal posts.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
