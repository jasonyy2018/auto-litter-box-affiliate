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
            <div className={`bg-white rounded-2xl sm:rounded-3xl border p-3.5 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 transition-all duration-300 ${
                isDiscontinued
                    ? 'border-red-200 opacity-75'
                    : 'border-[#E5E4E1] hover:border-primary-500 hover:shadow-lg'
            }`}>
                {/* Left: Product Thumbnail */}
                <div className="relative w-full sm:w-40 sm:h-40 aspect-video sm:aspect-square rounded-xl sm:rounded-2xl bg-[#FBFBFA] p-2 sm:p-3 shrink-0 overflow-hidden flex items-center justify-center border border-gray-100">
                    {discount > 0 && (
                        <div className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full z-10 shadow-2xs">
                            -{discount}%
                        </div>
                    )}
                    <SafeImage
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className={`object-contain transition-transform duration-500 ${
                            isDiscontinued ? 'grayscale' : 'group-hover:scale-105'
                        }`}
                    />
                </div>

                {/* Middle: Details & Highlights */}
                <div className="flex-1 min-w-0 space-y-1.5 sm:space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] sm:text-xs text-text-muted uppercase tracking-wider font-bold">
                            {product.category || 'Smart Pet Care'}
                        </span>
                        <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1">
                            <Truck className="w-3 h-3 text-emerald-600" /> 1-3 Day US Express Stock
                        </span>
                    </div>

                    <h3 className={`text-sm sm:text-base font-extrabold line-clamp-2 leading-snug transition-colors ${
                        isDiscontinued ? 'text-text-muted' : 'text-text-primary group-hover:text-primary-600'
                    }`}>
                        {product.name}
                    </h3>

                    <p className="text-xs text-text-secondary line-clamp-2 font-medium leading-relaxed">
                        {product.shortDescription || 'Certified high-grade automated pet product for modern cat households.'}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-text-muted">
                        <span className="flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-primary-600" /> 30-Day Trial
                        </span>
                        <span>•</span>
                        <span>SKU: {product.sku || 'CJUS-STOCK'}</span>
                    </div>
                </div>

                {/* Right: Price & Action */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100 shrink-0 sm:min-w-[140px]">
                    <div className="text-left sm:text-right">
                        <div className="text-base sm:text-xl font-black text-primary-700">
                            ${product.price.toFixed(2)}
                        </div>
                        <div className="text-[11px] text-text-muted line-through">
                            ${originalPrice.toFixed(2)}
                        </div>
                    </div>

                    {!isDiscontinued && (
                        <button
                            type="button"
                            onClick={handleAddToCart}
                            className={`px-5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                                added
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-primary-600 hover:bg-primary-500 text-white hover:shadow-md active:scale-95'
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
