'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
    MessageCircle, X, Send, Sparkles, RefreshCw,
    Bot, ChevronDown, CheckCircle2, ShoppingBag, ShieldCheck, Truck
} from 'lucide-react';

interface Message {
    id: string;
    role: 'assistant' | 'user';
    content: string;
    timestamp: string;
}

export default function AiChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [botName, setBotName] = useState('Luna — Smart Cat Concierge');
    const [avatarEmoji, setAvatarEmoji] = useState('🐱');
    const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([
        '🐱 Which model is best for 2+ cats?',
        '🐈 Will a large Maine Coon fit?',
        '📦 How fast is US shipping?',
        '💰 Do you have a discount coupon?',
    ]);
    const [hasUnread, setHasUnread] = useState(false);
    const [sessionId, setSessionId] = useState('');

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Initialize session & load config
    useEffect(() => {
        let sid = localStorage.getItem('autolitter_chat_sid');
        if (!sid) {
            sid = `sess-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
            localStorage.setItem('autolitter_chat_sid', sid);
        }
        setSessionId(sid);

        fetchConfig();
    }, []);

    async function fetchConfig() {
        try {
            const res = await fetch('/api/ai-chat');
            const data = await res.json();
            if (data.success && data.data) {
                if (!data.data.enabled) return;
                setBotName(data.data.botName || 'Luna — Smart Cat Concierge');
                setAvatarEmoji(data.data.avatarEmoji || '🐱');
                if (data.data.suggestedQuestions?.length) {
                    setSuggestedQuestions(data.data.suggestedQuestions);
                }
                // Initial greeting
                setMessages([
                    {
                        id: 'welcome',
                        role: 'assistant',
                        content: data.data.welcomeGreeting || "Hi there! 👋 I'm Luna, your 24/7 Smart Cat Care Specialist. How can I help you choose the best self-cleaning box today?",
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    },
                ]);
            }
        } catch (e) {
            console.error('Failed to load AI chat config:', e);
        }
    }

    // Scroll to bottom on new messages
    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isOpen, loading]);

    // Handle send
    async function handleSend(textToSend?: string) {
        const query = (textToSend || input).trim();
        if (!query || loading) return;

        const userMsg: Message = {
            id: `usr-${Date.now()}`,
            role: 'user',
            content: query,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const history = messages.slice(-5).map(m => ({ role: m.role, content: m.content }));
            const res = await fetch('/api/ai-chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: query,
                    history,
                    sessionId,
                    sourceUrl: typeof window !== 'undefined' ? window.location.pathname : '/',
                }),
            });
            const data = await res.json();

            if (data.success && data.data) {
                const botMsg: Message = {
                    id: `bot-${Date.now()}`,
                    role: 'assistant',
                    content: data.data.response,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                };
                setMessages(prev => [...prev, botMsg]);
            } else {
                throw new Error(data.error || 'Failed to get response');
            }
        } catch (err) {
            setMessages(prev => [
                ...prev,
                {
                    id: `err-${Date.now()}`,
                    role: 'assistant',
                    content: "I'm having a little trouble connecting right now. Please feel free to browse our [Shop catalog](/shop) or email support@alit.togomol.com!",
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
            ]);
        } finally {
            setLoading(false);
            if (!isOpen) setHasUnread(true);
        }
    }

    function resetConversation() {
        setMessages([
            {
                id: 'welcome-reset',
                role: 'assistant',
                content: "Chat refreshed! How else can I help your cat today?",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
        ]);
    }

    // Simple markdown renderer for links & bold text in messages
    function formatMessageContent(text: string) {
        // Parse markdown links [text](url)
        const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\`[^`]+\`)/g);

        return parts.map((part, i) => {
            if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
                const linkText = part.substring(1, part.indexOf(']('));
                const linkUrl = part.substring(part.indexOf('](') + 2, part.length - 1);
                return (
                    <Link
                        key={i}
                        href={linkUrl}
                        className="text-primary-600 font-extrabold underline hover:text-primary-800 transition-colors"
                        onClick={() => setIsOpen(false)}
                    >
                        {linkText}
                    </Link>
                );
            }
            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={i} className="font-extrabold text-text-primary">{part.slice(2, -2)}</strong>;
            }
            if (part.startsWith('`') && part.endsWith('`')) {
                return (
                    <code key={i} className="px-1.5 py-0.5 bg-amber-100 text-amber-900 rounded font-mono text-xs font-bold">
                        {part.slice(1, -1)}
                    </code>
                );
            }
            return <span key={i}>{part}</span>;
        });
    }

    return (
        <div className="fixed bottom-6 right-6 z-50 font-sans">
            {/* Floating Trigger Button */}
            {!isOpen && (
                <div className="relative group">
                    <button
                        type="button"
                        onClick={() => {
                            setIsOpen(true);
                            setHasUnread(false);
                        }}
                        className="w-14 h-14 bg-gradient-to-tr from-primary-700 to-primary-500 hover:from-primary-600 hover:to-primary-400 text-white rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer relative"
                        aria-label="Open AI Pet Care Concierge"
                    >
                        <span className="text-2xl">{avatarEmoji}</span>
                        {/* Online Ping */}
                        <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-emerald-400 border-2 border-white rounded-full animate-pulse" />
                    </button>

                    {/* Speech Prompt Pill */}
                    <div className="absolute right-16 bottom-2 bg-white text-text-primary px-3.5 py-2 rounded-2xl shadow-xl border border-[#E5E4E1] text-xs font-extrabold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none hidden sm:flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        <span>Chat with Pet Specialist (24/7)</span>
                    </div>
                </div>
            )}

            {/* Chat Drawer Window */}
            {isOpen && (
                <div className="w-[90vw] sm:w-[400px] h-[580px] max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-[#E5E4E1] flex flex-col overflow-hidden animate-fade-in-up transition-all">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-primary-700 to-slate-900 text-white p-4 flex items-center justify-between shadow-md shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-xl border border-white/20">
                                {avatarEmoji}
                            </div>
                            <div>
                                <h3 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                                    {botName}
                                </h3>
                                <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 font-semibold">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                                    <span>Online • Instant Answers</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={resetConversation}
                                title="Restart Conversation"
                                className="p-2 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
                            >
                                <RefreshCw className="w-4 h-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                className="p-2 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* Trust Banner inside Chat */}
                    <div className="bg-emerald-50 px-4 py-2 border-b border-emerald-100 flex items-center justify-between text-[10px] font-bold text-emerald-900 shrink-0">
                        <span className="flex items-center gap-1">
                            <Truck className="w-3 h-3 text-emerald-600" /> Free US Express ($49+)
                        </span>
                        <span className="flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3 text-primary-600" /> 30-Day Risk-Free Trial
                        </span>
                    </div>

                    {/* Messages Container */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-surface-bg/50">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                            >
                                <div
                                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                                        msg.role === 'user'
                                            ? 'bg-primary-600 text-white font-medium rounded-tr-none shadow-sm'
                                            : 'bg-white text-text-primary border border-[#E5E4E1] font-medium rounded-tl-none shadow-sm whitespace-pre-line'
                                    }`}
                                >
                                    {formatMessageContent(msg.content)}
                                </div>
                                <span className="text-[10px] text-text-muted mt-1 px-1">{msg.timestamp}</span>
                            </div>
                        ))}

                        {/* Loading Typing Indicator */}
                        {loading && (
                            <div className="flex items-start gap-2">
                                <div className="bg-white border border-[#E5E4E1] rounded-2xl rounded-tl-none px-4 py-3 shadow-sm flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-primary-600 animate-bounce" />
                                    <span className="w-2 h-2 rounded-full bg-primary-600 animate-bounce [animation-delay:0.2s]" />
                                    <span className="w-2 h-2 rounded-full bg-primary-600 animate-bounce [animation-delay:0.4s]" />
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Suggestion Chips */}
                    {suggestedQuestions.length > 0 && messages.length <= 2 && (
                        <div className="p-3 bg-white border-t border-gray-100 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
                            {suggestedQuestions.map((q, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => handleSend(q)}
                                    className="px-3 py-1.5 bg-surface-bg hover:bg-emerald-50 hover:text-emerald-900 border border-[#E5E4E1] hover:border-emerald-300 rounded-full text-[11px] font-bold text-text-secondary whitespace-nowrap transition-all shrink-0 cursor-pointer"
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input Bar */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSend();
                        }}
                        className="p-3 bg-white border-t border-[#E5E4E1] flex items-center gap-2 shrink-0"
                    >
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask Luna anything about cat boxes, shipping..."
                            className="flex-1 bg-surface-bg px-4 py-3 rounded-xl text-xs font-medium text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary-600/30 transition-all"
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || loading}
                            className="w-10 h-10 bg-primary-600 hover:bg-primary-500 disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition-all shadow-md shrink-0 cursor-pointer"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}
