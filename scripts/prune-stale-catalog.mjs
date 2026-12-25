#!/usr/bin/env node
/**
 * Remove products that no longer exist in CJ from the storefront catalog.
 *
 * For every CJ-sourced product in data/shop-products.json this asks CJ for its warehouse
 * inventory (/product/stock/getInventoryByPid) and removes the product ONLY when CJ
 * explicitly reports it as gone:
 *   code 1602002  "Product has been removed from shelves"
 *   code 1602001  "Product not found"
 *
 * Products that still exist on CJ but have no US stock are kept in the catalog — the US
 * stock monitor (scripts/cj-stock-monitor.mjs) hides those until stock returns.
 * Any other API error keeps the product and is listed under "unknown" in the report.
 *
 * Usage:
 *   node scripts/prune-stale-catalog.mjs              # check + prune catalog, write report
 *   node scripts/prune-stale-catalog.mjs --dry-run    # report only, change nothing
 *   node scripts/prune-stale-catalog.mjs --data=path --report=path
 *
 * Reads CJ_API_KEY from process.env or the project's .env file. Never prints the key.
 */
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://developers.cjdropshipping.com/api2.0/v1';
const GONE_CODES = new Set([1602001, 1602002]);

const args = process.argv.slice(2);
const getArg = (name, def) => {
    const hit = args.find((a) => a.startsWith(`--${name}=`));
    return hit ? hit.slice(name.length + 3) : def;
};
const DATA_FILE = path.resolve(getArg('data', path.join('data', 'shop-products.json')));
const REPORT_FILE = path.resolve(getArg('report', path.join('data', 'cj-catalog-pruned.json')));
const DELAY_MS = Number(getArg('delay', '110')) || 110;
const DRY_RUN = args.includes('--dry-run');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function loadApiKey() {
    if (process.env.CJ_API_KEY) return process.env.CJ_API_KEY.trim();
    const envPath = path.join(process.cwd(), '.env');
    if (!fs.existsSync(envPath)) throw new Error('CJ_API_KEY not set and .env not found in ' + process.cwd());
    const m = fs.readFileSync(envPath, 'utf8').match(/^CJ_API_KEY=(.*)$/m);
    if (!m) throw new Error('CJ_API_KEY missing in .env');
    return m[1].trim().replace(/^["']|["']$/g, '');
}

async function cjRequest(url, options = {}, retries = 2) {
    for (let attempt = 0; ; attempt++) {
        try {
            const res = await fetch(url, { ...options, signal: AbortSignal.timeout(25000) });
            const text = await res.text();
            let json = null;
            try { json = JSON.parse(text); } catch { /* non-json */ }
            if (!res.ok || !json) throw new Error(`HTTP ${res.status}: ${text.slice(0, 140)}`);
            return json;
        } catch (err) {
            if (attempt >= retries) throw err;
            await sleep(900 * (attempt + 1));
        }
    }
}

async function getToken(apiKey) {
    const auth = await cjRequest(`${BASE}/authentication/getAccessToken`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey }),
    });
    if (!auth.result || !auth.data?.accessToken) throw new Error('CJ auth failed: ' + (auth.message || 'unknown'));
    return auth.data.accessToken;
}

async function main() {
    const token = await getToken(loadApiKey());
    const products = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    if (!Array.isArray(products)) throw new Error('Unexpected catalog format in ' + DATA_FILE);

    const removed = [];
    const unknown = [];
    const keptProducts = [];
    const validated = [];

    for (let i = 0; i < products.length; i++) {
        const p = products[i];
        if (!p || !p.cjPid) {
            keptProducts.push(p);
            continue;
        }
        if (process.stdout.isTTY) process.stdout.write(`\r  [${i + 1}/${products.length}] ${String(p.name || p.id).slice(0, 48).padEnd(48)}`);
        try {
            const inv = await cjRequest(`${BASE}/product/stock/getInventoryByPid?pid=${encodeURIComponent(p.cjPid)}`, {
                headers: { 'CJ-Access-Token': token },
            });
            await sleep(DELAY_MS);
            const ok = inv.result === true || inv.success === true || inv.code === 200;
            const message = String(inv.message || '');
            const gone = !ok && (GONE_CODES.has(Number(inv.code)) || /removed from shelves|product not found/i.test(message));
            if (gone) {
                removed.push({ id: p.id, cjPid: p.cjPid, slug: p.slug, name: p.name, category: p.category, sku: p.sku, price: p.price, code: inv.code, reason: message || 'Not available in CJ' });
                continue;
            }
            if (!ok) throw new Error(message || `code ${inv.code}`);
            // Product still exists: keep it and note its US stock for the report
            const variants = Array.isArray(inv.data?.variantInventories) ? inv.data.variantInventories : [];
            let usStock = 0;
            for (const v of variants) {
                for (const w of v.inventory || []) {
                    if (String(w.countryCode || '').toUpperCase() === 'US') usStock += Number(w.totalInventory) || 0;
                }
            }
            keptProducts.push(p);
            validated.push({ id: p.id, name: p.name, category: p.category, usStock });
        } catch (err) {
            keptProducts.push(p);
            unknown.push({ id: p.id, cjPid: p.cjPid, name: p.name, error: err.message });
        }
    }
    if (process.stdout.isTTY) process.stdout.write('\r' + ' '.repeat(80) + '\r');

    const now = new Date().toISOString();
    const report = {
        generatedAt: now,
        source: DATA_FILE,
        totalBefore: products.length,
        totalAfter: keptProducts.length,
        removedCount: removed.length,
        keptCount: validated.length,
        unknownCount: unknown.length,
        removed,
        kept: validated,
        unknown,
    };

    console.log(`[${now}] checked ${products.length} products — still on CJ: ${validated.length} (with US stock: ${validated.filter((x) => x.usStock > 0).length}), removed: ${removed.length}, unknown/errors: ${unknown.length}`);
    if (validated.length) {
        console.log('\nKept (still on CJ):');
        for (const x of validated) console.log(`  keep us=${String(x.usStock).padStart(5)}  ${x.category} | ${x.name} (${x.id})`);
    }
    if (unknown.length) {
        console.log('\nKept with errors:');
        for (const x of unknown) console.log(`  ???  ${x.name} (${x.id}): ${x.error}`);
    }
    if (removed.length) {
        const byCat = new Map();
        for (const x of removed) byCat.set(x.category, (byCat.get(x.category) || 0) + 1);
        console.log('\nRemoved by category: ' + [...byCat].map(([c, n]) => `${c} x${n}`).join(', '));
    }

    if (DRY_RUN) {
        console.log('\ndry run — nothing written');
        return;
    }
    fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2) + '\n', 'utf8');
    console.log('\nreport written:', REPORT_FILE);
    if (removed.length > 0) {
        fs.writeFileSync(DATA_FILE, JSON.stringify(keptProducts, null, 2) + '\n', 'utf8');
        console.log(`catalog written: ${products.length} -> ${keptProducts.length} (${DATA_FILE})`);
    } else {
        console.log('nothing removed — catalog unchanged');
    }
}

main().catch((err) => {
    console.error('Prune failed:', err.message);
    process.exit(1);
});
