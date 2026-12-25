'use client';

import React, { useState, useEffect } from 'react';
import {
    Bot, Settings, Sparkles, MessageSquare, Save, Play,
    RotateCcw, Trash2, Plus, CheckCircle2, ShieldAlert,
    Clock, RefreshCw, Send, HelpCircle, Eye, Sliders
} from 'lucide-react';
import type { AiCustomerServiceConfig, AiChatLog } from '@/lib/aiCustomerService';

export default function AdminAiCustomerServicePage() {
    const [activeTab, setActiveTab] = useState<'persona' | 'prompts' | 'playground' | 'logs'>('persona');
    const [config, setConfig] = useState<AiCustomerServiceConfig | null>(null);
    const [logs, setLogs] = useState<AiChatLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [savedToast, setSavedToast] = useState(false);
    const [newPromptText, setNewPromptText] = useState('');

    // Playground state
    const [simQuery, setSimQuery] = useState('');
    const [simMessages, setSimMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
    const [simLoading, setSimLoading] = useState(false);

    // Logs filter
    const [searchLog, setSearchLog] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        setLoading(true);
        try {
            const [cfgRes, logRes] = await Promise.all([
                fetch('/api/admin/ai-service'),
                fetch('/api/admin/ai-service/logs'),
            ]);
            const cfgData = await cfgRes.json();
            const logData = await logRes.json();

            if (cfgData.success) setConfig(cfgData.data);
            if (logData.success) setLogs(logData.data);
        } catch (e) {
            console.error('Failed to load AI config:', e);
        } finally {
            setLoading(false);
        }
    }

    async function handleSaveConfig() {
        if (!config) return;
        setSaving(true);
        try {
            const res = await fetch('/api/admin/ai-service', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config),
            });
            const data = await res.json();
            if (data.success) {
                setConfig(data.data);
                setSavedToast(true);
                setTimeout(() => setSavedToast(false), 3000);
            }
        } catch (e) {
            console.error('Failed to save config:', e);
        } finally {
            setSaving(false);
        }
    }

    function addSuggestedPrompt() {
        if (!newPromptText.trim() || !config) return;
        setConfig({
            ...config,
            suggestedQuestions: [...config.suggestedQuestions, newPromptText.trim()],
        });
        setNewPromptText('');
    }

    function removeSuggestedPrompt(index: number) {
        if (!config) return;
        const updated = [...config.suggestedQuestions];
        updated.splice(index, 1);
        setConfig({ ...config, suggestedQuestions: updated });
    }

    async function clearAllLogs() {
        if (!confirm('Are you sure you want to clear all conversation logs?')) return;
        try {
            await fetch('/api/admin/ai-service/logs', { method: 'DELETE' });
            setLogs([]);
        } catch (e) {
            console.error('Failed to clear logs:', e);
        }
    }

    // Playground tester
    async function runPlaygroundChat() {
        if (!simQuery.trim() || simLoading) return;
        const q = simQuery.trim();
        const userMsg = { role: 'user' as const, content: q };
        setSimMessages(prev => [...prev, userMsg]);
        setSimQuery('');
        setSimLoading(true);

        try {
            const res = await fetch('/api/ai-chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: q,
                    history: simMessages.slice(-5),
                    sessionId: 'admin-simulator',
                }),
            });
            const data = await res.json();
            if (data.success && data.data) {
                setSimMessages(prev => [...prev, { role: 'assistant', content: data.data.response }]);
            } else {
                setSimMessages(prev => [...prev, { role: 'assistant', content: `Error: ${data.error || 'Unknown error'}` }]);
            }
        } catch (err: any) {
            setSimMessages(prev => [...prev, { role: 'assistant', content: `Network error: ${err.message}` }]);
        } finally {
            setSimLoading(false);
        }
    }

    const filteredLogs = logs.filter(l =>
        l.userMessage.toLowerCase().includes(searchLog.toLowerCase()) ||
        l.botResponse.toLowerCase().includes(searchLog.toLowerCase())
    );

    if (loading || !config) {
        return (
            <div className="p-8 flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8 font-sans pb-16">
            {/* Top Control Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#E5E4E1] shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary-700 to-primary-500 flex items-center justify-center text-2xl text-white shadow-md">
                        {config.avatarEmoji || '🐱'}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-extrabold text-text-primary">AI Customer Service Concierge</h1>
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${config.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                                {config.enabled ? '🟢 Live on Storefront' : '🔴 Disabled'}
                            </span>
                        </div>
                        <p className="text-xs text-text-muted mt-0.5">
                            Manage persona, system prompts, product knowledge grounding, and live chat logs.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setConfig({ ...config, enabled: !config.enabled })}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                            config.enabled
                                ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        }`}
                    >
                        {config.enabled ? 'Disable Widget' : 'Enable Widget'}
                    </button>
                    <button
                        type="button"
                        onClick={handleSaveConfig}
                        disabled={saving}
                        className="px-6 py-2.5 bg-primary-600 hover:bg-primary-500 text-white font-extrabold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                        <Save className="w-4 h-4" />
                        <span>{saving ? 'Saving...' : 'Save Configuration'}</span>
                    </button>
                </div>
            </div>

            {savedToast && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl flex items-center gap-2 text-sm font-bold animate-fade-in shadow-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>AI Customer Service configuration saved and synced across all storefront sessions!</span>
                </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-[#E5E4E1] pb-1">
                {[
                    { id: 'persona', label: '🤖 Bot Persona & Prompt', icon: <Bot className="w-4 h-4" /> },
                    { id: 'prompts', label: '💡 Quick Suggested Prompts', icon: <Sparkles className="w-4 h-4" /> },
                    { id: 'playground', label: '🧪 Live Simulator Test', icon: <Play className="w-4 h-4" /> },
                    { id: 'logs', label: `📜 Conversation Logs (${logs.length})`, icon: <MessageSquare className="w-4 h-4" /> },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
                            activeTab === tab.id
                                ? 'bg-white text-primary-700 shadow-sm border border-[#E5E4E1]'
                                : 'text-text-secondary hover:text-text-primary hover:bg-white/50'
                        }`}
                    >
                        {tab.icon}
                        <span>{tab.label}</span>
                    </button>
                ))}
            </div>

            {/* TAB 1: Persona & System Prompt */}
            {activeTab === 'persona' && (
                <div className="grid lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        {/* Bot Name & Emoji */}
                        <div className="bg-white p-6 rounded-3xl border border-[#E5E4E1] space-y-4 shadow-sm">
                            <h3 className="font-extrabold text-base text-text-primary">Identity &amp; Appearance</h3>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">
                                        Bot Name
                                    </label>
                                    <input
                                        type="text"
                                        value={config.botName}
                                        onChange={(e) => setConfig({ ...config, botName: e.target.value })}
                                        className="w-full px-4 py-3 bg-surface-bg rounded-xl border border-[#E5E4E1] text-xs font-bold text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-600/30"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">
                                        Avatar Emoji
                                    </label>
                                    <input
                                        type="text"
                                        value={config.avatarEmoji}
                                        onChange={(e) => setConfig({ ...config, avatarEmoji: e.target.value })}
                                        className="w-full px-4 py-3 bg-surface-bg rounded-xl border border-[#E5E4E1] text-xs font-bold text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-600/30"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">
                                    Welcome Greeting Message (First message seen by customer)
                                </label>
                                <textarea
                                    rows={3}
                                    value={config.welcomeGreeting}
                                    onChange={(e) => setConfig({ ...config, welcomeGreeting: e.target.value })}
                                    className="w-full p-4 bg-surface-bg rounded-xl border border-[#E5E4E1] text-xs font-medium text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-600/30 leading-relaxed"
                                />
                            </div>
                        </div>

                        {/* System Prompt */}
                        <div className="bg-white p-6 rounded-3xl border border-[#E5E4E1] space-y-4 shadow-sm">
                            <div className="flex items-center justify-between">
                                <h3 className="font-extrabold text-base text-text-primary">System Persona &amp; Sales Grounding</h3>
                                <span className="text-[11px] text-text-muted font-mono">{config.systemPrompt.length} chars</span>
                            </div>
                            <p className="text-xs text-text-muted">
                                Defines tone and how the assistant talks about products. Live shipping thresholds, return window and active coupons are appended automatically from Site Settings.
                            </p>
                            <textarea
                                rows={10}
                                value={config.systemPrompt}
                                onChange={(e) => setConfig({ ...config, systemPrompt: e.target.value })}
                                className="w-full p-4 bg-surface-bg rounded-xl border border-[#E5E4E1] text-xs font-mono text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-600/30 leading-relaxed"
                            />
                        </div>
                    </div>

                    {/* Right Column: Settings & Knowledge Base */}
                    <div className="space-y-6">
                        {/* Temperature & Hyperparameters */}
                        <div className="bg-white p-6 rounded-3xl border border-[#E5E4E1] space-y-4 shadow-sm">
                            <h3 className="font-extrabold text-base text-text-primary flex items-center gap-2">
                                <Sliders className="w-4 h-4 text-primary-600" />
                                Model Parameters
                            </h3>
                            <div>
                                <div className="flex items-center justify-between text-xs font-bold text-text-muted mb-2">
                                    <span>Response Temperature (Creativity)</span>
                                    <span className="font-mono text-primary-600">{config.temperature}</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.05"
                                    value={config.temperature}
                                    onChange={(e) => setConfig({ ...config, temperature: parseFloat(e.target.value) })}
                                    className="w-full accent-primary-600 cursor-pointer"
                                />
                                <div className="flex justify-between text-[10px] text-text-muted mt-1">
                                    <span>Precise &amp; Strict (0.0)</span>
                                    <span>Creative (1.0)</span>
                                </div>
                            </div>
                        </div>

                        {/* Knowledge Base Additional Notes */}
                        <div className="bg-white p-6 rounded-3xl border border-[#E5E4E1] space-y-4 shadow-sm">
                            <h3 className="font-extrabold text-base text-text-primary">Knowledge Base Notes</h3>
                            <p className="text-xs text-text-muted">
                                Add daily notes (e.g. holiday shipping cutoffs, temporary inventory alerts, specific cat breed recommendations).
                            </p>
                            <textarea
                                rows={6}
                                value={config.knowledgeBaseNotes || ''}
                                onChange={(e) => setConfig({ ...config, knowledgeBaseNotes: e.target.value })}
                                placeholder="e.g. Orders placed before 2 PM EST ship same-day from US warehouse..."
                                className="w-full p-4 bg-surface-bg rounded-xl border border-[#E5E4E1] text-xs font-medium text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-600/30 leading-relaxed"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: Suggested Quick Prompts */}
            {activeTab === 'prompts' && (
                <div className="bg-white p-8 rounded-3xl border border-[#E5E4E1] space-y-6 shadow-sm">
                    <div>
                        <h3 className="text-lg font-extrabold text-text-primary">Quick Starter Questions</h3>
                        <p className="text-xs text-text-muted mt-1">
                            These clickable prompt pills appear at the bottom of the chat drawer to guide visitors into starting a conversation.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <input
                            type="text"
                            value={newPromptText}
                            onChange={(e) => setNewPromptText(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && addSuggestedPrompt()}
                            placeholder="e.g. 🐱 How often do I change the litter?"
                            className="flex-1 px-4 py-3 bg-surface-bg rounded-xl border border-[#E5E4E1] text-xs font-medium text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-600/30"
                        />
                        <button
                            type="button"
                            onClick={addSuggestedPrompt}
                            className="px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-2"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Add Question</span>
                        </button>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-gray-100">
                        {config.suggestedQuestions.map((q, idx) => (
                            <div key={idx} className="flex items-center justify-between p-4 bg-surface-bg rounded-2xl border border-[#E5E4E1]">
                                <span className="text-xs font-bold text-text-primary">{q}</span>
                                <button
                                    type="button"
                                    onClick={() => removeSuggestedPrompt(idx)}
                                    className="text-red-500 hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* TAB 3: Live Simulator Test */}
            {activeTab === 'playground' && (
                <div className="bg-white p-8 rounded-3xl border border-[#E5E4E1] space-y-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-extrabold text-text-primary">Live Concierge Simulator</h3>
                            <p className="text-xs text-text-muted mt-1">
                                Test questions in real-time to verify how the bot responds using your configured system prompt and store knowledge.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setSimMessages([])}
                            className="px-3.5 py-1.5 bg-surface-bg hover:bg-gray-100 text-text-secondary text-xs font-bold rounded-xl border border-[#E5E4E1] flex items-center gap-1.5"
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Clear Conversation</span>
                        </button>
                    </div>

                    {/* Chat Window */}
                    <div className="h-[400px] overflow-y-auto p-4 bg-surface-bg rounded-2xl border border-[#E5E4E1] space-y-4">
                        {simMessages.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center text-text-muted">
                                <Bot className="w-12 h-12 text-primary-600 mb-2 opacity-50" />
                                <p className="text-xs font-bold">Type a customer query below to simulate a live chat.</p>
                            </div>
                        ) : (
                            simMessages.map((m, i) => (
                                <div
                                    key={i}
                                    className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                                >
                                    <div
                                        className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                                            m.role === 'user'
                                                ? 'bg-primary-600 text-white font-medium'
                                                : 'bg-white text-text-primary border border-[#E5E4E1] font-medium whitespace-pre-line shadow-2xs'
                                        }`}
                                    >
                                        {m.content}
                                    </div>
                                    <span className="text-[10px] text-text-muted mt-1 px-1 capitalize">{m.role}</span>
                                </div>
                            ))
                        )}
                        {simLoading && (
                            <div className="p-3 bg-white border border-[#E5E4E1] rounded-2xl text-xs text-text-muted animate-pulse">
                                Luna is generating response with grounding...
                            </div>
                        )}
                    </div>

                    {/* Input */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            runPlaygroundChat();
                        }}
                        className="flex items-center gap-3"
                    >
                        <input
                            type="text"
                            value={simQuery}
                            onChange={(e) => setSimQuery(e.target.value)}
                            placeholder="Type a test inquiry (e.g. Do you have discount codes? Is shipping fast?)"
                            className="flex-1 px-4 py-3.5 bg-surface-bg rounded-xl border border-[#E5E4E1] text-xs font-medium text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-600/30"
                        />
                        <button
                            type="submit"
                            disabled={!simQuery.trim() || simLoading}
                            className="px-6 py-3.5 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-2"
                        >
                            <Send className="w-4 h-4" />
                            <span>Send Query</span>
                        </button>
                    </form>
                </div>
            )}

            {/* TAB 4: Conversation Logs */}
            {activeTab === 'logs' && (
                <div className="bg-white p-8 rounded-3xl border border-[#E5E4E1] space-y-6 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <h3 className="text-lg font-extrabold text-text-primary">Live Customer Conversation Logs</h3>
                            <p className="text-xs text-text-muted mt-0.5">
                                Real customer questions and AI responses captured on the storefront.
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <input
                                type="text"
                                value={searchLog}
                                onChange={(e) => setSearchLog(e.target.value)}
                                placeholder="Search conversations..."
                                className="px-4 py-2 bg-surface-bg rounded-xl border border-[#E5E4E1] text-xs font-medium text-text-primary focus:outline-none"
                            />
                            {logs.length > 0 && (
                                <button
                                    type="button"
                                    onClick={clearAllLogs}
                                    className="px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 rounded-xl text-xs font-bold border border-red-200 transition-colors flex items-center gap-1.5"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Clear Logs</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {filteredLogs.length === 0 ? (
                        <div className="text-center py-16 text-text-muted">
                            <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-30" />
                            <p className="text-xs font-bold">No chat logs recorded yet.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredLogs.map((log) => (
                                <div key={log.id} className="p-5 bg-surface-bg rounded-2xl border border-[#E5E4E1] space-y-3">
                                    <div className="flex items-center justify-between text-[11px] text-text-muted border-b border-gray-200/60 pb-2">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono bg-white px-2 py-0.5 rounded border border-gray-200 text-text-primary font-bold">
                                                Session: {log.sessionId.slice(0, 14)}
                                            </span>
                                            {log.sourceUrl && (
                                                <span className="text-primary-700 font-semibold">{log.sourceUrl}</span>
                                            )}
                                        </div>
                                        <span>{new Date(log.createdAt).toLocaleString()}</span>
                                    </div>

                                    <div className="space-y-2 text-xs">
                                        <div className="flex items-start gap-2">
                                            <span className="font-bold text-primary-700 shrink-0">User:</span>
                                            <p className="text-text-primary font-medium">{log.userMessage}</p>
                                        </div>
                                        <div className="flex items-start gap-2">
                                            <span className="font-bold text-text-muted shrink-0">Luna:</span>
                                            <p className="text-text-secondary leading-relaxed whitespace-pre-line">{log.botResponse}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
