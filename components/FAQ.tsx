'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQProps {
  items: FAQItem[];
  title?: string;
}

export default function FAQ({ items, title }: FAQProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleItem = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  // Generate FAQ Schema
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <div className="my-6">
      {/* Schema Script */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {title && <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1A1918] mb-8 text-center tracking-tight">{title}</h2>}

      <div className="space-y-3">
        {items.map((item, index) => {
          const open = openIndex === index;
          return (
            <div
              key={index}
              className={`bg-white border rounded-[20px] overflow-hidden transition-all ${
                open ? 'border-primary-600/40 shadow-[0_12px_30px_-20px_rgba(22,101,52,0.4)]' : 'border-black/[0.07] hover:border-primary-500/40'
              }`}
            >
              <button
                onClick={() => toggleItem(index)}
                className="w-full px-5 sm:px-7 py-5 text-left flex justify-between items-center gap-4 group/btn cursor-pointer"
                aria-expanded={open}
              >
                <span className={`text-[15px] sm:text-base font-bold transition-colors ${open ? 'text-primary-700' : 'text-[#1A1918] group-hover/btn:text-primary-700'}`}>
                  {item.question}
                </span>
                <span className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all ${open ? 'bg-primary-600 text-white rotate-45' : 'bg-[#F5F4F1] text-primary-700'}`}>
                  <Plus className="w-4 h-4" />
                </span>
              </button>
              {open && (
                <div className="px-5 sm:px-7 pb-6 animate-fade-in">
                  <p className="text-sm text-text-secondary leading-relaxed border-t border-black/[0.05] pt-4 pr-8">{item.answer}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
