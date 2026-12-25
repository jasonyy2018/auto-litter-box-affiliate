/**
 * Client-safe site settings: types, defaults and normalization.
 * Keep this file free of server-only imports (Prisma, fs, etc.) so client
 * components such as Header/Footer can import it. DB access lives in lib/settings.ts.
 */

export interface CouponSetting {
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minSubtotal?: number;
  expiryDate?: string;
  isActive: boolean;
  description?: string;
}

export interface SiteSettings {
  store: {
    name: string;
    tagline: string;
    supportEmail: string;
    currency: string;
  };
  shipping: {
    freeShippingThreshold: number;
    fallbackBaseRate: number;
    fallbackPerItemRate: number;
    standardLabel: string;
  };
  announcement: {
    enabled: boolean;
    shippingText: string;
    promoText: string;
    returnsText: string;
  };
  newsletter: {
    enabled: boolean;
    title: string;
    description: string;
    buttonLabel: string;
    successMessage: string;
    placeholder: string;
    privacyNote: string;
  };
  marketing: {
    coupons: CouponSetting[];
    affiliateDisclosure: string;
  };
  analytics: {
    ga4MeasurementId: string;
    metaPixelId: string;
    tiktokPixelId: string;
    pinterestTagId: string;
    matomoEnabled: boolean;
    matomoUrl: string;
    matomoSiteId: string;
  };
  seo: {
    googleSiteVerification: string;
  };
  trust: {
    returnWindowDays: number;
  };
}

export const DEFAULT_SETTINGS: SiteSettings = {
  store: {
    name: 'BrightCycle',
    tagline: 'Home & Appliance Care Essentials',
    supportEmail: 'support@alit.togomol.com',
    currency: 'USD',
  },
  shipping: {
    freeShippingThreshold: 50,
    fallbackBaseRate: 9.95,
    fallbackPerItemRate: 1.5,
    standardLabel: 'Standard Shipping',
  },
  announcement: {
    enabled: true,
    shippingText: 'US warehouse: free shipping on orders over $50',
    promoText: 'Buy 2 packs: 10% off $29+ with SAVE10 · Buy 3: 15% off $44+ with SAVE15',
    returnsText: '30-day returns',
  },
  newsletter: {
    enabled: true,
    title: 'Cleaning shortcuts, straight to your inbox',
    description: 'Occasional emails with practical appliance-care tips, restock reminders for consumables, and subscriber-only coupon codes. No spam.',
    buttonLabel: 'Subscribe',
    successMessage: 'Thanks — you are on the list.',
    placeholder: 'Enter your email address',
    privacyNote: 'We only use your email for updates from BrightCycle. Unsubscribe at any time.',
  },
  marketing: {
    coupons: [
      {
        code: 'HOME15',
        type: 'fixed',
        value: 15,
        minSubtotal: 150,
        expiryDate: '2027-12-31T23:59:59.000Z',
        isActive: true,
        description: '$15 off orders of $150 or more',
      },
      {
        code: 'SAVE10',
        type: 'percentage',
        value: 0.1,
        minSubtotal: 29,
        expiryDate: '2027-12-31T23:59:59.000Z',
        isActive: true,
        description: '10% off orders of $29 or more (2+ packs)',
      },
      {
        code: 'SAVE15',
        type: 'percentage',
        value: 0.15,
        minSubtotal: 44,
        expiryDate: '2027-12-31T23:59:59.000Z',
        isActive: true,
        description: '15% off orders of $44 or more (3+ packs)',
      },
    ],
    affiliateDisclosure:
      'Disclosure: BrightCycle sells these products directly and may earn a commission from links on this site.',
  },
  analytics: {
    ga4MeasurementId: '',
    metaPixelId: '',
    tiktokPixelId: '',
    pinterestTagId: '',
    matomoEnabled: true,
    matomoUrl: '//matomo.wisdomitc.com/',
    matomoSiteId: '6',
  },
  seo: {
    googleSiteVerification: '',
  },
  trust: {
    returnWindowDays: 30,
  },
};

export type PublicSettings = Omit<SiteSettings, 'seo'>;

/** localStorage key used to carry a bundle coupon (e.g. SAVE10) from the product page to checkout. */
export const PENDING_COUPON_STORAGE_KEY = 'alit_pending_coupon';

function str(value: unknown, fallback: string, max = 500): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, max);
}

