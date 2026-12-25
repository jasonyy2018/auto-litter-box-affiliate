import { getSettings, type CouponSetting } from './settings';

export type Coupon = CouponSetting;

export interface CouponValidationResult {
    isValid: boolean;
    discountAmount: number;
    message: string;
    coupon?: CouponSetting;
}

/**
 * Validate a coupon against an explicit coupon list (used by server-side order pricing
 * so the cart total and the PayPal charge always use the same rules).
 */
export function validateCouponList(
    list: CouponSetting[],
    code: string,
    subtotal: number
): CouponValidationResult {
    const cleanCode = String(code || '').trim().toUpperCase();
    const coupon = list.find((c) => c.code === cleanCode);

    if (!coupon) {
        return { isValid: false, discountAmount: 0, message: 'Invalid coupon code.' };
    }

    if (!coupon.isActive) {
        return { isValid: false, discountAmount: 0, message: 'This coupon is no longer active.' };
    }

    if (coupon.expiryDate && new Date() > new Date(coupon.expiryDate)) {
        return { isValid: false, discountAmount: 0, message: 'This coupon has expired.' };
    }

    if (coupon.minSubtotal && subtotal < coupon.minSubtotal) {
        return {
            isValid: false,
            discountAmount: 0,
            message: `Minimum purchase of $${coupon.minSubtotal.toFixed(2)} required for this coupon.`,
        };
    }

    let discountAmount = 0;
    if (coupon.type === 'percentage') {
        discountAmount = subtotal * coupon.value;
    } else {
        discountAmount = coupon.value;
    }

    if (discountAmount > subtotal) discountAmount = subtotal;

    return {
        isValid: true,
        discountAmount: parseFloat(discountAmount.toFixed(2)),
        message: coupon.type === 'percentage'
            ? `${(coupon.value * 100).toFixed(0)}% discount applied`
            : `$${coupon.value.toFixed(2)} discount applied`,
        coupon,
    };
}

/**
 * Validate a coupon using the coupon list stored in Admin → Site Settings.
 */
export async function validateCoupon(code: string, subtotal: number): Promise<CouponValidationResult> {
    const settings = await getSettings();
    return validateCouponList(settings.marketing.coupons, code, subtotal);
}
