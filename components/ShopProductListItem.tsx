'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import { ShoppingBag, Check, AlertTriangle, Truck, ShieldCheck, ArrowRight } from 'lucide-react';
import { useCart } from '@/lib/CartContext';
import type { ShopProduct } from '@/lib/shopProducts';

interface ShopProductListItemProps {
    product: ShopProduct;
}

export default function ShopProductListItem({ product }: ShopProductListItemProps) {
    const { addToCart } = useCart();
    const [added, setAdded] = useState(false);

    const isDiscontinued = product.cjStatus === 'discontinued';

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (isDiscontinued) return;

        addToCart({
            id: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.images[0] || '',
        });

        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
    };

    const discount = product.originalPrice && product.originalPrice > product.price
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : 0;

    const originalPrice = product.originalPrice || product.price;

    return (
        <Link href={`/shop/${product.slug}`} className="group block w-full">
            <div className={`bg-white rounded-[22px] sm:rounded-[26px] border p-3.5 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 transition-all duration-300 ${
                isDiscontinued
                    ? 'border-red-200 opacity-75'
                    : 'border-black/[0.07] hover:border-primary-300 hover:shadow-[0_24px_50px_-28px_rgba(14,27,20,0.3)] hover:-translate-y-0.5'
            }`}>
                {/* Left: Product Thumbnail */}
                <div className="relative w-full sm:w-40 sm:h-40 aspect-video sm:aspect-square rounded-2xl bg-gradient-to-br from-[#F4F3EF] via-[#F9F8F5] to-white p-3 shrink-0 overflow-hidden flex items-center justify-center">
                    {discount > 0 && (
                        <div className="absolute top-2.5 left-2.5 bg-primary-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-full z-10">
                            −{discount}%
                        </div>
                    )}
                    <SafeImage
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className={`object-contain p-2 transition-transform duration-500 ${
                            isDiscontinued ? 'grayscale' : 'group-hover:scale-[1.06]'
                        }`}
                    />
                </div>

                {/* Middle: Details & Highlights */}
                <div className="flex-1 min-w-0 space-y-1.5 sm:space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] text-primary-700/80 uppercase tracking-[0.14em] font-bold">
                            {product.category || 'Home Care'}
                        </span>
                        <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1">
                            <Truck className="w-3 h-3 text-emerald-600" /> US Warehouse Stock
                        </span>
                    </div>

                    <h3 className={`text-sm sm:text-base font-extrabold line-clamp-2 leading-snug transition-colors ${
                        isDiscontinued ? 'text-text-muted' : 'text-text-primary group-hover:text-primary-700'
                    }`}>
                        {product.name}
                    </h3>

                    <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
                        {product.shortDescription || 'Practical home and appliance care, stocked in a US warehouse.'}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-text-muted">
                        <span className="flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-primary-600" /> 30-Day Returns
                        </span>
                        <span>•</span>
                        <span>SKU: {product.sku || 'US-STOCK'}</span>
                    </div>
                </div>

                {/* Right: Price & Action */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-black/[0.06] shrink-0 sm:min-w-[150px]">
                    <div className="text-left sm:text-right">
                        <div className="text-lg sm:text-xl font-extrabold text-text-primary">
                            ${product.price.toFixed(2)}
                        </div>
                        {discount > 0 ? (
                            <div className="text-[11px] text-text-muted">
                                <span className="line-through">${originalPrice.toFixed(2)}</span>{' '}
                                <span className="text-emerald-700 font-semibold">Save ${(originalPrice - product.price).toFixed(2)}</span>
                            </div>
                        ) : (
                            <div className="text-[11px] text-text-muted">Free ship over $50</div>
                        )}
                    </div>

                    {!isDiscontinued && (
                        <button
                            type="button"
                            onClick={handleAddToCart}
                            className={`h-10 px-5 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                added
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-primary-600 hover:bg-primary-700 text-white hover:shadow-[0_14px_28px_-14px_rgba(22,101,52,0.75)] active:scale-95'
                            }`}
                        >
                            {added ? (
                                <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Added</span>
                                </>
                            ) : (
                                <>
                                    <ShoppingBag className="w-3.5 h-3.5" />
                                    <span>Add to Cart</span>
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>
        </Link>
    );
}
