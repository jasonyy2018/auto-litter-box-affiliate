import { Metadata } from 'next';
import { generateMetadata as generateSeoMetadata } from '@/lib/seo';
import Breadcrumb from '@/components/Breadcrumb';

export const metadata: Metadata = generateSeoMetadata({
   title: 'Privacy Policy',
   description: 'How AutoLitterBox Pro collects, uses, and protects your personal information.',
   path: '/privacy',
});

export default function PrivacyPage() {
   return (
      <div className="bg-white min-h-screen font-sans">
         <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
            <Breadcrumb items={[
               { label: 'Home', href: '/' },
               { label: 'Privacy Policy' },
            ]} />
            <h1 className="text-3xl sm:text-4xl font-bold text-[#1A1918] mb-2">Privacy Policy</h1>
            <p className="text-sm text-[#9C9B99] mb-10">Last updated: December 2026</p>

            <div className="prose prose-sm sm:prose-base max-w-none text-[#6D6C6A]">
               <p>
                  AutoLitterBox Pro respects your privacy. This policy explains what information we collect when you visit
                  alit.togomol.com or place an order, and how we use it.
               </p>

               <h2 className="text-[#1A1918]">Information We Collect</h2>
               <ul>
                  <li>Account details such as your name and email address when you register or sign in.</li>
                  <li>Order details including shipping address, purchased items, and payment confirmation (we do not store full card numbers).</li>
                  <li>Usage data such as pages visited and approximate location, collected through analytics tools.</li>
               </ul>

               <h2 className="text-[#1A1918]">How We Use It</h2>
               <ul>
                  <li>To process and deliver your orders and provide customer support.</li>
                  <li>To maintain your account, order history, and affiliate partner dashboard.</li>
                  <li>To improve our product catalog, reviews, and website experience.</li>
                  <li>To send promotional emails only if you opt in (you can unsubscribe at any time).</li>
               </ul>

               <h2 className="text-[#1A1918]">Sharing &amp; Third Parties</h2>
               <p>
                  We share order information only with fulfillment partners and payment processors needed to complete your
                  order (for example, our US warehouse supplier and PayPal). We use privacy-respecting analytics (Matomo)
                  to measure site traffic. We never sell your personal information.
               </p>

               <h2 className="text-[#1A1918]">Cookies &amp; Tracking</h2>
               <p>
                  We use essential cookies to keep you signed in and your shopping cart working, plus analytics and
                  affiliate tracking parameters to measure the effectiveness of our reviews. You can clear or block cookies
                  in your browser settings, though parts of the store may stop working.
               </p>

               <h2 className="text-[#1A1918]">Data Retention &amp; Security</h2>
               <p>
                  Account and order records are retained as long as needed to provide the service and meet legal
                  obligations. Data is transmitted over HTTPS and stored on access-controlled servers.
               </p>

               <h2 className="text-[#1A1918]">Your Choices</h2>
               <p>
                  You may request access to, correction of, or deletion of your personal data by emailing
                  <a href="mailto:support@alit.togomol.com" className="text-[#3D8A5A] font-semibold"> support@alit.togomol.com</a>.
               </p>
            </div>
         </div>
      </div>
   );
}
