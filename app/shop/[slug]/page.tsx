'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import SafeImage from '@/components/SafeImage';
import { stripHtmlTags } from '@/lib/cjSanitizer';
import {
    Minus, Plus, ShoppingCart, ChevronRight, Truck, Shield, RotateCcw, Package, AlertTriangle,
    Sparkles, Check, Mail, Layers,
} from 'lucide-react';
import { useCart } from '@/lib/CartContext';
import type { ShopProduct } from '@/lib/shopProducts';
import type { CouponSetting } from '@/lib/settingsShared';
import { PENDING_COUPON_STORAGE_KEY } from '@/lib/settingsShared';
import ShopProductCard from '@/components/ShopProductCard';

interface BundleOption {
    qty: number;
    label: string;
    subtotal: number;
    discount: number;
    total: number;
    perPack: number;
    couponCode?: string;
    couponLabel?: string;
}

function findBestCoupon(coupons: CouponSetting[], subtotal: number): { coupon: CouponSetting; discount: number } | null {
    const now = Date.now();
    let best: { coupon: CouponSetting; discount: number } | null = null;
    for (const c of coupons) {
        if (!c.isActive) continue;
        if (c.expiryDate && new Date(c.expiryDate).getTime() < now) continue;
        if (c.minSubtotal && subtotal < c.minSubtotal) continue;
        const raw = c.type === 'percentage' ? subtotal * c.value : c.value;
        const discount = Math.round(Math.min(subtotal, raw) * 100) / 100;
        if (discount <= 0) continue;
        if (!best || discount > best.discount) best = { coupon: c, discount };
    }
    return best;
}

function addBusinessDays(from: Date, days: number): Date {
    const d = new Date(from);
    let added = 0;
    while (added < days) {
        d.setDate(d.getDate() + 1);
        const day = d.getDay();
        if (day !== 0 && day !== 6) added++;
    }
    return d;
}

function computeDeliveryWindow(shippingTime?: string): { minDays: number; maxDays: number; start: string; end: string } | null {
    const m = (shippingTime || '').match(/(\d+)\s*(?:-|–|—|to)\s*(\d+)/i);
    if (!m) return null;
    const minDays = parseInt(m[1], 10);
    const maxDays = parseInt(m[2], 10);
    if (!minDays || !maxDays) return null;
    const today = new Date();
    const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    // 1–2 business days for the warehouse to hand over the parcel, then carrier transit.
    const start = addBusinessDays(today, minDays + 1);
    const end = addBusinessDays(today, maxDays + 2);
    return { minDays, maxDays, start: fmt(start), end: fmt(end) };
}

