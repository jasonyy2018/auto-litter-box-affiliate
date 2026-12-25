#!/usr/bin/env node
/**
 * CJ US-warehouse stock monitor
 *
 * For every CJ-sourced product in the storefront catalog (data/shop-products.json), reads
 * warehouse-level inventory from CJ (/product/stock/getInventoryByPid) and writes a runtime
 * override file (public/stock-status.json) that the app merges into its catalog:
 *   - US stock below --threshold  -> product flagged out of stock (hidden from the shop,
 *                                    shows the "Out of Stock" state on its detail page)
 *   - US stock below --low        -> reported as low stock (no hiding)
 *   - API error                   -> previous override kept (no flapping)
 *
 * The file lives in public/, which docker-compose bind-mounts from the host into the app
 * container, so the change is picked up immediately without a rebuild.
 *
 * Usage:
 *   node scripts/cj-stock-monitor.mjs                      # check all CJ products, write override
 *   node scripts/cj-stock-monitor.mjs --dry-run            # report only, write nothing
 *   node scripts/cj-stock-monitor.mjs --category="Appliance Care"   # only one category (comma-separate for several)
 *   node scripts/cj-stock-monitor.mjs --threshold=1 --low=15 --only=cj-2135668947522326529
 *
 * Production cron runs over the whole catalog (no --category filter). Products CJ reports as
 * removed from shelves / not found are pruned from the catalog by scripts/prune-stale-catalog.mjs;
 * everything that is still on CJ is hidden while its US warehouse stock is below the threshold.
 *
 * Reads CJ_API_KEY from process.env or the project's .env file. Never prints the key.
 */
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://developers.cjdropshipping.com/api2.0/v1';
const args = process.argv.slice(2);
const getArg = (name, def) => {
    const hit = args.find((a) => a.startsWith(`--${name}=`));
    return hit ? hit.slice(name.length + 3) : def;
};
const num = (v, def) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : def;
};

