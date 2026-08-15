'use client';

import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, ChevronDown, Package, ChevronLeft, ChevronRight, Truck, Sparkles, Filter } from 'lucide-react';
import ShopProductCard from '@/components/ShopProductCard';
import type { ShopProduct } from '@/lib/shopProducts';

export default function ShopPage() {
    const [products, setProducts] = useState<ShopProduct[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [sortBy, setSortBy] = useState('newest');
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const PAGE_SIZE = 20;

    useEffect(() => {
        fetchProducts();
    }, [selectedCategory, sortBy, page]);

    async function fetchProducts() {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                sort: sortBy,
                page: page.toString(),
                size: PAGE_SIZE.toString(),
            });
            if (selectedCategory) params.set('category', selectedCategory);

            const res = await fetch(`/api/shop/products?${params.toString()}`);
            const data = await res.json();
            if (data.success) {
                setProducts(data.data.products);
                setCategories(data.data.categories);
                setTotalPages(data.data.totalPages);
                setTotal(data.data.total);
            }
        } catch (error) {
            console.error('Failed to fetch products:', error);
        } finally {
            setLoading(false);
        }
    }

    function handleCategoryChange(cat: string) {
        setSelectedCategory(cat);
        setPage(1);
    }

    function handleSortChange(s: string) {
        setSortBy(s);
        setPage(1);
    }

    const filteredProducts = searchQuery
        ? products.filter(p =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.shortDescription.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : products;

    return (
        <div className="bg-surface-bg min-h-screen font-sans">
            {/* Header Hero Banner */}
            <section className="bg-gradient-to-b from-white to-surface-bg py-10 sm:py-16 px-4 sm:px-6 lg:px-20 border-b border-[#E5E4E1]">
                <div className="max-w-7xl mx-auto text-center space-y-3 sm:space-y-4">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200/80 rounded-full">
                        <Truck className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider">
                            100% US Warehouse Express Stock
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-text-primary tracking-tight">
                        Smart Cat Tech &amp; Accessories Shop
                    </h1>

                    <p className="text-xs sm:text-base text-text-secondary max-w-2xl mx-auto font-medium">
                        Curated automatic self-cleaning litter boxes, carbon deodorizers, extra-thick liners, and smart pet feeders. Free 1-3 Day US Express Shipping on orders $49+.
                    </p>
                </div>
            </section>

            {/* Catalog Grid Section */}
            <section className="py-8 sm:py-12 px-4 sm:px-6 lg:px-20">
                <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
                    {/* Category Tabs Pill Bar */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                        <button
                            type="button"
                            onClick={() => handleCategoryChange('')}
                            className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs font-extrabold transition-all shrink-0 cursor-pointer ${
                                selectedCategory === ''
                                    ? 'bg-primary-600 text-white shadow-sm'
                                    : 'bg-white text-text-secondary hover:bg-gray-100 border border-[#E5E4E1]'
                            }`}
                        >
                            All Products ({total || '300+'})
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => handleCategoryChange(cat)}
                                className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs font-extrabold transition-all shrink-0 cursor-pointer ${
                                    selectedCategory === cat
                                        ? 'bg-primary-600 text-white shadow-sm'
                                        : 'bg-white text-text-secondary hover:bg-gray-100 border border-[#E5E4E1]'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* Filter & Search Bar */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white rounded-2xl p-3 sm:p-4 border border-[#E5E4E1] shadow-2xs">
                        {/* Search Input */}
                        <div className="flex-1 min-w-[200px] relative">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                            <input
                                type="text"
                                placeholder="Search by model, accessories..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-3 py-2.5 bg-surface-bg rounded-xl text-xs font-medium text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary-600/30 transition-all"
                            />
                        </div>

                        {/* Sort Dropdown */}
                        <div className="flex items-center justify-between sm:justify-end gap-2">
                            <span className="text-xs text-text-muted font-bold">Sort:</span>
                            <div className="relative flex-1 sm:flex-initial">
                                <select
                                    value={sortBy}
                                    onChange={(e) => handleSortChange(e.target.value)}
                                    className="w-full sm:w-auto appearance-none pl-3.5 pr-8 py-2.5 bg-surface-bg rounded-xl text-xs font-bold text-text-primary cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-600/30"
                                >
                                    <option value="newest">🔥 Newest Arrivals</option>
                                    <option value="price-asc">💰 Price: Low to High</option>
                                    <option value="price-desc">💎 Price: High to Low</option>
                                    <option value="name">🔤 Name A-Z</option>
                                </select>
                                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none" />
                            </div>
                        </div>
                    </div>

                    {/* Products Grid (2-Col Mobile / 4-Col Desktop) */}
                    {loading ? (
                        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                            {[...Array(8)].map((_, i) => (
                                <div key={i} className="bg-white rounded-2xl sm:rounded-3xl border border-[#E5E4E1] overflow-hidden animate-pulse">
                                    <div className="aspect-square bg-surface-bg" />
                                    <div className="p-4 space-y-2">
                                        <div className="h-3 bg-surface-bg rounded w-1/3" />
                                        <div className="h-4 bg-surface-bg rounded w-2/3" />
                                        <div className="h-4 bg-surface-bg rounded w-1/4" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : filteredProducts.length > 0 ? (
                        <>
                            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                                {filteredProducts.map(product => (
                                    <ShopProductCard key={product.id} product={product} />
                                ))}
                            </div>

                            {/* Pagination Controls */}
                            {totalPages > 1 && (
                                <div className="flex items-center justify-center gap-2 pt-6 sm:pt-8">
                                    <button
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                        disabled={page <= 1}
                                        className="w-9 sm:w-10 h-9 sm:h-10 rounded-xl border border-[#E5E4E1] flex items-center justify-center hover:bg-white disabled:opacity-30 transition-all disabled:cursor-not-allowed text-text-primary"
                                    >
                                        <ChevronLeft className="w-4 sm:w-5 h-4 sm:h-5" />
                                    </button>
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                                        <button
                                            key={p}
                                            onClick={() => setPage(p)}
                                            className={`min-w-[36px] sm:min-w-[40px] h-9 sm:h-10 rounded-xl font-bold text-xs transition-all ${
                                                p === page
                                                    ? 'bg-primary-600 text-white shadow-md'
                                                    : 'border border-[#E5E4E1] bg-white hover:bg-surface-bg text-text-primary'
                                            }`}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                    <button
                                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                        disabled={page >= totalPages}
                                        className="w-9 sm:w-10 h-9 sm:h-10 rounded-xl border border-[#E5E4E1] flex items-center justify-center hover:bg-white disabled:opacity-30 transition-all disabled:cursor-not-allowed text-text-primary"
                                    >
                                        <ChevronRight className="w-4 sm:w-5 h-4 sm:h-5" />
                                    </button>
                                </div>
                            )}

                            <p className="text-center text-[11px] sm:text-xs font-semibold text-text-muted mt-2">
                                Showing {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, total)} of {total} products
                            </p>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-3xl border border-[#E5E4E1]">
                            <Package className="w-14 h-14 text-text-muted/40 mb-3" />
                            <h3 className="text-base font-bold text-text-primary mb-1">No products found</h3>
                            <p className="text-xs text-text-muted max-w-sm px-4">
                                {searchQuery
                                    ? 'Try adjusting your search terms or selecting another category filter.'
                                    : 'Products will appear here once synchronized with CJ Dropshipping.'}
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
