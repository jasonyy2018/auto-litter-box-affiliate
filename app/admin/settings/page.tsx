'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
    Save, Loader2, Plus, Trash2, RefreshCw, Download, Check, AlertCircle,
    Store, Truck, Megaphone, Tag, Mail, BarChart3, Search, ShieldCheck,
} from 'lucide-react';
import type { SiteSettings, CouponSetting } from '@/lib/settingsShared';
import { DEFAULT_SETTINGS } from '@/lib/settingsShared';

type TabKey = 'store' | 'shipping' | 'announcement' | 'coupons' | 'newsletter' | 'analytics' | 'seo';

interface Subscriber {
    id: string;
    email: string;
    source?: string | null;
    isActive: boolean;
    createdAt: string;
}

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'store', label: 'Store', icon: <Store className="w-4 h-4" /> },
    { key: 'shipping', label: 'Shipping', icon: <Truck className="w-4 h-4" /> },
    { key: 'announcement', label: 'Announcement', icon: <Megaphone className="w-4 h-4" /> },
    { key: 'coupons', label: 'Coupons', icon: <Tag className="w-4 h-4" /> },
    { key: 'newsletter', label: 'Newsletter', icon: <Mail className="w-4 h-4" /> },
    { key: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { key: 'seo', label: 'SEO & Trust', icon: <Search className="w-4 h-4" /> },
];

function getToken(): string {
    if (typeof window === 'undefined') return '';
    return sessionStorage.getItem('admin-auth') || '';
}

function authHeaders(extra?: Record<string, string>): Record<string, string> {
    return { Authorization: `Bearer ${getToken()}`, ...(extra || {}) };
}

const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-[#E5E4E1] text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-600/30';
const labelClass = 'block text-xs font-bold uppercase tracking-wide text-text-muted mb-1.5';

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
    return (
        <div>
            <label className={labelClass}>{label}</label>
            {children}
            {hint && <p className="text-[11px] text-text-muted mt-1">{hint}</p>}
        </div>
    );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
    return (
        <label className="flex items-center gap-3 cursor-pointer select-none">
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => onChange(!checked)}
                className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-primary-600' : 'bg-gray-300'}`}
            >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
            </button>
            <span className="text-sm font-medium text-text-primary">{label}</span>
        </label>
    );
}

