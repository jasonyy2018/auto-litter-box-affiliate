#!/usr/bin/env node
/**
 * CJ Dropshipping SKU audit
 *
 * For each candidate keyword, searches the CJ catalog, pulls product details and
 * warehouse-level inventory (via /product/stock/getInventoryByPid), and reports
 * which variants actually have US warehouse stock, plus cost, weight, dimensions
 * and estimated gross margin at CJ's suggested retail price.
 *
 * Usage:
 *   node scripts/cj-sku-audit.mjs
 *   node scripts/cj-sku-audit.mjs --keywords="washing machine cleaner,dishwasher cleaning tablets" --pick=8 --out=./audit.json
 *   node scripts/cj-sku-audit.mjs --freight=1        # also estimates US->US shipping for top US-stocked variants (zip 90001)
 *
 * Reads CJ_API_KEY from process.env or the project's .env file. Never prints the key.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const BASE = 'https://developers.cjdropshipping.com/api2.0/v1';
const args = process.argv.slice(2);
const getArg = (name, def) => {
    const prefix = `--${name}=`;
    const hit = args.find((a) => a.startsWith(prefix));
    return hit ? hit.slice(prefix.length) : def;
};

const DEFAULT_KEYWORDS = [
    // Home cleaning / appliance care consumables
    'washing machine cleaner',
    'washing machine cleaning tablets',
    'dishwasher cleaner',
    'dishwasher cleaning tablets',
    'coffee machine descaler',
    'coffee machine cleaning tablets',
    'mop replacement pads',
    'spin mop replacement head',
    'shower filter replacement cartridge',
    'air purifier replacement filter',
    'vacuum cleaner filter replacement',
    'toilet cleaning tablets',
    // Pet consumables (existing storefront)
    'cat water fountain filter',
    'cat litter deodorizer',
    'cat litter box liners',
    // Oral care replacements
    'electric toothbrush replacement heads',
    'water flosser replacement tips',
];

const KEYWORDS = (getArg('keywords', '') || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
const KEYWORD_LIST = KEYWORDS.length ? KEYWORDS : DEFAULT_KEYWORDS;
const PICK = Math.max(1, Number(getArg('pick', '6')) || 6);
const MIN_US_STOCK = Number(getArg('minUsStock', '1')) || 1;
const DO_FREIGHT = getArg('freight', '0') === '1';
const ZIP = getArg('zip', '90001');
const OUT = getArg('out', path.join(os.tmpdir(), 'cj-sku-audit.json'));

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

const num = (v) => {
    const n = typeof v === 'string' ? parseFloat(v) : v;
    return typeof n === 'number' && Number.isFinite(n) ? n : 0;
};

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
    await sleep(110);
    return data;
}

const TOKEN_STOP = new Set(['and', 'the', 'for', 'with', 'replacement', 'pads', 'pad']);
function isRelevant(keyword, name) {
    const n = String(name || '').toLowerCase();
    const tokens = keyword.toLowerCase().split(/\s+/).filter((t) => t.length > 2 && !TOKEN_STOP.has(t));
    if (tokens.length === 0) return true;
    const hits = tokens.filter((t) => n.includes(t));
    return hits.length >= Math.min(2, tokens.length);
}

function extractList(searchJson) {
    const data = searchJson?.data;
    if (!data) return [];
    if (Array.isArray(data.content) && data.content[0]?.productList) return data.content[0].productList;
    if (Array.isArray(data.content?.productList)) return data.content.productList;
    if (Array.isArray(data.list)) return data.list;
    return [];
}

function fmtMoney(n) { return '$' + Number(n || 0).toFixed(2); }

async function main() {
    const apiKey = loadApiKey();
    TOKEN = await getToken(apiKey);

    const detailCache = new Map();
    const inventoryCache = new Map();
    const freightCache = new Map();
    const records = [];
    let calls = 0;

    for (const keyword of KEYWORD_LIST) {
        console.log(`\n=== ${keyword} ===`);
        let list;
        try {
            const search = await apiGet(`/product/listV2?keyWord=${encodeURIComponent(keyword)}&page=1&size=${Math.max(20, PICK * 3)}`);
            calls++;
            list = extractList(search);
        } catch (err) {
            console.log(`  search failed: ${err.message}`);
            continue;
        }

        let picked = 0;
        let shown = 0;
        for (const item of list) {
            if (picked >= PICK) break;
            const pid = String(item.id || item.pid || '');
            if (!pid) continue;
            const listName = item.nameEn || item.name || '';

            let detail = detailCache.get(pid);
            if (!detail) {
                try {
                    const det = await apiGet(`/product/query?pid=${encodeURIComponent(pid)}`);
                    calls++;
                    if (!det.result || !det.data) continue;
                    detail = det.data;
                    detailCache.set(pid, detail);
                } catch {
                    continue;
                }
            }

            const nameEn = (typeof detail.productNameEn === 'string' && detail.productNameEn) || listName || String(detail.productName || '');
            if (!isRelevant(keyword, nameEn)) continue;
            picked++;

            let variants = detail.variants;
            if (typeof variants === 'string') {
                try { variants = JSON.parse(variants); } catch { variants = []; }
            }
            if (!Array.isArray(variants) || variants.length === 0) continue;

            let variantInv = inventoryCache.get(pid);
            if (variantInv === undefined) {
                try {
                    const inv = await apiGet(`/product/stock/getInventoryByPid?pid=${encodeURIComponent(pid)}`);
                    calls++;
                    const ok = inv.result === true || inv.success === true || inv.code === 200;
                    variantInv = ok ? (inv.data?.variantInventories || []) : [];
                } catch {
                    variantInv = [];
                }
                inventoryCache.set(pid, variantInv);
            }

            const baseCost = num(detail.sellPrice ?? item.sellPrice);
            const baseSug = num(detail.suggestSellPrice ?? item.suggestSellPrice ?? 0);

            for (const v of variants.slice(0, 6)) {
                const invEntry = variantInv.find((x) => String(x.vid) === String(v.vid));
                const warehouses = (invEntry?.inventory || []).map((w) => ({
                    countryCode: String(w.countryCode || '').toUpperCase(),
                    total: num(w.totalInventory ?? w.totalInventoryNum),
                    cj: num(w.cjInventory ?? w.cjInventoryNum),
                    factory: num(w.factoryInventory ?? w.factoryInventoryNum),
                    verified: w.verifiedWarehouse ?? null,
                }));
                const usWarehouses = warehouses.filter((w) => w.countryCode === 'US');
                const usStock = usWarehouses.reduce((s, w) => s + w.total, 0);
                const otherCountries = [...new Set(warehouses.filter((w) => w.countryCode !== 'US' && w.total > 0).map((w) => w.countryCode))];

                const cost = num(v.variantSellPrice ?? baseCost);
                const sug = num(v.variantSugSellPrice ?? baseSug) || Math.max(cost * 3, 0);
                const rec = {
                    keyword,
                    pid,
                    vid: String(v.vid || ''),
                    sku: v.variantSku || item.sku || '',
                    name: nameEn,
                    variantName: v.variantNameEn || v.variantKey || '',
                    cost,
                    sugPrice: sug,
                    grossMarginAtSug: sug > 0 ? Number((((sug - cost) / sug) * 100).toFixed(1)) : null,
                    weightG: num(v.variantWeight ?? detail.productWeight),
                    dimsMm: [num(v.variantLength), num(v.variantWidth), num(v.variantHeight)],
                    usStock,
                    usVerified: usWarehouses.map((w) => w.verified),
                    otherCountries,
                    warehouses,
                };
                records.push(rec);

                if (usStock >= MIN_US_STOCK) {
                    shown++;
                    const dims = rec.dimsMm.every((n) => n > 0) ? `${rec.dimsMm.join('x')}mm` : 'n/a';
                    console.log(
                        `  [US ${usStock}] ${nameEn.slice(0, 64)} | ${rec.variantName.slice(0, 28)} | cost ${fmtMoney(cost)} -> sug ${fmtMoney(sug)} (GM ${rec.grossMarginAtSug ?? '?'}%) | ${rec.weightG}g | ${dims} | vid ${rec.vid}`
                    );
                }
            }
        }
        if (shown === 0) console.log(`  (no US warehouse stock found among ${picked} relevant products; try more keywords or check later)`);
    }

    // Optional: US -> US freight estimate for US-stocked variants
    if (DO_FREIGHT) {
        const usStocked = records.filter((r) => r.usStock >= MIN_US_STOCK);
        const seen = new Set();
        let freightDone = 0;
        console.log('\n=== US -> US freight estimates (zip ' + ZIP + ') ===');
        for (const r of usStocked) {
            const key = r.keyword + '|' + r.pid;
            if (seen.has(key)) continue;
            seen.add(key);
            if (freightDone >= 25) break;
            try {
                const res = await cjRequest(`${BASE}/logistic/freightCalculate`, {
                    method: 'POST',
                    headers: { 'CJ-Access-Token': TOKEN, 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        startCountryCode: 'US',
                        endCountryCode: 'US',
                        zip: ZIP,
                        products: [{ quantity: 1, vid: r.vid }],
                    }),
                });
                calls++;
                await sleep(110);
                const options = Array.isArray(res.data) ? res.data : (res.data?.list || []);
                const mapped = options
                    .map((o) => ({
                        name: o.logisticName || o.logisticsName || o.name || '',
                        price: num(o.logisticsPrice ?? o.totalPostageFee ?? o.freightPrice ?? o.price),
                        time: o.logisticAging || o.shippingTime || '',
                    }))
                    .filter((o) => o.name)
                    .sort((a, b) => a.price - b.price);
                const best = mapped[0] || null;
                freightDone++;
                r.usFreight = best || null;
                if (best) console.log(`  ${r.name.slice(0, 56)} | ${r.variantName.slice(0, 24)} | ${best.name} ${best.price === 0 ? '$0 (free/undocumented)' : fmtMoney(best.price)} (${best.time})`);
                else console.log(`  ${r.name.slice(0, 56)} | no US freight quote`);
            } catch (err) {
                console.log(`  freight failed for ${r.vid}: ${err.message}`);
            }
        }
    }

    const usRecords = records.filter((r) => r.usStock >= MIN_US_STOCK);
    const summary = {
        generatedAt: new Date().toISOString(),
        keywords: KEYWORD_LIST,
        apiCalls: calls,
        totalVariantsChecked: records.length,
        usStockedVariants: usRecords.length,
        usStockedProducts: new Set(usRecords.map((r) => r.pid)).size,
        byKeyword: Object.fromEntries(
            KEYWORD_LIST.map((kw) => {
                const rs = usRecords.filter((r) => r.keyword === kw);
                return [kw, { usVariants: rs.length, usProducts: new Set(rs.map((r) => r.pid)).size, maxUsStock: rs.reduce((m, r) => Math.max(m, r.usStock), 0) }];
            })
        ),
    };

    fs.writeFileSync(OUT, JSON.stringify({ summary, records }, null, 2), 'utf8');
    console.log('\n=== SUMMARY ===');
    for (const [kw, s] of Object.entries(summary.byKeyword)) {
        console.log(`  ${kw.padEnd(38)} US-stocked products: ${String(s.usProducts).padStart(2)}  variants: ${String(s.usVariants).padStart(2)}  max stock: ${s.maxUsStock}`);
    }
    console.log(`API calls: ${calls} | variants checked: ${records.length} | US-stocked variants: ${usRecords.length}`);
    console.log(`Full results -> ${OUT}`);
}

main().catch((err) => {
    console.error('Audit failed:', err.message);
    process.exit(1);
});