function optionalStr(value: unknown, max = 200): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function num(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === 'string' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeCoupon(raw: any): CouponSetting | null {
  if (!raw || typeof raw !== 'object') return null;
  const code = typeof raw.code === 'string' ? raw.code.trim().toUpperCase().replace(/\s+/g, '').slice(0, 32) : '';
  if (!code) return null;
  const type: CouponSetting['type'] = raw.type === 'percentage' ? 'percentage' : 'fixed';
  const value = num(raw.value, 0, 0, type === 'percentage' ? 0.9 : 100000);
  if (value <= 0) return null;
  const minSubtotal = raw.minSubtotal === undefined || raw.minSubtotal === null || raw.minSubtotal === ''
    ? undefined
    : num(raw.minSubtotal, 0, 0, 1000000);
  const expiryDate = typeof raw.expiryDate === 'string' && raw.expiryDate.trim() ? raw.expiryDate.trim() : undefined;
  const description = optionalStr(raw.description, 120) || undefined;
  return {
    code,
    type,
    value,
    minSubtotal,
    expiryDate,
    isActive: raw.isActive !== false,
    description,
  };
}

export function normalizeSettings(input: any, base: SiteSettings = DEFAULT_SETTINGS): SiteSettings {
  const src = input && typeof input === 'object' ? input : {};
  const couponsRaw = Array.isArray(src.marketing?.coupons) ? src.marketing.coupons : base.marketing.coupons;
  const seen = new Set<string>();
  const coupons: CouponSetting[] = [];
  for (const raw of couponsRaw) {
    const c = normalizeCoupon(raw);
    if (c && !seen.has(c.code)) {
      seen.add(c.code);
      coupons.push(c);
    }
  }

  return {
    store: {
      name: str(src.store?.name, base.store.name, 80),
      tagline: str(src.store?.tagline, base.store.tagline, 80),
      supportEmail: optionalStr(src.store?.supportEmail, 120) || base.store.supportEmail,
      currency: optionalStr(src.store?.currency, 8).toUpperCase() || base.store.currency,
    },
    shipping: {
      freeShippingThreshold: num(src.shipping?.freeShippingThreshold, base.shipping.freeShippingThreshold, 0, 100000),
      fallbackBaseRate: num(src.shipping?.fallbackBaseRate, base.shipping.fallbackBaseRate, 0, 10000),
      fallbackPerItemRate: num(src.shipping?.fallbackPerItemRate, base.shipping.fallbackPerItemRate, 0, 1000),
      standardLabel: str(src.shipping?.standardLabel, base.shipping.standardLabel, 60),
    },
    announcement: {
      enabled: src.announcement?.enabled !== false,
      shippingText: optionalStr(src.announcement?.shippingText, 160),
      promoText: optionalStr(src.announcement?.promoText, 160),
      returnsText: optionalStr(src.announcement?.returnsText, 120),
    },
    newsletter: {
      enabled: src.newsletter?.enabled !== false,
      title: str(src.newsletter?.title, base.newsletter.title, 120),
      description: str(src.newsletter?.description, base.newsletter.description, 400),
      buttonLabel: str(src.newsletter?.buttonLabel, base.newsletter.buttonLabel, 40),
      successMessage: str(src.newsletter?.successMessage, base.newsletter.successMessage, 160),
      placeholder: str(src.newsletter?.placeholder, base.newsletter.placeholder, 80),
      privacyNote: str(src.newsletter?.privacyNote, base.newsletter.privacyNote, 240),
    },
    marketing: {
      coupons,
      affiliateDisclosure: str(src.marketing?.affiliateDisclosure, base.marketing.affiliateDisclosure, 500),
    },
    analytics: {
      ga4MeasurementId: optionalStr(src.analytics?.ga4MeasurementId, 40),
      metaPixelId: optionalStr(src.analytics?.metaPixelId, 40),
      tiktokPixelId: optionalStr(src.analytics?.tiktokPixelId, 40),
      pinterestTagId: optionalStr(src.analytics?.pinterestTagId, 40) || optionalStr(process.env.NEXT_PUBLIC_PINTEREST_TAG_ID, 40),
      matomoEnabled: src.analytics?.matomoEnabled !== false,
      matomoUrl: optionalStr(src.analytics?.matomoUrl, 200) || base.analytics.matomoUrl,
      matomoSiteId: optionalStr(src.analytics?.matomoSiteId, 20) || base.analytics.matomoSiteId,
    },
    seo: {
      googleSiteVerification: optionalStr(src.seo?.googleSiteVerification, 120),
    },
    trust: {
      returnWindowDays: Math.round(num(src.trust?.returnWindowDays, base.trust.returnWindowDays, 0, 365)),
    },
  };
}
