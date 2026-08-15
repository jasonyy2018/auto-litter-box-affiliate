// AutoLitterBox Pro — E-Commerce Direct Store & Partner Tracking

export const affiliateConfig = {
  tracking: {
    enabled: true,
    utmSource: 'autolitterboxpro',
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
  short: 'All products are shipped directly from certified US warehouses with 100% satisfaction guarantee.',
  full: `AutoLitterBox Pro is an independent smart pet technology store and review platform. Products are shipped directly from our US fulfillment warehouses with free express shipping on orders over $49.`,
  ftc: `AutoLitterBox Pro provides curated smart pet solutions. All orders are processed securely with 256-bit SSL encryption and backed by our 30-day money-back guarantee.`,
};

/**
 * Product Direct Store links mapping
 */
export const productAffiliateLinks: Record<string, {
  direct?: string;
}> = {
  'litter-robot-4': {
    direct: '/shop',
  },
  'petkit-pura-max': {
    direct: '/shop',
  },
  'catlink-scooper': {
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
