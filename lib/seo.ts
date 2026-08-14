import { Metadata } from 'next';

export const siteConfig = {
  name: 'AutoLitterBox Pro',
  description: 'Expert reviews, comparisons, and buying guides for automatic cat litter boxes. Find the best self-cleaning litter box for your feline friend.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://alit.togomol.com',
  ogImage: '/images/og-image.jpg',
  author: 'AutoLitterBox Pro Team',
  twitterHandle: '@autolitterbox',
  keywords: [
    'automatic litter box',
    'self-cleaning litter box',
    'cat litter box',
    'litter robot',
    'petkit',
    'catlink',
    'smart litter box',
    'best automatic litter box',
  ],
};

export function generateMetadata({
  title,
  description,
  path = '',
  image,
  type = 'website',
}: {
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: 'website' | 'article';
}): Metadata {
  const url = `${siteConfig.url}${path}`;
  const ogImage = image || siteConfig.ogImage;

  return {
    title: {
      default: title,
      template: `%s | ${siteConfig.name}`,
    },
    description,
    keywords: siteConfig.keywords,
    authors: [{ name: siteConfig.author }],
    creator: siteConfig.name,
    metadataBase: new URL(siteConfig.url),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.name,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      locale: 'en_US',
      type,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
      creator: siteConfig.twitterHandle,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    other: {
      'geo.region': 'US',
      'geo.placename': 'United States',
      'geo.position': '37.0902;-95.7129',
      'ICBM': '37.0902, -95.7129',
      'target-country': 'US',
      'content-language': 'en-US',
      'distribution': 'global',
      'rating': 'general',
    },
  };
}

export function generateProductSchema(product: {
  name: string;
  description: string;
  image: string;
  price: number;
  rating: number;
  reviewCount: number;
  brand: string;
  sku: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.image,
    brand: {
      '@type': 'Brand',
      name: product.brand,
    },
    sku: product.sku,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      url: `${siteConfig.url}/reviews/${product.sku}`,
      seller: {
        '@type': 'Organization',
        name: siteConfig.name,
      },
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
      bestRating: 5,
      worstRating: 1,
    },
    review: [
      {
        '@type': 'Review',
        reviewRating: {
          '@type': 'Rating',
          ratingValue: product.rating,
          bestRating: 5,
        },
        author: {
          '@type': 'Organization',
          name: 'AutoLitterBox Pro Expert Team',
        },
        reviewBody: product.description,
      },
    ],
  };
}

export function generateFAQSchema(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function generateArticleSchema({
  title,
  description,
  image,
  datePublished,
  dateModified,
  author,
  url,
}: {
  title: string;
  description: string;
  image: string;
  datePublished: string;
  dateModified: string;
  author: string;
  url: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    image,
    datePublished,
    dateModified,
    author: {
      '@type': 'Person',
      name: author,
    },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      logo: {
        '@type': 'ImageObject',
        url: `${siteConfig.url}/images/logo.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  };
}

export function generateBreadcrumbSchema(
  items: { name: string; url: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${siteConfig.url}${item.url}`,
    })),
  };
}

// ─── Pinterest Rich Pin Meta Tags ────────────────────────────────────────

/**
 * Generate Pinterest-optimized product meta tags (Rich Pins)
 * Include these in the page's metadata.other field
 */
export function generatePinterestProductMeta(product: {
  name: string;
  price: number;
  currency?: string;
  availability?: string;
  description: string;
  image: string;
  url: string;
}) {
  return {
    'og:type': 'product',
    'product:price:amount': String(product.price),
    'product:price:currency': product.currency || 'USD',
    'product:availability': product.availability || 'instock',
    'pin:media': product.image,
    'pin:description': product.description,
    'pin:url': product.url,
  };
}

/**
 * Generate Pinterest-optimized article meta tags (Rich Pins)
 * Include these in the page's metadata.other field
 */
export function generatePinterestArticleMeta(article: {
  title: string;
  description: string;
  author: string;
  datePublished: string;
  dateModified?: string;
  image: string;
}) {
  return {
    'article:author': article.author,
    'article:published_time': article.datePublished,
    'article:modified_time': article.dateModified || article.datePublished,
    'pin:media': article.image,
    'pin:description': article.description,
  };
}
