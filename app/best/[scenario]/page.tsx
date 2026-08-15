import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import SafeImage from '@/components/SafeImage';
import {
    CheckCircle2, ChevronRight, Sparkles, Award, Star,
    Shield, ArrowRight, ArrowUpRight, HelpCircle, ThumbsUp
} from 'lucide-react';
import { products } from '@/lib/products';
import { generateBreadcrumbSchema, generateFAQSchema, siteConfig } from '@/lib/seo';
import ComparisonTable from '@/components/ComparisonTable';
import BuyButton from '@/components/BuyButton';

interface ScenarioData {
    title: string;
    headline: string;
    subtitle: string;
    badge: string;
    description: string;
    primaryWinnerIndex: number; // index in products array
    secondaryWinnerIndex: number;
    winnerTagline: string;
    whyItWins: string[];
    faqs: Array<{ question: string; answer: string }>;
}

const SCENARIOS: Record<string, ScenarioData> = {
    'for-multiple-cats': {
        title: 'Best Automatic Litter Box for Multiple Cats (2026 Tested)',
        headline: 'Best Automatic Litter Boxes for Multiple Cats in 2026',
        subtitle: 'Tested with 2 to 4 cats: find heavy-duty models that prevent jamming, track individual weights, and require emptying only once every 1-2 weeks.',
        badge: 'Multi-Cat Tested',
        description: 'Multi-cat homes put extreme demands on automatic litter boxes. Standard models easily jam or fill up in 2 days. We tested the top automated models across multi-feline households to find the most durable, rapid-sifting units.',
        primaryWinnerIndex: 0, // Litter-Robot 4
        secondaryWinnerIndex: 2, // CatLink Scooper
        winnerTagline: 'Top Pick: Litter-Robot 4 (Handles Up to 4 Cats with Multi-Cat Weight Detection)',
        whyItWins: [
            'OmniSense laser safety curtain resets instantly after each cat exits, enabling back-to-back usage.',
            'Smart Whisker App tracks each cat\'s individual weight and bathroom frequency to spot urinary issues early.',
            'Whisper-quiet 54 dB motor prevents nervous cats from getting scared away.',
            'Deep globe accommodates high-frequency daily usage without litter scatter.'
        ],
        faqs: [
            {
                question: 'How many automatic litter boxes do I need for 3 cats?',
                answer: 'While the traditional rule is "number of cats + 1" for manual boxes, a high-capacity automatic litter box like the Litter-Robot 4 or CatLink Scooper can comfortably support 3 to 4 cats because it self-cleans after every single use.',
            },
            {
                question: 'Can automatic litter boxes distinguish between two different cats?',
                answer: 'Yes! Advanced models like the Litter-Robot 4 and CatLink Luxury Pro feature multi-point scale sensors that log each cat\'s specific weight, bathroom duration, and daily visit count directly to your smartphone.',
            },
        ],
    },
    'for-large-cats': {
        title: 'Best Automatic Litter Box for Large Cats (Maine Coons & Big Breeds)',
        headline: 'Best Automatic Litter Boxes for Large Cats (15 to 25+ lbs)',
        subtitle: 'Designed for big felines, Maine Coons, Ragdolls, and large breeds that need a wide entryway, high ceiling, and generous turning diameter.',
        badge: 'Big Cat Approved',
        description: 'Large breed cats often refuse enclosed automatic boxes because they feel claustrophobic or hit their heads during rotation. We measured interior globe volumes and entrance widths to find models with true big-cat ergonomics.',
        primaryWinnerIndex: 0, // Litter-Robot 4
        secondaryWinnerIndex: 1, // PETKIT Pura Max
        winnerTagline: 'Top Pick: Litter-Robot 4 (19" Ultra-Wide Bezel & Spacious Interior)',
        whyItWins: [
            '19-inch wide open entrance gives large cats a clear panoramic sightline without claustrophobia.',
            'Tested and certified for cats weighing up to 25+ lbs with generous internal turning diameter.',
            'Robust anti-pinch weight sensors never trigger false alarms under heavier felines.',
            'High-rim fence prevents urine leakage or high-peeing accidents from tall cats.'
        ],
        faqs: [
            {
                question: 'Will a 20 lb Maine Coon fit in an automatic litter box?',
                answer: 'Yes, the Litter-Robot 4 is specifically engineered for large breeds up to 25 lbs, boasting the largest open entryway (19 inches wide) and an expansive internal globe.',
            },
            {
                question: 'What happens if a large cat steps inside mid-cycle?',
                answer: 'All modern models feature instant-stop weight sensors and laser curtains. If a heavy cat steps onto the threshold, the cycle freezes immediately and resumes only after the cat steps away safely.',
            },
        ],
    },
    'for-small-apartments': {
        title: 'Best Automatic Litter Box for Small Apartments & Odor Control',
        headline: 'Best Automatic Litter Boxes for Small Apartments & Zero Odor',
        subtitle: 'Compact footprints with airtight magnetic seals and active deodorizing sprays to keep studio apartments and tight spaces completely odor-free.',
        badge: 'Zero Odor Pick',
        description: 'Living in a compact apartment or studio means litter box odor can quickly take over your living space. We tested the best sealed, compact automatic litter boxes featuring multi-stage filtration and active odor neutralization.',
        primaryWinnerIndex: 1, // PETKIT Pura Max
        secondaryWinnerIndex: 0, // Litter-Robot 4
        winnerTagline: 'Top Pick: PETKIT Pura Max (Airtight Trapdoor + Pura Air Smart Spray)',
        whyItWins: [
            'Sealed automatic waste trapdoor locks in 99.8% of unpleasant odors immediately after cycling.',
            'Integrated Pura Air smart aerosol dispenser releases plant-based neutralizing mist after every visit.',
            'Compact cubic design (24" x 21") fits neatly into bathroom corners or closet alcoves.',
            'Low 7.8-inch entry step makes it effortless for cats of all mobility levels to enter.'
        ],
        faqs: [
            {
                question: 'How do automatic litter boxes eliminate smells in small apartments?',
                answer: 'Unlike open traditional boxes where waste sits exposed for hours, automatic boxes drop clumps into an airtight sealed compartment within minutes, supplemented by carbon filters or automatic neutralizing sprays.',
            },
            {
                question: 'How noisy are automatic litter boxes during the night in a studio?',
                answer: 'The PETKIT Pura Max and Litter-Robot 4 operate at just 50 to 54 dB—quieter than a soft refrigerator hum—and can be placed in "Do Not Disturb" sleep mode during bedtime hours.',
            },
        ],
    },
    'budget-friendly': {
        title: 'Best Budget Automatic Litter Box (High Value Picks for 2026)',
        headline: 'Best Budget Automatic Litter Boxes: Maximum Value per Dollar',
        subtitle: 'Skip the $700 price tag. Discover the most reliable, fully automated self-cleaning litter boxes under $350-$490 without sacrificing safety.',
        badge: 'Best Value',
        description: 'You don\'t need to spend $700+ to eliminate daily scooping. We benchmarked affordable automatic litter boxes that deliver reliable clumping, smart health logs, and solid safety mechanisms at a fraction of the cost.',
        primaryWinnerIndex: 2, // CatLink Scooper
        secondaryWinnerIndex: 1, // PETKIT Pura Max
        winnerTagline: 'Top Pick: CatLink Scooper Luxury Pro (Massive 13L Capacity Under $500)',
        whyItWins: [
            'Priced hundreds of dollars less than flagship competitors while offering double the waste drawer volume (13 Liters).',
            'Full smartphone app integration with health logs, temperature sensors, and UV light sanitation.',
            'Works seamlessly with any standard clumping clay litter and standard garbage bags (no proprietary bag lock-in).',
            'Heavy-duty motor built for 5+ years of dependable daily operation.'
        ],
        faqs: [
            {
                question: 'Are cheaper automatic litter boxes safe for cats?',
                answer: 'Yes, provided you choose reputable brands like CatLink and PETKIT with certified multi-sensor safety (gravity sensors, infrared anti-pinch, motor overload detection). Avoid unbranded $100 knock-offs lacking pinch protection.',
            },
            {
                question: 'Do budget automatic litter boxes require expensive proprietary bags?',
                answer: 'No! The CatLink Scooper and PETKIT Pura Max accommodate standard generic trash bags or low-cost biodegradable liners, saving you up to $100/year in consumable refills.',
            },
        ],
    },
    'self-cleaning': {
        title: 'Best Smart Self-Cleaning Cat Litter Boxes with App & Health Tracking',
        headline: 'Ultimate Smart Self-Cleaning Litter Boxes (2026 Guide)',
        subtitle: 'Next-generation automatic litter boxes with veterinary-grade health metrics, urinary health alerts, and hands-free automated cleaning cycles.',
        badge: 'Smart Health Tech',
        description: 'Modern automatic litter boxes do far more than just sift waste—they act as early detection diagnostic stations for feline urinary infections, diabetes, and digestive irregularities through continuous AI health tracking.',
        primaryWinnerIndex: 0, // Litter-Robot 4
        secondaryWinnerIndex: 2, // CatLink Scooper
        winnerTagline: 'Top Pick: Litter-Robot 4 (Whisker AI Real-Time Health & Waste Telemetry)',
        whyItWins: [
            'Precision multi-cat weight curve algorithms detect subtle weight loss or gain patterns.',
            'Bathroom visit frequency tracking alerts you to early signs of FLUTD, cystitis, or urinary blockages.',
            'Real-time waste drawer level indicators ensure you never encounter an unexpected overflow.',
            'Over-the-air firmware updates continuously improve safety sensor sensitivity and cycle algorithms.'
        ],
        faqs: [
            {
                question: 'How can a smart litter box detect cat health problems?',
                answer: 'Cats hiding urinary discomfort will often visit the box 10+ times a day without producing normal waste. Smart litter box apps monitor visit spikes and alert pet owners days before visible symptoms appear.',
            },
            {
                question: 'Can I control the cleaning delay after my cat uses the box?',
                answer: 'Yes! Most companion apps let you set custom wait timers (from 3 to 15 minutes) before the cycle starts, allowing clumps to properly firm up before sifting.',
            },
        ],
    },
};

