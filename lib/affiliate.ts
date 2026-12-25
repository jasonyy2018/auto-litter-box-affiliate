// BrightCycle — E-Commerce Direct Store & Partner Tracking

export const affiliateConfig = {
  tracking: {
    enabled: true,
    utmSource: 'brightcycle',
    utmMedium: 'direct',
  },
};

export interface AffiliateLink {
  url: string;
  platform: 'direct' | 'partner';
  productId: string;
  productName: string;
}

/**
 * Add UTM parameters to any store link
 */
export function addUtmParams(url: string, campaign: string): string {
  const { utmSource, utmMedium } = affiliateConfig.tracking;
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}utm_source=${utmSource}&utm_medium=${utmMedium}&utm_campaign=${campaign}`;
}

/**
 * Track store & referral click
 */
export function trackAffiliateClick(link: AffiliateLink): void {
  if (typeof window !== 'undefined' && affiliateConfig.tracking.enabled) {
    if (typeof gtag !== 'undefined') {
      gtag('event', 'product_click', {
        event_category: 'ecommerce',
        event_label: link.productName,
        platform: link.platform,
        product_id: link.productId,
      });
    }

    console.log('Store product click tracked:', {
      product: link.productName,
      platform: link.platform,
      url: link.url,
    });
  }
}

/**
 * Direct Store disclosures
 */
export const affiliateDisclosure = {
  short: 'Disclosure: BrightCycle sells these products directly and may earn a commission from links on this page. Prices and availability may change.',
  full: `BrightCycle is an independent US-warehouse store for home and appliance care essentials — cleaning and descaling tablets for garbage disposals, washing machines and coffee machines — plus hand-picked cat litter boxes and enclosures. Products are shipped from US warehouses, with free standard shipping on qualifying orders.`,
  ftc: `BrightCycle provides curated home and appliance care essentials. Orders are processed securely through PayPal, and returns are covered by our 30-day return policy.`,
};

/**
 * Product Direct Store links mapping
 */
export const productAffiliateLinks: Record<string, {
  direct?: string;
}> = {
  'nebula-pro-self-cleaning-litter-box': {
    direct: '/shop',
  },
  'aura-max-odor-control-litter-box': {
    direct: '/shop',
  },
  'orbit-smart-litter-box': {
    direct: '/shop',
  },
};

/**
 * Get direct store link for a product
 */
export function getAffiliateLink(
  productSlug: string,
  preferredPlatform: 'direct' = 'direct'
): string {
  const links = productAffiliateLinks[productSlug];
  return links?.direct || `/shop`;
}

/**
 * Get all store links for a product
 */
export function getAllAffiliateLinks(productSlug: string) {
  return productAffiliateLinks[productSlug] || { direct: '/shop' };
}

// Declare gtag and _paq for TypeScript
declare global {
  var _paq: any[] | undefined;
  function gtag(...args: any[]): void;
}
