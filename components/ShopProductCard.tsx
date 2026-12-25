'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import { ShoppingBag, Check, AlertTriangle, Truck } from 'lucide-react';
import { useCart } from '@/lib/CartContext';
import type { ShopProduct } from '@/lib/shopProducts';
import { stripHtmlTags } from '@/lib/cjSanitizer';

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

    const originalPrice = product.originalPrice || product.price;

    return (
        <Link href={`/shop/${product.slug}`} className="group block h-full">
            <div className={`bg-white rounded-2xl sm:rounded-3xl border overflow-hidden flex flex-col justify-between transition-all duration-300 h-full ${
                isDiscontinued
                    ? 'border-red-200 opacity-75'
                    : 'border-[#E5E4E1] hover:border-primary-500 hover:shadow-xl hover:-translate-y-1'
            }`}>
                {/* Image Box */}
                <div className="relative aspect-square bg-[#FBFBFA] p-3 sm:p-6 overflow-hidden flex items-center justify-center">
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
                        <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 bg-red-500 text-white text-[10px] sm:text-[11px] font-black px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full z-10 shadow-2xs">
                            -{discount}%
                        </div>
                    )}

                    {/* US Stock Badge */}
                    {!isDiscontinued && (
                        <div className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 bg-slate-900/85 backdrop-blur-xs text-white text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full z-10 shadow-2xs flex items-center gap-1">
                            <Truck className="w-2.5 h-2.5 text-emerald-400" />
                            <span>US Warehouse</span>
                        </div>
                    )}

                    {/* Product Photo */}
                    <div className="relative w-full h-full">
                        <SafeImage
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            className={`object-contain transition-transform duration-500 ${
                                isDiscontinued ? 'grayscale' : 'group-hover:scale-108'
                            }`}
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        />
                    </div>
                </div>

                {/* Content Details */}
                <div className="p-3.5 sm:p-5 flex flex-col grow justify-between bg-white">
                    <div>
                        <span className="text-[10px] sm:text-xs text-text-muted uppercase tracking-wider font-bold block mb-1">
                            {product.category || 'Smart Pet Care'}
                        </span>
                        <h3 className={`text-xs sm:text-sm font-extrabold line-clamp-2 leading-snug transition-colors mb-2 ${
                            isDiscontinued ? 'text-text-muted' : 'text-text-primary group-hover:text-primary-600'
                        }`}>
                            {product.name}
                        </h3>
                    </div>

                    <div className="pt-2 border-t border-gray-100/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                            <div className="text-sm sm:text-lg font-black text-primary-700">
                                ${product.price.toFixed(2)}
                            </div>
                            <div className="text-[10px] sm:text-xs text-text-muted line-through">
                                ${originalPrice.toFixed(2)}
                            </div>
                        </div>

                        {!isDiscontinued && (
                            <button
                                type="button"
                                onClick={handleAddToCart}
                                className={`w-full sm:w-auto px-3 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                                    added
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-primary-600 hover:bg-primary-500 text-white hover:shadow-md active:scale-95'
                                }`}
                                aria-label="Add to cart"
                            >
                                {added ? (
                                    <>
                                        <Check className="w-3.5 h-3.5" />
                                        <span>Added</span>
                                    </>
                                ) : (
                                    <>
                                        <ShoppingBag className="w-3.5 h-3.5" />
                                        <span>Add</span>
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