'use client';

import Link from 'next/link';
import { ChevronRight, CheckCircle2, Truck } from 'lucide-react';
import SafeImage from './SafeImage';
import { Product } from '@/lib/products';
import BuyButton from './BuyButton';
import PinterestSaveButton from './PinterestSaveButton';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://alit.togomol.com';

interface ProductCardProps {
  product: Product;
  rank?: number;
  variant?: 'vertical' | 'horizontal';
}

export default function ProductCard({ product, rank, variant = 'vertical' }: ProductCardProps) {
  const getBadgeColor = (badge?: string) => {
    switch (badge) {
      case 'Best Overall':
        return 'bg-[#3D8A5A]';
      case 'Best Value':
        return 'bg-[#D89575]';
      case 'Premium Pick':
        return 'bg-[#1A1918]';
      default:
        return 'bg-[#3D8A5A]';
    }
  };

  const formattedPrice = product.price ? product.price.toFixed(2) : '199.99';
  const hasDiscount = !!product.originalPrice && product.originalPrice > product.price;
  const salePercent = hasDiscount
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;

  if (variant === 'horizontal') {
    return (
      <div className="group bg-white rounded-[32px] border border-[#E5E4E1] overflow-hidden flex flex-col md:flex-row transition-all hover:shadow-xl relative mb-12">
        {product.badge && (
          <div className={`absolute top-0 left-8 ${getBadgeColor(product.badge)} text-white text-[10px] font-bold tracking-[2px] uppercase px-5 py-2.5 rounded-b-[12px] z-20`}>
            {product.badge}
          </div>
        )}

        {/* Left: Image */}
        <div className="md:w-[400px] bg-surface-bg p-12 flex items-center justify-center relative overflow-hidden shrink-0">
          <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
            <PinterestSaveButton
              url={`${SITE_URL}/reviews/${product.slug}`}
              imageUrl={product.image}
              description={`${product.name} - ${product.tagline} | $${formattedPrice}`}
            />
          </div>
          <SafeImage
            src={product.image}
            alt={product.name}
            width={400}
            height={350}
            className="w-full h-auto max-h-[350px] object-contain group-hover:scale-105 transition-transform duration-700"
            sizes="(max-width: 768px) 100vw, 400px"
          />
          <div className="absolute bottom-4 left-4 bg-slate-900/85 text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
            <Truck className="w-3 h-3 text-emerald-400" /> Ships from US warehouse
          </div>
        </div>

        {/* Right: Content */}
        <div className="flex-1 p-10 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">{product.brand}</span>
              {product.badge && (
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary-700">· {product.badge}</span>
              )}
            </div>

            <h3 className="text-[28px] lg:text-[32px] font-extrabold text-text-primary mb-2 leading-tight">{product.name}</h3>

            <div className="flex items-center gap-3 mb-4">
              <div className="text-[28px] font-extrabold text-primary-600">${formattedPrice}</div>
              {hasDiscount && (
                <>
                  <div className="text-sm text-text-muted line-through">${product.originalPrice!.toFixed(2)}</div>
                  <div className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-extrabold uppercase rounded-full border border-emerald-100">
                    Save {salePercent}%
                  </div>
                </>
              )}
            </div>

            <p className="text-text-secondary leading-relaxed mb-6 font-medium text-sm">
              {product.description}
            </p>

            <div className="mb-8">
              <div className="text-xs font-extrabold uppercase tracking-wider text-text-muted mb-3">Key Features</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-6">
                {product.features.slice(0, 4).map((feature, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-text-secondary font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center gap-4">
            <BuyButton
              productSlug={product.slug}
              productName={product.name}
              price={product.price}
              image={product.image}
              label={`Add to Cart — $${formattedPrice}`}
              className="px-8 py-4 font-bold rounded-2xl"
              showTrustBadges={true}
            />
            <Link
              href={`/reviews/${product.slug}`}
              className="px-6 py-4 bg-white border border-[#D1D0CD] text-text-primary font-bold text-sm rounded-2xl hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              Read Full Review <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group bg-white rounded-3xl border border-[#E5E4E1] overflow-hidden flex flex-col justify-between transition-all hover:shadow-xl relative h-full">
      {product.badge && (
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 ${getBadgeColor(product.badge)} text-white text-[10px] font-bold tracking-[2px] uppercase px-5 py-2 rounded-b-xl z-20`}>
          {product.badge}
        </div>
      )}

      {/* Image Container */}
      <div className="relative h-[280px] bg-surface-bg p-8 flex items-center justify-center overflow-hidden">
        <div className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
          <PinterestSaveButton
            url={`${SITE_URL}/reviews/${product.slug}`}
            imageUrl={product.image}
            description={`${product.name} - ${product.tagline} | $${formattedPrice}`}
          />
        </div>
        <SafeImage
          src={product.image}
          alt={product.name}
          fill
          className="object-contain p-4 group-hover:scale-105 transition-transform duration-700"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute bottom-3 left-3 bg-slate-900/85 text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
          <Truck className="w-2.5 h-2.5 text-emerald-400" /> US warehouse
        </div>
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col grow justify-between">
        <div>
          <div className="flex flex-col items-center text-center mb-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1">{product.brand}</span>
            <h3 className="text-xl font-extrabold text-text-primary mb-1 line-clamp-1">{product.name}</h3>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold text-primary-600">${formattedPrice}</span>
              {hasDiscount && (
                <>
                  <span className="text-xs text-text-muted line-through">${product.originalPrice!.toFixed(2)}</span>
                  <span className="text-[10px] font-bold text-emerald-700">Save {salePercent}%</span>
                </>
              )}
            </div>
          </div>

          <p className="text-text-secondary text-xs text-center leading-relaxed mb-6 font-medium line-clamp-2">
            {product.tagline}
          </p>

          <div className="space-y-2 mb-6">
            {product.features.slice(0, 3).map((feature, index) => (
              <div key={index} className="flex items-start gap-2 text-xs text-text-secondary font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                <span className="line-clamp-1">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100 flex flex-col gap-2">
          <BuyButton
            productSlug={product.slug}
            productName={product.name}
            price={product.price}
            image={product.image}
            label={`Add to Cart — $${formattedPrice}`}
            size="md"
            className="w-full py-3.5 text-xs font-extrabold rounded-xl shadow-md"
          />
          <Link
            href={`/reviews/${product.slug}`}
            className="w-full py-2.5 bg-surface-bg hover:bg-gray-200 text-text-secondary text-xs font-bold rounded-xl text-center transition-colors"
          >
            Read Full Review →
          </Link>
        </div>
      </div>
    </div>
  );
}