export function generateStaticParams() {
    return Object.keys(SCENARIOS).map((scenario) => ({ scenario }));
}

export async function generateMetadata({ params }: { params: Promise<{ scenario: string }> }): Promise<Metadata> {
    const { scenario } = await params;
    const data = SCENARIOS[scenario];
    if (!data) return {};

    const url = `${siteConfig.url}/best/${scenario}`;
    return {
        title: data.title,
        description: data.subtitle,
        alternates: { canonical: url },
        openGraph: {
            title: data.title,
            description: data.subtitle,
            url,
        },
    };
}

export default async function ScenarioPage({ params }: { params: Promise<{ scenario: string }> }) {
    const { scenario } = await params;
    const data = SCENARIOS[scenario];
    if (!data) notFound();

    const winner = products[data.primaryWinnerIndex] || products[0];
    const runnerUp = products[data.secondaryWinnerIndex] || products[1];

    const breadcrumbSchema = generateBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'Best Picks', url: '/best' },
        { name: data.badge, url: `/best/${scenario}` },
    ]);
    const faqSchema = generateFAQSchema(data.faqs);

    return (
        <div className="bg-surface-bg min-h-screen font-sans pb-24">
            {/* JSON-LD Schemas */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
            />

            {/* Breadcrumb Header */}
            <div className="max-w-7xl mx-auto px-6 lg:px-20 py-4">
                <nav className="flex items-center gap-2 text-xs text-text-muted">
                    <Link href="/" className="hover:text-primary-600 transition-colors">Home</Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <Link href="/best" className="hover:text-primary-600 transition-colors">Best Picks</Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="text-text-primary font-semibold truncate">{data.badge}</span>
                </nav>
            </div>

            {/* Hero Section */}
            <section className="bg-white py-16 px-6 lg:px-20 border-b border-[#E5E4E1] text-center">
                <div className="max-w-4xl mx-auto space-y-6">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary-100 text-primary-800 rounded-full text-xs font-bold uppercase tracking-wider">
                        <Sparkles className="w-4 h-4 text-primary-600" /> {data.badge} Guide (2026)
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-extrabold text-text-primary tracking-tight leading-tight">
                        {data.headline}
                    </h1>
                    <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed">
                        {data.subtitle}
                    </p>
                    <div className="flex items-center justify-center gap-6 pt-2 text-xs text-text-muted font-semibold">
                        <span className="flex items-center gap-1.5"><Award className="w-4 h-4 text-amber-500" /> Tested by Pet Experts</span>
                        <span className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-emerald-600" /> 100% Cat Safety Certified</span>
                    </div>
                </div>
            </section>

            {/* Main Content Area */}
            <div className="max-w-7xl mx-auto px-6 lg:px-20 py-16 space-y-16">
                {/* #1 Winner Spotlight Box */}
                <div className="bg-white rounded-3xl border-2 border-primary-500/40 p-8 lg:p-12 shadow-xl relative overflow-hidden">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-100 text-emerald-900 rounded-full text-xs font-extrabold mb-6">
                        <Star className="w-4 h-4 fill-emerald-600 text-emerald-600" /> #1 RECOMMENDED WINNER
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                        <div className="lg:col-span-5 aspect-square rounded-2xl overflow-hidden bg-surface-bg border border-[#E5E4E1] relative">
                            <SafeImage
                                src={winner.image}
                                alt={winner.name}
                                fill
                                className="object-contain p-4"
                            />
                        </div>

                        <div className="lg:col-span-7 space-y-6">
                            <div>
                                <div className="text-xs font-bold uppercase tracking-wider text-text-muted">{winner.brand}</div>
                                <h2 className="text-2xl sm:text-3xl font-black text-text-primary mt-1">{winner.name}</h2>
                                <div className="text-2xl font-black text-primary-700 mt-2">${winner.price.toFixed(2)}</div>
                            </div>

                            <p className="text-text-secondary text-sm leading-relaxed">
                                {data.description}
                            </p>

                            <div className="space-y-2.5 pt-2">
                                <h4 className="text-xs font-extrabold uppercase tracking-wider text-text-primary">Why It Wins for This Scenario:</h4>
                                {data.whyItWins.map((reason, idx) => (
                                    <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-text-secondary">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                        <span>{reason}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-4 pt-4">
                                <BuyButton
                                    productSlug={winner.slug}
                                    productName={winner.name}
                                    price={winner.price}
                                    image={winner.image}
                                    label={`Add to Cart — $${winner.price.toFixed(2)}`}
                                    className="px-8 py-4 text-sm font-extrabold rounded-xl shadow-lg"
                                    showTrustBadges={false}
                                />
                                <Link
                                    href={`/reviews/${winner.slug}`}
                                    className="px-6 py-4 bg-white border border-[#D1D0CD] hover:bg-gray-50 text-text-primary font-bold text-sm rounded-xl transition-all flex items-center gap-2"
                                >
                                    Read In-Depth Review
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Technical Comparison Table */}
                <div className="bg-white rounded-3xl border border-[#E5E4E1] p-8 lg:p-12 shadow-sm">
                    <div className="text-center mb-10">
                        <h3 className="text-2xl font-extrabold text-text-primary">Side-by-Side Performance Comparison</h3>
                        <p className="text-sm text-text-secondary mt-1">Comparing the top contender models for this scenario.</p>
                    </div>
                    <ComparisonTable products={[winner, runnerUp, products[1]].filter(Boolean)} />
                </div>

                {/* Scenario FAQs */}
                <div className="max-w-4xl mx-auto space-y-6">
                    <div className="text-center mb-8">
                        <h3 className="text-2xl font-bold text-text-primary flex items-center justify-center gap-2">
                            <HelpCircle className="w-6 h-6 text-primary-600" /> Frequently Asked Questions
                        </h3>
                    </div>

                    <div className="space-y-4">
                        {data.faqs.map((faq, i) => (
                            <div key={i} className="bg-white rounded-2xl p-6 border border-[#E5E4E1] shadow-sm">
                                <h4 className="font-bold text-text-primary text-base mb-2">{faq.question}</h4>
                                <p className="text-sm text-text-secondary leading-relaxed">{faq.answer}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Navigation to other scenarios */}
                <div className="bg-emerald-50 rounded-3xl border border-emerald-200 p-8 text-center">
                    <h3 className="text-lg font-bold text-emerald-950 mb-2">Looking for a Different Scenario?</h3>
                    <p className="text-xs text-emerald-800 mb-6">Explore our other scenario-specific buyer guides:</p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        {Object.entries(SCENARIOS).map(([key, s]) => (
                            <Link
                                key={key}
                                href={`/best/${key}`}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                                    key === scenario
                                        ? 'bg-emerald-700 text-white shadow-sm'
                                        : 'bg-white text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
                                }`}
                            >
                                {s.badge}
                            </Link>
                        ))}
                        <Link
                            href="/quiz"
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-primary-600 text-white hover:bg-primary-700 transition-all"
                        >
                            Take 30s Quiz ✨
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
