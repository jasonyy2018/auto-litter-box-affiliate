'use client';

import React, { useState } from 'react';
import { ShoppingBag, Check, Zap, Truck, ShieldCheck } from 'lucide-react';
import { useCart } from '@/lib/CartContext';

interface BuyButtonProps {
  productSlug: string;
  productName: string;
  price?: number;
  image?: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showTrustBadges?: boolean;
}

export default function BuyButton({
  productSlug,
  productName,
  price = 199.99,
  image = '',
  label,
  size = 'md',
  className = '',
  showTrustBadges = false,
}: BuyButtonProps) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const sizeClasses = {
    sm: 'px-4 py-2 text-xs',
    md: 'px-6 py-3.5 text-sm',
    lg: 'px-8 py-4.5 text-base',
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addToCart({
      id: `shop-${productSlug}`,
      slug: productSlug,
      name: productName,
      price: price,
      image: image || 'https://images.unsplash.com/photo-1585692181606-4e3c8d7b5c3a?w=400',
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  return (
    <div className="flex flex-col items-center gap-2 w-full sm:w-auto">
      <button
        type="button"
        onClick={handleAddToCart}
        className={`
          w-full sm:w-auto inline-flex items-center justify-center gap-2.5
          ${sizeClasses[size]}
          font-extrabold rounded-2xl text-white
          bg-primary-600 hover:bg-primary-500 active:scale-95
          shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer
          ${className}
        `}
      >
        {added ? (
          <>
            <Check className="w-5 h-5 text-amber-300 animate-bounce-in" />
            <span>Added to Cart!</span>
          </>
        ) : (
          <>
            <ShoppingBag className="w-5 h-5 text-white shrink-0" />
            <span>{label || `Add to Cart — $${price.toFixed(2)}`}</span>
          </>
        )}
      </button>

      {showTrustBadges && (
        <div className="flex items-center gap-4 text-[11px] font-semibold text-text-muted mt-1">
          <span className="flex items-center gap-1">
            <Truck className="w-3.5 h-3.5 text-emerald-600" /> Ships from US warehouse
          </span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-primary-600" /> 30-Day Returns
          </span>
        </div>
      )}
    </div>
  );
}
