'use client';

import React, { useState, useEffect } from 'react';
import {
    Bot, Send, AlertCircle, Database, CheckCircle2, Clock,
    Sparkles, Key, Check, Copy, RefreshCw, ExternalLink,
    Server, Terminal, Shield, Play, Loader2, Code
} from 'lucide-react';

export default function OpenClawTester() {
    const [mainTab, setMainTab] = useState<'mcp' | 'health' | 'rest' | 'config'>('mcp');

    // Health Checks
    const [healthStatus, setHealthStatus] = useState<Record<string, { ok: boolean; status?: number; latencyMs?: number; error?: string }>>({});
    const [checkingHealth, setCheckingHealth] = useState(false);

    // MCP Test State
    const [selectedMcpTool, setSelectedMcpTool] = useState('autolitter_get_store_metrics');
    const [mcpParams, setMcpParams] = useState('{}');
    const [mcpRunning, setMcpRunning] = useState(false);
    const [mcpResponse, setMcpResponse] = useState<any>(null);

    // REST Simulator State
    const [payload, setPayload] = useState('');
    const [endpoint, setEndpoint] = useState('/api/admin/blogs');
    const [method, setMethod] = useState('POST');
    const [restResponse, setRestResponse] = useState<any>(null);
    const [restLoading, setRestLoading] = useState(false);
    const [activeRestTab, setActiveRestTab] = useState<'blogs' | 'products' | 'social'>('blogs');

    const [copiedField, setCopiedField] = useState<string | null>(null);

    const getToken = () => sessionStorage.getItem('admin-auth') || '';

    const MCP_TOOLS = [
        {
            name: 'autolitter_get_store_metrics',
            label: '1. Store Metrics (大盘数据)',
            desc: 'Get real-time sales, unfulfilled orders, and active catalog count',
            defaultArgs: '{}',
        },
        {
            name: 'autolitter_list_orders',
            label: '2. List Orders (查询订单)',
            desc: 'Query orders filtered by status (UNFULFILLED, PAID, ALL)',
            defaultArgs: JSON.stringify({ status: 'UNFULFILLED' }, null, 2),
        },
        {
            name: 'autolitter_maintain_300_products',
            label: '3. Maintain 300 Products (自动巡检与补足300款)',
            desc: 'Audit stock, mark discontinued items, and auto-supplement 300 US products',
            defaultArgs: JSON.stringify({ targetCount: 300 }, null, 2),
        },
        {
            name: 'autolitter_source_cj_orders',
            label: '4. Source CJ Order (一键代发采购)',
            desc: 'Place automated dropshipping purchase order with CJ Dropshipping',
            defaultArgs: JSON.stringify({ orderId: 'ENTER_ORDER_ID_HERE' }, null, 2),
        },
        {
            name: 'autolitter_publish_seo_article',
            label: '5. Publish SEO Article (一键生成并发布博客)',
            desc: 'Generate long-form SEO article, add FAQ Schema, and trigger IndexNow',
            defaultArgs: JSON.stringify({
                topic: 'How Often Should You Descale a Kettle or Coffee Machine?',
                keywords: 'kettle descaler, coffee machine cleaning tablets, descaling',
                autoPublish: true,
            }, null, 2),
        },
        {
            name: 'autolitter_push_indexnow',
            label: '6. Push IndexNow (搜索引擎秒级推送)',
            desc: 'Push URL to Bing, Yandex, and IndexNow engines',
            defaultArgs: JSON.stringify({ url: '/shop' }, null, 2),
        },
    ];

    const restTemplates = {
        blogs: {
            endpoint: '/api/admin/blogs',
            method: 'POST',
            payload: JSON.stringify({
                title: "A Simple Monthly Appliance Cleaning Routine",
                slug: "appliance-cleaning-routine-" + Date.now(),
                content: "## Why Appliance Care Matters\n\nA short monthly routine keeps dishwashers, washing machines and coffee machines running clean...",
                excerpt: "A practical monthly routine for keeping the appliances you use every day clean and fresh.",
                coverImage: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba",
                tags: ["Appliance Care", "How To", "Home Care"],
                metadata: {
                    seoTitle: "Monthly Appliance Cleaning Routine",
                    seoDescription: "How to clean a dishwasher, washing machine, coffee machine and garbage disposal in one simple monthly routine."
                }
            }, null, 2)
        },
        products: {
            endpoint: '/api/admin/products',
            method: 'POST',
            payload: JSON.stringify({
                name: "Sample Cleaning Tablet Pack",
                slug: "sample-cleaning-tablet-pack-" + Date.now(),
                price: 14.99,
                category: "Appliance Care",
                description: "Dummy product used by the OpenClaw integration test.",
                images: [],
            }, null, 2)
        },
        social: {
            endpoint: '/api/admin/social/publish',
            method: 'POST',
            payload: JSON.stringify({
                platform: "pinterest",
                content: "A simple monthly routine keeps dishwashers, washing machines and coffee machines running clean. #homecare #appliancecare #cleaningtips",
                mediaUrl: "https://images.unsplash.com/photo-1543852786-1cf6624b9987",
                link: "https://alit.togomol.com/blog/example-ai",
                boardId: "your-board-id"
            }, null, 2)
        }
    };

    useEffect(() => {
        runHealthCheck();
        setPayload(restTemplates.blogs.payload);
    }, []);

    async function runHealthCheck() {
        setCheckingHealth(true);
        const endpoints = [
            { id: 'manifest', name: 'OpenClaw Manifest (/.well-known/openclaw.json)', url: '/.well-known/openclaw.json', method: 'GET', auth: false },
            { id: 'mcp', name: 'Native HTTP MCP Server (/api/mcp)', url: '/api/mcp', method: 'GET', auth: false },
            { id: 'skill', name: 'Hosted Autonomous Skill (/openclaw/skill.md)', url: '/openclaw/skill.md', method: 'GET', auth: false },
            { id: 'openapi', name: 'OpenAPI 3.0 Spec (/openclaw/openapi.json)', url: '/openclaw/openapi.json', method: 'GET', auth: false },
            { id: 'mcpRpc', name: 'MCP JSON-RPC tools/list (/api/mcp)', url: '/api/mcp', method: 'POST', auth: true, body: { jsonrpc: '2.0', id: 1, method: 'tools/list' } },
        ];

        const results: Record<string, any> = {};
        for (const ep of endpoints) {
            const start = Date.now();
            try {
                const headers: Record<string, string> = { 'Content-Type': 'application/json' };
                if (ep.auth) headers['Authorization'] = `Bearer ${getToken()}`;

                const res = await fetch(ep.url, {
                    method: ep.method,
                    headers,
                    body: ep.body ? JSON.stringify(ep.body) : undefined,
                });
                const latency = Date.now() - start;
                results[ep.id] = { ok: res.ok, status: res.status, latencyMs: latency };
            } catch (err: any) {
                results[ep.id] = { ok: false, error: err.message, latencyMs: Date.now() - start };
            }
        }
        setHealthStatus(results);
        setCheckingHealth(false);
    }

    async function executeMcpTool() {
        setMcpRunning(true);
        setMcpResponse(null);

        let parsedArgs = {};
        try {
            if (mcpParams.trim()) parsedArgs = JSON.parse(mcpParams);
        } catch {
            alert('Invalid JSON in arguments!');
            setMcpRunning(false);
            return;
        }

        const start = Date.now();
        try {
            const res = await fetch('/api/mcp', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${getToken()}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    jsonrpc: '2.0',
                    id: Date.now(),
                    method: 'tools/call',
                    params: {
                        name: selectedMcpTool,
                        arguments: parsedArgs,
                    },
                }),
            });
            const data = await res.json();
            const latency = Date.now() - start;

            setMcpResponse({
                status: res.status,
                ok: res.ok && !data.error,
                latencyMs: latency,
                data: data.result || data.error || data,
            });
        } catch (err: any) {
            setMcpResponse({
                status: 500,
                ok: false,
                latencyMs: Date.now() - start,
                data: { error: err.message },
            });
        } finally {
            setMcpRunning(false);
        }
    }

    const runRestSimulation = async () => {
        setRestLoading(true);
        setRestResponse(null);

        try {
            const start = Date.now();
            const res = await fetch(endpoint, {
                method,
                headers: {
                    'Authorization': `Bearer ${getToken()}`,
                    'Content-Type': 'application/json',
                },
                body: method !== 'GET' ? payload : undefined,
            });
            const data = await res.json().catch(() => ({ raw: "Empty or invalid JSON body returned" }));
            const duration = Date.now() - start;

            setRestResponse({
                status: res.status,
                ok: res.ok,
                durationMs: duration,
                data: data,
            });
        } catch (e: any) {
            setRestResponse({
                status: 500,
                ok: false,
                data: { error: e.message },
            });
        } finally {
            setRestLoading(false);
        }
    };

    const copyText = (txt: string, field: string) => {
        navigator.clipboard.writeText(txt);
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
    };

    const openclawJsonConfig = JSON.stringify({
        "mcpServers": {
            "autolitterbox": {
                "url": "https://alit.togomol.com/api/mcp",
                "headers": {
                    "Authorization": "Bearer " + (getToken() || "")
                }
            }
        }
    }, null, 2);

    return (
        <div className="max-w-6xl mx-auto space-y-8 font-sans">
            {/* Header */}
            <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
                    <Bot className="w-3.5 h-3.5 text-indigo-600" /> OpenClaw Autopilot & MCP Hub
                </div>
                <h1 className="text-3xl font-extrabold text-text-primary">OpenClaw Integration & MCP Tester</h1>
                <p className="text-text-secondary text-sm mt-1">
                    Manage OpenClaw auto-discovery endpoints, test native HTTP MCP tools, and verify scheduled operations for <code className="bg-surface-bg px-1.5 py-0.5 rounded font-mono text-indigo-700">https://alit.togomol.com</code>.
                </p>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E4E1] pb-3">
                {[
                    { id: 'mcp', label: '⚡ MCP Tool Simulator (7 Tools)', icon: <Server className="w-4 h-4" /> },
                    { id: 'health', label: '🔍 Auto-Discovery Health Check', icon: <CheckCircle2 className="w-4 h-4" /> },
                    { id: 'config', label: '⚙️ OpenClaw JSON Config', icon: <Code className="w-4 h-4" /> },
                    { id: 'rest', label: '🧪 Legacy REST API Tester', icon: <Terminal className="w-4 h-4" /> },
                ].map(t => (
                    <button
                        key={t.id}
                        type="button"
                        onClick={() => setMainTab(t.id as any)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                            mainTab === t.id
                                ? 'bg-primary-600 text-white shadow-sm'
                                : 'bg-white text-text-secondary hover:text-text-primary hover:bg-surface-bg border border-[#E5E4E1]'
                        }`}
                    >
                        {t.icon}
                        {t.label}
                    </button>
                ))}
            </div>

            {/* TAB 1: MCP Tool Simulator */}
            {mainTab === 'mcp' && (
                <div className="space-y-8">
                    <div className="bg-white rounded-3xl border border-[#E5E4E1] p-6 sm:p-8 shadow-sm space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <h2 className="text-xl font-extrabold text-text-primary">Native HTTP MCP Tool Tester</h2>
                                <p className="text-xs text-text-muted mt-0.5">
                                    Simulate OpenClaw JSON-RPC calls against <code className="text-indigo-600 font-bold">https://alit.togomol.com/api/mcp</code>
                                </p>
                            </div>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-200">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live HTTP MCP 2024-11-05
                            </span>
                        </div>

                        {/* Tool Selector Grid */}
                        <div>
                            <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-3">
                                Select MCP Tool to Test
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {MCP_TOOLS.map(tool => (
                                    <button
                                        key={tool.name}
                                        type="button"
                                        onClick={() => {
                                            setSelectedMcpTool(tool.name);
                                            setMcpParams(tool.defaultArgs);
                                            setMcpResponse(null);
                                        }}
                                        className={`p-4 rounded-2xl border text-left transition-all ${
                                            selectedMcpTool === tool.name
                                                ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/20'
                                                : 'border-[#E5E4E1] hover:border-gray-400 bg-surface-bg'
                                        }`}
                                    >
                                        <div className="font-bold text-text-primary text-xs truncate">{tool.label}</div>
                                        <div className="text-[11px] text-text-muted mt-1 line-clamp-2">{tool.desc}</div>
                                        <div className="text-[10px] text-indigo-700 font-mono mt-2 truncate">tool: {tool.name}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Arguments Input */}
                        <div>
                            <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">
                                Tool Arguments (JSON Payload)
                            </label>
                            <textarea
                                rows={4}
                                value={mcpParams}
                                onChange={(e) => setMcpParams(e.target.value)}
                                className="w-full p-4 bg-gray-900 text-emerald-400 font-mono text-xs rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-600/50"
                            />
                        </div>

                        {/* Execute Button */}
                        <button
                            type="button"
                            onClick={executeMcpTool}
                            disabled={mcpRunning}
                            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                        >
                            {mcpRunning ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Executing MCP Tool ({selectedMcpTool})...
                                </>
                            ) : (
                                <>
                                    <Play className="w-4 h-4 fill-white" />
                                    Execute MCP Tool Call
                                </>
                            )}
                        </button>
                    </div>

                    {/* Result Output */}
                    {mcpResponse && (
                        <div className={`bg-white rounded-3xl border p-6 sm:p-8 shadow-md space-y-4 ${
                            mcpResponse.ok ? 'border-emerald-200' : 'border-red-200'
                        }`}>
                            <div className="flex items-center justify-between border-b pb-3">
                                <div className="flex items-center gap-2">
                                    {mcpResponse.ok ? (
                                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                    ) : (
                                        <AlertCircle className="w-5 h-5 text-red-600" />
                                    )}
                                    <span className="font-bold text-sm text-text-primary">
                                        MCP Response ({mcpResponse.latencyMs}ms)
                                    </span>
                                </div>
                                <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-md ${
                                    mcpResponse.ok ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                                }`}>
                                    Status: {mcpResponse.status}
                                </span>
                            </div>

                            <pre className="p-4 bg-gray-900 text-gray-100 rounded-xl text-xs overflow-x-auto max-h-96 font-mono whitespace-pre-wrap">
                                {JSON.stringify(mcpResponse.data, null, 2)}
                            </pre>
                        </div>
                    )}
                </div>
            )}

            {/* TAB 2: Health Check */}
            {mainTab === 'health' && (
                <div className="space-y-6">
                    <div className="bg-white rounded-3xl border border-[#E5E4E1] p-6 sm:p-8 shadow-sm space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-extrabold text-text-primary">Auto-Discovery Health & Endpoints</h2>
                                <p className="text-xs text-text-muted mt-0.5">
                                    Verify all public manifest files and MCP JSON-RPC routes deployed on Ubuntu.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={runHealthCheck}
                                disabled={checkingHealth}
                                className="px-4 py-2 bg-surface-bg hover:bg-gray-200 text-text-primary text-xs font-bold rounded-xl border border-[#E5E4E1] transition-all flex items-center gap-2"
                            >
                                <RefreshCw className={`w-3.5 h-3.5 ${checkingHealth ? 'animate-spin' : ''}`} />
                                Re-test All Endpoints
                            </button>
                        </div>

                        <div className="space-y-3">
                            {[
                                { id: 'manifest', name: 'Universal Manifest', url: 'https://alit.togomol.com/.well-known/openclaw.json', desc: 'Auto-discovery entry for OpenClaw' },
                                { id: 'mcp', name: 'Native HTTP MCP Server', url: 'https://alit.togomol.com/api/mcp', desc: 'JSON-RPC 2.0 tool execution endpoint' },
                                { id: 'skill', name: 'Hosted Autopilot Skill', url: 'https://alit.togomol.com/openclaw/skill.md', desc: 'Online SOP markdown for OpenClaw' },
                                { id: 'openapi', name: 'OpenAPI 3.0 Spec', url: 'https://alit.togomol.com/openclaw/openapi.json', desc: 'Standard REST API schema' },
                                { id: 'mcpRpc', name: 'Authenticated Tool Discovery', url: 'POST /api/mcp (tools/list)', desc: 'Validates Bearer token & tool metadata' },
                            ].map(item => {
                                const st = healthStatus[item.id];
                                return (
                                    <div key={item.id} className="p-4 rounded-2xl bg-surface-bg border border-[#E5E4E1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div className="space-y-0.5">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-text-primary text-sm">{item.name}</span>
                                                <a
                                                    href={item.url.startsWith('http') ? item.url : undefined}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-xs text-indigo-600 hover:underline flex items-center gap-0.5"
                                                >
                                                    <ExternalLink className="w-3 h-3" />
                                                </a>
                                            </div>
                                            <div className="text-xs text-text-muted font-mono">{item.url}</div>
                                            <div className="text-[11px] text-text-secondary">{item.desc}</div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            {st ? (
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-mono text-text-muted">{st.latencyMs}ms</span>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${
                                                        st.ok ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                                                    }`}>
                                                        {st.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                                                        {st.ok ? 'Healthy (200 OK)' : `Error (${st.status || 'Failed'})`}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-xs text-text-muted">Testing...</span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 3: OpenClaw JSON Config */}
            {mainTab === 'config' && (
                <div className="space-y-6">
                    <div className="bg-white rounded-3xl border border-[#E5E4E1] p-6 sm:p-8 shadow-sm space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-extrabold text-text-primary">OpenClaw One-Click Configuration</h2>
                                <p className="text-xs text-text-muted mt-0.5">
                                    Copy this JSON directly into your OpenClaw or Claude Desktop config.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => copyText(openclawJsonConfig, 'config')}
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2"
                            >
                                {copiedField === 'config' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                {copiedField === 'config' ? 'Copied to Clipboard!' : 'Copy JSON Config'}
                            </button>
                        </div>

                        <pre className="p-5 bg-gray-900 text-emerald-400 font-mono text-xs rounded-2xl overflow-x-auto whitespace-pre-wrap">
                            {openclawJsonConfig}
                        </pre>

                        {/* OpenClaw CLI Skills Install */}
                        <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200/80 space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="font-extrabold text-sm text-purple-950 flex items-center gap-2">
                                    <span>📦</span> OpenClaw CLI Skill Installation (Official Syntax)
                                </div>
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-purple-200 text-purple-900 rounded-md">
                                    openclaw skills install
                                </span>
                            </div>
                            <p className="text-xs text-purple-800">
                                OpenClaw CLI installs skills from a <strong>local directory</strong> or <strong>Git repository</strong>:
                            </p>
                            
                            {/* Option 1: Local path */}
                            <div className="space-y-1">
                                <span className="text-[11px] font-bold text-purple-900">Option A: Local Directory (in project root or server):</span>
                                <div className="flex items-center justify-between p-3 bg-gray-900 text-emerald-400 rounded-xl font-mono text-xs">
                                    <code>openclaw skills install ./skills/ecommerce-autopilot</code>
                                    <button
                                        type="button"
                                        onClick={() => copyText('openclaw skills install ./skills/ecommerce-autopilot', 'openclaw_local')}
                                        className="ml-3 px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-[11px] font-sans font-bold flex items-center gap-1 shrink-0"
                                    >
                                        {copiedField === 'openclaw_local' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                        {copiedField === 'openclaw_local' ? 'Copied' : 'Copy'}
                                    </button>
                                </div>
                            </div>

                            {/* Option 2: Git repository */}
                            <div className="space-y-1">
                                <span className="text-[11px] font-bold text-purple-900">Option B: Remote Git Repository (from any machine):</span>
                                <div className="flex items-center justify-between p-3 bg-gray-900 text-emerald-400 rounded-xl font-mono text-xs">
                                    <code>openclaw skills install git:jasonyy2018/auto-litter-box-affiliate</code>
                                    <button
                                        type="button"
                                        onClick={() => copyText('openclaw skills install git:jasonyy2018/auto-litter-box-affiliate', 'openclaw_git')}
                                        className="ml-3 px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-[11px] font-sans font-bold flex items-center gap-1 shrink-0"
                                    >
                                        {copiedField === 'openclaw_git' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                        {copiedField === 'openclaw_git' ? 'Copied' : 'Copy'}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 text-xs text-indigo-950 space-y-2">
                            <div className="font-bold flex items-center gap-1.5">
                                <Sparkles className="w-4 h-4 text-indigo-600" />
                                How OpenClaw & ClawHub Auto-Discover This Store:
                            </div>
                            <p>
                                1. ClawHub reads <code className="font-bold font-mono">https://alit.togomol.com/clawhub.json</code> and <code className="font-bold font-mono">/.well-known/openclaw.json</code>.<br />
                                2. It automatically sets up the native HTTP MCP endpoint (<code className="font-bold font-mono">https://alit.togomol.com/api/mcp</code>).<br />
                                3. It imports the SOP from <code className="font-bold font-mono">https://alit.togomol.com/openclaw/skill.md</code> to start scheduled operations.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 4: Legacy REST API Simulator */}
            {mainTab === 'rest' && (
                <div className="space-y-6">
                    <div className="bg-white rounded-3xl border border-[#E5E4E1] p-6 sm:p-8 shadow-sm space-y-6">
                        <div>
                            <h2 className="text-xl font-extrabold text-text-primary">REST API Payload Simulator</h2>
                            <p className="text-xs text-text-muted mt-0.5">Test raw HTTP endpoints directly against the backend.</p>
                        </div>

                        <div className="flex gap-2 border-b border-gray-100 pb-3">
                            {(['blogs', 'products', 'social'] as const).map(tab => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => {
                                        setActiveRestTab(tab);
                                        setEndpoint(restTemplates[tab].endpoint);
                                        setMethod(restTemplates[tab].method);
                                        setPayload(restTemplates[tab].payload);
                                    }}
                                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                                        activeRestTab === tab ? 'bg-primary-600 text-white' : 'bg-surface-bg text-text-secondary'
                                    }`}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        <div className="space-y-4">
                            <div className="flex gap-2">
                                <span className="px-3 py-2 bg-gray-100 rounded-xl text-xs font-mono font-bold">{method}</span>
                                <input
                                    type="text"
                                    value={endpoint}
                                    onChange={(e) => setEndpoint(e.target.value)}
                                    className="flex-1 px-4 py-2 bg-surface-bg rounded-xl text-xs font-mono text-text-primary"
                                />
                            </div>

                            <textarea
                                rows={6}
                                value={payload}
                                onChange={(e) => setPayload(e.target.value)}
                                className="w-full p-4 bg-gray-900 text-emerald-400 font-mono text-xs rounded-2xl"
                            />

                            <button
                                type="button"
                                onClick={runRestSimulation}
                                disabled={restLoading}
                                className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs rounded-xl"
                            >
                                {restLoading ? 'Sending...' : 'Send REST Request'}
                            </button>
                        </div>
                    </div>

                    {restResponse && (
                        <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm">
                            <pre className="p-4 bg-gray-900 text-gray-100 rounded-xl text-xs font-mono whitespace-pre-wrap">
                                {JSON.stringify(restResponse, null, 2)}
                            </pre>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
