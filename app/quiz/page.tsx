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
        answer: 'Our algorithm factors in your cat count, weight/body size, home layout, and odor sensitivity against our lab test benchmarks for 20+ top-rated automatic litter boxes to recommend the highest-performing match.',
    },
    {
        question: 'Are automatic litter boxes safe for kittens or senior cats?',
        answer: 'Yes, but model selection is crucial. Kittens under 5 lbs and senior arthritic cats require low-step entry (under 8 inches) and multi-zone laser safety curtains like those found on the PETKIT Pura Max.',
    },
    {
        question: 'How much money does an automatic litter box save per year?',
        answer: 'Because automatic sifting only removes soiled clumps and eliminates accidental clean-litter waste, pet owners typically save 30% to 40% on cat litter costs, equating to $150 to $350 saved annually.',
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
                    Stop guessing. Answer 3 quick questions about your cats and home to get an unbiased expert recommendation in 30 seconds.
                </p>

                {/* Trust Badges */}
                <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs text-text-muted font-semibold">
                    <span className="flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-amber-500" /> 500+ Hours Lab Tested
                    </span>
                    <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" /> 100% Unbiased Algorithm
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