export default function ShopProductDetailPage() {
    const params = useParams();
    const slug = params.slug as string;
    const { addToCart } = useCart();
    const [product, setProduct] = useState<ShopProduct | null>(null);
    const [relatedProducts, setRelatedProducts] = useState<ShopProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [bundleQty, setBundleQty] = useState(0);
    const [selectedVariant, setSelectedVariant] = useState<string | undefined>(undefined);
    const [addedSuccess, setAddedSuccess] = useState(false);
    // Public store settings (loaded from /api/settings)
    const [coupons, setCoupons] = useState<CouponSetting[]>([]);
    const [freeThreshold, setFreeThreshold] = useState(50);
    const [returnDays, setReturnDays] = useState(30);
    const [storeName, setStoreName] = useState('AutoLitterBox Pro');
    const [supportEmail, setSupportEmail] = useState('support@alit.togomol.com');

    useEffect(() => {
        fetch('/api/settings')
            .then((res) => res.json())
            .then((data) => {
                const s = data?.data;
                if (!s) return;
                setCoupons((s.marketing?.coupons || []).filter((c: CouponSetting) => c.isActive));
                const ft = Number(s.shipping?.freeShippingThreshold);
                if (Number.isFinite(ft) && ft >= 0) setFreeThreshold(ft);
                const rd = Number(s.trust?.returnWindowDays);
                if (Number.isFinite(rd) && rd > 0) setReturnDays(rd);
                if (s.store?.name) setStoreName(s.store.name);
                if (s.store?.supportEmail) setSupportEmail(s.store.supportEmail);
            })
            .catch(() => { /* defaults are fine */ });
    }, []);

    useEffect(() => {
        fetchProduct();
    }, [slug]);

    async function fetchProduct() {
        setLoading(true);
        setSelectedImage(0);
        setSelectedVariant(undefined);
        setQuantity(1);
        setBundleQty(0);
        try {
            const res = await fetch(`/api/shop/products/${slug}`);
            const data = await res.json();
            if (data.success) {
                const found: ShopProduct = data.data.product;
                setProduct(found);
                // Related products: same category first, then other in-stock items
                const relRes = await fetch(`/api/shop/products?size=100`);
                const relData = await relRes.json();
                if (relData.success) {
                    const others = (relData.data.products as ShopProduct[]).filter(
                        (p) => p.id !== found.id && p.cjStatus !== 'discontinued'
                    );
                    const sameCategory = others.filter((p) => p.category === found.category);
                    const rest = others.filter((p) => p.category !== found.category);
                    setRelatedProducts([...sameCategory, ...rest].slice(0, 4));
                }
            } else {
                setProduct(null);
            }
        } catch (error) {
            console.error('Failed to fetch product:', error);
        } finally {
            setLoading(false);
        }
    }

    const isDiscontinued = !!product && product.cjStatus === 'discontinued';
    const currentVariant = product ? product.variants.find((v) => v.id === selectedVariant) : undefined;
    const displayPrice = product ? (currentVariant ? currentVariant.price : product.price) : 0;
    const isConsumable = product?.category === 'Appliance Care';

    const bundleOptions: BundleOption[] = useMemo(() => {
        if (!product || product.cjStatus === 'discontinued' || !isConsumable) return [];
        const opts: BundleOption[] = [];
        for (const qty of [1, 2, 3]) {
            const subtotal = Math.round(displayPrice * qty * 100) / 100;
            const best = qty > 1 ? findBestCoupon(coupons, subtotal) : null;
            const discount = best?.discount ?? 0;
            const total = Math.round((subtotal - discount) * 100) / 100;
            opts.push({
                qty,
                label: qty === 1 ? '1 Pack' : `${qty} Packs`,
                subtotal,
                discount,
                total,
                perPack: Math.round((total / qty) * 100) / 100,
                couponCode: best?.coupon.code,
                couponLabel: best
                    ? best.coupon.type === 'percentage'
                        ? `${Math.round(best.coupon.value * 100)}% off`
                        : `$${best.coupon.value} off`
                    : undefined,
            });
        }
        // Only show the picker if a multi-pack option actually earns a discount from an active coupon.
        return opts.some((o) => o.qty > 1 && o.discount > 0) ? opts : [];
    }, [product, isConsumable, displayPrice, coupons]);

    // Keep the pending coupon in sync with the selected bundle (used by checkout to auto-apply).
    useEffect(() => {
        if (!product || bundleOptions.length === 0) return;
        const opt = bundleOptions.find((o) => o.qty === bundleQty);
        if (bundleQty > 1 && opt?.couponCode) {
            try { localStorage.setItem(PENDING_COUPON_STORAGE_KEY, opt.couponCode); } catch { /* ignore */ }
        }
    }, [bundleQty, bundleOptions, product]);

    const delivery = useMemo(() => (product ? computeDeliveryWindow(product.shippingTime) : null), [product]);

    if (loading) {
        return (
            <div className="bg-white min-h-screen">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-20 py-8 sm:py-12">
                    <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 animate-pulse">
                        <div className="aspect-square bg-surface-bg rounded-2xl sm:rounded-[32px]" />
                        <div className="space-y-4">
                            <div className="h-4 bg-surface-bg rounded w-1/4" />
                            <div className="h-8 sm:h-10 bg-surface-bg rounded w-3/4" />
                            <div className="h-6 bg-surface-bg rounded w-1/3" />
                            <div className="h-24 bg-surface-bg rounded" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="bg-white min-h-screen flex items-center justify-center px-4">
                <div className="text-center py-16">
                    <Package className="w-16 h-16 text-[#D1D0CD] mx-auto mb-4" />
                    <h1 className="text-2xl font-bold text-text-primary mb-2">Product Not Found</h1>
                    <p className="text-text-muted mb-6 text-sm">The product you&apos;re looking for doesn&apos;t exist or has moved.</p>
                    <Link href="/shop" className="px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white font-bold rounded-xl inline-block shadow-md">
                        Back to Shop
                    </Link>
                </div>
            </div>
        );
    }

    const categoryHref = product.category ? `/shop?category=${encodeURIComponent(product.category)}` : '/shop';
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const discountedBundle = bundleOptions.find((o) => o.qty === bundleQty && o.discount > 0);
    const freeShipUnlocked = Math.round(displayPrice * quantity * 100) / 100 >= freeThreshold;

    const productSchema = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: stripHtmlTags(product.description || product.shortDescription || '').slice(0, 600),
        image: product.images.slice(0, 6),
        sku: product.sku || product.id,
        category: product.category,
        offers: {
            '@type': 'Offer',
            url: `${origin}/shop/${product.slug}`,
            priceCurrency: product.currency || 'USD',
            price: displayPrice.toFixed(2),
            availability: isDiscontinued ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: { '@type': 'Organization', name: storeName },
            shippingDetails: {
                '@type': 'OfferShippingDetails',
                shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'US' },
                deliveryTime: {
                    '@type': 'ShippingDeliveryTime',
                    handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
                    transitTime: {
                        '@type': 'QuantitativeValue',
                        minValue: delivery?.minDays ?? 3,
                        maxValue: delivery?.maxDays ?? 7,
                        unitCode: 'DAY',
                    },
                },
            },
            hasMerchantReturnPolicy: {
                '@type': 'MerchantReturnPolicy',
                applicableCountry: 'US',
                returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
                merchantReturnDays: returnDays,
                returnMethod: 'https://schema.org/ReturnByMail',
            },
        },
    };

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Shop', item: `${origin}/shop` },
            ...(product.category
                ? [{ '@type': 'ListItem', position: 3, name: product.category, item: `${origin}${categoryHref}` }]
                : []),
            { '@type': 'ListItem', position: product.category ? 4 : 3, name: product.name, item: `${origin}/shop/${product.slug}` },
        ],
    };

    const handleAddToCart = () => {
        if (isDiscontinued) return;
        addToCart({
            id: product.id,
            slug: product.slug,
            name: product.name + (currentVariant ? ` - ${currentVariant.name}` : ''),
            price: displayPrice,
            image: currentVariant?.image || product.images[0] || '',
            variantId: selectedVariant,
            variantName: currentVariant?.name,
        }, quantity);

        setAddedSuccess(true);
        setTimeout(() => setAddedSuccess(false), 2500);
    };

    /** Set quantity (used by both the stepper and the bundle picker) and sync the pending checkout coupon. */
    const applyQuantity = (qty: number) => {
        const next = Math.max(1, qty);
        setQuantity(next);
        const opt = bundleOptions.find((o) => o.qty === next);
        setBundleQty(opt ? next : 0);
        try {
            if (opt && next > 1 && opt.couponCode) {
                localStorage.setItem(PENDING_COUPON_STORAGE_KEY, opt.couponCode);
            } else if (next <= 1) {
                localStorage.removeItem(PENDING_COUPON_STORAGE_KEY);
            }
        } catch { /* localStorage unavailable */ }
    };

    const discount = product.originalPrice && product.originalPrice > displayPrice
        ? Math.round(((product.originalPrice - displayPrice) / product.originalPrice) * 100)
        : 0;

    return (
        <div className="bg-white min-h-screen overflow-x-hidden font-sans">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

            {/* Discontinued Banner */}
            {isDiscontinued && (
                <div className="bg-red-600 text-white py-3 px-4 sm:px-6">
                    <div className="max-w-7xl mx-auto flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 shrink-0" />
                        <div className="text-xs sm:text-sm">
                            <span className="font-bold">Out of Stock</span>
                            {product.discontinuedReason && (
                                <span className="ml-2 text-red-100">
                                    — {product.discontinuedReason.replace(/^CJ API:\s*/i, '')}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Breadcrumb */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-20 py-4 sm:py-6">
                <nav className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-text-muted overflow-hidden" aria-label="Breadcrumb">
                    <Link href="/" className="hover:text-primary-600 transition-colors shrink-0">Home</Link>
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    <Link href="/shop" className="hover:text-primary-600 transition-colors shrink-0">Shop</Link>
                    {product.category && (
                        <>
                            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                            <Link href={categoryHref} className="hover:text-primary-600 transition-colors shrink-0">
                                {product.category}
                            </Link>
                        </>
                    )}
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    <span className="text-text-primary font-medium truncate">{product.name}</span>
                </nav>
            </div>

            {/* Product Detail Main Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-20 pb-16 sm:pb-20">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
                    {/* Left: Images Showcase */}
                    <div className="w-full">
                        <div className={`aspect-square bg-[#FBFBFA] rounded-2xl sm:rounded-[32px] overflow-hidden mb-3 sm:mb-4 relative border border-[#E5E4E1] flex items-center justify-center p-4 sm:p-8 ${isDiscontinued ? 'opacity-60' : ''}`}>
                            {/* Top Badges */}
                            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 flex flex-col gap-1.5">
                                {discount > 0 && !isDiscontinued && (
                                    <span className="bg-red-500 text-white text-[10px] sm:text-xs font-black px-2.5 py-1 rounded-full shadow-2xs">
                                        -{discount}% OFF
                                    </span>
                                )}
                            </div>

                            <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10">
                                <span className="bg-slate-900/90 text-white text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full shadow-2xs flex items-center gap-1">
                                    <Truck className="w-3 h-3 text-emerald-400" />
                                    <span>{product.warehouse === 'US' ? 'US Warehouse Stock' : 'Shipping Stock'}</span>
                                </span>
                            </div>

                            {product.images[selectedImage] ? (
                                <SafeImage
                                    src={product.images[selectedImage]}
                                    alt={product.name}
                                    fill
                                    className={`object-contain transition-transform duration-300 ${isDiscontinued ? 'grayscale' : ''}`}
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                    priority
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-text-muted">
                                    <Package className="w-20 h-20" />
                                </div>
                            )}
                        </div>

                        {/* Thumbnail Selector */}
                        {product.images.length > 1 && (
                            <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 scrollbar-none">
                                {product.images.map((img, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        onClick={() => setSelectedImage(i)}
                                        className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer relative p-1 bg-[#FBFBFA] ${
                                            selectedImage === i ? 'border-primary-600 scale-102 shadow-sm' : 'border-[#E5E4E1] hover:border-primary-300'
                                        }`}
                                    >
                                        <SafeImage
                                            src={img}
                                            alt={`${product.name} thumbnail ${i + 1}`}
                                            fill
                                            className={`object-contain ${isDiscontinued ? 'grayscale' : ''}`}
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right: Info & Purchase Controls */}
                    <div className="flex flex-col justify-start w-full">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                            <Link
                                href={categoryHref}
                                className="text-[11px] sm:text-xs text-primary-700 bg-primary-50 hover:bg-primary-100 px-2.5 py-0.5 rounded-full font-extrabold uppercase tracking-wider transition-colors"
                            >
                                {product.category || 'Shop'}
                            </Link>
                            {!isDiscontinued ? (
                                <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                                    <Sparkles className="w-3 h-3 text-amber-500" />
                                    In Stock · Ready to Ship
                                </span>
                            ) : (
                                <span className="text-[11px] text-red-600 font-bold flex items-center gap-1">
                                    <AlertTriangle className="w-3 h-3" />
                                    Out of Stock
                                </span>
                            )}
                        </div>

                        <h1 className="text-2xl sm:text-3xl lg:text-[36px] font-black text-text-primary leading-tight mb-4">
                            {product.name}
                        </h1>

                        {/* Price Area */}
                        <div className="flex flex-wrap items-baseline gap-3 mb-6 p-4 bg-surface-bg rounded-2xl border border-gray-100">
                            <span className={`text-2xl sm:text-3xl font-black ${isDiscontinued ? 'text-text-muted line-through' : 'text-primary-700'}`}>
                                ${displayPrice.toFixed(2)}
                            </span>
                            {!isDiscontinued && product.originalPrice && (
                                <span className="text-base sm:text-lg text-text-muted line-through">
                                    ${product.originalPrice.toFixed(2)}
                                </span>
                            )}
                            {!isDiscontinued && product.originalPrice && (
                                <span className="px-2.5 py-0.5 bg-red-100 text-red-700 text-xs font-black rounded-lg">
                                    Save ${(product.originalPrice - displayPrice).toFixed(2)}
                                </span>
                            )}
                        </div>

                        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-6 font-medium">
                            {stripHtmlTags(product.shortDescription || product.description)}
                        </p>

                        {/* Variants Selector */}
                        {!isDiscontinued && product.variants.length > 0 && (
                            <div className="mb-6">
                                <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider mb-2.5">
                                    Select Option / Color:
                                </h3>
                                <div className="flex flex-wrap gap-2 sm:gap-2.5">
                                    {product.variants.map(variant => (
                                        <button
                                            key={variant.id}
                                            type="button"
                                            onClick={() => setSelectedVariant(variant.id === selectedVariant ? undefined : variant.id)}
                                            className={`px-3.5 py-2 rounded-xl text-xs font-bold border-2 transition-all cursor-pointer ${
                                                selectedVariant === variant.id
                                                    ? 'border-primary-600 bg-primary-50 text-primary-700 shadow-2xs'
                                                    : 'border-[#E5E4E1] bg-white text-text-secondary hover:border-primary-300'
                                            }`}
                                        >
                                            {variant.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Bundle & Save (multi-pack picker for consumables, driven by active coupons) */}
                        {!isDiscontinued && bundleOptions.length > 0 && (
                            <div className="mb-6">
                                <div className="flex items-center justify-between gap-2 mb-2.5">
                                    <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
                                        <Layers className="w-3.5 h-3.5 text-primary-600" />
                                        Bundle &amp; Save
                                    </h3>
                                    <span className="text-[11px] text-text-muted font-medium">Code applied automatically at checkout</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                                    {bundleOptions.map((opt) => {
                                        const active = bundleQty === opt.qty;
                                        const freeShip = opt.subtotal >= freeThreshold;
                                        return (
                                            <button
                                                key={opt.qty}
                                                type="button"
                                                onClick={() => applyQuantity(opt.qty)}
                                                aria-pressed={active}
                                                className={`relative text-left p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                                                    active
                                                        ? 'border-primary-600 bg-primary-50 shadow-2xs'
                                                        : 'border-[#E5E4E1] bg-white hover:border-primary-300'
                                                }`}
                                            >
                                                {opt.couponCode && (
                                                    <span className="absolute -top-2 right-2 bg-amber-400 text-slate-950 text-[9px] font-black px-1.5 py-0.5 rounded-full whitespace-nowrap">
                                                        {opt.couponLabel}
                                                    </span>
                                                )}
                                                <p className="text-xs font-extrabold text-text-primary">{opt.label}</p>
                                                {opt.discount > 0 ? (
                                                    <>
                                                        <p className="text-[11px] text-text-muted line-through mt-0.5">${opt.subtotal.toFixed(2)}</p>
                                                        <p className="text-base font-black text-primary-700 leading-tight">${opt.total.toFixed(2)}</p>
                                                        <p className="text-[10px] text-text-muted mt-0.5">${opt.perPack.toFixed(2)} / pack</p>
                                                        <p className="text-[10px] font-bold text-amber-700 mt-0.5">Code {opt.couponCode}</p>
                                                    </>
                                                ) : (
                                                    <>
                                                        <p className="text-base font-black text-primary-700 leading-tight mt-0.5">${opt.total.toFixed(2)}</p>
                                                        <p className="text-[10px] text-text-muted mt-0.5">per pack</p>
                                                        <p className="text-[10px] text-text-muted mt-0.5">Single pack</p>
                                                    </>
                                                )}
                                                {freeShip && opt.qty > 1 && (
                                                    <p className="text-[10px] font-bold text-emerald-700 mt-0.5">+ Free US shipping</p>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Quantity & Add to Cart Controls (100% Mobile Responsive) */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-3">
                            {!isDiscontinued && (
                                <div className="flex items-center justify-between sm:justify-start bg-surface-bg rounded-xl border border-[#E5E4E1] p-1 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => applyQuantity(quantity - 1)}
                                        className="w-10 h-10 flex items-center justify-center hover:bg-gray-200 rounded-lg transition-colors cursor-pointer text-text-primary"
                                        aria-label="Decrease quantity"
                                    >
                                        <Minus className="w-4 h-4" />
                                    </button>
                                    <span className="w-10 text-center font-black text-sm text-text-primary">{quantity}</span>
                                    <button
                                        type="button"
                                        onClick={() => applyQuantity(quantity + 1)}
                                        className="w-10 h-10 flex items-center justify-center hover:bg-gray-200 rounded-lg transition-colors cursor-pointer text-text-primary"
                                        aria-label="Increase quantity"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </div>
                            )}

                            {isDiscontinued ? (
                                <div className="flex-1 py-3.5 bg-gray-100 text-gray-400 font-bold text-sm rounded-xl flex items-center justify-center gap-2 cursor-not-allowed select-none">
                                    <AlertTriangle className="w-4 h-4" />
                                    <span>Item Out of Stock</span>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleAddToCart}
                                    className={`flex-1 py-3.5 sm:py-4 px-6 rounded-xl font-extrabold text-sm sm:text-base transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2 cursor-pointer ${
                                        addedSuccess
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-primary-600 hover:bg-primary-500 text-white hover:shadow-xl'
                                    }`}
                                >
                                    {addedSuccess ? (
                                        <>
                                            <Check className="w-5 h-5 text-white" />
                                            <span>Added to Cart!</span>
                                        </>
                                    ) : (
                                        <>
                                            <ShoppingCart className="w-5 h-5 text-white" />
                                            <span>Add to Cart — ${(displayPrice * quantity).toFixed(2)}</span>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>

                        {/* Savings hint under the buy box */}
                        {!isDiscontinued && (
                            <div className="mb-6 min-h-[20px] text-[11px] sm:text-xs font-semibold">
                                {discountedBundle ? (
                                    <p className="text-amber-800">
                                        {discountedBundle.label}: pay ${discountedBundle.total.toFixed(2)} — coupon{' '}
                                        <span className="font-mono font-black">{discountedBundle.couponCode}</span> is applied automatically at checkout.
                                    </p>
                                ) : freeShipUnlocked ? (
                                    <p className="text-emerald-700">This order qualifies for free standard US shipping.</p>
                                ) : (
                                    <p className="text-text-muted">
                                        Add ${(freeThreshold - displayPrice * quantity).toFixed(2)} more to unlock free US shipping.
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Delivery, returns & support */}
                        {!isDiscontinued && (
                            <div className="mb-6 rounded-2xl border border-[#E5E4E1] bg-white divide-y divide-[#E5E4E1]">
                                <div className="flex items-start gap-3 p-3.5">
                                    <Truck className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                                    <div className="text-xs sm:text-sm">
                                        <p className="font-bold text-text-primary">
                                            {delivery ? `Estimated delivery: ${delivery.start} – ${delivery.end}` : 'Ships from our US warehouse'}
                                        </p>
                                        <p className="text-text-muted mt-0.5">
                                            {product.shippingOrigin || 'US Domestic Warehouse'} · {product.shippingTime || '3–7 business days'} · Free shipping over ${freeThreshold}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 p-3.5">
                                    <RotateCcw className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                                    <div className="text-xs sm:text-sm">
                                        <p className="font-bold text-text-primary">{returnDays}-day returns</p>
                                        <p className="text-text-muted mt-0.5">
                                            Unused items in original packaging —{' '}
                                            <Link href="/returns" className="text-primary-700 font-semibold hover:underline">read the policy</Link>
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 p-3.5">
                                    <Mail className="w-4 h-4 text-primary-600 mt-0.5 shrink-0" />
                                    <div className="text-xs sm:text-sm">
                                        <p className="font-bold text-text-primary">Questions before you buy?</p>
                                        <p className="text-text-muted mt-0.5">
                                            Email <a href={`mailto:${supportEmail}`} className="text-primary-700 font-semibold hover:underline">{supportEmail}</a> — we reply within 1 business day.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Trust Badges */}
                        <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-6 border-t border-[#E5E4E1]">
                            {[
                                { icon: <Truck className="w-4 h-4 sm:w-5 sm:h-5" />, label: 'US Warehouse', desc: `Free over $${freeThreshold}` },
                                { icon: <Shield className="w-4 h-4 sm:w-5 sm:h-5" />, label: 'PayPal Protected', desc: 'Secure Checkout' },
                                { icon: <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />, label: `${returnDays}-Day Returns`, desc: 'Hassle-free' },
                            ].map((item, i) => (
                                <div key={i} className="text-center p-2 rounded-xl bg-surface-bg/60">
                                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white rounded-full flex items-center justify-center mx-auto mb-1.5 text-primary-600 shadow-2xs border border-gray-100">
                                        {item.icon}
                                    </div>
                                    <p className="text-[10px] sm:text-xs font-bold text-text-primary leading-tight">{item.label}</p>
                                    <p className="text-[9px] sm:text-[10px] text-text-muted mt-0.5">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Product Description Section (With Strict Mobile Responsive Reset) */}
                {product.description && (
                    <div className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-[#E5E4E1]">
                        <h2 className="text-xl sm:text-2xl font-black text-text-primary mb-4 sm:mb-6">
                            Product Specifications &amp; Overview
                        </h2>
                        <div
                            className="prose prose-sm sm:prose-base max-w-none text-text-secondary overflow-hidden break-words [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-2xl [&_img]:my-4 [&_img]:mx-auto [&_table]:w-full [&_table]:overflow-x-auto [&_table]:block [&_p]:leading-relaxed [&_p]:mb-3"
                            dangerouslySetInnerHTML={{ __html: product.description }}
                        />
                    </div>
                )}

                {/* Related Products Grid */}
                {relatedProducts.length > 0 && (
                    <div className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-[#E5E4E1]">
                        <h2 className="text-xl sm:text-2xl font-black text-text-primary mb-6 sm:mb-8">
                            {isDiscontinued ? 'In-Stock Alternatives' : 'You May Also Like'}
                        </h2>
                        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                            {relatedProducts.map(p => (
                                <ShopProductCard key={p.id} product={p} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
