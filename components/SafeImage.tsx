'use client';

import React, { useState, useEffect } from 'react';
import Image, { ImageProps } from 'next/image';

interface SafeImageProps extends Omit<ImageProps, 'onError' | 'src'> {
    src?: string | null;
    fallbackSrc?: string;
    alt: string;
}

const DEFAULT_FALLBACK = 'https://oss-cf.cjdropshipping.com/product/2026/01/16/05/2ba585fa-1b3a-4d1d-af02-6edb2d516ff2_trans.jpeg';

export default function SafeImage({
    src,
    fallbackSrc = DEFAULT_FALLBACK,
    alt,
    className = '',
    fill,
    width,
    height,
    sizes,
    priority,
    ...props
}: SafeImageProps) {
    const [imgSrc, setImgSrc] = useState<string>(src || fallbackSrc);
    const [hasFailed, setHasFailed] = useState<boolean>(false);

    useEffect(() => {
        if (src && src.trim() !== '') {
            setImgSrc(src);
            setHasFailed(false);
        } else {
            setImgSrc(fallbackSrc);
        }
    }, [src, fallbackSrc]);

    const handleError = () => {
        if (!hasFailed) {
            setHasFailed(true);
            setImgSrc(fallbackSrc);
        }
    };

    return (
        <div className={`relative overflow-hidden ${fill ? 'w-full h-full' : ''}`}>
            <Image
                {...props}
                src={imgSrc || fallbackSrc}
                alt={alt || 'AutoLitter Smart Pet Product'}
                fill={fill}
                width={!fill ? (width || 400) : undefined}
                height={!fill ? (height || 400) : undefined}
                sizes={sizes || '(max-width: 768px) 100vw, 33vw'}
                priority={priority}
                className={`${className} object-contain transition-all duration-300`}
                onError={handleError}
                unoptimized={true}
            />
        </div>
    );
}
