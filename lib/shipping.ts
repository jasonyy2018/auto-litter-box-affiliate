import { getShopProductById } from './shopProducts';
import { getProductById, getProductBySlug } from './products';
import { calculateFreight, getProductDetail, type CJFreightProduct } from './cjApi';
import type { SiteSettings } from './settings';

export interface OrderLineInput {
  productId?: string;
  id?: string;
  variantId?: string;
  variantName?: string;
  sku?: string;
  quantity: number;
  price?: number | string;
}

export interface ResolvedLine {
  productId: string;
  name: string;
  variantId?: string;
  variantName?: string;
  quantity: number;
  price: number;
  image?: string;
  cjPid?: string;
  source: 'shop' | 'review';
}

export interface ShippingQuote {
  cost: number;
  method: string;
  message: string;
  isFree: boolean;
}

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/**
 * Resolve a cart line to an authoritative product + price from the catalog.
 * Accepts shop product ids, `shop-<review-slug>` ids from the review-page BuyButton,
 * or review product ids. Returns null for unknown products so callers can reject tampered carts.
 */
export async function resolveLine(input: OrderLineInput): Promise<ResolvedLine | null> {
  const id = String(input.productId || input.id || '').trim();
  const qty = Math.floor(Number(input.quantity));
  if (!id || !Number.isFinite(qty) || qty < 1) return null;
  const quantity = Math.min(99, qty);

  // 1. Shop catalog product (CJ-synced)
  const shopProduct = await getShopProductById(id);
  if (shopProduct) {
    let price = shopProduct.price;
    let variantName: string | undefined;
    if (input.variantId) {
      const variant = shopProduct.variants.find((v) => v.id === input.variantId);
      if (variant) {
        price = variant.price;
        variantName = variant.name;
      }
    }
    return {
      productId: shopProduct.id,
      name: shopProduct.name,
      variantId: input.variantId || undefined,
      variantName: input.variantName || variantName,
      quantity,
      price: round2(price),
      image: shopProduct.images?.[0],
      cjPid: shopProduct.cjPid || undefined,
      source: 'shop',
    };
  }

  // 2. Review product (data/products.json) — BuyButton uses id `shop-<slug>`
  const cleanId = id.startsWith('shop-') ? id.slice(5) : id;
  const hero = getProductBySlug(cleanId) || getProductById(cleanId);
  if (hero) {
    return {
      productId: hero.id,
      name: hero.name,
      quantity,
      price: round2(hero.price),
      image: hero.image,
      source: 'review',
    };
  }

  return null;
}

export async function resolveLines(inputs: OrderLineInput[]): Promise<{ lines: ResolvedLine[]; invalid: string[] }> {
  const lines: ResolvedLine[] = [];
  const invalid: string[] = [];
  for (const input of Array.isArray(inputs) ? inputs.slice(0, 50) : []) {
    const resolved = await resolveLine(input);
    if (resolved) lines.push(resolved);
    else invalid.push(String(input?.productId || input?.id || 'unknown'));
  }
  return { lines, invalid };
}

export async function calculateShippingQuote(opts: {
  lines: ResolvedLine[];
  zip?: string;
  subtotal: number;
  settings: SiteSettings;
}): Promise<ShippingQuote> {
  const { lines, zip, subtotal, settings } = opts;
  const threshold = settings.shipping.freeShippingThreshold;

  if (threshold > 0 && subtotal >= threshold) {
    return {
      cost: 0,
      method: 'Free Standard Shipping',
      message: `Free shipping on orders over $${threshold}`,
      isFree: true,
    };
  }

  // Try live CJ freight for shop products that have a CJ product id
  const cjProducts: CJFreightProduct[] = [];
  let totalItems = 0;

  for (const line of lines) {
    totalItems += line.quantity;
    if (!line.cjPid || !process.env.CJ_API_KEY) continue;

    let vid = '';
    if (line.variantId && line.variantId !== 'cj-var-default') {
      vid = line.variantId.startsWith('cj-var-') ? line.variantId.replace('cj-var-', '') : line.variantId;
    }
    if (!vid || vid === 'default') {
      try {
        const detail = await getProductDetail(line.cjPid);
        if (detail?.variants?.length) {
          const match = detail.variants.find(
            (v: any) => v.variantSku === line.variantId || v.variantNameEn === line.variantName
          );
          vid = match ? match.vid : detail.variants[0].vid;
        }
      } catch (e) {
        console.warn('[shipping] Failed to fetch variant VID for', line.cjPid, e);
      }
    }
    if (vid) cjProducts.push({ vid, quantity: line.quantity });
  }

  if (cjProducts.length > 0 && process.env.CJ_API_KEY && zip) {
    // CJ prices freight by ship-from country: US-warehouse stock only returns quotes when
    // startCountryCode is 'US', CN-warehouse stock only when it is 'CN' (the other origin
    // comes back with an empty list). Try the US warehouse first, then CN.
    for (const startCountryCode of ['US', 'CN']) {
      try {
        const options = await calculateFreight({ startCountryCode, endCountryCode: 'US', zip: String(zip), products: cjProducts });
        if (options && options.length > 0) {
          const selected = [...options].sort((a, b) => a.freightPrice - b.freightPrice)[0];
          return {
            cost: round2(selected.freightPrice),
            method: selected.logisticName,
            message: `Calculated via ${selected.logisticName} (${selected.shippingTime})`,
            isFree: round2(selected.freightPrice) === 0,
          };
        }
      } catch (err) {
        console.warn(`[shipping] Live CJ freight calculation (start ${startCountryCode}) failed:`, err);
      }
    }
  }

  // Flat-rate fallback driven by Admin → Site Settings
  const count = Math.max(1, totalItems);
  const cost = round2(settings.shipping.fallbackBaseRate + (count - 1) * settings.shipping.fallbackPerItemRate);
  return {
    cost,
    method: settings.shipping.standardLabel,
    message: `Calculated via ${settings.shipping.standardLabel} (flat rate)`,
    isFree: cost === 0,
  };
}
