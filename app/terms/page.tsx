import { Metadata } from 'next';
import { generateMetadata as generateSeoMetadata } from '@/lib/seo';
import Breadcrumb from '@/components/Breadcrumb';

export const metadata: Metadata = generateSeoMetadata({
   title: 'Terms of Service',
   description: 'Terms of service, shipping terms, and 30-day return policy for BrightCycle.',
   path: '/terms',
});

export default function TermsPage() {
   return (
      <div className="bg-white min-h-screen font-sans">
         <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
            <Breadcrumb items={[
               { label: 'Home', href: '/' },
               { label: 'Terms of Service' },
            ]} />
            <h1 className="text-3xl sm:text-4xl font-bold text-[#1A1918] mb-2">Terms of Service</h1>
            <p className="text-sm text-[#9C9B99] mb-10">Last updated: December 2026</p>

            <div className="prose prose-sm sm:prose-base max-w-none text-[#6D6C6A]">
               <p>
                  Welcome to BrightCycle (alit.togomol.com). By accessing this website or placing an order, you agree
                  to the terms below. If you do not agree, please do not use the site.
               </p>

               <h2 className="text-[#1A1918]">1. Products &amp; Content</h2>
               <p>
                  Our reviews and buying guides are based on manufacturer specifications and publicly available product
                  information and are provided for informational purposes. Product specifications, availability, and prices
                  may change without notice. We strive to keep product descriptions and images accurate but do not warrant
                  that every detail is error-free.
               </p>

               <h2 id="shipping" className="text-[#1A1918] scroll-mt-28">2. US Shipping</h2>
               <p>
                  In-stock orders are fulfilled from US domestic warehouses, and delivery times depend on the carrier and
                  your location. Orders over $50 qualify for free standard shipping; orders under $50 are subject to carrier
                  rates shown at checkout. Once your order ships, email support with your order number and we will
                  send you the tracking details.
               </p>

               <h2 id="returns" className="text-[#1A1918] scroll-mt-28">3. 30-Day Return Policy</h2>
               <p>
                  We offer a 30-day return window from the delivery date. Items must be returned in resalable condition with
                  original packaging and accessories. To start a return, contact our support team at
                  support@alit.togomol.com with your order number. Refunds are issued to the original payment method after
                  the returned item is inspected. Return shipping may be the customer&apos;s responsibility unless the item
                  arrived damaged or defective.
               </p>

               <h2 className="text-[#1A1918]">4. Payments</h2>
               <p>
                  Payments are processed securely by our payment partners (including PayPal). We never store full card
                  details on our servers. All transactions are encrypted in transit with 256-bit SSL.
               </p>

               <h2 className="text-[#1A1918]">5. Affiliate &amp; Editorial Disclosure</h2>
               <p>
                  BrightCycle is an independent US-warehouse store. We may earn a commission when you purchase
                  through certain partner links. This does not affect our editorial assessments.
               </p>

               <h2 className="text-[#1A1918]">6. Limitation of Liability</h2>
               <p>
                  To the maximum extent permitted by law, BrightCycle is not liable for indirect or consequential
                  damages arising from use of this website or our products. Product warranties are provided by the
                  manufacturer as stated on each product page.
               </p>

               <h2 className="text-[#1A1918]">7. Contact</h2>
               <p>
                  Questions about these terms? Email <a href="mailto:support@alit.togomol.com" className="text-[#3D8A5A] font-semibold">support@alit.togomol.com</a>.
               </p>
            </div>
         </div>
      </div>
   );
}
