'use client';

import React, { useState } from 'react';
import { Mail, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';

interface NewsletterFormProps {
    variant?: 'footer' | 'inline';
    source?: string;
    title?: string;
    description?: string;
    buttonLabel?: string;
    successMessage?: string;
    placeholder?: string;
    privacyNote?: string;
    enabled?: boolean;
}

const DEFAULTS = {
    title: 'Cleaning shortcuts, straight to your inbox',
    description: 'Occasional emails with practical appliance-care tips, restock reminders for consumables, and subscriber-only coupon codes. No spam.',
    buttonLabel: 'Subscribe',
    successMessage: 'Thanks — you are on the list.',
    placeholder: 'Enter your email address',
    privacyNote: 'We only use your email for updates from BrightCycle. Unsubscribe at any time.',
};

export default function NewsletterForm({
    variant = 'inline',
    source = 'footer',
    title = DEFAULTS.title,
    description = DEFAULTS.description,
    buttonLabel = DEFAULTS.buttonLabel,
    successMessage = DEFAULTS.successMessage,
    placeholder = DEFAULTS.placeholder,
    privacyNote = DEFAULTS.privacyNote,
    enabled = true,
}: NewsletterFormProps) {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');

    if (!enabled) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (status === 'loading') return;
        setStatus('loading');
        setMessage('');

        try {
            const res = await fetch('/api/newsletter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, source }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.success) {
                setStatus('success');
                setMessage(data.message || successMessage);
                setEmail('');
            } else {
                setStatus('error');
                setMessage(data.error || 'Something went wrong. Please try again.');
            }
        } catch {
            setStatus('error');
            setMessage('Connection error. Please try again.');
        }
    };

    const isFooter = variant === 'footer';
    const headingColor = isFooter ? 'text-white' : 'text-text-primary';
    const bodyColor = isFooter ? 'text-slate-300' : 'text-text-secondary';
    const noteColor = isFooter ? 'text-slate-400' : 'text-text-muted';
    const inputClass = isFooter
        ? 'w-full pl-12 pr-4 py-3.5 bg-slate-950/80 border border-slate-700 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-primary-500 transition-colors'
        : 'w-full pl-12 pr-4 py-3.5 bg-white border border-[#E5E4E1] rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-500 transition-colors';
    const iconColor = isFooter ? 'text-slate-400' : 'text-text-muted';

    return (
        <div className={isFooter ? '' : 'bg-white rounded-3xl border border-[#E5E4E1] p-6 sm:p-8'}>
            <h3 className={`text-2xl lg:text-3xl font-extrabold tracking-tight ${headingColor}`}>
                {title}
            </h3>
            <p className={`text-sm mt-2 max-w-lg ${bodyColor}`}>{description}</p>

            <div className="mt-5">
                {status === 'success' ? (
                    <div className={`p-4 rounded-2xl flex items-center gap-3 ${
                        isFooter
                            ? 'bg-emerald-950/60 border border-emerald-500/30 text-emerald-300'
                            : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                    }`}>
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        <p className="font-bold text-sm">{message || successMessage}</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1">
                            <Mail className={`w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 ${iconColor}`} />
                            <input
                                type="email"
                                required
                                maxLength={254}
                                placeholder={placeholder}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className={inputClass}
                                aria-label="Email address"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={status === 'loading'}
                            className="px-6 py-3.5 bg-primary-600 hover:bg-primary-500 disabled:opacity-60 text-white font-extrabold text-sm rounded-xl transition-all shadow-md active:scale-95 shrink-0 inline-flex items-center justify-center gap-2"
                        >
                            {status === 'loading' && <Loader2 className="w-4 h-4 animate-spin" />}
                            {buttonLabel}
                        </button>
                    </form>
                )}
                {status === 'error' && (
                    <p className="mt-2 text-xs font-medium text-red-500 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" /> {message}
                    </p>
                )}
                <p className={`text-[11px] mt-2.5 ${noteColor}`}>{privacyNote}</p>
            </div>
        </div>
    );
}
