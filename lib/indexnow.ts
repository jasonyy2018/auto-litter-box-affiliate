/**
 * IndexNow Protocol Client
 * Supports Bing, Yandex, Naver, Seznam instant search engine indexing.
 * Documentation: https://www.indexnow.org/documentation
 */

import { siteConfig } from './seo';

export const INDEXNOW_KEY = process.env.INDEXNOW_KEY || 'c8f7d92e4b1a3e6f9a0c8b7d6e5f4a3b';
export const INDEXNOW_KEY_LOCATION = `${siteConfig.url}/${INDEXNOW_KEY}.txt`;

export interface IndexNowSubmitResult {
    success: boolean;
    status: number;
    message: string;
    submittedUrls: string[];
}

/**
 * Submit one or more URLs to IndexNow
 */
export async function submitToIndexNow(urls: string | string[]): Promise<IndexNowSubmitResult> {
    const urlList = Array.isArray(urls) ? urls : [urls];
    
    // Normalize URLs with full domain if relative paths are passed
    const fullUrls = urlList.map(u => u.startsWith('http') ? u : `${siteConfig.url}${u.startsWith('/') ? u : `/${u}`}`);
    
    const host = new URL(siteConfig.url).host;

    const payload = {
        host,
        key: INDEXNOW_KEY,
        keyLocation: INDEXNOW_KEY_LOCATION,
        urlList: fullUrls,
    };

    try {
        const response = await fetch('https://api.indexnow.org/indexnow', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
            },
            body: JSON.stringify(payload),
        });

        // 200 = OK, 202 = Accepted
        if (response.status === 200 || response.status === 202) {
            return {
                success: true,
                status: response.status,
                message: `Successfully submitted ${fullUrls.length} URL(s) to IndexNow`,
                submittedUrls: fullUrls,
            };
        } else {
            const text = await response.text().catch(() => '');
            return {
                success: false,
                status: response.status,
                message: `IndexNow API response ${response.status}: ${text || response.statusText}`,
                submittedUrls: fullUrls,
            };
        }
    } catch (error) {
        return {
            success: false,
            status: 500,
            message: error instanceof Error ? error.message : 'Failed to connect to IndexNow API',
            submittedUrls: fullUrls,
        };
    }
}
