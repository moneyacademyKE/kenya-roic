import { execSync } from "child_process";
import * as fs from "fs";

/**
 * NSE Official Price Scraper
 * Uses AppleScript to pull the horizontal ticker string from Safari (nse.co.ke or bdafrica.com)
 * Bypasses Cloudflare/Sucuri blocks encountered by headless fetch.
 */

const MASTER_DATA_FILE = "data/nse-data.json";

// Normalize symbols from the ticker string
const TICKER_NORM: any = {
  "SCOM": "SCOM", "KCB": "KCB", "EQTY": "EQTY", "ABSA": "ABSA", 
  "COOP": "COOP", "BAT": "BAT", "BAMB": "BAMB", "EABL": "EABL",
  "NCBA": "NCBA", "BRIT": "BRIT", "CTUM": "CTUM", "KEGN": "KEGN",
  "NMG": "NMG", "IMH": "IM", "BKG": "BK", "DTK": "DTK", "JUB": "JUB"
};

function getSafariText() {
    const script = `
    tell application "Safari"
        repeat with w in windows
            repeat with t in tabs of w
                if URL of t contains "nse.co.ke" or URL of t contains "bdafrica.com" then
                    return text of t
                end if
            end repeat
        end repeat
        return "Not Found"
    end tell
    `;
    try {
        return execSync(`osascript -e '${script}'`).toString();
    } catch (e) {
        return "";
    }
}

function parseTickerString(text: string) {
    // Regex matches: TICKER (PRICE) (CHANGE%)
    // e.g. SCOM30.00+0.17%
    const regex = /([A-Z]{2,5})([0-9,]+\.[0-9]{2})([+-][0-9]+\.[0-9]+%)/g;
    const prices: any = {};
    let match;
    let count = 0;

    while ((match = regex.exec(text)) !== null) {
        const rawTicker = match[1];
        const price = parseFloat(match[2].replace(/,/g, ""));
        const ticker = TICKER_NORM[rawTicker] || rawTicker;
        prices[ticker] = price;
        count++;
    }
    return { prices, count };
}

async function run() {
    console.log("🕵️  Probing Safari tabs for official NSE data stream...");
    const text = getSafariText();
    
    if (text === "Not Found" || !text) {
        console.error("❌ No Safari tab found with nse.co.ke or bdafrica.com.");
        console.log("💡 Please open https://www.nse.co.ke/ in Safari and try again.");
        return;
    }

    const { prices, count } = parseTickerString(text);
    
    if (count === 0) {
        console.error("❌ Failed to parse ticker string. Check if the page has the scrolling ticker visible.");
        return;
    }

    console.log(`✅ Extracted ${count} official prices from Safari.`);
    
    const data = JSON.parse(fs.readFileSync(MASTER_DATA_FILE, "utf-8"));
    if (!data.market) data.market = {};
    
    // Merge or Update
    data.market.prices = { ...data.market.prices, ...prices };
    data.market.lastUpdated = new Date().toISOString();
    data.market.source = "NSE/BD-Official (Safari)";

    fs.writeFileSync(MASTER_DATA_FILE, JSON.stringify(data, null, 3));
    console.log("💾 Master database updated with official prices.");

    try {
        console.log("📤 Syncing to Cloudflare R2...");
        execSync("wrangler r2 object put kenya-roic-financials/nse-data.json --file data/nse-data.json", { stdio: "inherit" });
    } catch (e) {}
}

run();