export default function AdminSettingsPage() {
    const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
    const [tab, setTab] = useState<TabKey>('store');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
    const [subsLoading, setSubsLoading] = useState(false);

    const loadSettings = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/admin/settings', { headers: authHeaders() });
            const data = await res.json();
            if (res.ok && data.success && data.data) {
                setSettings(data.data);
            } else {
                setError(data.error || 'Failed to load settings');
            }
        } catch {
            setError('Could not reach the settings API.');
        } finally {
            setLoading(false);
        }
    }, []);

    const loadSubscribers = useCallback(async () => {
        setSubsLoading(true);
        try {
            const res = await fetch('/api/admin/newsletter', { headers: authHeaders() });
            const data = await res.json();
            if (res.ok && data.success) setSubscribers(data.data || []);
        } catch {
            // non-fatal
        } finally {
            setSubsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadSettings();
    }, [loadSettings]);

    useEffect(() => {
        if (tab === 'newsletter') loadSubscribers();
    }, [tab, loadSubscribers]);

    useEffect(() => {
        if (!notice) return;
        const t = setTimeout(() => setNotice(''), 3000);
        return () => clearTimeout(t);
    }, [notice]);

    const save = async () => {
        setSaving(true);
        setError('');
        setNotice('');
        try {
            const res = await fetch('/api/admin/settings', {
                method: 'PUT',
                headers: authHeaders({ 'Content-Type': 'application/json' }),
                body: JSON.stringify({ data: settings }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setSettings(data.data || settings);
                setNotice('Settings saved.');
            } else {
                setError(data.error || 'Failed to save settings');
            }
        } catch {
            setError('Could not reach the settings API.');
        } finally {
            setSaving(false);
        }
    };

    const setStore = (patch: Partial<SiteSettings['store']>) => setSettings((s) => ({ ...s, store: { ...s.store, ...patch } }));
    const setShipping = (patch: Partial<SiteSettings['shipping']>) => setSettings((s) => ({ ...s, shipping: { ...s.shipping, ...patch } }));
    const setAnnouncement = (patch: Partial<SiteSettings['announcement']>) => setSettings((s) => ({ ...s, announcement: { ...s.announcement, ...patch } }));
    const setNewsletter = (patch: Partial<SiteSettings['newsletter']>) => setSettings((s) => ({ ...s, newsletter: { ...s.newsletter, ...patch } }));
    const setAnalytics = (patch: Partial<SiteSettings['analytics']>) => setSettings((s) => ({ ...s, analytics: { ...s.analytics, ...patch } }));
    const setSeo = (patch: Partial<SiteSettings['seo']>) => setSettings((s) => ({ ...s, seo: { ...s.seo, ...patch } }));
    const setTrust = (patch: Partial<SiteSettings['trust']>) => setSettings((s) => ({ ...s, trust: { ...s.trust, ...patch } }));
    const setMarketing = (patch: Partial<SiteSettings['marketing']>) => setSettings((s) => ({ ...s, marketing: { ...s.marketing, ...patch } }));

    const updateCoupon = (index: number, patch: Partial<CouponSetting>) => {
        setSettings((s) => {
            const coupons = s.marketing.coupons.map((c, i) => (i === index ? { ...c, ...patch } : c));
            return { ...s, marketing: { ...s.marketing, coupons } };
        });
    };

    const addCoupon = () => {
        setSettings((s) => ({
            ...s,
            marketing: {
                ...s.marketing,
                coupons: [
                    ...s.marketing.coupons,
                    { code: '', type: 'fixed', value: 10, minSubtotal: 0, isActive: true, description: '' },
                ],
            },
        }));
    };

    const removeCoupon = (index: number) => {
        setSettings((s) => ({
            ...s,
            marketing: { ...s.marketing, coupons: s.marketing.coupons.filter((_, i) => i !== index) },
        }));
    };

    const exportSubscribers = () => {
        const header = 'email,source,isActive,createdAt';
        const rows = subscribers.map((sub) =>
            [sub.email, sub.source || '', sub.isActive ? 'true' : 'false', sub.createdAt]
                .map((v) => `"${String(v).replace(/"/g, '""')}"`)
                .join(',')
        );
        const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-32 text-text-muted">
                <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading settings...
            </div>
        );
    }

    return (
        <div className="max-w-5xl">
            <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
                <div>
                    <h1 className="text-3xl font-extrabold text-text-primary">Site Settings</h1>
                    <p className="text-text-muted text-sm mt-1">One place to manage store info, shipping, promotions, analytics and more. Changes go live immediately after saving.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={loadSettings}
                        className="px-4 py-2.5 rounded-xl border border-[#E5E4E1] bg-white text-sm font-bold text-text-secondary hover:bg-surface-bg flex items-center gap-2"
                    >
                        <RefreshCw className="w-4 h-4" /> Reload
                    </button>
                    <button
                        onClick={save}
                        disabled={saving}
                        className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-[#2D6A44] text-white text-sm font-bold flex items-center gap-2 disabled:opacity-60"
                    >
                        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>

            {notice && (
                <div className="mb-4 flex items-center gap-2 bg-green-50 border border-green-200 text-green-800 text-sm font-medium px-4 py-3 rounded-xl">
                    <Check className="w-4 h-4" /> {notice}
                </div>
            )}
            {error && (
                <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-4 py-3 rounded-xl">
                    <AlertCircle className="w-4 h-4" /> {error}
                </div>
            )}

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
                {TABS.map((t) => (
                    <button
                        key={t.key}
                        onClick={() => setTab(t.key)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                            tab === t.key ? 'bg-primary-600 text-white shadow-md' : 'bg-white text-text-secondary border border-[#E5E4E1] hover:bg-surface-bg'
                        }`}
                    >
                        {t.icon}
                        {t.label}
                    </button>
                ))}
            </div>

            <div className="bg-white rounded-3xl border border-[#E5E4E1] p-8 space-y-6">
                {tab === 'store' && (
                    <>
                        <h2 className="text-xl font-bold text-text-primary">Store Information</h2>
                        <div className="grid md:grid-cols-2 gap-5">
                            <Field label="Store Name" hint="Shown in the header/footer branding, page titles and newsletter privacy note.">
                                <input className={inputClass} value={settings.store.name} onChange={(e) => setStore({ name: e.target.value })} />
                            </Field>
                            <Field label="Tagline" hint="Small line under the logo in the header and footer. Keep it short (3–5 words).">
                                <input className={inputClass} value={settings.store.tagline} onChange={(e) => setStore({ tagline: e.target.value })} maxLength={80} />
                            </Field>
                            <Field label="Support Email">
                                <input className={inputClass} value={settings.store.supportEmail} onChange={(e) => setStore({ supportEmail: e.target.value })} />
                            </Field>
                            <Field label="Currency Code" hint="Used for PayPal orders and price labels.">
                                <input className={inputClass} value={settings.store.currency} onChange={(e) => setStore({ currency: e.target.value.toUpperCase() })} maxLength={8} />
                            </Field>
                            <Field label="Return Window (days)" hint="Shown in the trust bar, footer and product pages.">
                                <input type="number" min={0} max={365} className={inputClass} value={settings.trust.returnWindowDays} onChange={(e) => setTrust({ returnWindowDays: Number(e.target.value) })} />
                            </Field>
                        </div>
                        <Field label="Affiliate Disclosure" hint="Displayed in the footer and on review pages.">
                            <textarea className={`${inputClass} min-h-[90px]`} value={settings.marketing.affiliateDisclosure} onChange={(e) => setMarketing({ affiliateDisclosure: e.target.value })} />
                        </Field>
                    </>
                )}

                {tab === 'shipping' && (
                    <>
                        <h2 className="text-xl font-bold text-text-primary">Shipping Rules</h2>
                        <p className="text-sm text-text-muted">Real carrier rates are fetched per ZIP code when available. These values control the free-shipping threshold and the fallback flat rate used when live rates are unavailable.</p>
                        <div className="grid md:grid-cols-2 gap-5">
                            <Field label="Free Shipping Threshold ($)" hint="Orders at or above this subtotal ship free.">
                                <input type="number" min={0} step="0.01" className={inputClass} value={settings.shipping.freeShippingThreshold} onChange={(e) => setShipping({ freeShippingThreshold: Number(e.target.value) })} />
                            </Field>
                            <Field label="Standard Shipping Label" hint="Shown at checkout next to the shipping line.">
                                <input className={inputClass} value={settings.shipping.standardLabel} onChange={(e) => setShipping({ standardLabel: e.target.value })} />
                            </Field>
                            <Field label="Fallback Base Rate ($)" hint="Flat shipping charge for the first item when live rates are unavailable.">
                                <input type="number" min={0} step="0.01" className={inputClass} value={settings.shipping.fallbackBaseRate} onChange={(e) => setShipping({ fallbackBaseRate: Number(e.target.value) })} />
                            </Field>
                            <Field label="Fallback Per Additional Item ($)">
                                <input type="number" min={0} step="0.01" className={inputClass} value={settings.shipping.fallbackPerItemRate} onChange={(e) => setShipping({ fallbackPerItemRate: Number(e.target.value) })} />
                            </Field>
                        </div>
                    </>
                )}

                {tab === 'announcement' && (
                    <>
                        <h2 className="text-xl font-bold text-text-primary">Announcement Bar</h2>
                        <Toggle checked={settings.announcement.enabled} onChange={(v) => setAnnouncement({ enabled: v })} label="Show announcement bar" />
                        <div className="grid md:grid-cols-3 gap-5">
                            <Field label="Shipping Message">
                                <input className={inputClass} value={settings.announcement.shippingText} onChange={(e) => setAnnouncement({ shippingText: e.target.value })} />
                            </Field>
                            <Field label="Promo Message" hint="Leave empty to hide the promo slot.">
                                <input className={inputClass} value={settings.announcement.promoText} onChange={(e) => setAnnouncement({ promoText: e.target.value })} />
                            </Field>
                            <Field label="Returns Message">
                                <input className={inputClass} value={settings.announcement.returnsText} onChange={(e) => setAnnouncement({ returnsText: e.target.value })} />
                            </Field>
                        </div>
                    </>
                )}

                {tab === 'coupons' && (
                    <>
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-text-primary">Coupons</h2>
                                <p className="text-sm text-text-muted mt-1">Active coupons appear on the Deals page and are validated at checkout and on the server when an order is created.</p>
                            </div>
                            <button onClick={addCoupon} className="px-4 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-bold flex items-center gap-2 hover:bg-[#2D6A44]">
                                <Plus className="w-4 h-4" /> Add Coupon
                            </button>
                        </div>
                        {settings.marketing.coupons.length === 0 && (
                            <p className="text-sm text-text-muted">No coupons yet. Click &quot;Add Coupon&quot; to create one.</p>
                        )}
                        <div className="space-y-4">
                            {settings.marketing.coupons.map((c, idx) => (
                                <div key={idx} className="border border-[#E5E4E1] rounded-2xl p-5 bg-[#FAF9F6]">
                                    <div className="grid md:grid-cols-12 gap-4 items-end">
                                        <div className="md:col-span-3">
                                            <Field label="Code">
                                                <input className={`${inputClass} font-mono uppercase`} value={c.code} onChange={(e) => updateCoupon(idx, { code: e.target.value.toUpperCase().replace(/\s+/g, '') })} placeholder="SAVE10" />
                                            </Field>
                                        </div>
                                        <div className="md:col-span-2">
                                            <Field label="Type">
                                                <select
                                                    className={inputClass}
                                                    value={c.type}
                                                    onChange={(e) => {
                                                        const type = e.target.value as CouponSetting['type'];
                                                        if (type === 'percentage') {
                                                            updateCoupon(idx, { type, value: c.value > 1 ? c.value / 100 : c.value });
                                                        } else {
                                                            updateCoupon(idx, { type, value: c.type === 'percentage' ? Math.round(c.value * 100) : c.value });
                                                        }
                                                    }}
                                                >
                                                    <option value="fixed">Fixed $</option>
                                                    <option value="percentage">Percent %</option>
                                                </select>
                                            </Field>
                                        </div>
                                        <div className="md:col-span-2">
                                            <Field label={c.type === 'percentage' ? 'Percent Off' : 'Amount Off ($)'}>
                                                <input
                                                    type="number"
                                                    min={0}
                                                    step={c.type === 'percentage' ? '1' : '0.01'}
                                                    className={inputClass}
                                                    value={c.type === 'percentage' ? Math.round(c.value * 10000) / 100 : c.value}
                                                    onChange={(e) => {
                                                        const n = Number(e.target.value);
                                                        updateCoupon(idx, { value: c.type === 'percentage' ? n / 100 : n });
                                                    }}
                                                />
                                            </Field>
                                        </div>
                                        <div className="md:col-span-2">
                                            <Field label="Min Subtotal ($)">
                                                <input
                                                    type="number"
                                                    min={0}
                                                    step="1"
                                                    className={inputClass}
                                                    value={c.minSubtotal ?? 0}
                                                    onChange={(e) => updateCoupon(idx, { minSubtotal: Number(e.target.value) })}
                                                />
                                            </Field>
                                        </div>
                                        <div className="md:col-span-2">
                                            <Field label="Expires">
                                                <input
                                                    type="date"
                                                    className={inputClass}
                                                    value={c.expiryDate ? c.expiryDate.slice(0, 10) : ''}
                                                    onChange={(e) => {
                                                        const v = e.target.value;
                                                        updateCoupon(idx, { expiryDate: v ? new Date(`${v}T23:59:59.000Z`).toISOString() : undefined });
                                                    }}
                                                />
                                            </Field>
                                        </div>
                                        <div className="md:col-span-1 flex items-center justify-between md:justify-end gap-3 pb-1">
                                            <label className="flex items-center gap-2 text-xs font-bold text-text-secondary">
                                                <input type="checkbox" checked={c.isActive} onChange={(e) => updateCoupon(idx, { isActive: e.target.checked })} className="w-4 h-4 accent-[#2D6A44]" />
                                                Active
                                            </label>
                                            <button onClick={() => removeCoupon(idx)} className="text-red-500 hover:text-red-700 p-2" aria-label="Remove coupon">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="mt-3">
                                        <Field label="Description (shown on Deals page)">
                                            <input className={inputClass} value={c.description || ''} onChange={(e) => updateCoupon(idx, { description: e.target.value })} placeholder="$15 off orders of $150 or more" />
                                        </Field>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {tab === 'newsletter' && (
                    <>
                        <h2 className="text-xl font-bold text-text-primary">Newsletter</h2>
                        <Toggle checked={settings.newsletter.enabled} onChange={(v) => setNewsletter({ enabled: v })} label="Accept new subscribers" />
                        <div className="grid md:grid-cols-2 gap-5">
                            <Field label="Title">
                                <input className={inputClass} value={settings.newsletter.title} onChange={(e) => setNewsletter({ title: e.target.value })} />
                            </Field>
                            <Field label="Button Label">
                                <input className={inputClass} value={settings.newsletter.buttonLabel} onChange={(e) => setNewsletter({ buttonLabel: e.target.value })} />
                            </Field>
                            <Field label="Placeholder">
                                <input className={inputClass} value={settings.newsletter.placeholder} onChange={(e) => setNewsletter({ placeholder: e.target.value })} />
                            </Field>
                            <Field label="Success Message">
                                <input className={inputClass} value={settings.newsletter.successMessage} onChange={(e) => setNewsletter({ successMessage: e.target.value })} />
                            </Field>
                        </div>
                        <Field label="Description">
                            <textarea className={`${inputClass} min-h-[70px]`} value={settings.newsletter.description} onChange={(e) => setNewsletter({ description: e.target.value })} />
                        </Field>
                        <Field label="Privacy Note">
                            <input className={inputClass} value={settings.newsletter.privacyNote} onChange={(e) => setNewsletter({ privacyNote: e.target.value })} />
                        </Field>

                        <div className="border-t border-[#E5E4E1] pt-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-bold text-text-primary">Subscribers ({subscribers.length})</h3>
                                <div className="flex gap-2">
                                    <button onClick={loadSubscribers} className="px-3 py-2 rounded-xl border border-[#E5E4E1] bg-white text-xs font-bold text-text-secondary hover:bg-surface-bg flex items-center gap-1.5">
                                        {subsLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />} Refresh
                                    </button>
                                    <button onClick={exportSubscribers} disabled={subscribers.length === 0} className="px-3 py-2 rounded-xl border border-[#E5E4E1] bg-white text-xs font-bold text-text-secondary hover:bg-surface-bg flex items-center gap-1.5 disabled:opacity-50">
                                        <Download className="w-3.5 h-3.5" /> Export CSV
                                    </button>
                                </div>
                            </div>
                            {subscribers.length === 0 ? (
                                <p className="text-sm text-text-muted">No subscribers yet. The footer and deals page forms submit here.</p>
                            ) : (
                                <div className="max-h-80 overflow-y-auto border border-[#E5E4E1] rounded-2xl">
                                    <table className="w-full text-sm">
                                        <thead className="bg-[#FAF9F6] text-text-muted text-xs uppercase sticky top-0">
                                            <tr>
                                                <th className="text-left px-4 py-2.5">Email</th>
                                                <th className="text-left px-4 py-2.5">Source</th>
                                                <th className="text-left px-4 py-2.5">Joined</th>
                                                <th className="text-left px-4 py-2.5">Active</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {subscribers.map((sub) => (
                                                <tr key={sub.id} className="border-t border-[#E5E4E1]">
                                                    <td className="px-4 py-2.5 font-medium text-text-primary">{sub.email}</td>
                                                    <td className="px-4 py-2.5 text-text-muted">{sub.source || '—'}</td>
                                                    <td className="px-4 py-2.5 text-text-muted">{new Date(sub.createdAt).toLocaleDateString()}</td>
                                                    <td className="px-4 py-2.5">{sub.isActive ? 'Yes' : 'No'}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </>
                )}

                {tab === 'analytics' && (
                    <>
                        <h2 className="text-xl font-bold text-text-primary">Analytics & Conversion Tracking</h2>
                        <p className="text-sm text-text-muted">Scripts are only injected when a valid ID is entered. Purchase events fire once per order on the order-success page.</p>
                        <div className="grid md:grid-cols-2 gap-5">
                            <Field label="GA4 Measurement ID" hint="Format: G-XXXXXXXXXX">
                                <input className={`${inputClass} font-mono`} value={settings.analytics.ga4MeasurementId} onChange={(e) => setAnalytics({ ga4MeasurementId: e.target.value.trim() })} placeholder="G-XXXXXXXXXX" />
                            </Field>
                            <Field label="Meta Pixel ID">
                                <input className={`${inputClass} font-mono`} value={settings.analytics.metaPixelId} onChange={(e) => setAnalytics({ metaPixelId: e.target.value.trim() })} placeholder="1234567890" />
                            </Field>
                            <Field label="TikTok Pixel ID">
                                <input className={`${inputClass} font-mono`} value={settings.analytics.tiktokPixelId} onChange={(e) => setAnalytics({ tiktokPixelId: e.target.value.trim() })} />
                            </Field>
                            <Field label="Pinterest Tag ID">
                                <input className={`${inputClass} font-mono`} value={settings.analytics.pinterestTagId} onChange={(e) => setAnalytics({ pinterestTagId: e.target.value.trim() })} />
                            </Field>
                        </div>
                        <div className="border-t border-[#E5E4E1] pt-5 space-y-4">
                            <Toggle checked={settings.analytics.matomoEnabled} onChange={(v) => setAnalytics({ matomoEnabled: v })} label="Enable Matomo analytics" />
                            <div className="grid md:grid-cols-2 gap-5">
                                <Field label="Matomo URL">
                                    <input className={`${inputClass} font-mono`} value={settings.analytics.matomoUrl} onChange={(e) => setAnalytics({ matomoUrl: e.target.value.trim() })} placeholder="//matomo.example.com/" />
                                </Field>
                                <Field label="Matomo Site ID">
                                    <input className={`${inputClass} font-mono`} value={settings.analytics.matomoSiteId} onChange={(e) => setAnalytics({ matomoSiteId: e.target.value.trim() })} />
                                </Field>
                            </div>
                        </div>
                    </>
                )}

                {tab === 'seo' && (
                    <>
                        <h2 className="text-xl font-bold text-text-primary">SEO & Trust</h2>
                        <div className="grid md:grid-cols-2 gap-5">
                            <Field label="Google Search Console Verification" hint="The content value from the google-site-verification meta tag.">
                                <input className={`${inputClass} font-mono`} value={settings.seo.googleSiteVerification} onChange={(e) => setSeo({ googleSiteVerification: e.target.value.trim() })} />
                            </Field>
                            <Field label="Return Window (days)" hint="Shown across trust badges and policy copy.">
                                <input type="number" min={0} max={365} className={inputClass} value={settings.trust.returnWindowDays} onChange={(e) => setTrust({ returnWindowDays: Number(e.target.value) })} />
                            </Field>
                        </div>
                        <div className="bg-[#FAF9F6] rounded-2xl p-5 text-sm text-text-secondary space-y-2">
                            <p className="font-bold text-text-primary flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-primary-600" /> Publishing checklist</p>
                            <ul className="list-disc pl-5 space-y-1">
                                <li>Add GA4 / Meta / TikTok / Pinterest IDs in the Analytics tab to start collecting conversion data.</li>
                                <li>Verify the domain in Google Search Console and paste the meta value above.</li>
                                <li>Keep return-window and shipping copy in sync with your fulfilment provider&apos;s policy.</li>
                            </ul>
                        </div>
                    </>
                )}
            </div>

            <div className="mt-5 flex justify-end">
                <button
                    onClick={save}
                    disabled={saving}
                    className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-[#2D6A44] text-white text-sm font-bold flex items-center gap-2 disabled:opacity-60"
                >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>
        </div>
    );
}
