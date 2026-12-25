'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import AiChatWidget from './AiChatWidget';
import type { SiteSettings } from '@/lib/settingsShared';

export default function LayoutWrapper({ children, settings }: { children: React.ReactNode; settings?: SiteSettings }) {
    const pathname = usePathname();

    // If we're on any admin route, hide the public UI entirely
    if (pathname?.startsWith('/admin')) {
        return <>{children}</>;
    }

    return (
        <div className="flex flex-col min-h-screen">
            <Header settings={settings} />
            <main className="grow">{children}</main>
            <Footer settings={settings} />
            <CartDrawer
                freeShippingThreshold={settings?.shipping.freeShippingThreshold}
                coupons={settings?.marketing.coupons}
                returnWindowDays={settings?.trust.returnWindowDays}
            />
            <AiChatWidget />
        </div>
    );
}
