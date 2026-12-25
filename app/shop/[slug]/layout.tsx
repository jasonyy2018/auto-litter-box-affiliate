import type { Metadata } from 'next';
import { getShopProductBySlug } from '@/lib/shopProducts';
import { stripHtmlTags } from '@/lib/cjSanitizer';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  let product;
  try {
    product = await getShopProductBySlug(slug);
  } catch {
    product = undefined;
  }
  if (!product) {
    return { title: 'Product Not Found' };
  }

  const description =
    (product.shortDescription && product.shortDescription.trim()) ||
    stripHtmlTags(product.description || '').slice(0, 155) ||
    `Shop ${product.name} at BrightCycle — US warehouse stock, free shipping over $50.`;

  return {
    title: product.name,
    description: description.slice(0, 160),
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: {
      type: 'website',
      title: product.name,
      description: description.slice(0, 200),
      images: product.images[0] ? [{ url: product.images[0] }] : undefined,
    },
  };
}

export default function ShopProductLayout({ children }: { children: React.ReactNode }) {
  return children;
}
