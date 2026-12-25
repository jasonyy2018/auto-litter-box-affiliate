import type { Metadata } from 'next';
import '@/styles/globals.css';
import { LayoutWrapper } from '@/components';
import AuthProvider from '@/components/AuthProvider';
import { CartProvider } from '@/lib/CartContext';
import { siteConfig } from '@/lib/seo';
import { getSettings } from '@/lib/settings';
import type { SiteSettings } from '@/lib/settingsShared';
import AffiliateTracker from '@/components/AffiliateTracker';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const siteName = settings.store.name || siteConfig.name;
  const verification = settings.seo.googleSiteVerification
    ? { google: settings.seo.googleSiteVerification }
    : undefined;

  return {
    title: {
      default: `${siteName} - Automatic Litter Box Reviews, Comparisons & Shop`,
      template: `%s | ${siteName}`,
    },
    description: siteConfig.description,
    keywords: siteConfig.keywords,
    authors: [{ name: siteConfig.author }],
    creator: siteName,
    metadataBase: new URL(siteConfig.url),
    ...(verification ? { verification } : {}),
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: siteConfig.url,
      siteName,
      title: siteName,
      description: siteConfig.description,
      images: [{ url: siteConfig.ogImage }],
    },
    twitter: {
      card: 'summary_large_image',
      title: siteName,
      description: siteConfig.description,
      images: [siteConfig.ogImage],
      creator: siteConfig.twitterHandle,
    },
    robots: {
      index: true,
      follow: true,
    },
    other: {
      'content-language': 'en-US',
      'rating': 'general',
    },
  };
}

function buildAnalyticsScripts(analytics: SiteSettings['analytics']): string[] {
  const scripts: string[] = [];

  // Google Analytics 4
  const ga = analytics.ga4MeasurementId.trim();
  if (/^G-[A-Za-z0-9]{4,20}$/.test(ga)) {
    scripts.push(`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config',${JSON.stringify(ga)});`);
  }

  // Meta Pixel
  const meta = analytics.metaPixelId.trim();
  if (/^\d{6,20}$/.test(meta)) {
    scripts.push(`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(meta)});fbq('track','PageView');`);
  }

  // TikTok Pixel
  const tiktok = analytics.tiktokPixelId.trim();
  if (/^[A-Za-z0-9]{8,30}$/.test(tiktok)) {
    scripts.push(`!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=d.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load(${JSON.stringify(tiktok)});ttq.page();}(window,document,'ttq');`);
  }

  // Pinterest Tag
  const pinterest = analytics.pinterestTagId.trim();
  if (/^\d{6,20}$/.test(pinterest)) {
    scripts.push(`!function(e){if(!window.pintrk){window.pintrk=function(){window.pintrk.queue.push(Array.prototype.slice.call(arguments))};var n=window.pintrk;n.queue=[],n.version="3.0";var t=document.createElement("script");t.async=!0,t.src=e;var r=document.getElementsByTagName("script")[0];r.parentNode.insertBefore(t,r)}}("https://s.pinimg.com/ct/core.js");pintrk('load',${JSON.stringify(pinterest)});pintrk('page');`);
  }

  // Matomo
  if (analytics.matomoEnabled && analytics.matomoUrl && analytics.matomoSiteId) {
    const u = JSON.stringify(analytics.matomoUrl);
    const siteId = JSON.stringify(analytics.matomoSiteId);
    scripts.push(`var _paq=window._paq=window._paq||[];_paq.push(['trackPageView']);_paq.push(['enableLinkTracking']);(function(){var u=${u};_paq.push(['setTrackerUrl',u+'matomo.php']);_paq.push(['setSiteId',${siteId}]);var d=document,g=d.createElement('script'),s=d.getElementsByTagName('script')[0];g.async=true;g.src=u+'matomo.js';s.parentNode.insertBefore(g,s);})();`);
  }

  return scripts;
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettings();
  const analyticsScripts = buildAnalyticsScripts(settings.analytics);
  const ga = settings.analytics.ga4MeasurementId.trim();
  const hasGA = /^G-[A-Za-z0-9]{4,20}$/.test(ga);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="alternate" type="application/rss+xml" title={`${settings.store.name} RSS Feed`} href="/feed.xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        {hasGA && (
          <script async src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga)}`} />
        )}
        {analyticsScripts.map((code, i) => (
          <script key={i} dangerouslySetInnerHTML={{ __html: code }} />
        ))}
      </head>
      <body className="min-h-screen flex flex-col font-sans antialiased text-text-primary bg-white" suppressHydrationWarning>
        <AuthProvider>
          <CartProvider>
            <AffiliateTracker />
            <LayoutWrapper settings={settings}>
              {children}
            </LayoutWrapper>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
