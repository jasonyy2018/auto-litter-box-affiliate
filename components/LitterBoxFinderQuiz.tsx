'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import BuyButton from './BuyButton';
import {
    Sparkles, CheckCircle2, ArrowRight, RotateCcw, Share2,
    DollarSign, Clock, ShieldCheck, Heart, Cat, ArrowUpRight
} from 'lucide-react';
import { products } from '@/lib/products';

interface QuizState {
    catCount: number;
    catSize: 'small' | 'medium' | 'large';
    priority: 'odor' | 'capacity' | 'health' | 'budget' | 'senior';
    litterBudgetMonthly: number;
}

export default function LitterBoxFinderQuiz() {
    const [step, setStep] = useState(1);
    const [answers, setAnswers] = useState<QuizState>({
        catCount: 1,
        catSize: 'medium',
        priority: 'odor',
        litterBudgetMonthly: 30,
    });
    const [copied, setCopied] = useState(false);

    // Results calculation
    const getRecommendation = () => {
        const { catCount, catSize, priority } = answers;

        if (catSize === 'large' || catCount >= 3) {
            return {
                primary: products[0], // Litter-Robot 4
                matchRate: 98,
                badge: 'Perfect Match for Large / Multi-Cat',
                reason: 'With its spacious 19-inch open globe and OmniSense multi-cat weight recognition, the Litter-Robot 4 easily handles big cats and heavy daily usage without jamming.',
                secondary: products[2], // CatLink
            };
        }

        if (priority === 'odor' || priority === 'senior') {
            return {
                primary: products[1], // PETKIT Pura Max
                matchRate: 99,
                badge: 'Top Pick for Odor Control & Apartments',
                reason: 'The sealed automatic cylinder door combined with the smart Pura Air aerosol spray eliminates 99.8% of ammonia odors within seconds of your cat exiting.',
                secondary: products[0], // LR4
            };
        }

        // Default or budget/capacity
        return {
            primary: products[2], // CatLink Scooper
            matchRate: 96,
            badge: 'Best Value & Maximum Capacity',
            reason: 'Featuring a colossal 13-liter waste drawer that lasts up to 21 days for one cat, offering enterprise-grade health telemetry at an unbeatable price.',
            secondary: products[1], // PETKIT
        };
    };

    const rec = getRecommendation();

    // Savings formula: Automatic sifting saves ~35% wasted litter + 15 mins daily scooping
    const annualLitterSavings = Math.round(answers.litterBudgetMonthly * 12 * 0.35);
    const annualHoursSaved = Math.round(answers.catCount * 15 * 365 / 60);

    const handleShare = () => {
        if (typeof window !== 'undefined') {
            const url = window.location.href;
            if (navigator.share) {
                navigator.share({
                    title: 'My Perfect Automatic Cat Litter Box Match',
                    text: `I took the 30-second quiz and got matched with ${rec.primary.name}! Check your match:`,
                    url,
                }).catch(() => {});
            } else {
                navigator.clipboard.writeText(url);
                setCopied(true);
                setTimeout(() => setCopied(false), 2500);
            }
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto bg-white rounded-3xl border border-[#E5E4E1] shadow-xl overflow-hidden font-sans">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-primary-700 via-primary-600 to-emerald-600 text-white p-8 sm:p-10 relative overflow-hidden">
                <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider mb-3">
                            <Sparkles className="w-3.5 h-3.5" /> 30-Second Smart Finder
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                            Find Your Cat&apos;s Perfect Litter Box Match
                        </h2>
                        <p className="text-primary-100 text-sm mt-1">
                            Tailored recommendation based on your cats&apos; size, habits, and home layout.
                        </p>
                    </div>

                    {step <= 3 && (
                        <div className="shrink-0 flex items-center gap-2 bg-black/20 px-4 py-2 rounded-xl backdrop-blur-sm">
                            <span className="text-xs font-semibold text-primary-100">Step</span>
                            <span className="text-lg font-extrabold text-white">{step}</span>
                            <span className="text-xs font-semibold text-primary-200">/ 3</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Quiz Body */}
            <div className="p-6 sm:p-10">
                {step === 1 && (
                    <div className="space-y-8 animate-fade-in">
                        <div>
                            <h3 className="text-xl font-bold text-text-primary mb-2 flex items-center gap-2">
                                <Cat className="w-5 h-5 text-primary-600" /> How many cats live in your home?
                            </h3>
                            <p className="text-sm text-text-secondary">
                                Waste volume and cycle frequency differ dramatically in multi-cat environments.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {[
                                { count: 1, label: '1 Solo Cat', desc: 'Standard usage, up to 14 days bin life' },
                                { count: 2, label: '2 Cats', desc: 'Frequent cycles, weight identification useful' },
                                { count: 3, label: '3+ Multi-Cat Family', desc: 'Heavy duty, large drawer & rapid sensors needed' },
                            ].map((opt) => (
                                <button
                                    key={opt.count}
                                    type="button"
                                    onClick={() => {
                                        setAnswers({ ...answers, catCount: opt.count });
                                        setStep(2);
                                    }}
                                    className={`p-6 rounded-2xl border-2 text-left transition-all hover:scale-[1.02] ${
                                        answers.catCount === opt.count
                                            ? 'border-primary-600 bg-primary-50/50 ring-2 ring-primary-600/20'
                                            : 'border-[#E5E4E1] hover:border-primary-400 bg-surface-bg'
                                    }`}
                                >
                                    <div className="text-2xl mb-2">🐾</div>
                                    <div className="font-bold text-text-primary text-base">{opt.label}</div>
                                    <div className="text-xs text-text-secondary mt-1">{opt.desc}</div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-8 animate-fade-in">
                        <div>
                            <h3 className="text-xl font-bold text-text-primary mb-2 flex items-center gap-2">
                                ⚖️ What size is your largest cat?
                            </h3>
                            <p className="text-sm text-text-secondary">
                                Ensuring the entrance diameter and internal globe provide enough turning room.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {[
                                { id: 'small', label: 'Small / Kitten', weight: 'Under 8 lbs', desc: 'Needs low entry step & sensitive safety sensors' },
                                { id: 'medium', label: 'Average Cat', weight: '8 to 15 lbs', desc: 'Fits all standard automatic models comfortably' },
                                { id: 'large', label: 'Large / Maine Coon / Ragdoll', weight: '15 to 25+ lbs', desc: 'Requires wide entrance & high internal globe ceiling' },
                            ].map((opt) => (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => {
                                        setAnswers({ ...answers, catSize: opt.id as any });
                                        setStep(3);
                                    }}
                                    className={`p-6 rounded-2xl border-2 text-left transition-all hover:scale-[1.02] ${
                                        answers.catSize === opt.id
                                            ? 'border-primary-600 bg-primary-50/50 ring-2 ring-primary-600/20'
                                            : 'border-[#E5E4E1] hover:border-primary-400 bg-surface-bg'
                                    }`}
                                >
                                    <div className="text-xs font-extrabold uppercase tracking-wider text-primary-700 mb-1">{opt.weight}</div>
                                    <div className="font-bold text-text-primary text-base">{opt.label}</div>
                                    <div className="text-xs text-text-secondary mt-1.5">{opt.desc}</div>
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="text-xs text-text-muted hover:text-text-primary font-bold flex items-center gap-1"
                        >
                            ← Back to Step 1
                        </button>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-8 animate-fade-in">
                        <div>
                            <h3 className="text-xl font-bold text-text-primary mb-2 flex items-center gap-2">
                                🎯 What is your #1 top priority?
                            </h3>
                            <p className="text-sm text-text-secondary">
                                Tell us your biggest pain point to get the ultimate precision match.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {[
                                { id: 'odor', title: 'Odor Elimination & Small Space', desc: 'Live in apartment / sensitive to smells' },
                                { id: 'capacity', title: 'Long Vacation / Large Bin', desc: 'Hate emptying waste frequently (14-21 days)' },
                                { id: 'health', title: 'Smart App & Weight Health Logs', desc: 'Track toilet habits and feline health metrics' },
                                { id: 'senior', title: 'Low Entry for Senior / Short Legs', desc: 'Easy entry step for aging or arthritic cats' },
                            ].map((opt) => (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => {
                                        setAnswers({ ...answers, priority: opt.id as any });
                                        setStep(4);
                                    }}
                                    className={`p-5 rounded-2xl border-2 text-left transition-all hover:scale-[1.01] ${
                                        answers.priority === opt.id
                                            ? 'border-primary-600 bg-primary-50/50 ring-2 ring-primary-600/20'
                                            : 'border-[#E5E4E1] hover:border-primary-400 bg-surface-bg'
                                    }`}
                                >
                                    <div className="font-bold text-text-primary text-sm">{opt.title}</div>
                                    <div className="text-xs text-text-secondary mt-1">{opt.desc}</div>
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={() => setStep(2)}
                            className="text-xs text-text-muted hover:text-text-primary font-bold flex items-center gap-1"
                        >
                            ← Back to Step 2
                        </button>
                    </div>
                )}

                {step === 4 && (
                    <div className="space-y-10 animate-fade-in">
                        {/* Winner Recommendation Card */}
                        <div className="bg-gradient-to-br from-surface-bg to-white rounded-3xl border-2 border-primary-500/40 p-6 sm:p-8 relative shadow-lg">
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-xs font-bold">
                                    <Sparkles className="w-3.5 h-3.5 text-primary-600" /> {rec.badge}
                                </div>
                                <div className="flex items-center gap-1 text-sm font-extrabold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                                    <CheckCircle2 className="w-4 h-4" /> {rec.matchRate}% Match Score
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                                <div className="md:col-span-4 aspect-square rounded-2xl overflow-hidden bg-white border border-[#E5E4E1] relative p-3">
                                    <SafeImage
                                        src={rec.primary.image}
                                        alt={rec.primary.name}
                                        fill
                                        className="object-contain"
                                    />
                                </div>

                                <div className="md:col-span-8 space-y-4">
                                    <div>
                                        <div className="text-xs font-bold text-text-muted uppercase tracking-wider">{rec.primary.brand}</div>
                                        <h3 className="text-2xl font-extrabold text-text-primary mt-0.5">{rec.primary.name}</h3>
                                        <div className="text-2xl font-black text-primary-700 mt-1">${rec.primary.price.toFixed(2)}</div>
                                    </div>

                                    <p className="text-sm text-text-secondary leading-relaxed">
                                        {rec.reason}
                                    </p>

                                    <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                                        <div className="flex items-center gap-1.5 text-text-secondary font-medium">
                                            <ShieldCheck className="w-4 h-4 text-primary-600" /> 100% Cat Safe Sensors
                                        </div>
                                        <div className="flex items-center gap-1.5 text-text-secondary font-medium">
                                            <Heart className="w-4 h-4 text-rose-500" /> 30-Day In-Home Trial
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 pt-4">
                                        <BuyButton
                                            productSlug={rec.primary.slug}
                                            productName={rec.primary.name}
                                            price={rec.primary.price}
                                            image={rec.primary.image}
                                            label={`Add to Cart — $${rec.primary.price.toFixed(2)}`}
                                            className="px-6 py-3.5 text-sm font-extrabold rounded-xl shadow-md"
                                            showTrustBadges={false}
                                        />
                                        <Link
                                            href={`/reviews/${rec.primary.slug}`}
                                            className="px-5 py-3.5 bg-white border border-[#D1D0CD] hover:bg-gray-50 text-text-primary text-sm font-bold rounded-xl transition-all flex items-center gap-2"
                                        >
                                            Read In-Depth Review
                                            <ArrowRight className="w-4 h-4" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Interactive Annual Savings Calculator Card */}
                        <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-6 sm:p-8">
                            <h4 className="text-lg font-bold text-emerald-950 flex items-center gap-2 mb-2">
                                📊 Your Estimated Annual Return on Investment (ROI)
                            </h4>
                            <p className="text-xs text-emerald-800 mb-6">
                                Automatic litter boxes use precise micro-sifting to preserve clean litter and eliminate daily manual scooping.
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="bg-white p-5 rounded-xl border border-emerald-100 shadow-sm flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                                        <DollarSign className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-black text-emerald-700">${annualLitterSavings}+</div>
                                        <div className="text-xs text-text-secondary font-medium">Annual Litter Cost Saved</div>
                                    </div>
                                </div>

                                <div className="bg-white p-5 rounded-xl border border-emerald-100 shadow-sm flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                                        <Clock className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-black text-blue-700">{annualHoursSaved} Hours</div>
                                        <div className="text-xs text-text-secondary font-medium">Free Time Regained Per Year</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer Controls & Social Share */}
                        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-gray-100">
                            <button
                                type="button"
                                onClick={() => {
                                    setStep(1);
                                    setAnswers({ catCount: 1, catSize: 'medium', priority: 'odor', litterBudgetMonthly: 30 });
                                }}
                                className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary font-bold py-2"
                            >
                                <RotateCcw className="w-3.5 h-3.5" /> Retake Quiz
                            </button>

                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={handleShare}
                                    className="px-4 py-2.5 bg-surface-bg hover:bg-gray-200 text-text-primary text-xs font-bold rounded-xl border border-[#E5E4E1] transition-all flex items-center gap-2"
                                >
                                    <Share2 className="w-3.5 h-3.5" />
                                    {copied ? 'Link Copied!' : 'Share Result'}
                                </button>
                                <Link
                                    href="/shop"
                                    className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
                                >
                                    Browse All Shop Models
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
