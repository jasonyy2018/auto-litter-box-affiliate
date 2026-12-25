import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shop All Products — Appliance Care & Home Cleaning',
  description:
    'Every in-stock BrightCycle product: cleaning tablets and descalers for garbage disposals, washing machines, coffee machines, dishwashers, kettles and ice makers, plus mop refills and US-stocked cat litter boxes.',
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