const DATA_FILE = path.resolve(getArg('data', path.join('data', 'shop-products.json')));
const OUT_FILE = path.resolve(getArg('out', path.join('public', 'stock-status.json')));
const THRESHOLD = num(getArg('threshold', '1'), 1);
const LOW = num(getArg('low', '15'), 15);
const DELAY_MS = num(getArg('delay', '110'), 110);
const ONLY = (getArg('only', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
const CATEGORIES = (getArg('category', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
const DRY_RUN = args.includes('--dry-run');
const VERBOSE = args.includes('--verbose');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function loadApiKey() {
    if (process.env.CJ_API_KEY) return process.env.CJ_API_KEY.trim();
    const envPath = path.join(process.cwd(), '.env');
    if (!fs.existsSync(envPath)) throw new Error('CJ_API_KEY not set and .env not found in ' + process.cwd());
    const txt = fs.readFileSync(envPath, 'utf8');
    const m = txt.match(/^CJ_API_KEY=(.*)$/m);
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

let tokenCache = null;
async function getToken(apiKey) {
    if (tokenCache && Date.now() < tokenCache.expiry) return tokenCache.token;
    const auth = await cjRequest(`${BASE}/authentication/getAccessToken`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey }),
    });
    if (!auth.result || !auth.data?.accessToken) throw new Error('CJ auth failed: ' + (auth.message || 'unknown'));
    tokenCache = { token: auth.data.accessToken, expiry: Date.now() + 12 * 60 * 60 * 1000 };
    return tokenCache.token;
}

let TOKEN = '';
async function apiGet(pathname) {
    const data = await cjRequest(`${BASE}${pathname}`, {
        method: 'GET',
        headers: { 'CJ-Access-Token': TOKEN, 'Content-Type': 'application/json' },
    });
    await sleep(DELAY_MS);
    return data;
}

/** US stock summed over every variant of a product (from getInventoryByPid). */
function usStockFromInventory(data) {
    const variants = Array.isArray(data?.variantInventories) ? data.variantInventories : [];
    let us = 0;
    const perVariant = {};
    for (const v of variants) {
        let vUs = 0;
        for (const w of v.inventory || []) {
            if (String(w.countryCode || '').toUpperCase() === 'US') vUs += num(w.totalInventory ?? w.totalInventoryNum, 0);
        }
        if (vUs > 0) perVariant[String(v.vid)] = vUs;
        us += vUs;
    }
    return { us, perVariant };
}

function readPrevious() {
    try {
        const parsed = JSON.parse(fs.readFileSync(OUT_FILE, 'utf8'));
        return parsed && typeof parsed.products === 'object' && parsed.products ? parsed : { products: {} };
    } catch {
        return { products: {} };
    }
}

async function main() {
    const apiKey = loadApiKey();
    TOKEN = await getToken(apiKey);

    const catalog = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    if (!Array.isArray(catalog)) throw new Error('Unexpected catalog format in ' + DATA_FILE);
    let targets = catalog.filter((p) => p && p.cjPid && p.visible !== false);
    if (CATEGORIES.length) targets = targets.filter((p) => CATEGORIES.includes(p.category));
    if (ONLY.length) targets = targets.filter((p) => ONLY.includes(p.id) || ONLY.includes(p.cjPid));
    if (!targets.length) throw new Error('No products matched the given filters');

    const previous = readPrevious();
    const now = new Date().toISOString();
    const products = {};
    const outOfStock = [];
    const lowStock = [];
    const errors = [];
    let inStockCount = 0;

    for (let i = 0; i < targets.length; i++) {
        const p = targets[i];
        if (process.stdout.isTTY) process.stdout.write(`\r  [${i + 1}/${targets.length}] ${String(p.name || p.id).slice(0, 48).padEnd(48)}`);
        try {
            const inv = await apiGet(`/product/stock/getInventoryByPid?pid=${encodeURIComponent(p.cjPid)}`);
            const ok = inv.result === true || inv.success === true || inv.code === 200;
            if (!ok) throw new Error(inv.message || `code ${inv.code}`);
            const { us, perVariant } = usStockFromInventory(inv.data || {});
            const entry = {
                inStock: us >= THRESHOLD,
                usStock: us,
                low: us > 0 && us < LOW,
                checkedAt: now,
                variants: perVariant,
            };
            if (!entry.inStock) {
                entry.note = 'Out of stock at the US warehouse';
                outOfStock.push({ id: p.id, name: p.name, usStock: us });
            } else if (entry.low) {
                lowStock.push({ id: p.id, name: p.name, usStock: us });
            } else {
                inStockCount++;
            }
            products[p.id] = entry;
        } catch (err) {
            errors.push({ id: p.id, name: p.name, error: err.message });
            const prev = previous.products[p.id];
            if (prev) products[p.id] = prev; // keep last known state on API errors
        }
    }
    if (process.stdout.isTTY) process.stdout.write('\r' + ' '.repeat(80) + '\r');

    const out = {
        generatedAt: now,
        threshold: THRESHOLD,
        lowThreshold: LOW,
        source: DATA_FILE,
        checked: targets.length,
        inStock: inStockCount,
        low: lowStock.length,
        outOfStock: outOfStock.length,
        errors: errors.length,
        outOfStockList: outOfStock,
        lowStockList: lowStock,
        products,
    };

    console.log(`[${now}] checked ${targets.length} CJ products — in stock: ${inStockCount}, low: ${lowStock.length}, out of stock: ${outOfStock.length}, errors: ${errors.length}`);
    if (lowStock.length) {
        console.log('\nLow US stock (< ' + LOW + '):');
        for (const x of lowStock) console.log(`  LOW  us=${String(x.usStock).padStart(4)}  ${x.name}  (${x.id})`);
    }
    if (outOfStock.length) {
        console.log('\nUS stock below threshold (' + THRESHOLD + ') — will be marked out of stock:');
        for (const x of outOfStock) console.log(`  OUT  us=${String(x.usStock).padStart(4)}  ${x.name}  (${x.id})`);
    }
    if (errors.length) {
        const kinds = new Map();
        for (const x of errors) {
            const kind = /removed from shelves/i.test(x.error) ? 'removed from shelves'
                : /not found/i.test(x.error) ? 'not found'
                : 'other';
            kinds.set(kind, (kinds.get(kind) || 0) + 1);
        }
        console.log('\nErrors (previous state kept): ' + [...kinds].map(([k, n]) => `${k} x${n}`).join(', '));
        for (const x of errors.slice(0, VERBOSE ? errors.length : 10)) console.log(`  ERR  ${x.name} (${x.id}): ${x.error}`);
        if (!VERBOSE && errors.length > 10) console.log(`  ... and ${errors.length - 10} more (use --verbose to list all)`);
    }
    if (VERBOSE) {
        for (const [id, e] of Object.entries(products)) {
            if (e.inStock && !e.low) console.log(`  ok   us=${String(e.usStock).padStart(5)}  ${id}`);
        }
    }

    if (DRY_RUN) {
        console.log('\ndry run — nothing written');
    } else {
        fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
        // Write atomically so the app never reads a half-written file
        const tmp = OUT_FILE + '.tmp';
        fs.writeFileSync(tmp, JSON.stringify(out, null, 2), 'utf8');
        fs.renameSync(tmp, OUT_FILE);
        console.log('\nwritten:', OUT_FILE);
    }
}

main().catch((err) => {
    console.error('Stock monitor failed:', err.message);
    process.exit(1);
});
