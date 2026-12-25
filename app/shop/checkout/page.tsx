'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useCart } from '@/lib/CartContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Shield, Lock, Truck, AlertCircle, CheckCircle, ArrowLeft, Tag, X } from 'lucide-react';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import { PENDING_COUPON_STORAGE_KEY, type CouponSetting } from '@/lib/settingsShared';

interface ShippingSettings {
    freeShippingThreshold: number;
    fallbackBaseRate: number;
    fallbackPerItemRate: number;
    standardLabel: string;
    currency: string;
}

const DEFAULT_SHIPPING: ShippingSettings = {
    freeShippingThreshold: 50,
    fallbackBaseRate: 9.95,
    fallbackPerItemRate: 1.5,
    standardLabel: 'Standard Shipping',
    currency: 'USD',
};

export default function CheckoutPage() {
    const { items, subtotal, clearCart, itemCount } = useCart();
    const router = useRouter();
    const [clientId, setClientId] = useState<string | null>(null);
    const [isClientLoaded, setIsClientLoaded] = useState(false);
    const [shippingSettings, setShippingSettings] = useState<ShippingSettings>(DEFAULT_SHIPPING);

    // Shipping address state
    const [fullName, setFullName] = useState('');
    const [streetAddress, setStreetAddress] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('');
    const [zip, setZip] = useState('');

    // Shipping calculation states
    const [shippingCost, setShippingCost] = useState<number | null>(null);
    const [isCalculating, setIsCalculating] = useState(false);
    const [shippingMessage, setShippingMessage] = useState('Enter a 5-digit US ZIP code to calculate shipping.');
    const [shippingMethod, setShippingMethod] = useState('');

    // Coupon state
    const [couponInput, setCouponInput] = useState('');
    const [couponLoading, setCouponLoading] = useState(false);
    const [couponError, setCouponError] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number; message: string } | null>(null);
    const [couponForSubtotal, setCouponForSubtotal] = useState<number | null>(null);
    const [coupons, setCoupons] = useState<CouponSetting[]>([]);

    // Totals returned by the server when the PayPal order is created
    const [serverOrder, setServerOrder] = useState<{ orderID: string; total: number; currency: string } | null>(null);

    const freeThreshold = shippingSettings.freeShippingThreshold;
    const currency = shippingSettings.currency;

    useEffect(() => {
        fetch('/api/paypal/config')
            .then((res) => res.json())
            .then((data) => {
                if (data.clientId) setClientId(data.clientId);
            })
            .catch((err) => console.error('Failed to load PayPal config', err));

        fetch('/api/settings')
            .then((res) => res.json())
            .then((data) => {
                const s = data?.data?.shipping;
                if (s) {
                    setShippingSettings({
                        freeShippingThreshold: Number(s.freeShippingThreshold ?? 50),
                        fallbackBaseRate: Number(s.fallbackBaseRate ?? 9.95),
                        fallbackPerItemRate: Number(s.fallbackPerItemRate ?? 1.5),
                        standardLabel: s.standardLabel || 'Standard Shipping',
                        currency: data?.data?.store?.currency || 'USD',
                    });
                }
                const couponList = data?.data?.marketing?.coupons;
                if (Array.isArray(couponList)) setCoupons(couponList);
            })
            .catch((err) => console.error('Failed to load store settings', err))
            .finally(() => setIsClientLoaded(true));
    }, []);

    useEffect(() => {
        if (isClientLoaded && itemCount === 0) {
            router.push('/shop');
        }
    }, [isClientLoaded, itemCount, router]);

    // Re-validate an applied coupon whenever the cart subtotal changes
    useEffect(() => {
        if (appliedCoupon && couponForSubtotal !== null && Math.abs(couponForSubtotal - subtotal) > 0.005) {
            setAppliedCoupon(null);
            setCouponForSubtotal(null);
            setCouponError('Your cart changed — please apply the code again.');
        }
    }, [subtotal, appliedCoupon, couponForSubtotal]);

    // Handle real-time shipping cost fetching
    useEffect(() => {
        if (subtotal >= freeThreshold) {
            setShippingCost(0);
            setShippingMessage(`Free shipping on orders over $${freeThreshold}`);
            setShippingMethod('Free Standard Shipping');
            return;
        }

        if (/^\d{5}$/.test(zip)) {
            const fetchShippingCost = async () => {
                setIsCalculating(true);
                try {
                    const res = await fetch('/api/cj/shipping', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            zip,
                            items: items.map((i) => ({
                                productId: i.id,
                                variantId: i.variantId,
                                quantity: i.quantity,
                            })),
                        }),
                    });
                    const data = await res.json();
                    if (data.shippingCost !== undefined) {
                        setShippingCost(data.shippingCost);
                        setShippingMessage(data.message || 'Calculated shipping cost');
                        setShippingMethod(data.method || shippingSettings.standardLabel);
                    } else {
                        setShippingCost(shippingSettings.fallbackBaseRate);
                        setShippingMessage(`Calculated via ${shippingSettings.standardLabel}`);
                        setShippingMethod(shippingSettings.standardLabel);
                    }
                } catch (err) {
                    console.error('Error fetching shipping cost:', err);
                    setShippingCost(shippingSettings.fallbackBaseRate);
                    setShippingMessage(`Calculated via ${shippingSettings.standardLabel}`);
                    setShippingMethod(shippingSettings.standardLabel);
                } finally {
                    setIsCalculating(false);
                }
            };
            fetchShippingCost();
        } else {
            setShippingCost(null);
            setShippingMessage('Please enter a 5-digit US ZIP code to calculate shipping.');
            setShippingMethod('');
        }
    }, [zip, subtotal, items, freeThreshold, shippingSettings.fallbackBaseRate, shippingSettings.standardLabel]);

    const discount = appliedCoupon?.discountAmount || 0;
    const finalShippingCost = shippingCost !== null ? shippingCost : (subtotal >= freeThreshold ? 0 : shippingSettings.fallbackBaseRate);
    const orderTotal = Math.max(0, subtotal - discount) + finalShippingCost;

    const isAddressValid =
        fullName.trim() !== '' &&
        streetAddress.trim() !== '' &&
        city.trim() !== '' &&
        state.trim() !== '' &&
        /^\d{5}$/.test(zip);

    const canPay = isAddressValid && shippingCost !== null;

    const cartItemKey = useMemo(() => items.map((i) => `${i.id}:${i.variantId || ''}:${i.quantity}`).join('|'), [items]);

    // Best active coupon for the current subtotal (suggested with one click).
    const bestCoupon = useMemo(() => {
        if (coupons.length === 0 || subtotal <= 0) return null;
        const now = Date.now();
        let best: { code: string; discount: number; description?: string } | null = null;
        for (const c of coupons) {
            if (!c.isActive) continue;
            if (c.expiryDate && new Date(c.expiryDate).getTime() < now) continue;
            if (c.minSubtotal && subtotal < c.minSubtotal) continue;
            const raw = c.type === 'percentage' ? subtotal * c.value : c.value;
            const d = Math.round(Math.min(subtotal, raw) * 100) / 100;
            if (d > 0 && (!best || d > best.discount)) best = { code: c.code, discount: d, description: c.description };
        }
        return best;
    }, [coupons, subtotal]);

    const applyCouponCode = useCallback(async (raw: string) => {
        const code = raw.trim().toUpperCase();
        if (!code) return;
        setCouponLoading(true);
        setCouponError('');
        try {
            const res = await fetch('/api/coupons/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code, subtotal }),
            });
            const data = await res.json();
            if (data.isValid) {
                setAppliedCoupon({ code: code.toUpperCase(), discountAmount: data.discountAmount, message: data.message });
                setCouponForSubtotal(subtotal);
                setCouponError('');
            } else {
                setAppliedCoupon(null);
                setCouponError(data.message || 'Invalid coupon code.');
            }
        } catch {
            setCouponError('Could not validate coupon. Please try again.');
        } finally {
            setCouponLoading(false);
        }
    }, [subtotal]);

    const applyCoupon = () => applyCouponCode(couponInput);

    // Auto-apply a bundle coupon carried over from the product page (e.g. SAVE10 for 2 packs).
    useEffect(() => {
        if (appliedCoupon || couponLoading) return;
        if (coupons.length === 0 || subtotal <= 0) return;
        let pending = '';
        try {
            pending = (localStorage.getItem(PENDING_COUPON_STORAGE_KEY) || '').trim().toUpperCase();
        } catch {
            return;
        }
        if (!pending) return;
        const match = coupons.find((c) => c.code.toUpperCase() === pending);
        if (!match) {
            try { localStorage.removeItem(PENDING_COUPON_STORAGE_KEY); } catch { /* ignore */ }
            return;
        }
        // Wait until the cart qualifies for the threshold; once applied the key is cleared.
        if (match.minSubtotal && subtotal < match.minSubtotal) return;
        try { localStorage.removeItem(PENDING_COUPON_STORAGE_KEY); } catch { /* ignore */ }
        applyCouponCode(pending);
    }, [coupons, subtotal, appliedCoupon, couponLoading, applyCouponCode]);

    const activeCoupons = coupons.filter(
        (c) => c.isActive && (!c.expiryDate || new Date(c.expiryDate).getTime() > Date.now())
    );

    const removeCoupon = () => {
        setAppliedCoupon(null);
        setCouponForSubtotal(null);
        setCouponInput('');
        setCouponError('');
    };

    if (!isClientLoaded) return null;
    if (itemCount === 0) return null;

    return (
        <div className="bg-[#FAF9F6] min-h-screen pt-12 pb-24">
            <div className="max-w-6xl mx-auto px-6">
                <div className="mb-8 flex items-center justify-between">
                    <Link href="/shop" className="flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors text-sm font-medium">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Shop
                    </Link>
                    <h1 className="text-3xl font-extrabold text-text-primary flex items-center gap-2">
                        <Shield className="w-8 h-8 text-primary-600" />
                        Secure Checkout
                    </h1>
                </div>

                <div className="grid lg:grid-cols-12 gap-12 items-start">
                    {/* Left Column: Address Form */}
                    <div className="lg:col-span-7 bg-white p-8 rounded-3xl border border-[#E5E4E1] shadow-sm">
                        <h2 className="text-2xl font-bold mb-6 text-text-primary flex items-center gap-2 border-b pb-4">
                            <Truck className="w-6 h-6 text-primary-600" />
                            1. Shipping Details
                        </h2>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-text-secondary mb-2">Full Name</label>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="John Doe"
                                    className="w-full px-4 py-3 rounded-xl border border-[#E5E4E1] focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-text-secondary mb-2">Street Address</label>
                                <input
                                    type="text"
                                    value={streetAddress}
                                    onChange={(e) => setStreetAddress(e.target.value)}
                                    placeholder="123 Main St, Apt 4B"
                                    className="w-full px-4 py-3 rounded-xl border border-[#E5E4E1] focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-text-secondary mb-2">City</label>
                                    <input
                                        type="text"
                                        value={city}
                                        onChange={(e) => setCity(e.target.value)}
                                        placeholder="Los Angeles"
                                        className="w-full px-4 py-3 rounded-xl border border-[#E5E4E1] focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-text-secondary mb-2">State</label>
                                    <input
                                        type="text"
                                        value={state}
                                        onChange={(e) => setState(e.target.value)}
                                        placeholder="CA"
                                        className="w-full px-4 py-3 rounded-xl border border-[#E5E4E1] focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-text-secondary mb-2">
                                    US ZIP Code
                                    {subtotal < freeThreshold && (
                                        <span className="text-xs text-primary-600 font-normal ml-2">
                                            (Required for live shipping cost calculation)
                                        </span>
                                    )}
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        maxLength={5}
                                        value={zip}
                                        onChange={(e) => setZip(e.target.value.replace(/\D/g, ''))}
                                        placeholder="90001"
                                        className="w-full px-4 py-3 rounded-xl border border-[#E5E4E1] focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all font-mono tracking-wider"
                                    />
                                    {isCalculating && (
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Order Summary & Pay */}
                    <div className="lg:col-span-5 space-y-8">
                        {/* Order Summary */}
                        <div className="bg-white p-8 rounded-3xl border border-[#E5E4E1] shadow-sm">
                            <h2 className="text-xl font-bold mb-6 text-text-primary border-b pb-4">Order Summary</h2>
                            <div className="space-y-4 max-h-48 overflow-y-auto pr-2 mb-6">
                                {items.map((item) => (
                                    <div key={`${item.id}-${item.variantId || ''}`} className="flex justify-between items-center text-sm">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-lg overflow-hidden bg-white shrink-0 border border-[#E5E4E1]">
                                                <Image src={item.image} alt={item.name} width={48} height={48} className="w-full h-full object-cover" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-text-primary line-clamp-1">{item.name}</p>
                                                {item.variantName && <p className="text-[10px] text-text-muted">{item.variantName}</p>}
                                                <p className="text-[10px] text-text-muted">Qty: {item.quantity}</p>
                                            </div>
                                        </div>
                                        <p className="font-bold text-text-primary">${(item.price * item.quantity).toFixed(2)}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Coupon */}
                            <div className="border-t border-[#E5E4E1] pt-4 pb-2">
                                {appliedCoupon ? (
                                    <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-3 py-2.5 text-sm">
                                        <span className="flex items-center gap-2 font-bold text-green-800">
                                            <Tag className="w-4 h-4" /> {appliedCoupon.code} · -${appliedCoupon.discountAmount.toFixed(2)}
                                        </span>
                                        <button type="button" onClick={removeCoupon} className="text-green-700 hover:text-green-900" aria-label="Remove coupon">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <div>
                                        {bestCoupon && (
                                            <div className="mb-2 flex items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                                                <span className="text-xs text-amber-900 font-semibold flex items-center gap-1.5">
                                                    <Tag className="w-3.5 h-3.5 shrink-0" />
                                                    <span>
                                                        You qualify for <span className="font-mono font-black">{bestCoupon.code}</span> — save ${bestCoupon.discount.toFixed(2)}
                                                    </span>
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => applyCouponCode(bestCoupon.code)}
                                                    disabled={couponLoading}
                                                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shrink-0 disabled:opacity-60"
                                                >
                                                    Apply
                                                </button>
                                            </div>
                                        )}
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={couponInput}
                                                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                                                placeholder="Coupon code"
                                                className="flex-1 px-3 py-2.5 rounded-xl border border-[#E5E4E1] text-sm font-mono uppercase focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                                            />
                                            <button
                                                type="button"
                                                onClick={applyCoupon}
                                                disabled={couponLoading || !couponInput.trim()}
                                                className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 disabled:opacity-50"
                                            >
                                                {couponLoading ? '...' : 'Apply'}
                                            </button>
                                        </div>
                                        {couponError && <p className="text-xs text-red-600 mt-1.5">{couponError}</p>}
                                        {activeCoupons.length > 0 && (
                                            <p className="text-[11px] text-text-muted mt-2">
                                                Active codes: {activeCoupons.map((c) => c.code).join(' · ')}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="border-t border-[#E5E4E1] pt-4 space-y-3">
                                <div className="flex justify-between text-text-secondary text-sm">
                                    <span>Subtotal</span>
                                    <span>${subtotal.toFixed(2)}</span>
                                </div>
                                {discount > 0 && (
                                    <div className="flex justify-between text-green-700 text-sm font-medium">
                                        <span>Coupon discount</span>
                                        <span>-${discount.toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-text-secondary text-sm items-center">
                                    <span>Shipping</span>
                                    {shippingCost === null ? (
                                        <span className="text-primary-600 text-xs flex items-center gap-1 font-medium">
                                            <AlertCircle className="w-3.5 h-3.5" />
                                            Pending ZIP code
                                        </span>
                                    ) : (
                                        <span className={shippingCost === 0 ? 'text-green-600 font-bold' : 'text-text-primary font-medium'}>
                                            {shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}
                                        </span>
                                    )}
                                </div>

                                {/* Shipping details card inside summary */}
                                <div className={`text-xs p-3 rounded-xl transition-all duration-300 ${
                                    shippingCost === null ? 'bg-orange-50 text-orange-800 border border-orange-100' : 'bg-green-50 text-green-800 border border-green-100'
                                }`}>
                                    {shippingCost === null ? (
                                        <p className="flex items-start gap-2">
                                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                            <span>{shippingMessage}</span>
                                        </p>
                                    ) : (
                                        <p className="flex items-start gap-2 font-medium">
                                            <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-green-600" />
                                            <span>
                                                {shippingMessage} {shippingMethod && `(${shippingMethod})`}
                                            </span>
                                        </p>
                                    )}
                                </div>

                                <div className="flex justify-between text-lg font-bold text-text-primary mt-4 pt-4 border-t border-[#E5E4E1]">
                                    <span>Total</span>
                                    <span>${orderTotal.toFixed(2)} {currency}</span>
                                </div>
                                <p className="text-[11px] text-text-muted">
                                    Prices, discounts and shipping are confirmed by our server when you click Pay.
                                </p>
                            </div>
                        </div>

                        {/* Payment */}
                        <div className="bg-white p-8 rounded-3xl border border-[#E5E4E1] shadow-sm">
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 border-b pb-4">
                                <Lock className="w-5 h-5 text-primary-600" />
                                2. Payment Method
                            </h2>

                            {!canPay ? (
                                <div className="bg-orange-50 text-orange-800 p-6 rounded-2xl border border-orange-200 text-sm">
                                    <p className="font-bold mb-2 flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4" />
                                        Address Required
                                    </p>
                                    <p className="leading-relaxed">
                                        Please complete the Shipping Details form on the left. Specifically, enter a valid 5-digit US ZIP code to unlock payment options.
                                    </p>
                                </div>
                            ) : !clientId ? (
                                <div className="bg-orange-50 text-orange-800 p-6 rounded-2xl border border-orange-200">
                                    <p className="font-semibold mb-2">Payment Initializing...</p>
                                    <p className="text-sm">We are loading the payment providers. Please wait.</p>
                                </div>
                            ) : (
                                <div className="bg-white rounded-2xl relative z-0">
                                    <PayPalScriptProvider key={currency} options={{ clientId, currency }}>
                                        <PayPalButtons
                                            key={cartItemKey + (appliedCoupon?.code || '')}
                                            createOrder={async () => {
                                                const res = await fetch('/api/paypal/create-order', {
                                                    method: 'POST',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify({
                                                        items: items.map((i) => ({
                                                            productId: i.id,
                                                            variantId: i.variantId,
                                                            quantity: i.quantity,
                                                        })),
                                                        zip,
                                                        couponCode: appliedCoupon?.code,
                                                    }),
                                                });
                                                const orderData = await res.json();
                                                if (orderData.orderID) {
                                                    setServerOrder({
                                                        orderID: orderData.orderID,
                                                        total: orderData.total,
                                                        currency: orderData.currency || currency,
                                                    });
                                                    return orderData.orderID;
                                                }
                                                const message = orderData.error || 'Failed to create PayPal order';
                                                setCouponError(message);
                                                alert(message);
                                                throw new Error(message);
                                            }}
                                            onApprove={async (data: any) => {
                                                const res = await fetch('/api/paypal/capture-order', {
                                                    method: 'POST',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify({
                                                        orderID: data.orderID,
                                                        shippingAddress: {
                                                            fullName,
                                                            streetAddress,
                                                            city,
                                                            state,
                                                            zip,
                                                        },
                                                        referredBy: localStorage.getItem('referred_by') || undefined,
                                                    }),
                                                });
                                                const captureData = await res.json();
                                                if (captureData.success) {
                                                    const paidValue = serverOrder?.orderID === data.orderID ? (serverOrder?.total ?? orderTotal) : orderTotal;
                                                    clearCart();
                                                    router.push(
                                                        `/shop/order-success?orderId=${encodeURIComponent(data.orderID)}&value=${paidValue.toFixed(2)}&currency=${encodeURIComponent(currency)}`
                                                    );
                                                } else {
                                                    alert('Payment failed: ' + captureData.error);
                                                }
                                            }}
                                            onError={(err) => {
                                                console.error('PayPal Checkout Error:', err);
                                            }}
                                            style={{ layout: 'vertical', color: 'blue', shape: 'rect', label: 'pay' }}
                                        />
                                    </PayPalScriptProvider>
                                </div>
                            )}

                            <div className="mt-6 flex items-start gap-3 text-xs text-text-muted">
                                <Shield className="w-5 h-5 text-primary-600 shrink-0" />
                                <p>
                                    Payments are processed securely by PayPal. Your delivery address is shared with our US fulfilment partner to prepare shipment.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
