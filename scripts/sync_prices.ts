import * as fs from "fs";
import { execSync } from "child_process";

// CONFIGURATION
const MASTER_DATA_FILE = "data/nse-data.json";
const PRICE_SOURCE = "https://afx.kwayisi.org/nse/";

// TICKER ALIASES (Normalize Kwayisi symbols to our MASTER symbols)
const PRICE_TICKER_MAP: any = {
  "BKG": "BK",
  "IMH": "IM",
  "PORT": "BAMB", // Sometimes listed as PORT for Bamburi
  "TOTL": "TOTL",
  "ILAM": "FAHR",
  "FAHR": "FAHR",
  "SCAN": "SCAN",
  "SCOM": "SCOM",
  "EQTY": "EQTY",
  "KCB": "KCB",
  "COOP": "COOP",
  "ABSA": "ABSA"
};

async function syncPrices() {
    console.log(`🚀 Fetching live NSE prices from ${PRICE_SOURCE}...`);
    
    try {
        const response = await fetch(PRICE_SOURCE, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            }
        });
        
        if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
        
        const html = await response.text();
        
        // REGEX: <tr><td><a ...>TICKER</a><td><a ...>NAME</a><td>VOLUME<td>PRICE
        // Note: The structure is tight, we look for <td><a ...>TICKER</a><td>...<td>PRICE
        const rowRegex = /<tr><td><a [^>]+>([A-Z0-9]+)<\/a><td><a [^>]+>[^<]+<\/a><td>(?:[0-9,]+)?<td>([0-9,]+\.[0-9]+)/g;
        
        const prices: any = {};
        let match;
        let count = 0;

        while ((match = rowRegex.exec(html)) !== null) {
            const rawTicker = match[1];
            const price = parseFloat(match[2].replace(/,/g, ""));
            
            const ticker = PRICE_TICKER_MAP[rawTicker] || rawTicker;
            prices[ticker] = price;
            count++;
        }

        if (count === 0) {
            console.warn("⚠️ No price data found. Regex might need update.");
            return;
        }

        console.log(`✅ Extracted ${count} prices. Updating master database...`);

        const data = JSON.parse(fs.readFileSync(MASTER_DATA_FILE, "utf-8"));
        
        if (!data.market) data.market = {};
        data.market.prices = prices;
        data.market.lastUpdated = new Date().toISOString();

        fs.writeFileSync(MASTER_DATA_FILE, JSON.stringify(data, null,3));
        console.log(`💾 Saved to ${MASTER_DATA_FILE}.`);

        // SYNC TO R2
        try {
            console.log("📤 Syncing to Cloudflare R2...");
            execSync("wrangler r2 object put kenya-roic-financials/nse-data.json --file data/nse-data.json", { stdio: "inherit" });
        } catch (e) {
            console.warn("⚠️ R2 sync failed. Check wrangler credentials.");
        }

    } catch (error) {
        console.error("❌ Sync failed:", error);
    }
}

syncPrices();
