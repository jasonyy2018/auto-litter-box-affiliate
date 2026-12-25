'use client';

import React, { useState, useEffect } from 'react';
import {
    Sparkles, Key, Settings2, FileText, ShoppingBag, Send,
    Loader2, CheckCircle2, AlertTriangle, Eye, EyeOff,
    ExternalLink, RefreshCw, Copy, Check, ArrowRight, BookOpen, Share2
} from 'lucide-react';

export default function AdminAiStudioPage() {
    const [activeTab, setActiveTab] = useState<'config' | 'blog' | 'product' | 'social'>('config');

    // Config State
    const [apiKey, setApiKey] = useState('');
    const [baseUrl, setBaseUrl] = useState('https://api.openai.com/v1');
    const [model, setModel] = useState('gpt-4o-mini');
    const [showKey, setShowKey] = useState(false);
    const [configured, setConfigured] = useState(false);
    const [configData, setConfigData] = useState<any>(null);
    const [configLoading, setConfigLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [testing, setTesting] = useState(false);
    const [testResult, setTestResult] = useState<any>(null);
    const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Blog Gen State
    const [blogTopic, setBlogTopic] = useState('');
    const [blogKeywords, setBlogKeywords] = useState('appliance care, cleaning tablets, descaling, home cleaning');
    const [blogTone, setBlogTone] = useState('Expert, informative, engaging');
    const [blogAutoPublish, setBlogAutoPublish] = useState(true);
    const [blogGenerating, setBlogGenerating] = useState(false);
    const [generatedBlog, setGeneratedBlog] = useState<any>(null);

    // Product Polish State
    const [shopProducts, setShopProducts] = useState<any[]>([]);
    const [selectedProdId, setSelectedProdId] = useState('');
    const [rawProdName, setRawProdName] = useState('');
    const [rawProdDesc, setRawProdDesc] = useState('');
    const [prodPolishing, setProdPolishing] = useState(false);
    const [polishedProd, setPolishedProd] = useState<any>(null);

    // Social Gen State
    const [socialTopic, setSocialTopic] = useState('');
    const [socialUrl, setSocialUrl] = useState('https://alit.togomol.com');
    const [socialGenerating, setSocialGenerating] = useState(false);
    const [generatedSocial, setGeneratedSocial] = useState<any>(null);

    const [copiedField, setCopiedField] = useState<string | null>(null);

    const getToken = () => sessionStorage.getItem('admin-auth') || '';

    useEffect(() => {
        fetchConfig();
        fetchProductsList();
    }, []);

    async function fetchConfig() {
        setConfigLoading(true);
        try {
            const res = await fetch('/api/admin/ai/config', {
                headers: { 'Authorization': `Bearer ${getToken()}` },
            });
            const data = await res.json();
            if (data.success && data.data) {
                setConfigured(data.configured);
                setConfigData(data.data);
                setBaseUrl(data.data.baseUrl || 'https://api.openai.com/v1');
                setModel(data.data.model || 'gpt-4o-mini');
            }
        } catch (e) {
            console.error('Failed to load AI config:', e);
        } finally {
            setConfigLoading(false);
        }
    }

    async function fetchProductsList() {
        try {
            const res = await fetch('/api/admin/products', {
                headers: { 'Authorization': `Bearer ${getToken()}` },
            });
            const data = await res.json();
            if (data.success && data.data) {
                setShopProducts(data.data);
            }
        } catch { /* ignore */ }
    }

    async function handleSaveConfig(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setSaveMessage(null);
        setTestResult(null);

        try {
            const res = await fetch('/api/admin/ai/config', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${getToken()}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ apiKey, baseUrl, model }),
            });
            const data = await res.json();
            if (data.success) {
                setSaveMessage({ type: 'success', text: data.message });
                setConfigured(true);
                setConfigData(data.data);
                setApiKey('');
            } else {
                setSaveMessage({ type: 'error', text: data.error || 'Failed to save configuration' });
            }
        } catch {
            setSaveMessage({ type: 'error', text: 'Connection error while saving' });
        } finally {
            setSaving(false);
        }
    }

    async function handleTestConfig() {
        setTesting(true);
        setTestResult(null);
        try {
            const res = await fetch('/api/admin/ai/test', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${getToken()}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ apiKey, baseUrl, model }),
            });
            const data = await res.json();
            setTestResult(data);
        } catch {
            setTestResult({ success: false, error: 'Connection test network error' });
        } finally {
            setTesting(false);
        }
    }

    async function handleGenerateBlog() {
        if (!blogTopic.trim()) return;
        setBlogGenerating(true);
        setGeneratedBlog(null);

        try {
            const res = await fetch('/api/admin/ai/generate-blog', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${getToken()}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    topic: blogTopic,
                    keywords: blogKeywords,
                    tone: blogTone,
                    autoPublish: blogAutoPublish,
                }),
            });
            const data = await res.json();
            if (data.success) {
                setGeneratedBlog(data.data);
            } else {
                alert(`Generation failed: ${data.error}`);
            }
        } catch (err: any) {
            alert(`Error: ${err.message}`);
        } finally {
            setBlogGenerating(false);
        }
    }

    async function handlePolishProduct() {
        setProdPolishing(true);
        setPolishedProd(null);

        try {
            const res = await fetch('/api/admin/ai/rewrite-product', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${getToken()}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    productId: selectedProdId || undefined,
                    name: rawProdName,
                    rawDescription: rawProdDesc,
                    applyToProduct: !!selectedProdId,
                }),
            });
            const data = await res.json();
            if (data.success) {
                setPolishedProd(data.data);
                if (selectedProdId) {
                    fetchProductsList();
                }
            } else {
                alert(`Rewrite failed: ${data.error}`);
            }
        } catch (err: any) {
            alert(`Error: ${err.message}`);
        } finally {
            setProdPolishing(false);
        }
    }

    const copyToClipboard = (text: string, field: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 font-sans">
            {/* Header */}
            <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
                    <Sparkles className="w-3.5 h-3.5" /> AI Studio & Automation
                </div>
                <h1 className="text-3xl font-extrabold text-text-primary">Custom OpenAI & AI Studio</h1>
                <p className="text-text-secondary text-sm mt-1">
                    Connect your custom OpenAI API key (or any compatible LLM endpoint) to generate SEO blogs, polish CJ product copy, and scale organic traffic.
                </p>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E4E1] pb-3">
                {[
                    { id: 'config', label: 'API Configuration', icon: <Key className="w-4 h-4" /> },
                    { id: 'blog', label: 'AI Blog Generator', icon: <FileText className="w-4 h-4" /> },
                    { id: 'product', label: 'Product Copy Polisher', icon: <ShoppingBag className="w-4 h-4" /> },
                ].map(t => (
                    <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id as any)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
                            activeTab === t.id
                                ? 'bg-primary-600 text-white shadow-sm'
                                : 'bg-white text-text-secondary hover:text-text-primary hover:bg-surface-bg border border-[#E5E4E1]'
                        }`}
                    >
                        {t.icon}
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Tab 1: API Configuration */}
            {activeTab === 'config' && (
                <div className="space-y-8">
                    {/* Status Card */}
                    <div className={`p-6 rounded-2xl border ${
                        configured ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-[#E5E4E1]'
                    }`}>
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                                    configured ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-400'
                                }`}>
                                    {configured ? <CheckCircle2 className="w-6 h-6" /> : <Settings2 className="w-6 h-6" />}
                                </div>
                                <div>
                                    <h3 className="font-bold text-text-primary text-base">
                                        {configured ? 'OpenAI API Connected' : 'OpenAI Not Configured'}
                                    </h3>
                                    <p className="text-xs text-text-secondary mt-0.5">
                                        {configured
                                            ? `Model: ${configData?.model} · Endpoint: ${configData?.baseUrl} · Key: ${configData?.apiKeyMasked}`
                                            : 'Enter your API key below to unlock automated content generation.'
                                        }
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handleTestConfig}
                                disabled={testing}
                                className="px-4 py-2 bg-surface-bg hover:bg-gray-200 text-text-primary text-xs font-bold rounded-xl border border-[#E5E4E1] transition-all flex items-center gap-2"
                            >
                                {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                                Test Live Connection
                            </button>
                        </div>

                        {testResult && (
                            <div className={`mt-4 p-3.5 rounded-xl text-xs font-medium border ${
                                testResult.success ? 'bg-emerald-100 text-emerald-900 border-emerald-300' : 'bg-red-50 text-red-700 border-red-200'
                            }`}>
                                {testResult.success ? `✅ ${testResult.message}` : `❌ ${testResult.error || 'Connection failed'}`}
                            </div>
                        )}
                    </div>

                    {saveMessage && (
                        <div className={`p-4 rounded-xl text-sm font-medium border ${
                            saveMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-red-50 text-red-800 border-red-200'
                        }`}>
                            {saveMessage.text}
                        </div>
                    )}

                    {/* Settings Form */}
                    <div className="bg-white rounded-3xl border border-[#E5E4E1] p-8 shadow-sm">
                        <h2 className="text-lg font-extrabold text-text-primary mb-1">Custom API Settings</h2>
                        <p className="text-xs text-text-muted mb-6">
                            API keys are encrypted at rest using AES-256-GCM. Compatible with official OpenAI, OpenRouter, Azure, DeepSeek, and custom proxy gateways.
                        </p>

                        <form onSubmit={handleSaveConfig} className="space-y-6">
                            {/* API Key */}
                            <div>
                                <label className="block text-sm font-bold text-text-primary mb-2">
                                    OpenAI API Key (sk-...)
                                </label>
                                <div className="relative">
                                    <input
                                        type={showKey ? 'text' : 'password'}
                                        value={apiKey}
                                        onChange={(e) => setApiKey(e.target.value)}
                                        placeholder={configured ? configData?.apiKeyMasked || '••••••••' : 'sk-proj-...'}
                                        className="w-full px-4 py-3.5 pr-12 bg-surface-bg rounded-xl text-text-primary font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary-600/30"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowKey(!showKey)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                                        aria-label={showKey ? 'Hide key' : 'Show key'}
                                    >
                                        {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                                {configured && (
                                    <p className="text-xs text-text-muted mt-1.5">Leave blank to keep existing encrypted key.</p>
                                )}
                            </div>

                            {/* Base URL */}
                            <div>
                                <label className="block text-sm font-bold text-text-primary mb-2">
                                    API Base URL (Endpoint)
                                </label>
                                <input
                                    type="text"
                                    value={baseUrl}
                                    onChange={(e) => setBaseUrl(e.target.value)}
                                    placeholder="https://api.openai.com/v1"
                                    className="w-full px-4 py-3.5 bg-surface-bg rounded-xl text-text-primary font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary-600/30"
                                />
                                <div className="flex flex-wrap items-center gap-2 mt-2">
                                    <span className="text-xs text-text-muted">Presets:</span>
                                    {[
                                        { name: 'Official OpenAI', url: 'https://api.openai.com/v1' },
                                        { name: 'OpenRouter', url: 'https://openrouter.ai/api/v1' },
                                        { name: 'DeepSeek', url: 'https://api.deepseek.com/v1' },
                                    ].map(p => (
                                        <button
                                            key={p.name}
                                            type="button"
                                            onClick={() => setBaseUrl(p.url)}
                                            className="px-2.5 py-1 bg-surface-bg hover:bg-gray-200 text-text-secondary text-xs rounded-lg border border-[#E5E4E1]"
                                        >
                                            {p.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Model */}
                            <div>
                                <label className="block text-sm font-bold text-text-primary mb-2">
                                    Default Model Name
                                </label>
                                <input
                                    type="text"
                                    value={model}
                                    onChange={(e) => setModel(e.target.value)}
                                    placeholder="gpt-4o-mini"
                                    className="w-full px-4 py-3.5 bg-surface-bg rounded-xl text-text-primary font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary-600/30"
                                />
                                <div className="flex flex-wrap items-center gap-2 mt-2">
                                    <span className="text-xs text-text-muted">Popular:</span>
                                    {['gpt-4o-mini', 'gpt-4o', 'gpt-4-turbo', 'deepseek-chat', 'claude-3-5-sonnet'].map(m => (
                                        <button
                                            key={m}
                                            type="button"
                                            onClick={() => setModel(m)}
                                            className="px-2.5 py-1 bg-surface-bg hover:bg-gray-200 text-text-secondary text-xs rounded-lg border border-[#E5E4E1]"
                                        >
                                            {m}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                            >
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <SaveIcon />}
                                Save & Verify AI Configuration
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Tab 2: AI Blog Generator */}
            {activeTab === 'blog' && (
                <div className="space-y-8">
                    <div className="bg-white rounded-3xl border border-[#E5E4E1] p-8 shadow-sm">
                        <h2 className="text-xl font-extrabold text-text-primary mb-1">AI SEO Blog & Review Generator</h2>
                        <p className="text-xs text-text-muted mb-6">
                            Generates long-form 800+ word authority articles with FAQ Schema, Markdown headings, pros/cons, and automatic IndexNow push.
                        </p>

                        <div className="space-y-5">
                            <div>
                                <label className="block text-sm font-bold text-text-primary mb-2">Topic or Focus Question</label>
                                <input
                                    type="text"
                                    value={blogTopic}
                                    onChange={(e) => setBlogTopic(e.target.value)}
                                    placeholder="e.g. How often should you descale a kettle or coffee machine?"
                                    className="w-full px-4 py-3.5 bg-surface-bg rounded-xl text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary-600/30 font-medium"
                                />
                                <div className="flex flex-wrap items-center gap-2 mt-2">
                                    <span className="text-xs text-text-muted">Prompt Ideas:</span>
                                    {[
                                        'How often should you descale a kettle or coffee machine?',
                                        'Dishwasher cleaning tablets: how to use them and how often',
                                        'Garbage disposal cleaner tablets: a simple monthly routine',
                                    ].map(idea => (
                                        <button
                                            key={idea}
                                            type="button"
                                            onClick={() => setBlogTopic(idea)}
                                            className="text-xs text-primary-700 bg-primary-50 px-2.5 py-1 rounded-lg hover:bg-primary-100 text-left truncate max-w-xs"
                                        >
                                            {idea}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-text-primary mb-2">Target SEO Keywords</label>
                                    <input
                                        type="text"
                                        value={blogKeywords}
                                        onChange={(e) => setBlogKeywords(e.target.value)}
                                        className="w-full px-4 py-3.5 bg-surface-bg rounded-xl text-text-primary text-sm focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-text-primary mb-2">Writing Tone</label>
                                    <input
                                        type="text"
                                        value={blogTone}
                                        onChange={(e) => setBlogTone(e.target.value)}
                                        className="w-full px-4 py-3.5 bg-surface-bg rounded-xl text-text-primary text-sm focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-3 bg-surface-bg p-4 rounded-xl border border-[#E5E4E1]">
                                <input
                                    type="checkbox"
                                    id="autopublish"
                                    checked={blogAutoPublish}
                                    onChange={(e) => setBlogAutoPublish(e.target.checked)}
                                    className="w-4 h-4 text-primary-600 rounded"
                                />
                                <label htmlFor="autopublish" className="text-sm font-bold text-text-primary cursor-pointer">
                                    Automatically publish to live blog (`/blog`) and push to IndexNow instantly
                                </label>
                            </div>

                            <button
                                type="button"
                                onClick={handleGenerateBlog}
                                disabled={blogGenerating || !blogTopic.trim()}
                                className="w-full py-4 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                            >
                                {blogGenerating ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Generating Full SEO Article with AI...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-4 h-4" />
                                        Generate Full Article with AI
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Result Preview */}
                    {generatedBlog && (
                        <div className="bg-white rounded-3xl border border-emerald-200 p-8 shadow-lg space-y-6">
                            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                                <div className="inline-flex items-center gap-2 text-emerald-700 font-bold text-sm">
                                    <CheckCircle2 className="w-5 h-5" /> Article Generated Successfully!
                                </div>
                                {blogAutoPublish && (
                                    <a
                                        href={`/blog/${generatedBlog.slug}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-xs text-primary-600 font-bold underline"
                                    >
                                        View Live Article <ExternalLink className="w-3 h-3" />
                                    </a>
                                )}
                            </div>

                            <div>
                                <h3 className="text-2xl font-black text-text-primary">{generatedBlog.title}</h3>
                                <div className="text-xs text-text-muted mt-1 font-mono">Slug: /blog/{generatedBlog.slug}</div>
                            </div>

                            <div className="bg-surface-bg p-4 rounded-xl text-sm text-text-secondary font-medium italic">
                                &ldquo;{generatedBlog.excerpt}&rdquo;
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Markdown Content</span>
                                    <button
                                        type="button"
                                        onClick={() => copyToClipboard(generatedBlog.content, 'content')}
                                        className="text-xs font-bold text-primary-600 flex items-center gap-1"
                                    >
                                        {copiedField === 'content' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                        {copiedField === 'content' ? 'Copied' : 'Copy Content'}
                                    </button>
                                </div>
                                <pre className="p-4 bg-gray-900 text-gray-100 rounded-xl text-xs overflow-x-auto max-h-96 font-mono whitespace-pre-wrap">
                                    {generatedBlog.content}
                                </pre>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Tab 3: Product Copy Polisher */}
            {activeTab === 'product' && (
                <div className="space-y-8">
                    <div className="bg-white rounded-3xl border border-[#E5E4E1] p-8 shadow-sm space-y-6">
                        <div>
                            <h2 className="text-xl font-extrabold text-text-primary mb-1">AI CJ Product Copy Polisher</h2>
                            <p className="text-xs text-text-muted">
                                Transform raw supplier descriptions and factory specs into high-converting US retail copy.
                            </p>
                        </div>

                        {/* Select existing product */}
                        {shopProducts.length > 0 && (
                            <div>
                                <label className="block text-sm font-bold text-text-primary mb-2">
                                    Select from Shop Products (Auto-loads specs)
                                </label>
                                <select
                                    value={selectedProdId}
                                    onChange={(e) => {
                                        const id = e.target.value;
                                        setSelectedProdId(id);
                                        const found = shopProducts.find(p => p.id === id);
                                        if (found) {
                                            setRawProdName(found.name);
                                            setRawProdDesc(found.description || found.shortDescription || '');
                                        }
                                    }}
                                    className="w-full px-4 py-3.5 bg-surface-bg rounded-xl text-text-primary text-sm focus:outline-none"
                                >
                                    <option value="">-- Or paste raw text below --</option>
                                    {shopProducts.slice(0, 50).map(p => (
                                        <option key={p.id} value={p.id}>
                                            {p.name.slice(0, 50)} (${p.price})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-bold text-text-primary mb-2">Product Name</label>
                            <input
                                type="text"
                                value={rawProdName}
                                onChange={(e) => setRawProdName(e.target.value)}
                                placeholder="e.g. Smart Automatic Cat Toilet Self-cleaning Box"
                                className="w-full px-4 py-3.5 bg-surface-bg rounded-xl text-text-primary text-sm focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-text-primary mb-2">Raw Factory / Supplier Description</label>
                            <textarea
                                rows={5}
                                value={rawProdDesc}
                                onChange={(e) => setRawProdDesc(e.target.value)}
                                placeholder="Paste raw supplier description, features, and measurements here..."
                                className="w-full px-4 py-3.5 bg-surface-bg rounded-xl text-text-primary text-sm focus:outline-none"
                            />
                        </div>

                        <button
                            type="button"
                            onClick={handlePolishProduct}
                            disabled={prodPolishing || !rawProdName}
                            className="w-full py-4 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                        >
                            {prodPolishing ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Rewriting & Polishing with AI...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-4 h-4" />
                                    {selectedProdId ? 'Rewrite & Update Shop Product' : 'Generate US E-Commerce Copy'}
                                </>
                            )}
                        </button>
                    </div>

                    {polishedProd && (
                        <div className="bg-white rounded-3xl border border-emerald-200 p-8 shadow-lg space-y-6">
                            <div className="inline-flex items-center gap-2 text-emerald-700 font-bold text-sm">
                                <CheckCircle2 className="w-5 h-5" /> Product Copy Polished Successfully!
                            </div>

                            <div>
                                <span className="text-xs font-bold text-text-muted uppercase">Polished Title:</span>
                                <h3 className="text-xl font-extrabold text-text-primary mt-0.5">{polishedProd.title}</h3>
                            </div>

                            <div>
                                <span className="text-xs font-bold text-text-muted uppercase">Short Hook:</span>
                                <p className="text-sm text-text-secondary mt-0.5">{polishedProd.shortDescription}</p>
                            </div>

                            <div>
                                <span className="text-xs font-bold text-text-muted uppercase">Key Bullet Highlights:</span>
                                <ul className="mt-1 space-y-1 text-sm text-text-secondary list-disc list-inside">
                                    {polishedProd.highlights?.map((h: string, idx: number) => (
                                        <li key={idx}>{h}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function SaveIcon() {
    return <Sparkles className="w-4 h-4" />;
}
