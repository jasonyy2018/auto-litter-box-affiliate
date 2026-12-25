'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import { ShoppingBag, Check, AlertTriangle } from 'lucide-react';
import { useCart } from '@/lib/CartContext';
import type { ShopProduct } from '@/lib/shopProducts';

interface ShopProductCardProps {
    product: ShopProduct;
}

export default function ShopProductCard({ product }: ShopProductCardProps) {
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

    return (
        <Link href={`/shop/${product.slug}`} className="group block h-full">
            <div className={`bg-white rounded-[22px] sm:rounded-[26px] border overflow-hidden flex flex-col justify-between transition-all duration-300 h-full ${
                isDiscontinued
                    ? 'border-red-200/70 opacity-75'
                    : 'border-black/[0.07] hover:border-primary-500/40 shadow-[0_1px_2px_rgba(16,24,20,0.04)] hover:shadow-[0_20px_44px_-20px_rgba(22,101,52,0.32)] hover:-translate-y-0.5'
            }`}>
                {/* Image Box */}
                <div className="relative aspect-square bg-gradient-to-br from-[#F4F3EF] via-[#F9F8F5] to-white p-4 sm:p-7 overflow-hidden flex items-center justify-center">
                    {/* Discontinued Overlay */}
                    {isDiscontinued && (
                        <div className="absolute inset-0 bg-red-50/85 backdrop-blur-[1px] z-20 flex flex-col items-center justify-center gap-1 p-2">
                            <div className="bg-red-500 text-white text-[10px] sm:text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-md">
                                <AlertTriangle className="w-3 h-3" />
                                Out of Stock
                            </div>
                        </div>
                    )}

                    {/* Discount Pill */}
                    {!isDiscontinued && discount > 0 && (
                        <div className="absolute top-3 left-3 z-10 bg-primary-700 text-white text-[10px] sm:text-[11px] font-extrabold tracking-wide px-2.5 py-1 rounded-full shadow-sm">
                            −{discount}%
                        </div>
                    )}

                    {/* US Stock Badge */}
                    {!isDiscontinued && (
                        <div className="absolute top-3 right-3 z-10 bg-white/90 backdrop-blur-sm border border-black/[0.06] text-text-primary text-[9px] sm:text-[10px] font-bold px-2 sm:px-2.5 py-1 rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span>US Stock</span>
                        </div>
                    )}

                    {/* Product Photo */}
                    <div className="relative w-full h-full">
                        <SafeImage
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            className={`object-contain transition-transform duration-500 ${
                                isDiscontinued ? 'grayscale' : 'group-hover:scale-[1.06]'
                            }`}
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        />
                    </div>
                </div>

                {/* Content Details */}
                <div className="p-4 sm:p-5 flex flex-col grow justify-between bg-white">
                    <div>
                        <span className="text-[10px] sm:text-[10.5px] text-primary-700/80 uppercase tracking-[0.14em] font-bold block">
                            {product.category || 'Home Care'}
                        </span>
                        <h3 className={`mt-1.5 text-[13px] sm:text-[15px] font-bold line-clamp-2 leading-snug transition-colors ${
                            isDiscontinued ? 'text-text-muted' : 'text-text-primary group-hover:text-primary-700'
                        }`}>
                            {product.name}
                        </h3>
                        {product.shortDescription && !isDiscontinued && (
                            <p className="hidden sm:block mt-1.5 text-xs text-text-secondary leading-relaxed line-clamp-2">
                                {product.shortDescription}
                            </p>
                        )}
                    </div>

                    <div className="mt-3 sm:mt-4 pt-3 border-t border-black/[0.05] flex items-end justify-between gap-2">
                        <div className="min-w-0">
                            <div className="flex items-baseline gap-1.5 flex-wrap">
                                <span className="text-lg sm:text-xl font-extrabold text-text-primary tracking-tight">
                                    ${product.price.toFixed(2)}
                                </span>
                                {discount > 0 && (
                                    <span className="text-[11px] sm:text-xs text-text-muted line-through">
                                        ${(product.originalPrice || product.price).toFixed(2)}
                                    </span>
                                )}
                            </div>
                            {discount > 0 && (
                                <p className="text-[10px] sm:text-[11px] font-bold text-emerald-700 mt-0.5">
                                    Save ${(product.originalPrice! - product.price).toFixed(2)}
                                </p>
                            )}
                        </div>

                        {!isDiscontinued && (
                            <button
                                type="button"
                                onClick={handleAddToCart}
                                className={`shrink-0 h-9 sm:h-10 w-9 sm:w-auto sm:px-4 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                    added
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm hover:shadow-md active:scale-95'
                                }`}
                                aria-label={`Add ${product.name} to cart`}
                            >
                                {added ? (
                                    <>
                                        <Check className="w-4 h-4" />
                                        <span className="hidden sm:inline">Added</span>
                                    </>
                                ) : (
                                    <>
                                        <ShoppingBag className="w-4 h-4" />
                                        <span className="hidden sm:inline">Add</span>
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </Link>
    );
}
