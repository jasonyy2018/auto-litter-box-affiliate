'use client';

import React, { useState } from 'react';
import { Share2, Check, Link as LinkIcon } from 'lucide-react';

interface SocialShareBarProps {
    title: string;
    url?: string;
    image?: string;
    description?: string;
}

export default function SocialShareBar({ title, url, image, description }: SocialShareBarProps) {
    const [copied, setCopied] = useState(false);

    const shareUrl = typeof window !== 'undefined' ? (url || window.location.href) : (url || 'https://alit.togomol.com');
    const shareText = encodeURIComponent(description || title);
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedImage = encodeURIComponent(image || 'https://alit.togomol.com/images/og-image.jpg');

    const handleCopy = () => {
        if (typeof window !== 'undefined') {
            navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        }
    };

    return (
        <div className="flex flex-wrap items-center gap-2 py-4">
            <span className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-1.5 mr-2">
                <Share2 className="w-3.5 h-3.5 text-primary-600" /> Share:
            </span>

            {/* Reddit */}
            <a
                href={`https://reddit.com/submit?url=${encodedUrl}&title=${shareText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-[#FF4500]/10 hover:bg-[#FF4500]/20 text-[#FF4500] rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                title="Share on Reddit"
            >
                Reddit
            </a>

            {/* X / Twitter */}
            <a
                href={`https://twitter.com/intent/tweet?text=${shareText}&url=${encodedUrl}&via=autolitterbox`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-slate-900/10 hover:bg-slate-900/20 text-slate-900 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                title="Share on X"
            >
                X (Twitter)
            </a>

            {/* Pinterest */}
            <a
                href={`https://pinterest.com/pin/create/button/?url=${encodedUrl}&media=${encodedImage}&description=${shareText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-[#E60023]/10 hover:bg-[#E60023]/20 text-[#E60023] rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                title="Pin on Pinterest"
            >
                Pinterest
            </a>

            {/* Facebook */}
            <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                title="Share on Facebook"
            >
                Facebook
            </a>

            {/* Copy Link */}
            <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-text-primary rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                title="Copy page link"
            >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <LinkIcon className="w-3.5 h-3.5 text-text-muted" />}
                {copied ? 'Copied!' : 'Copy Link'}
            </button>
        </div>
    );
}
