'use client';

import React, { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    Search, LayoutGrid, List, ChevronDown, Package,
    ChevronLeft, ChevronRight, Truck, SlidersHorizontal
} from 'lucide-react';
import ShopProductCard from '@/components/ShopProductCard';
import ShopProductListItem from '@/components/ShopProductListItem';
import type { ShopProduct } from '@/lib/shopProducts';

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
    'Appliance Care':
        'Cleaning tablets and descalers for the appliances you use every day — garbage disposals, washing machines, coffee machines, dishwashers, kettles, ice makers and espresso machines.',
    'Home Cleaning':
        'Refills and cleaners for floors and surfaces: machine-washable microfiber spin mop heads and a concentrated tile & grout cleaner.',
    'Cat Litter Boxes & Enclosures':
        'A small, practical range for cat households — hooded litter boxes with mats and scoops, plus a wooden enclosure that doubles as furniture.',
};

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
    const [allTotal, setAllTotal] = useState(0);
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
                if (!selectedCategory) setAllTotal(data.data.total);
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
            (p.shortDescription || '').toLowerCase().includes(searchQuery.toLowerCase())
        )
        : products;

    const chipClass = (active: boolean) =>
        `h-10 px-4 sm:px-5 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer border ${
            active
                ? 'bg-[#0E1B14] text-white border-[#0E1B14] shadow-sm'
                : 'bg-white text-text-secondary border-black/[0.08] hover:border-primary-500/50 hover:text-primary-700'
        }`;

    const selectClass =
        'appearance-none h-10 pl-3.5 pr-8 bg-[#F7F6F2] rounded-full text-xs font-bold text-text-primary cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-600/25 border border-transparent hover:border-black/[0.08]';

    return (
        <div className="bg-[#FAF9F6] min-h-screen font-sans">
            {/* Header Banner */}
            <section className="relative overflow-hidden bg-gradient-to-b from-white to-[#F4F3EE] pt-6 pb-9 sm:pt-8 sm:pb-12 px-4 sm:px-6 lg:px-8 border-b border-black/[0.05]">
                <div aria-hidden className="pointer-events-none absolute -top-28 right-0 w-[420px] h-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(61,138,90,0.13),transparent)]" />
                <div className="relative max-w-7xl mx-auto">
                    <nav className="flex items-center gap-1.5 text-xs text-text-muted mb-6" aria-label="Breadcrumb">
                        <Link href="/" className="hover:text-primary-700 transition-colors">Home</Link>
                        <ChevronRight className="w-3.5 h-3.5" />
                        <span className="text-text-primary font-semibold">Shop</span>
                    </nav>

                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
                        <div className="max-w-2xl">
                            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-700 mb-2.5">
                                US warehouse stock
                            </p>
                            <h1 className="text-3xl sm:text-5xl font-extrabold text-text-primary tracking-tight leading-[1.05]">
                                {selectedCategory && CATEGORY_DESCRIPTIONS[selectedCategory] ? selectedCategory : 'Shop all products'}
                            </h1>
                            <p className="mt-3.5 text-sm sm:text-base text-text-secondary leading-relaxed">
                                {CATEGORY_DESCRIPTIONS[selectedCategory] ||
                                    'Cleaning tablets and descalers for kitchen and laundry appliances, mop refills and surface care, plus a small range of cat litter boxes and enclosures. Every item is in stock in a US warehouse and ready to ship.'}
                            </p>
                        </div>

                        <div className="hidden md:flex items-center gap-2 shrink-0">
                            <span className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white border border-black/[0.07] text-[11px] font-bold text-text-primary">
                                <Truck className="w-3.5 h-3.5 text-primary-600" />
                                Free shipping over ${freeThreshold}
                            </span>
                            <span className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-emerald-50 border border-emerald-200/70 text-[11px] font-bold text-emerald-800">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                {total || allTotal} in stock
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Catalog Grid & Control Bar Section */}
            <section className="py-7 sm:py-10 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
                    {/* Category Tabs Pill Bar */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                        <button
                            type="button"
                            onClick={() => handleCategoryChange('')}
                            className={chipClass(selectedCategory === '')}
                        >
                            {allTotal ? `All Products (${allTotal})` : 'All Products'}
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => handleCategoryChange(cat)}
                                className={chipClass(selectedCategory === cat)}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* Filter, Search, View Mode & Per-Page Bar */}
                    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5 bg-white rounded-[22px] p-2.5 sm:p-3 border border-black/[0.06] shadow-[0_1px_2px_rgba(16,24,20,0.03)]">
                        {/* Search Input */}
                        <div className="flex-1 min-w-[220px] relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                            <input
                                type="text"
                                placeholder="Search appliance care, cleaning, litter boxes…"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full h-10 pl-11 pr-4 bg-[#F7F6F2] rounded-full text-xs font-medium text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary-600/25 transition-all"
                            />
                        </div>

                        {/* Controls Toolbar: Sort, Per Page, Grid/List Toggle */}
                        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
                            {/* Sort Dropdown */}
                            <div className="flex items-center gap-1.5">
                                <SlidersHorizontal className="w-3.5 h-3.5 text-text-muted hidden sm:block" />
                                <div className="relative">
                                    <select
                                        value={sortBy}
                                        onChange={(e) => handleSortChange(e.target.value)}
                                        className={selectClass}
                                        aria-label="Sort products"
                                    >
                                        <option value="newest">Newest</option>
                                        <option value="price-asc">Price: Low to High</option>
                                        <option value="price-desc">Price: High to Low</option>
                                        <option value="name">Name A–Z</option>
                                    </select>
                                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none" />
                                </div>
                            </div>

                            {/* Page Size Selector (12 / 24 / 48 / 96 / All) */}
                            <div className="relative hidden sm:block">
                                <select
                                    value={pageSize}
                                    onChange={(e) => handlePageSizeChange(parseInt(e.target.value))}
                                    className={selectClass}
                                    aria-label="Products per page"
                                >
                                    <option value={12}>12 / page</option>
                                    <option value={24}>24 / page</option>
                                    <option value={48}>48 / page</option>
                                    <option value={96}>96 / page</option>
                                    <option value={300}>Show all</option>
                                </select>
                                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none" />
                            </div>

                            {/* Grid / List View Mode Toggle */}
                            <div className="flex items-center bg-[#F7F6F2] rounded-full p-1 border border-black/[0.06]">
                                <button
                                    type="button"
                                    onClick={() => setViewMode('grid')}
                                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                                        viewMode === 'grid'
                                            ? 'bg-white text-primary-700 shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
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
                                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                                        viewMode === 'list'
                                            ? 'bg-white text-primary-700 shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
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
                            ? "grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5"
                            : "space-y-3 sm:space-y-4"
                        }>
                            {[...Array(pageSize === 300 ? 12 : Math.min(pageSize, 8))].map((_, i) => (
                                <div key={i} className="bg-white rounded-[22px] sm:rounded-[26px] border border-black/[0.06] overflow-hidden animate-pulse p-4">
                                    <div className="aspect-square bg-[#F4F3EF] rounded-[18px] mb-3" />
                                    <div className="space-y-2">
                                        <div className="h-2.5 bg-[#F4F3EF] rounded-full w-1/3" />
                                        <div className="h-3.5 bg-[#F4F3EF] rounded-full w-2/3" />
                                        <div className="h-3.5 bg-[#F4F3EF] rounded-full w-1/4" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : filteredProducts.length > 0 ? (
                        <>
                            <div className="flex items-center justify-between gap-3 text-xs text-text-muted font-semibold">
                                <span>
                                    Showing {filteredProducts.length} of {total} {total === 1 ? 'product' : 'products'}
                                    {selectedCategory ? ` in ${selectedCategory}` : ''}
                                    {searchQuery ? ` matching “${searchQuery}”` : ''}
                                </span>
                            </div>

                            {viewMode === 'grid' ? (
                                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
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
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 sm:pt-10 border-t border-black/[0.06]">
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
                                            className="px-3.5 h-9 sm:h-10 rounded-full border border-black/[0.08] flex items-center justify-center hover:bg-white disabled:opacity-30 transition-all disabled:cursor-not-allowed text-text-primary text-xs font-bold gap-1 bg-white"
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
                                                            className={`min-w-[36px] sm:min-w-[40px] h-9 sm:h-10 rounded-full font-bold text-xs transition-all cursor-pointer ${
                                                                p === page
                                                                    ? 'bg-primary-600 text-white shadow-sm'
                                                                    : 'border border-black/[0.08] bg-white hover:bg-[#F7F6F2] text-text-primary'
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
                                            className="px-3.5 h-9 sm:h-10 rounded-full border border-black/[0.08] flex items-center justify-center hover:bg-white disabled:opacity-30 transition-all disabled:cursor-not-allowed text-text-primary text-xs font-bold gap-1 bg-white"
                                        >
                                            <span className="hidden sm:inline">Next</span>
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white rounded-[28px] border border-black/[0.06]">
                            <div className="w-14 h-14 rounded-2xl bg-[#F7F6F2] flex items-center justify-center mb-4">
                                <Package className="w-7 h-7 text-text-muted/70" />
                            </div>
                            <h3 className="text-base font-bold text-text-primary mb-1">No products found</h3>
                            <p className="text-xs text-text-muted max-w-sm leading-relaxed">
                                {searchQuery
                                    ? 'Try adjusting your search terms or selecting another category filter.'
                                    : 'No in-stock products in this category right now. We hide items as soon as they sell out — check back soon or browse all products.'}
                            </p>
                            {(searchQuery || selectedCategory) && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        if (selectedCategory) handleCategoryChange('');
                                    }}
                                    className="mt-5 h-10 px-5 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold transition-colors cursor-pointer"
                                >
                                    Browse all products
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
        <Suspense fallback={<div className="min-h-screen bg-[#FAF9F6]" />}>
            <ShopPageInner />
        </Suspense>
    );
}
