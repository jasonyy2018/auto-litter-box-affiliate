'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import SafeImage from '@/components/SafeImage';
import { stripHtmlTags } from '@/lib/cjSanitizer';
import { Minus, Plus, ShoppingCart, ChevronRight, Truck, Shield, RotateCcw, Package, AlertTriangle, Sparkles, Check } from 'lucide-react';
import { useCart } from '@/lib/CartContext';
import type { ShopProduct } from '@/lib/shopProducts';
import ShopProductCard from '@/components/ShopProductCard';
import FrequentlyBoughtTogether from '@/components/FrequentlyBoughtTogether';
import ProductHighlightsGrid from '@/components/ProductHighlightsGrid';

// Pet categories that use the litter-box bundle builder and "What to Look For" grid.
// Newer non-pet categories (e.g. Appliance Care) skip those pet-specific blocks.
const PET_CATEGORIES = new Set([
    'Smart Cat Litter Box',
    'Mats & Accessories',
    'Smart Feeders & Waterers',
    'Liners & Waste Bags',
    'Grooming & Wellness',
    'Deodorizers & Filters',
]);

export default function ShopProductDetailPage() {
    const params = useParams();
    const slug = params.slug as string;
    const { addToCart } = useCart();
    const [product, setProduct] = useState<ShopProduct | null>(null);
    const [relatedProducts, setRelatedProducts] = useState<ShopProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [selectedVariant, setSelectedVariant] = useState<string | undefined>(undefined);
    const [addedSuccess, setAddedSuccess] = useState(false);

    useEffect(() => {
        fetchProduct();
    }, [slug]);

    async function fetchProduct() {
        setLoading(true);
        try {
            const res = await fetch(`/api/shop/products/${slug}`);
            const data = await res.json();
            if (data.success) {
                const found: ShopProduct = data.data.product;
                setProduct(found);
                // Get related products from the full listing
                const relRes = await fetch(`/api/shop/products?size=100`);
                const relData = await relRes.json();
                if (relData.success) {
                    const related = relData.data.products
                        .filter((p: ShopProduct) => p.id !== found.id && p.cjStatus !== 'discontinued')
                        .slice(0, 4);
                    setRelatedProducts(related);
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

    const isDiscontinued = product.cjStatus === 'discontinued';
    const currentVariant = product.variants.find(v => v.id === selectedVariant);
    const displayPrice = currentVariant ? currentVariant.price : product.price;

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

    const discount = product.originalPrice && product.originalPrice > displayPrice
        ? Math.round(((product.originalPrice - displayPrice) / product.originalPrice) * 100)
        : 0;

    return (
        <div className="bg-white min-h-screen overflow-x-hidden font-sans">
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
                <nav className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-text-muted overflow-hidden">
                    <Link href="/" className="hover:text-primary-600 transition-colors shrink-0">Home</Link>
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    <Link href="/shop" className="hover:text-primary-600 transition-colors shrink-0">Shop</Link>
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
                                    <span>US Warehouse Stock</span>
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
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-[11px] sm:text-xs text-primary-700 bg-primary-50 px-2.5 py-0.5 rounded-full font-extrabold uppercase tracking-wider">
                                {product.category || 'Smart Pet Tech'}
                            </span>
                            <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                                <Sparkles className="w-3 h-3 text-amber-500" />
                                In Stock Ready to Ship
                            </span>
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

                        {/* Quantity & Add to Cart Controls (100% Mobile Responsive) */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
                            {!isDiscontinued && (
                                <div className="flex items-center justify-between sm:justify-start bg-surface-bg rounded-xl border border-[#E5E4E1] p-1 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="w-10 h-10 flex items-center justify-center hover:bg-gray-200 rounded-lg transition-colors cursor-pointer text-text-primary"
                                        aria-label="Decrease quantity"
                                    >
                                        <Minus className="w-4 h-4" />
                                    </button>
                                    <span className="w-10 text-center font-black text-sm text-text-primary">{quantity}</span>
                                    <button
                                        type="button"
                                        onClick={() => setQuantity(quantity + 1)}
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

                        {/* Trust Badges */}
                        <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-6 border-t border-[#E5E4E1]">
                            {[
                                { icon: <Truck className="w-4 h-4 sm:w-5 sm:h-5" />, label: 'US Warehouse', desc: 'Free over $50' },
                                { icon: <Shield className="w-4 h-4 sm:w-5 sm:h-5" />, label: 'PayPal Protected', desc: 'Secure Checkout' },
                                { icon: <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />, label: '30-Day Returns', desc: 'Hassle-free' },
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

                {/* Litter-box bundle & feature blocks only apply to pet / litter products */}
                {PET_CATEGORIES.has(product.category) && (
                    <>
                        {/* ALitter Smart Bundle Builder: Frequently Bought Together */}
                        <FrequentlyBoughtTogether mainProduct={product} />

                        {/* ALitter Feature Standards Grid */}
                        <ProductHighlightsGrid />
                    </>
                )}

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
                            You May Also Like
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