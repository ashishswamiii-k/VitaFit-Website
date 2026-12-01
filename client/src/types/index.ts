export type AppMode = 'local_demonstration' | 'pre_launch' | 'future_production';

export type ProductStatus =
  | 'development_stage'
  | 'coming_soon'
  | 'available_for_sale'
  | 'out_of_stock'
  | 'archived';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: 'customer' | 'admin' | 'moderator' | string;
  preferredLanguage: 'en' | 'hi' | string;
  preferredTheme: 'botanical' | 'forest-dark' | string;
  marketingOptIn?: boolean;
  orderUpdatesOptIn?: boolean;
  deletionRequestedAt?: string | null;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  label: string;
  pouchCount: number;
  pricePaise: number;
  compareAtPaise?: number | null;
  isFounderApproved: boolean;
  isActive: boolean;
  sortOrder: number;
  inventory?: {
    id: string;
    stockQuantity: number;
    reservedQuantity: number;
    lowStockThreshold: number;
  } | null;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  altText: string;
  caption?: string | null;
  isOriginalPhoto: boolean;
  isPrimary: boolean;
  sortOrder: number;
}

export interface Ingredient {
  id: string;
  slug: string;
  traditionalName: string;
  hindiName?: string | null;
  commonName: string;
  botanicalName?: string | null;
  botanicalVerified: boolean;
  category: string;
  traditionalApplications: string;
  preparationNotes: string;
  safetyConsiderations: string;
  referenceSources: string;
  products?: Array<{
    groupLabel: string;
    displayOrder: number;
    product: { id: string; slug: string; name: string; isDemoRecord: boolean };
  }>;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  formulaCode: string;
  subtitle: string;
  positioning: string;
  traditionalReference?: string | null;
  shortDescription: string;
  longDescription: string;
  pouchWeightGrams: number;
  brewingWaterMl: number;
  brewingMinutesMin: number;
  brewingMinutesMax: number;
  pouchMaterial: string;
  themeAccent: 'forest' | 'ivory' | string;
  status: ProductStatus | string;
  launchDate?: string | null;
  isDemoRecord: boolean;
  safetyNotes: string;
  storageNotes: string;
  variants: ProductVariant[];
  images: ProductImage[];
  ingredients: Array<{
    groupLabel: string;
    displayOrder: number;
    ingredient: Ingredient;
  }>;
}

export interface WebsiteSetting {
  id: number;
  appMode: AppMode | string;
  announcementText: string;
  announcementEnabled: boolean;
  checkoutEnabled: boolean;
  taxRateBps: number;
  freeShippingPaise: number;
  shippingFeePaise: number;
  brandEmail: string;
  brandWhatsapp: string;
  heroHeadline: string;
  heroSubheadline: string;
  faqJson: string;
  policiesJson: string;
}

export interface CartLine {
  variantId: string;
  productId: string;
  productSlug: string;
  productName: string;
  variantLabel: string;
  pouchCount: number;
  unitPricePaise: number;
  quantity: number;
  isDemoRecord: boolean;
  imageUrl?: string;
}

export interface Address {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode?: string | null;
  country: string;
  isDefault: boolean;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  billingAddress: string;
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;
  couponCode?: string | null;
  paymentMethod: string;
  isDemoOrder: boolean;
  status: string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  items: Array<{
    id: string;
    productId: string;
    variantId: string;
    productName: string;
    variantLabel: string;
    unitPricePaise: number;
    quantity: number;
    lineTotalPaise: number;
  }>;
  payments: Array<{
    id: string;
    provider: string;
    providerRef: string;
    method: string;
    amountPaise: number;
    status: string;
    isDemo: boolean;
    failureReason?: string | null;
  }>;
  shipment?: {
    id: string;
    carrier?: string | null;
    trackingNumber?: string | null;
    isSimulated: boolean;
    status: string;
    timelineJson: string;
  } | null;
}

export interface ReviewRecord {
  id: string;
  productId?: string | null;
  product?: { name: string; slug: string } | null;
  authorName: string;
  rating: number;
  category: string;
  comment: string;
  consentPublic: boolean;
  isVerifiedPurchase: boolean;
  moderationStatus: string;
  adminResponse?: string | null;
  createdAt: string;
}

export interface FeedbackRecord {
  id: string;
  productId?: string | null;
  product?: { name: string } | null;
  authorName: string;
  email?: string | null;
  rating?: number | null;
  category: string;
  message: string;
  isPublicConsent: boolean;
  isAnonymous: boolean;
  status: string;
  adminReply?: string | null;
  repliedAt?: string | null;
  createdAt: string;
  attachments?: Array<{ id: string; fileName: string; storagePath: string }>;
}

export interface EnquiryRecord {
  id: string;
  enquiryType: string;
  name: string;
  email: string;
  phone?: string | null;
  organization?: string | null;
  city?: string | null;
  message: string;
  status: string;
  adminNotes?: string | null;
  createdAt: string;
}

export interface JournalPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentMarkdown: string;
  category: string;
  isFeatured: boolean;
  status: string;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  category: string;
  isRead: boolean;
  createdAt: string;
}

export interface FaqEntry {
  id: string;
  category: string;
  question: string;
  answer: string;
}
