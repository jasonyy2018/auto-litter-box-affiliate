'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    Search, LayoutGrid, List, ChevronDown, Package,
    ChevronLeft, ChevronRight, Truck, Sparkles, SlidersHorizontal
} from 'lucide-react';
import ShopProductCard from '@/components/ShopProductCard';
import ShopProductListItem from '@/components/ShopProductListItem';
import type { ShopProduct } from '@/lib/shopProducts';

function ShopPageInner() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const categoryParam = searchParams.get('category') || '';

    const [products, setProducts] = useState<ShopProduct[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string>(categoryParam);
    const [sortBy, setSortBy] = useState('newest');
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(24);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [freeThreshold, setFreeThreshold] = useState(50);

    // Keep the selected category in sync with the URL (?category=...) so nav links
    // and shared links always land on the right category.
    useEffect(() => {
        setSelectedCategory(categoryParam);
        setPage(1);
    }, [categoryParam]);

    useEffect(() => {
        fetch('/api/settings')
            .then((res) => res.json())
            .then((data) => {
                const ft = Number(data?.data?.shipping?.freeShippingThreshold);
                if (Number.isFinite(ft) && ft >= 0) setFreeThreshold(ft);
            })
            .catch(() => { /* keep default */ });
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [selectedCategory, sortBy, page, pageSize]);

    async function fetchProducts() {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                sort: sortBy,
                page: page.toString(),
                size: pageSize.toString(),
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
        const params = new URLSearchParams(searchParams.toString());
        if (cat) params.set('category', cat);
        else params.delete('category');
        const qs = params.toString();
        router.replace(qs ? `/shop?${qs}` : '/shop', { scroll: false });
    }

    function handleSortChange(s: string) {
        setSortBy(s);
        setPage(1);
    }

    function handlePageSizeChange(size: number) {
        setPageSize(size);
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
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200/80 rounded-full shadow-2xs">
                        <Truck className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider">
                            US Warehouse Stock &amp; Free Shipping Over ${freeThreshold}
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-text-primary tracking-tight">
                        Home &amp; Appliance Care Shop
                    </h1>

                    <p className="text-xs sm:text-base text-text-secondary max-w-2xl mx-auto font-medium">
                        Curated appliance-care consumables — cleaning tablets for garbage disposals, washing machines, and coffee machines — plus a small, hand-picked selection of US-warehouse cat litter boxes and enclosures. Free US shipping on orders over ${freeThreshold}.
                    </p>
                </div>
            </section>

            {/* Catalog Grid & Control Bar Section */}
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
                            {total ? `All Products (${total})` : 'All Products'}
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

                    {/* Filter, Search, View Mode & Per-Page Bar */}
                    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-white rounded-2xl p-3 sm:p-4 border border-[#E5E4E1] shadow-2xs">
                        {/* Search Input */}
                        <div className="flex-1 min-w-[220px] relative">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                            <input
                                type="text"
                                placeholder="Search home & pet products..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-3 py-2.5 bg-surface-bg rounded-xl text-xs font-medium text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary-600/30 transition-all"
                            />
                        </div>

                        {/* Controls Toolbar: Sort, Per Page, Grid/List Toggle */}
                        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5 sm:gap-3">
                            {/* Sort Dropdown */}
                            <div className="flex items-center gap-1.5">
                                <span className="text-xs text-text-muted font-bold hidden sm:inline">Sort:</span>
                                <div className="relative">
                                    <select
                                        value={sortBy}
                                        onChange={(e) => handleSortChange(e.target.value)}
                                        className="appearance-none pl-3 pr-7 py-2 bg-surface-bg rounded-xl text-xs font-bold text-text-primary cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-600/30"
                                    >
                                        <option value="newest">🔥 Newest</option>
                                        <option value="price-asc">💰 Price: Low to High</option>
                                        <option value="price-desc">💎 Price: High to Low</option>
                                        <option value="name">🔤 Name A-Z</option>
                                    </select>
                                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none" />
                                </div>
                            </div>

                            {/* Page Size Selector (12 / 24 / 48 / 96 / All) */}
                            <div className="flex items-center gap-1.5">
                                <span className="text-xs text-text-muted font-bold hidden sm:inline">Show:</span>
                                <div className="relative">
                                    <select
                                        value={pageSize}
                                        onChange={(e) => handlePageSizeChange(parseInt(e.target.value))}
                                        className="appearance-none pl-3 pr-7 py-2 bg-surface-bg rounded-xl text-xs font-bold text-text-primary cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-600/30"
                                    >
                                        <option value={12}>12 / page</option>
                                        <option value={24}>24 / page</option>
                                        <option value={48}>48 / page</option>
                                        <option value={96}>96 / page</option>
                                        <option value={300}>All</option>
                                    </select>
                                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none" />
                                </div>
                            </div>

                            {/* Grid / List View Mode Toggle */}
                            <div className="flex items-center bg-surface-bg rounded-xl p-1 border border-gray-200/80">
                                <button
                                    type="button"
                                    onClick={() => setViewMode('grid')}
                                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                                        viewMode === 'grid'
                                            ? 'bg-white text-primary-700 shadow-2xs'
                                            : 'text-text-muted hover:text-text-primary'
                                    }`}
                                    title="Grid View"
                                    aria-label="Grid View"
                                >
                                    <LayoutGrid className="w-4 h-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('list')}
                                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                                        viewMode === 'list'
                                            ? 'bg-white text-primary-700 shadow-2xs'
                                            : 'text-text-muted hover:text-text-primary'
                                    }`}
                                    title="List View"
                                    aria-label="List View"
                                >
                                    <List className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Products View (Grid or List) */}
                    {loading ? (
                        <div className={viewMode === 'grid'
                            ? "grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6"
                            : "space-y-3 sm:space-y-4"
                        }>
                            {[...Array(pageSize === 300 ? 12 : Math.min(pageSize, 8))].map((_, i) => (
                                <div key={i} className="bg-white rounded-2xl sm:rounded-3xl border border-[#E5E4E1] overflow-hidden animate-pulse p-4">
                                    <div className="aspect-square bg-surface-bg rounded-xl mb-3" />
                                    <div className="space-y-2">
                                        <div className="h-3 bg-surface-bg rounded w-1/3" />
                                        <div className="h-4 bg-surface-bg rounded w-2/3" />
                                        <div className="h-4 bg-surface-bg rounded w-1/4" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : filteredProducts.length > 0 ? (
                        <>
                            {viewMode === 'grid' ? (
                                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                                    {filteredProducts.map(product => (
                                        <ShopProductCard key={product.id} product={product} />
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-3 sm:space-y-4">
                                    {filteredProducts.map(product => (
                                        <ShopProductListItem key={product.id} product={product} />
                                    ))}
                                </div>
                            )}

                            {/* Pagination Controls */}
                            {totalPages > 1 && (
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 sm:pt-10 border-t border-[#E5E4E1]">
                                    <p className="text-xs font-semibold text-text-muted order-2 sm:order-1">
                                        Showing {((page - 1) * pageSize) + 1}–{Math.min(page * pageSize, total)} of {total} products
                                    </p>

                                    <div className="flex items-center gap-1.5 sm:gap-2 order-1 sm:order-2">
                                        <button
                                            onClick={() => {
                                                setPage(p => Math.max(1, p - 1));
                                                window.scrollTo({ top: 400, behavior: 'smooth' });
                                            }}
                                            disabled={page <= 1}
                                            className="px-3 h-9 sm:h-10 rounded-xl border border-[#E5E4E1] flex items-center justify-center hover:bg-white disabled:opacity-30 transition-all disabled:cursor-not-allowed text-text-primary text-xs font-bold gap-1"
                                        >
                                            <ChevronLeft className="w-4 h-4" />
                                            <span className="hidden sm:inline">Prev</span>
                                        </button>

                                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                                            .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                                            .map((p, idx, arr) => {
                                                const showEllipsis = idx > 0 && p - arr[idx - 1] > 1;
                                                return (
                                                    <React.Fragment key={p}>
                                                        {showEllipsis && <span className="text-text-muted px-1">...</span>}
                                                        <button
                                                            onClick={() => {
                                                                setPage(p);
                                                                window.scrollTo({ top: 400, behavior: 'smooth' });
                                                            }}
                                                            className={`min-w-[36px] sm:min-w-[40px] h-9 sm:h-10 rounded-xl font-bold text-xs transition-all ${
                                                                p === page
                                                                    ? 'bg-primary-600 text-white shadow-md'
                                                                    : 'border border-[#E5E4E1] bg-white hover:bg-surface-bg text-text-primary'
                                                            }`}
                                                        >
                                                            {p}
                                                        </button>
                                                    </React.Fragment>
                                                );
                                            })}

                                        <button
                                            onClick={() => {
                                                setPage(p => Math.min(totalPages, p + 1));
                                                window.scrollTo({ top: 400, behavior: 'smooth' });
                                            }}
                                            disabled={page >= totalPages}
                                            className="px-3 h-9 sm:h-10 rounded-xl border border-[#E5E4E1] flex items-center justify-center hover:bg-white disabled:opacity-30 transition-all disabled:cursor-not-allowed text-text-primary text-xs font-bold gap-1"
                                        >
                                            <span className="hidden sm:inline">Next</span>
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-3xl border border-[#E5E4E1]">
                            <Package className="w-14 h-14 text-text-muted/40 mb-3" />
                            <h3 className="text-base font-bold text-text-primary mb-1">No products found</h3>
                            <p className="text-xs text-text-muted max-w-sm px-4">
                                {searchQuery
                                    ? 'Try adjusting your search terms or selecting another category filter.'
                                    : 'No in-stock products in this category right now. We hide items as soon as they sell out — check back soon or browse all products.'}
                            </p>
                            {!searchQuery && selectedCategory && (
                                <button
                                    type="button"
                                    onClick={() => handleCategoryChange('')}
                                    className="mt-4 px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-xs font-bold transition-colors"
                                >
                                    Browse All Products
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

export default function ShopPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-surface-bg" />}>
            <ShopPageInner />
        </Suspense>
    );
}
