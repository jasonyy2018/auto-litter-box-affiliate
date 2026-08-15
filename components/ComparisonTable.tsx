'use client';

import React, { useState } from 'react';
import { CheckCircle2, MinusCircle, Star, Sparkles, Filter, ChevronRight, Zap, Volume2, ShieldCheck, Box, MoveHorizontal } from 'lucide-react';
import SafeImage from './SafeImage';
import { Product } from '@/lib/products';
import BuyButton from './BuyButton';

interface ComparisonTableProps {
  products: Product[];
  showBuyButton?: boolean;
}

export default function ComparisonTable({ products, showBuyButton = true }: ComparisonTableProps) {
  const [highlightDiff, setHighlightDiff] = useState(false);

  if (!products || products.length === 0) return null;

  const rows = [
    {
      id: 'price',
      label: 'Direct Price',
      icon: <Zap className="w-3.5 h-3.5 text-primary-600" />,
      getValue: (p: Product) => `$${p.price.toFixed(2)}`,
      isDifferent: new Set(products.map(p => p.price)).size > 1,
      render: (p: Product) => (
        <div className="flex flex-col items-center">
          <span className="text-base sm:text-lg font-black text-primary-700">
            ${p.price.toFixed(2)}
          </span>
          {p.originalPrice && (
            <span className="text-xs text-text-muted line-through">
              ${p.originalPrice.toFixed(2)}
            </span>
          )}
        </div>
      ),
    },
    {
      id: 'multiCat',
      label: 'Multi-Cat Support',
      icon: <Box className="w-3.5 h-3.5 text-emerald-600" />,
      getValue: (p: Product) => p.specs.capacity,
      isDifferent: new Set(products.map(p => p.specs.capacity)).size > 1,
      render: (p: Product) => (
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs sm:text-sm font-bold text-text-primary">
            {p.specs.capacity}
          </span>
          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
            Anti-Pinch Radar
          </span>
        </div>
      ),
    },
    {
      id: 'noiseLevel',
      label: 'Noise Level (dB)',
      icon: <Volume2 className="w-3.5 h-3.5 text-amber-500" />,
      getValue: (p: Product) => p.specs.noiseLevel,
      isDifferent: new Set(products.map(p => p.specs.noiseLevel)).size > 1,
      render: (p: Product) => (
        <div className="flex flex-col items-center">
          <span className="text-xs sm:text-sm font-bold text-text-primary px-2.5 py-1 bg-amber-50 rounded-lg text-amber-900 border border-amber-200/60 font-mono">
            {p.specs.noiseLevel}
          </span>
          <span className="text-[10px] text-text-muted mt-0.5 font-medium">Whisper-Quiet</span>
        </div>
      ),
    },
    {
      id: 'odorControl',
      label: 'Odor Sealing Tech',
      icon: <ShieldCheck className="w-3.5 h-3.5 text-primary-600" />,
      getValue: (p: Product) => p.id,
      isDifferent: true,
      render: (p: Product) => (
        <span className="text-xs sm:text-sm font-bold text-text-primary block max-w-[180px] mx-auto leading-snug">
          {p.id === 'litter-robot-4'
            ? 'Airtight Carbon Seal + 10-Day Drawer'
            : p.id === 'petkit-pura-max'
            ? 'Active Ionic Spray Mist + Trapdoor'
            : 'Dual Carbon Matrix + 13L Bin'}
        </span>
      ),
    },
    {
      id: 'appControl',
      label: 'Smart App & WiFi',
      icon: <Sparkles className="w-3.5 h-3.5 text-primary-600" />,
      getValue: (p: Product) => p.specs.connectivity,
      isDifferent: false,
      render: (p: Product) => (
        <div className="flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>WiFi Weight Log</span>
        </div>
      ),
    },
    {
      id: 'cleaningCycle',
      label: 'Auto Clean Cycle',
      icon: <Zap className="w-3.5 h-3.5 text-text-muted" />,
      getValue: (p: Product) => p.specs.cleaningCycle,
      isDifferent: new Set(products.map(p => p.specs.cleaningCycle)).size > 1,
      render: (p: Product) => (
        <span className="text-xs sm:text-sm font-bold text-text-primary">
          {p.specs.cleaningCycle}
        </span>
      ),
    },
    {
      id: 'rating',
      label: 'Lab Score & Reviews',
      icon: <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />,
      getValue: (p: Product) => p.rating,
      isDifferent: new Set(products.map(p => p.rating)).size > 1,
      render: (p: Product) => (
        <div className="flex flex-col items-center gap-1">
          <div className="text-sm sm:text-base font-black text-text-primary">{p.rating} / 5.0</div>
          <div className="flex text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={`w-3 h-3 ${i < Math.floor(p.rating) ? 'fill-current' : 'text-gray-200'}`} />
            ))}
          </div>
          <span className="text-[10px] text-text-muted font-medium">({p.reviewCount} verified)</span>
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white rounded-3xl border border-[#E5E4E1] overflow-hidden shadow-sm">
      {/* Controls & Mobile Swipe Hint Bar */}
      <div className="px-6 py-4 bg-surface-bg border-b border-[#E5E4E1] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-text-primary">
          <Filter className="w-4 h-4 text-primary-600" />
          <span>Side-by-Side Lab Testing Specs</span>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          {/* Mobile Swipe Cue */}
          <div className="sm:hidden flex items-center gap-1 text-[11px] font-bold text-primary-700 bg-primary-50 px-2.5 py-1 rounded-full border border-primary-100">
            <MoveHorizontal className="w-3.5 h-3.5 animate-pulse" />
            <span>Swipe to compare</span>
          </div>

          <button
            type="button"
            onClick={() => setHighlightDiff(!highlightDiff)}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              highlightDiff
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-white text-text-primary border border-[#D1D0CD] hover:bg-gray-50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{highlightDiff ? 'Highlighting Diffs' : 'Highlight Diffs'}</span>
          </button>
        </div>
      </div>

      {/* Table Container with Sticky Left Column */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[700px] border-collapse">
          <thead className="bg-[#F8F8F7] border-b border-[#E5E4E1]">
            <tr>
              <th className="sticky left-0 bg-[#F8F8F7] z-20 px-6 py-5 text-left text-xs font-extrabold text-text-muted uppercase tracking-wider w-[180px] sm:w-[220px] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                Models
              </th>
              {products.map((product) => (
                <th key={product.id} className="px-6 py-5 text-center min-w-[200px]">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-20 h-20 relative rounded-2xl bg-white p-2 border border-[#E5E4E1] shadow-2xs">
                      <SafeImage
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-contain p-1"
                      />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-text-muted uppercase tracking-wider">{product.brand}</span>
                      <h4 className="text-sm font-extrabold text-text-primary line-clamp-1">{product.name}</h4>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E5E4E1]">
            {rows.map((row) => {
              const isHighlighted = highlightDiff && row.isDifferent;
              return (
                <tr
                  key={row.id}
                  className={`transition-colors ${
                    isHighlighted ? 'bg-amber-50/60' : 'hover:bg-surface-bg/40'
                  }`}
                >
                  <td className="sticky left-0 bg-white z-10 px-6 py-4 text-xs sm:text-sm font-extrabold text-text-primary shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                    <div className="flex items-center gap-2">
                      {row.icon}
                      <span>{row.label}</span>
                    </div>
                  </td>
                  {products.map((p) => (
                    <td key={p.id} className="px-6 py-4 text-center">
                      {row.render(p)}
                    </td>
                  ))}
                </tr>
              );
            })}

            {showBuyButton && (
              <tr className="bg-surface-bg/30">
                <td className="sticky left-0 bg-surface-bg z-10 px-6 py-6 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                  <span className="text-xs font-extrabold text-text-muted uppercase tracking-wider">Fast Checkout</span>
                </td>
                {products.map((p) => (
                  <td key={p.id} className="px-6 py-6 text-center">
                    <BuyButton
                      productSlug={p.slug}
                      productName={p.name}
                      price={p.price}
                      image={p.image}
                      label={`Add to Cart — $${p.price.toFixed(2)}`}
                      className="w-full text-xs py-3 rounded-xl shadow-md"
                      showTrustBadges={false}
                    />
                  </td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
