'use client';

import React, { useState, useEffect } from 'react';
import {
    ExternalLink, Search, Copy, Check, Sparkles,
    ShoppingBag, BookOpen, Layers, Plus, Filter, RefreshCw
} from 'lucide-react';
import Image from 'next/image';
import { products as reviewProducts } from '@/lib/products';

export default function AdminPinterestPage() {
    const [shopProducts, setShopProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'shop' | 'reviews' | 'custom'>('shop');
    const [searchTerm, setSearchTerm] = useState('');
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // Custom Pin State
    const [customTitle, setCustomTitle] = useState('');
    const [customLink, setCustomLink] = useState('https://alit.togomol.com/shop');
    const [customImage, setCustomImage] = useState('');
    const [customDesc, setCustomDesc] = useState('');

    const getToken = () => sessionStorage.getItem('admin-auth') || '';

    useEffect(() => {
        fetchShopProducts();
    }, []);

    async function fetchShopProducts() {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/products', {
                headers: { 'Authorization': `Bearer ${getToken()}` },
            });
            const data = await res.json();
            if (data.success) {
                setShopProducts(data.data || []);
            }
        } catch (e) {
            console.error('Failed to fetch shop products for Pinterest:', e);
        } finally {
            setLoading(false);
        }
    }

    const generatePinUrl = (item: { url: string; image: string; title: string; desc?: string; price?: number }) => {
        const fullUrl = item.url.startsWith('http') ? item.url : `https://alit.togomol.com${item.url}`;
        const cleanImage = item.image.startsWith('http') ? item.image : `https://alit.togomol.com${item.image}`;
        
        const priceText = item.price ? ` ($${item.price.toFixed(2)})` : '';
        const defaultCaption = `${item.title}${priceText} — 🐾 Eliminate daily scooping with smart automatic cat litter tech! Free 1-3 Day US Express Shipping on orders $49+. Check out reviews & exclusive deals! #cats #catlitterbox #smartpets #petcare #catmom #catlovers`;
        const description = encodeURIComponent(item.desc || defaultCaption);

        return `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(fullUrl)}&media=${encodeURIComponent(cleanImage)}&description=${description}`;
    };

    const handlePinClick = (pinUrl: string) => {
        window.open(
            pinUrl,
            'pinterest-pin-window',
            'width=750,height=600,toolbar=no,menubar=no,location=no,status=no'
        );
    };

    const copyPinCaption = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const filteredShopProducts = shopProducts.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="max-w-6xl mx-auto space-y-8 font-sans">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E4E1] pb-6">
                <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#E60023]/10 text-[#E60023] rounded-full text-xs font-bold uppercase tracking-wider mb-2">
                        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" /></svg>
                        Pinterest Viral Growth Hub
                    </div>
                    <h1 className="text-3xl font-extrabold text-text-primary">Pinterest Direct Pin Manager</h1>
                    <p className="text-text-secondary text-sm mt-1">
                        1-Click &ldquo;Pin It&rdquo; directly to Pinterest with pre-loaded high-converting titles, product images, affiliate links, and viral hashtags. No API keys or OAuth required.
                    </p>
                </div>
                <button
                    onClick={fetchShopProducts}
                    className="px-4 py-2.5 bg-white hover:bg-surface-bg border border-[#E5E4E1] text-text-secondary text-xs font-bold rounded-xl transition-all flex items-center gap-2 self-start sm:self-auto shrink-0"
                >
                    <RefreshCw className="w-3.5 h-3.5" /> Refresh Items
                </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                    {[
                        { id: 'shop', label: `Shop Products (${shopProducts.length})`, icon: <ShoppingBag className="w-4 h-4" /> },
                        { id: 'reviews', label: `Lab Reviews & Top Picks (${reviewProducts.length})`, icon: <BookOpen className="w-4 h-4" /> },
                        { id: 'custom', label: 'Custom Pin Creator', icon: <Plus className="w-4 h-4" /> },
                    ].map(t => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setActiveTab(t.id as any)}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                                activeTab === t.id
                                    ? 'bg-[#E60023] text-white shadow-md'
                                    : 'bg-white text-text-secondary hover:text-text-primary hover:bg-surface-bg border border-[#E5E4E1]'
                            }`}
                        >
                            {t.icon}
                            {t.label}
                        </button>
                    ))}
                </div>

                {activeTab === 'shop' && (
                    <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Filter products..."
                            className="w-full pl-9 pr-4 py-2 bg-white border border-[#E5E4E1] rounded-xl text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-[#E60023]"
                        />
                    </div>
                )}
            </div>

            {/* TAB 1: Shop Products */}
            {activeTab === 'shop' && (
                <div className="space-y-6">
                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="h-64 bg-white rounded-3xl border border-[#E5E4E1] p-6" />
                            ))}
                        </div>
                    ) : filteredShopProducts.length === 0 ? (
                        <div className="text-center py-16 bg-white rounded-3xl border border-[#E5E4E1] text-text-muted">
                            <p className="text-sm font-semibold">No shop products match your search filter.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredShopProducts.map((p) => {
                                const mainImg = p.images[0] || 'https://alit.togomol.com/images/og-image.jpg';
                                const pinUrl = generatePinUrl({
                                    url: `/shop/${p.slug}`,
                                    image: mainImg,
                                    title: p.name,
                                    price: p.price,
                                    desc: `🐾 ${p.name} ($${p.price.toFixed(2)}) — Self-cleaning automatic cat litter box. 100% US Warehouse with Free 1-3 Day Express Shipping on orders $49+! #cats #catlitterbox #smartpet #petcare #catmom`
                                });

                                return (
                                    <div
                                        key={p.id}
                                        className="bg-white rounded-3xl border border-[#E5E4E1] p-5 flex flex-col justify-between hover:shadow-xl transition-all duration-300 group"
                                    >
                                        <div className="space-y-4">
                                            {/* Image container */}
                                            <div className="aspect-square bg-surface-bg rounded-2xl overflow-hidden relative border border-[#E5E4E1]/60">
                                                <img
                                                    src={mainImg}
                                                    alt={p.name}
                                                    className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500"
                                                />
                                                <div className="absolute top-3 left-3 bg-slate-900/85 backdrop-blur-xs text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full">
                                                    ${p.price.toFixed(2)}
                                                </div>
                                                {(p.warehouse === 'US' || p.tags?.includes('us-warehouse')) && (
                                                    <div className="absolute top-3 right-3 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                                                        🇺🇸 US Stock
                                                    </div>
                                                )}
                                            </div>

                                            <div>
                                                <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{p.category}</span>
                                                <h3 className="text-sm font-bold text-text-primary line-clamp-2 mt-0.5 leading-tight group-hover:text-[#E60023] transition-colors">
                                                    {p.name}
                                                </h3>
                                            </div>
                                        </div>

                                        {/* Action buttons */}
                                        <div className="pt-4 mt-4 border-t border-gray-100 flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => handlePinClick(pinUrl)}
                                                className="flex-1 py-2.5 bg-[#E60023] hover:bg-[#b8001c] text-white text-xs font-bold rounded-xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-1.5 active:scale-95"
                                            >
                                                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" /></svg>
                                                Pin It
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => copyPinCaption(pinUrl, p.id)}
                                                className="p-2.5 bg-surface-bg hover:bg-gray-200 text-text-secondary rounded-xl transition-all border border-[#E5E4E1]"
                                                title="Copy Share URL"
                                            >
                                                {copiedId === p.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* TAB 2: Review Lab Articles */}
            {activeTab === 'reviews' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {reviewProducts.map((p) => {
                        const pinUrl = generatePinUrl({
                            url: `/reviews/${p.slug}`,
                            image: p.image,
                            title: `${p.name} Review (2026 Lab Tested)`,
                            price: p.price,
                            desc: `🏆 In-Depth Testing Review: ${p.name} ($${p.price}) — Is it worth the investment? Pros, cons, odor control rating, and multi-cat performance analysis. #cats #litterrobot #petkit #catreview #catcare`
                        });

                        return (
                            <div key={p.id} className="bg-white rounded-3xl border border-[#E5E4E1] p-6 space-y-4 hover:shadow-xl transition-all">
                                <div className="aspect-square bg-surface-bg rounded-2xl overflow-hidden relative border border-[#E5E4E1]/60">
                                    <Image
                                        src={p.image}
                                        alt={p.name}
                                        fill
                                        className="object-cover p-2"
                                    />
                                    <span className="absolute top-3 left-3 bg-emerald-700 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                                        {p.badge || 'Expert Tested'}
                                    </span>
                                </div>

                                <div>
                                    <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{p.brand}</span>
                                    <h3 className="text-base font-extrabold text-text-primary mt-0.5">{p.name}</h3>
                                    <p className="text-xs text-text-secondary mt-1 line-clamp-2">{p.description}</p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handlePinClick(pinUrl)}
                                    className="w-full py-3 bg-[#E60023] hover:bg-[#b8001c] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
                                >
                                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" /></svg>
                                    Pin Review to Pinterest
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* TAB 3: Custom Pin Creator */}
            {activeTab === 'custom' && (
                <div className="bg-white rounded-3xl border border-[#E5E4E1] p-8 shadow-sm space-y-6 max-w-2xl mx-auto">
                    <div>
                        <h2 className="text-xl font-extrabold text-text-primary">Create Custom Direct Pin</h2>
                        <p className="text-xs text-text-muted mt-0.5">
                            Generate an optimized Pin link for any custom landing page, blog post, or promotional campaign.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-1.5">Destination URL</label>
                            <input
                                type="text"
                                value={customLink}
                                onChange={(e) => setCustomLink(e.target.value)}
                                placeholder="https://alit.togomol.com/shop or /quiz"
                                className="w-full px-4 py-3 bg-surface-bg rounded-xl text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-[#E60023]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-1.5">Image Media URL (High Res)</label>
                            <input
                                type="text"
                                value={customImage}
                                onChange={(e) => setCustomImage(e.target.value)}
                                placeholder="https://images.unsplash.com/... or https://alit.togomol.com/images/..."
                                className="w-full px-4 py-3 bg-surface-bg rounded-xl text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-[#E60023]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-1.5">Pin Title</label>
                            <input
                                type="text"
                                value={customTitle}
                                onChange={(e) => setCustomTitle(e.target.value)}
                                placeholder="e.g. Top 5 Automatic Cat Litter Boxes for 2026"
                                className="w-full px-4 py-3 bg-surface-bg rounded-xl text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-[#E60023]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-1.5">Pin Caption & Hashtags</label>
                            <textarea
                                rows={4}
                                value={customDesc}
                                onChange={(e) => setCustomDesc(e.target.value)}
                                placeholder="Add engaging description, benefits, and hashtags: #cats #petcare #catlitter..."
                                className="w-full p-4 bg-surface-bg rounded-xl text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-[#E60023]"
                            />
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                if (!customImage) {
                                    alert('Please enter an image URL');
                                    return;
                                }
                                const url = generatePinUrl({
                                    url: customLink,
                                    image: customImage,
                                    title: customTitle || 'AutoLitterBox Pro',
                                    desc: customDesc || `${customTitle} — Check out the best automatic cat litter boxes on AutoLitterBox Pro! #cats #petcare`
                                });
                                handlePinClick(url);
                            }}
                            className="w-full py-4 bg-[#E60023] hover:bg-[#b8001c] text-white font-bold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95"
                        >
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" /></svg>
                            Launch Direct Pin Window
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
