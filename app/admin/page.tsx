'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Package, ArrowRight, Eye, DollarSign, Users, ShoppingCart, TrendingUp, Mail,
    Activity, PackageX, AlertTriangle, Settings2, RefreshCw, AlertCircle,
} from 'lucide-react';
import type { ShopProduct } from '@/lib/shopProducts';

interface RecentOrder {
    id: string;
    customerEmail?: string | null;
    customerName?: string | null;
    totalAmount: number;
    currency: string;
    status: string;
    paymentMethod?: string | null;
    createdAt: string;
}

interface AdminStats {
    orders: {
        total: number;
        paid: number;
        revenue: number;
        revenue30: number;
        orders30: number;
        paid30: number;
        avgOrderValue: number;
        recent: RecentOrder[];
    };
    subscribers: {
        total: number;
        last30: number;
        latest: { email: string; source?: string | null; createdAt: string }[];
    };
    catalog: {
        total: number;
        visible: number;
        hidden: number;
        featured: number;
        categoryCounts: Record<string, number>;
    };
    stock: {
        generatedAt: string | null;
        checked: number;
        inStock: number;
        low: number;
        outOfStock: number;
        errors: number;
        lowStock: { id: string; name: string; usStock: number | null }[];
    } | null;
}

function fmtDateTime(v?: string | null): string {
    if (!v) return '—';
    const d = new Date(v);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function fmtDate(v?: string | null): string {
    if (!v) return '—';
    const d = new Date(v);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const STATUS_STYLES: Record<string, string> = {
    PENDING: 'bg-amber-50 text-amber-700',
    PAID: 'bg-emerald-50 text-emerald-700',
    PROCESSING: 'bg-blue-50 text-blue-700',
    SHIPPED: 'bg-indigo-50 text-indigo-700',
    DELIVERED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-gray-100 text-gray-500',
};

export default function AdminDashboardPage() {
    const [products, setProducts] = useState<ShopProduct[]>([]);
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        const token = sessionStorage.getItem('admin-auth');
        if (!token) {
            setLoading(false);
            return;
        }
        setError('');
        const headers = { Authorization: `Bearer ${token}` };
        try {
            const [prodRes, statsRes] = await Promise.all([
                fetch('/api/admin/products', { headers }),
                fetch('/api/admin/stats', { headers }),
            ]);
            const prodData = await prodRes.json();
            if (prodData.success) setProducts(prodData.data);
            const statsData = await statsRes.json();
            if (statsData.success) setStats(statsData.data);
            else setError(statsData.error || 'Could not load store performance stats.');
        } catch (e) {
            console.error('Failed to load dashboard data:', e);
            setError('Network error while loading dashboard data. Try refreshing.');
        } finally {
            setLoading(false);
        }
    }

    const pct = (v: number | undefined) => (loading ? '...' : v !== undefined ? v : '—');
    const money = (v: number | undefined) => (loading ? '...' : `$${(v ?? 0).toFixed(2)}`);

    const salesCards = [
        {
            label: 'Revenue (paid orders)',
            value: money(stats?.orders.revenue),
            sub: loading ? '' : `Last 30 days: $${(stats?.orders.revenue30 ?? 0).toFixed(2)}`,
            icon: <DollarSign className="w-6 h-6" />,
            color: 'bg-emerald-50 text-emerald-600',
        },
        {
            label: 'Paid Orders',
            value: pct(stats?.orders.paid),
            sub: loading ? '' : `Last 30 days: ${stats?.orders.paid30 ?? 0} · ${stats?.orders.total ?? 0} total`,
            icon: <ShoppingCart className="w-6 h-6" />,
            color: 'bg-blue-50 text-blue-600',
        },
        {
            label: 'Avg. Order Value',
            value: money(stats?.orders.avgOrderValue),
            sub: 'Paid orders only',
            icon: <TrendingUp className="w-6 h-6" />,
            color: 'bg-purple-50 text-purple-600',
        },
        {
            label: 'Newsletter Subscribers',
            value: pct(stats?.subscribers.total),
            sub: loading ? '' : `+${stats?.subscribers.last30 ?? 0} in last 30 days`,
            icon: <Mail className="w-6 h-6" />,
            color: 'bg-amber-50 text-amber-600',
        },
    ];

    const stock = stats?.stock ?? null;
    const catalogCards = [
        {
            label: 'Visible Products',
            value: pct(stats?.catalog.visible),
            sub: loading ? '' : `${stats?.catalog.hidden ?? 0} hidden / out of stock · ${stats?.catalog.total ?? 0} in catalog`,
            icon: <Eye className="w-6 h-6" />,
            color: 'bg-green-50 text-green-600',
        },
        {
            label: 'In Stock (US Stock Monitor)',
            value: stock ? stock.inStock : (loading ? '...' : '—'),
            sub: stock
                ? `Last checked ${fmtDateTime(stock.generatedAt)}`
                : 'No stock-status.json found on the server yet',
            icon: <Activity className="w-6 h-6" />,
            color: 'bg-sky-50 text-sky-600',
        },
        {
            label: 'Out of Stock (hidden)',
            value: pct(stock?.outOfStock),
            sub: 'Hidden from the storefront automatically',
            icon: <PackageX className="w-6 h-6" />,
            color: 'bg-orange-50 text-orange-600',
        },
        {
            label: 'Low Stock Alerts',
            value: pct(stock?.low),
            sub: 'US units running low — plan a restock',
            icon: <AlertTriangle className="w-6 h-6" />,
            color: 'bg-red-50 text-red-600',
        },
    ];

    const actions = [
        { href: '/admin/products', title: 'Manage Products', desc: 'Catalog, visibility & CJ imports', icon: <Package className="w-6 h-6" />, color: 'bg-primary-50 text-primary-600 group-hover:bg-primary-600' },
        { href: '/admin/settings', title: 'Site Settings', desc: 'Brand, shipping, coupons & analytics', icon: <Settings2 className="w-6 h-6" />, color: 'bg-amber-50 text-amber-600 group-hover:bg-amber-500' },
        { href: '/admin/affiliate', title: 'Affiliates', desc: 'Rates & partner payouts', icon: <Users className="w-6 h-6" />, color: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600' },
        { href: '/shop', title: 'View Shop', desc: 'Preview the public storefront', icon: <Eye className="w-6 h-6" />, color: 'bg-green-50 text-green-600 group-hover:bg-green-600' },
    ];

    return (
        <div>
            <div className="flex items-start justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary">Dashboard</h1>
                    <p className="text-text-muted mt-1">Store performance, US stock health and catalog at a glance.</p>
                </div>
                <button
                    onClick={() => { setLoading(true); fetchData(); }}
                    disabled={loading}
                    className="px-4 py-2.5 rounded-xl border border-[#E5E4E1] bg-white text-sm font-bold text-text-secondary hover:bg-surface-bg flex items-center gap-2 disabled:opacity-60 shrink-0"
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="mb-6 flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-sm font-medium px-4 py-3 rounded-xl">
                    <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                </div>
            )}

            {/* Sales & audience */}
            <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">Sales &amp; Audience</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {salesCards.map((stat) => (
                    <div key={stat.label} className="bg-white rounded-2xl p-6 border border-[#E5E4E1] hover:shadow-md transition-shadow">
                        <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
                            {stat.icon}
                        </div>
                        <p className="text-text-muted text-sm font-medium">{stat.label}</p>
                        <p className="text-2xl font-bold text-text-primary mt-1">{stat.value}</p>
                        {stat.sub && <p className="text-xs text-text-muted mt-1.5">{stat.sub}</p>}
                    </div>
                ))}
            </div>

            {/* Catalog & US stock */}
            <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">Catalog &amp; US Stock</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                {catalogCards.map((stat) => (
                    <div key={stat.label} className="bg-white rounded-2xl p-6 border border-[#E5E4E1] hover:shadow-md transition-shadow">
                        <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
                            {stat.icon}
                        </div>
                        <p className="text-text-muted text-sm font-medium">{stat.label}</p>
                        <p className="text-2xl font-bold text-text-primary mt-1">{stat.value}</p>
                        {stat.sub && <p className="text-xs text-text-muted mt-1.5">{stat.sub}</p>}
                    </div>
                ))}
            </div>

            {/* Stock monitor detail */}
            {stock && (
                <div className="bg-white rounded-2xl border border-[#E5E4E1] p-5 mb-10">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <h3 className="font-bold text-text-primary flex items-center gap-2">
                            <Activity className="w-4 h-4 text-sky-600" /> US Stock Monitor — last run
                        </h3>
                        <span className="text-xs text-text-muted">
                            {fmtDateTime(stock.generatedAt)}{stock.errors > 0 ? ` · ${stock.errors} API errors` : ' · no API errors'}
                        </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-1">
                        <div className="rounded-xl bg-surface-bg p-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">Checked</p>
                            <p className="text-lg font-bold text-text-primary">{stock.checked}</p>
                        </div>
                        <div className="rounded-xl bg-emerald-50 p-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">In stock</p>
                            <p className="text-lg font-bold text-emerald-800">{stock.inStock}</p>
                        </div>
                        <div className="rounded-xl bg-orange-50 p-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-orange-700">Out of stock</p>
                            <p className="text-lg font-bold text-orange-800">{stock.outOfStock}</p>
                        </div>
                        <div className="rounded-xl bg-red-50 p-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-red-700">Low stock</p>
                            <p className="text-lg font-bold text-red-800">{stock.low}</p>
                        </div>
                    </div>
                    {stock.lowStock.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-[#E5E4E1] text-xs text-text-secondary">
                            <span className="font-bold text-text-primary">Low stock:</span>{' '}
                            {stock.lowStock.map((s) => `${s.name}${s.usStock !== null ? ` (${s.usStock} US units)` : ''}`).join(' · ')}
                        </div>
                    )}
                </div>
            )}

            {/* Recent orders + subscribers */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
                <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E5E4E1] overflow-hidden">
                    <div className="px-6 py-4 border-b border-[#E5E4E1] flex items-center justify-between">
                        <h3 className="font-bold text-text-primary">Recent Orders</h3>
                        <Link href="/admin/orders" className="text-sm text-primary-600 font-semibold hover:underline">
                            View All
                        </Link>
                    </div>
                    {stats && stats.orders.recent.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-[#FAF9F6] text-text-muted text-xs uppercase">
                                    <tr>
                                        <th className="text-left px-6 py-2.5">Order</th>
                                        <th className="text-left px-3 py-2.5">Customer</th>
                                        <th className="text-left px-3 py-2.5">Status</th>
                                        <th className="text-right px-3 py-2.5">Total</th>
                                        <th className="text-right px-6 py-2.5">Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stats.orders.recent.map((o) => (
                                        <tr key={o.id} className="border-t border-[#E5E4E1]">
                                            <td className="px-6 py-3 font-mono text-xs text-text-secondary whitespace-nowrap">{o.id.slice(0, 14)}…</td>
                                            <td className="px-3 py-3 text-text-primary">
                                                <p className="font-medium truncate max-w-[160px]">{o.customerName || 'Guest'}</p>
                                                {o.customerEmail && <p className="text-[11px] text-text-muted truncate max-w-[160px]">{o.customerEmail}</p>}
                                            </td>
                                            <td className="px-3 py-3">
                                                <span className={`text-[10px] font-bold px-2 py-1 rounded-md ${STATUS_STYLES[o.status] || 'bg-gray-100 text-gray-600'}`}>
                                                    {o.status}
                                                </span>
                                            </td>
                                            <td className="px-3 py-3 text-right font-bold text-text-primary whitespace-nowrap">
                                                ${o.totalAmount.toFixed(2)} {o.currency}
                                            </td>
                                            <td className="px-6 py-3 text-right text-xs text-text-muted whitespace-nowrap">{fmtDateTime(o.createdAt)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="px-6 py-10 text-center">
                            <ShoppingCart className="w-10 h-10 text-[#D1D0CD] mx-auto mb-3" />
                            <p className="text-sm font-semibold text-text-primary">No orders yet</p>
                            <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto">
                                Orders placed through PayPal checkout will appear here automatically, and revenue / AOV will update with them.
                            </p>
                        </div>
                    )}
                </div>

                <div className="bg-white rounded-2xl border border-[#E5E4E1] overflow-hidden">
                    <div className="px-6 py-4 border-b border-[#E5E4E1] flex items-center justify-between">
                        <h3 className="font-bold text-text-primary">Latest Subscribers</h3>
                        <Link href="/admin/settings" className="text-sm text-primary-600 font-semibold hover:underline">
                            Manage
                        </Link>
                    </div>
                    {stats && stats.subscribers.latest.length > 0 ? (
                        <div className="divide-y divide-[#E5E4E1]">
                            {stats.subscribers.latest.map((s) => (
                                <div key={s.email} className="px-6 py-3">
                                    <p className="text-sm font-medium text-text-primary truncate">{s.email}</p>
                                    <p className="text-[11px] text-text-muted">{fmtDate(s.createdAt)}{s.source ? ` · ${s.source}` : ''}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="px-6 py-10 text-center">
                            <Mail className="w-10 h-10 text-[#D1D0CD] mx-auto mb-3" />
                            <p className="text-sm font-semibold text-text-primary">No subscribers yet</p>
                            <p className="text-xs text-text-muted mt-1">Sign-ups from the footer and deals page will show here.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-10">
                {actions.map((a) => (
                    <Link
                        key={a.href}
                        href={a.href}
                        className="group bg-white rounded-2xl p-6 border border-[#E5E4E1] hover:shadow-lg hover:border-primary-300 transition-all flex items-center gap-4"
                    >
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors group-hover:text-white ${a.color}`}>
                            {a.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="text-base font-bold text-text-primary group-hover:text-primary-600 transition-colors">{a.title}</h3>
                            <p className="text-xs text-text-muted">{a.desc}</p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-text-muted group-hover:text-primary-600 group-hover:translate-x-1 transition-all shrink-0" />
                    </Link>
                ))}
            </div>

            {/* Recent Products */}
            {products.length > 0 && (
                <div className="bg-white rounded-2xl border border-[#E5E4E1] overflow-hidden">
                    <div className="px-6 py-4 border-b border-[#E5E4E1] flex items-center justify-between">
                        <h3 className="font-bold text-text-primary">Recent Products</h3>
                        <Link href="/admin/products" className="text-sm text-primary-600 font-semibold hover:underline">
                            View All
                        </Link>
                    </div>
                    <div className="divide-y divide-[#E5E4E1]">
                        {products.slice(0, 5).map(product => (
                            <div key={product.id} className="px-6 py-4 flex items-center gap-4 hover:bg-surface-bg transition-colors">
                                <div className="w-12 h-12 bg-surface-bg rounded-xl overflow-hidden shrink-0">
                                    {product.images[0] && (
                                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-text-primary truncate">{product.name}</p>
                                    <p className="text-xs text-text-muted">{product.category}</p>
                                </div>
                                <span className="text-sm font-bold text-primary-600">${product.price.toFixed(2)}</span>
                                <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-md ${product.visible && product.cjStatus !== 'discontinued' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                                    {product.visible && product.cjStatus !== 'discontinued' ? 'Live' : 'Hidden'}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
