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
        title: 'Best Automatic Litter Box for Multiple Cats (2026 Guide)',
        headline: 'Best Automatic Litter Boxes for Multiple Cats in 2026',
        subtitle: 'What to look for in a household with 2 to 4 cats: capacity, drawer size, and reliable sensors.',
        badge: 'Multi-Cat Guide',
        description: 'With several cats, the waste drawer and cleaning cycle get a real workout. These are the two models in our lineup best suited to multi-cat homes, based on listed capacity and drawer volume.',
        primaryWinnerIndex: 0,
        secondaryWinnerIndex: 2,
        winnerTagline: 'Top Pick: Nebula Pro Self-Cleaning Litter Box (listed for up to 4 cats)',
        whyItWins: [
            'Lists support for up to 4 cats at up to 25 lbs each.',
            'Companion app logs visits and weight trends per cat.',
            'Rated under 35 dB for quieter cycles.',
            'Deep drum and sealed drawer handle frequent daily use.'
        ],
        faqs: [
            {
                question: 'How many automatic litter boxes do I need for 3 cats?',
                answer: 'Start with one box rated for your cat count, and add a second if you notice queues or the drawer filling every 1 to 2 days. Some cats prefer separate boxes even when one unit is rated for the whole household.',
            },
            {
                question: 'Can automatic litter boxes tell cats apart?',
                answer: 'Models with a weight scale can log visits by weight, which usually lets the app separate cats of different sizes. Cats of similar weight may be grouped together.',
            },
        ],
    },
    'for-large-cats': {
        title: 'Best Automatic Litter Box for Large Cats (Maine Coons & Big Breeds)',
        headline: 'Best Automatic Litter Boxes for Large Cats (15 to 25+ lbs)',
        subtitle: 'For big felines and Maine Coons: check entry width, interior space, and the per-cat weight limit.',
        badge: 'Big Cat Guide',
        description: 'Large cats need room to turn around and a weight limit that fits them. We compared the listed entry width, drum size, and per-cat weight limits in our lineup to pick the best fit.',
        primaryWinnerIndex: 0,
        secondaryWinnerIndex: 1,
        winnerTagline: 'Top Pick: Nebula Pro Self-Cleaning Litter Box (wide entry, 25 lbs per-cat limit)',
        whyItWins: [
            'Wide 19-inch entry gives large cats room to turn around.',
            'Listed for cats up to 25 lbs each.',
            'Weight and radar sensors pause the cycle when a cat approaches.',
            'Dimensions are 22" W x 24" D x 26" H — measure your space first.'
        ],
        faqs: [
            {
                question: 'Will a 20 lb Maine Coon fit in an automatic litter box?',
                answer: 'Look for a model listed for at least 25 lbs per cat and a wide entry. In our lineup the Nebula Pro is the best fit for large breeds; the Orbit is not intended for cats over 20 lbs.',
            },
            {
                question: 'What happens if a large cat steps inside mid-cycle?',
                answer: 'The models we stock use weight and infrared sensors to pause the cycle when a cat approaches. Check the manual for your model before relying on this feature with very heavy cats.',
            },
        ],
    },
    'for-small-apartments': {
        title: 'Best Automatic Litter Box for Small Apartments & Odor Control',
        headline: 'Best Automatic Litter Boxes for Small Apartments',
        subtitle: 'Compact footprints and sealed waste drawers that help keep odors out of a studio living space.',
        badge: 'Apartment Guide',
        description: 'In a compact apartment, odor control and footprint matter most. These models pair a sealed waste drawer with a carbon filter, and the Aura Max adds a built-in deodorizing spray.',
        primaryWinnerIndex: 1,
        secondaryWinnerIndex: 0,
        winnerTagline: 'Top Pick: Aura Max Odor-Control Litter Box (deodorizing spray + low step)',
        whyItWins: [
            'Airtight waste trapdoor plus a built-in deodorizing spray.',
            '65L drum suits cats up to 20 lbs.',
            'Low 7.8-inch entry step helps older cats and kittens.',
            'Dimensions are 20.5" W x 21" D x 24" H — one of the more compact footprints in our lineup.'
        ],
        faqs: [
            {
                question: 'How do automatic litter boxes reduce smells in small apartments?',
                answer: 'Waste clumps drop into a sealed drawer within minutes instead of sitting in open air. Carbon filters and deodorizing sprays help further; empty the drawer on schedule for best results.',
            },
            {
                question: 'How noisy are automatic litter boxes at night?',
                answer: 'The models in our lineup are rated under 35 to 45 dB depending on the model. Check the app or manual for a sleep or do-not-disturb schedule.',
            },
        ],
    },
    'budget-friendly': {
        title: 'Best Budget Automatic Litter Box (High Value Picks for 2026)',
        headline: 'Best Budget Automatic Litter Boxes',
        subtitle: 'Self-cleaning litter boxes under $260 that still include app tracking and sensor safety.',
        badge: 'Best Value Guide',
        description: 'You do not need to spend $700+ to stop scooping. Our lineup covers three price points, and the Orbit is the most affordable at $189.99 while still offering a 13L waste drawer and app tracking.',
        primaryWinnerIndex: 2,
        secondaryWinnerIndex: 1,
        winnerTagline: 'Top Pick: Orbit Smart Self-Cleaning Litter Box ($189.99, 13L drawer)',
        whyItWins: [
            'Lowest price in our lineup at $189.99.',
            'Large 13L waste drawer needs emptying less often.',
            'Simple sifting drum mechanism.',
            'One-button litter dump cycle, Wi-Fi app, and weight trend charting.'
        ],
        faqs: [
            {
                question: 'Are cheaper automatic litter boxes safe for cats?',
                answer: 'Look for weight and infrared anti-pinch sensors and a listed weight range that matches your cats. Whichever model you choose, read the manual and follow the minimum cat weight and litter type guidance.',
            },
            {
                question: 'Do budget automatic litter boxes need proprietary bags?',
                answer: 'Check the manual for your model. Our lineup works with standard liners or bags, and we carry liners and carbon filters in the shop.',
            },
        ],
    },
    'self-cleaning': {
        title: 'Best Smart Self-Cleaning Cat Litter Boxes with App Tracking',
        headline: 'Smart Self-Cleaning Litter Boxes with App Tracking',
        subtitle: 'Automatic litter boxes with Wi-Fi app logs, weight trend charting, and scheduled cleaning cycles.',
        badge: 'Smart App Guide',
        description: 'If you want to see visit counts and weight trends in an app, these models include Wi-Fi connectivity and companion apps. Note that app data is informational and is not a medical diagnosis.',
        primaryWinnerIndex: 0,
        secondaryWinnerIndex: 2,
        winnerTagline: 'Top Pick: Nebula Pro Self-Cleaning Litter Box (app weight logs and visit history)',
        whyItWins: [
            'Weight trend charts and visit logs in the companion app.',
            'Wi-Fi 2.4GHz plus Bluetooth connectivity.',
            'Real-time waste drawer level indicator.',
            'Up to 4 cats tracked by weight.'
        ],
        faqs: [
            {
                question: 'How can a smart litter box help me monitor my cat health?',
                answer: 'Visit frequency and weight trends can be useful context to share with your vet. App data is informational only and is not a diagnosis; contact a veterinarian if you notice changes in your cat behaviour or weight.',
            },
            {
                question: 'Can I control the cleaning delay after my cat uses the box?',
                answer: 'Yes. The companion apps let you adjust the wait time before a cycle starts and set quiet hours.',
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
                        <span className="flex items-center gap-1.5"><Award className="w-4 h-4 text-amber-500" /> Based on listed specifications</span>
                        <span className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-emerald-600" /> Weight & infrared safety sensors</span>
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
                            Take the Quiz
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
