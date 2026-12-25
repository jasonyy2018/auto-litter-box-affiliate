import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Sparkles, Award, ShieldCheck, HeartHandshake } from 'lucide-react';
import LitterBoxFinderQuiz from '@/components/LitterBoxFinderQuiz';
import { generateBreadcrumbSchema, generateFAQSchema, siteConfig } from '@/lib/seo';

export const metadata: Metadata = {
    title: 'Cat Litter Box Finder Quiz (30 Seconds) - Find Your Perfect Match',
    description: 'Take our free 30-second interactive quiz to find the best automatic self-cleaning cat litter box for your cats, apartment size, and budget.',
    alternates: {
        canonical: `${siteConfig.url}/quiz`,
    },
    openGraph: {
        title: 'Cat Litter Box Finder Quiz - 30-Second Match',
        description: 'Answer 3 quick questions to discover the ideal automatic litter box for your feline friend and calculate your annual savings.',
        url: `${siteConfig.url}/quiz`,
    },
};

const quizFaqs = [
    {
        question: 'How does the Automatic Litter Box Finder Quiz work?',
        answer: 'It asks about your cat count, your cats weight and size, and your top priority, then matches your answers against the listed capacity, entry height, and features of the models in our lineup.',
    },
    {
        question: 'Are automatic litter boxes safe for kittens or senior cats?',
        answer: 'Kittens below the minimum weight listed in the manual and senior cats with mobility issues need extra care. A low step-in height, such as the 7.8-inch entry on the Aura Max, can make getting in easier, and kittens should use manual mode until they reach the listed minimum weight.',
    },
    {
        question: 'How much money does an automatic litter box save per year?',
        answer: 'Savings depend on how many cats you have and which box you used before. Automatic sifting removes only soiled clumps, which can waste less litter than dumping a full box, but the exact amount varies by household.',
    },
];

export default function QuizPage() {
    const breadcrumbSchema = generateBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'Quiz: Litter Box Finder', url: '/quiz' },
    ]);
    const faqSchema = generateFAQSchema(quizFaqs);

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

            {/* Breadcrumbs */}
            <div className="max-w-7xl mx-auto px-6 lg:px-20 py-4">
                <nav className="flex items-center gap-2 text-xs text-text-muted">
                    <Link href="/" className="hover:text-primary-600 transition-colors">Home</Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="text-text-primary font-semibold">Litter Box Finder Quiz</span>
                </nav>
            </div>

            {/* Hero Header */}
            <div className="max-w-4xl mx-auto px-6 text-center pt-6 pb-10">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary-100 text-primary-800 rounded-full text-xs font-bold uppercase tracking-wider mb-4">
                    <Sparkles className="w-4 h-4 text-primary-600" /> Interactive Pet Care Tool
                </div>
                <h1 className="text-3xl sm:text-5xl font-black text-text-primary tracking-tight leading-tight mb-4">
                    Which Automatic Litter Box is Right for You?
                </h1>
                <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed">
                    Stop guessing. Answer 3 quick questions about your cats and home to see which models fit.
                </p>

                {/* Trust Badges */}
                <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs text-text-muted font-semibold">
                    <span className="flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-amber-500" /> Based on listed specs
                    </span>
                    <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" /> Transparent recommendations
                    </span>
                    <span className="flex items-center gap-1.5">
                        <HeartHandshake className="w-4 h-4 text-primary-600" /> Free & No Sign-up Required
                    </span>
                </div>
            </div>

            {/* Interactive Quiz Embed */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-20">
                <LitterBoxFinderQuiz />
            </div>

            {/* FAQ Section */}
            <div className="max-w-4xl mx-auto px-6 mt-20">
                <div className="text-center mb-10">
                    <h2 className="text-2xl font-bold text-text-primary">Frequently Asked Questions</h2>
                    <p className="text-sm text-text-secondary mt-1">Everything you need to know about automatic litter box selection.</p>
                </div>

                <div className="space-y-4">
                    {quizFaqs.map((faq, index) => (
                        <div key={index} className="bg-white rounded-2xl p-6 border border-[#E5E4E1] shadow-sm">
                            <h3 className="font-bold text-text-primary text-base mb-2">{faq.question}</h3>
                            <p className="text-sm text-text-secondary leading-relaxed">{faq.answer}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
