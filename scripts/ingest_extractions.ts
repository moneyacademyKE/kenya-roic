import { GoogleGenerativeAI } from "@google/generative-ai";
import * as fs from "fs";
import * as path from "path";

const EXTRACTIONS_DIR = path.join(process.cwd(), "data/extractions");
const DATA_FILE = path.join(process.cwd(), "data/nse-data.json");
const API_KEY = process.env.GEMINI_API_KEY || "";

if (!API_KEY) {
  console.error("❌ Missing GEMINI_API_KEY environment variable.");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

async function withRetry<T>(fn: () => Promise<T>, retries = 5, backoff = 2000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    if (retries > 0 && (error.message?.includes("429") || error.message?.includes("Too Many Requests"))) {
      console.warn(`⏳ Rate limit hit. Waiting ${backoff}ms before retry... (${retries} retries left)`);
      await new Promise(r => setTimeout(r, backoff));
      return withRetry(fn, retries - 1, backoff * 2);
    }
    throw error;
  }
}

// Ticker Mapping (Heuristic)
const TICKER_MAP: Record<string, string> = {
  "Absa-Bank": "ABSA",
  "Bamburi-Cement": "BAMB",
  "British-American-Tobacco": "BAT",
  "BAT-Kenya": "BAT",
  "B.O.C-Kenya": "BOC",
  "Britam-Holdings": "BRIT",
  "Carbacid-Investments": "CARB",
  "CIC-Insurance": "CIC",
  "Co-operative-Bank": "COOP",
  "Centum-Investment": "CTUM",
  "Diamond-Trust": "DTK",
  "East-African-Breweries": "EABL",
  "EABL": "EABL",
  "Eaagads": "EGAD",
  "Equity-Group": "EQTY",
  "Flame-Tree": "FIRE",
  "HomeAfrika": "HAFR",
  "HF-Group": "HFCK",
  "I&M-Holdings": "IMH",
  "IM-Group": "IMH",
  "Jubilee-Holdings": "JUB",
  "KCB-Group": "KCB",
  "KCB": "KCB",
  "KenGen": "KEGN",
  "Kenya-Re-Insurance": "KNRE",
  "Kenya-Power": "KPLC",
  "Kenya-Airways": "KQ",
  "Kakuzi": "KUKZ",
  "Liberty-Kenya": "LBTY",
  "Liberty-Holdings": "LBTY",
  "Longhorn-Publishers": "LKL",
  "Mumias-Sugar": "MSC",
  "Nairobi-Business-Ventures": "NBV",
  "NCBA-Group": "NCBA",
  "NCBA": "NCBA",
  "Nation-Media": "NMG",
  "Nairobi-Securities-Exchange": "NSE",
  "East-African-Portland": "PORT",
  "Sasini": "SASN",
  "Stanbic-Holdings": "SBIC",
  "Scangroup": "SCAN",
  "Standard-Chartered": "SCBK",
  "Safaricom": "SCOM",
  "Total-Kenya": "TOTL",
  "TotalEnergies": "TOTL",
  "TPS-Eastern-Africa": "TPSE",
  "Unga-Group": "UNGA",
  "Williamson-Tea": "WTK",
  "Express-Kenya": "XPRS",
  "Standard-Group": "SGL",
  "Uchumi": "UCHM",
  "Crown-Paints": "CRWN",
  "E.A.-Cables": "CABL",
  "Umeme": "UMME",
  "Sanlam": "SLAM",
  "Olympia-Capital": "OCH",
  "Trans-Century": "TCL",
  "Eveready": "EVRD",
  "Homeboyz": "HBE",
  "Laptrust": "LAPR",
  "Kapchorua": "KAPC",
  "Limuru-Tea": "LIMT",
  "BK-Group": "BK",
  "Family-Bank": "FAMB",
  "Kenya-Mortgage": "KMRC",
  "Africa-Mega": "AMAC"
};

function getTicker(filename: string): string | null {
  const cleanName = filename.toLowerCase();
  // First try exact ticker matches if surrounded by hyphens or at start
  const tickers = Object.values(TICKER_MAP);
  for (const t of tickers) {
    const pattern = new RegExp(`(^|[-])${t.toLowerCase()}([-]|$)`);
    if (pattern.test(cleanName)) return t;
  }
  
  // Then try heuristic map
  for (const [key, ticker] of Object.entries(TICKER_MAP)) {
    if (cleanName.includes(key.toLowerCase())) return ticker;
  }
  return null;
}

async function parseMarkdownToJSON(content: string): Promise<any> {
  const taxonomy = fs.readFileSync("data/financial_taxonomy.md", "utf-8");
  const prompt = `
Task: Convert the following Markdown financial extraction into a structured JSON "metrics" object.

Rules:
1. Only extract NUMERIC values. 
2. Normalize all currency values to BILLIONS (e.g., 1,000M = 1.0).
3. Be EXHAUSTIVE and AGGRESSIVE in mapping raw labels to the Standard Keys defined in the Master Taxonomy below.

Master Taxonomy:
${taxonomy}

Format: { "YEAR": { "Standard Key": value, ... }, ... }

Relevant Content:
${content}

Return ONLY the JSON object. 
If a value is not found, use null. If it can be calculated from other extracted fields (e.g. FCF, ROE, PBT, Net Interest Income), ALWAYS calculate it.
`.trim();


  try {
    const result = await withRetry(() => model.generateContent(prompt));
    const text = (await result.response).text().trim();
    // Strip markdown code blocks if present
    const jsonStr = text.replace(/```json|```/g, "").trim();
    return JSON.parse(jsonStr);
  } catch (e: any) {
    console.error("❌ Failed to parse/generate for document:", e.message);
    return null;
  }
}

const INGESTED_LOG = path.join(process.cwd(), "data/ingested_log.json");

async function ingest() {
  const files = fs.readdirSync(EXTRACTIONS_DIR).filter(f => f.endsWith(".md"));
  let masterData: any = { companies: [], financials: {} };
  let ingestedFiles: string[] = [];

  if (fs.existsSync(DATA_FILE)) {
    masterData = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
  }
  
  if (fs.existsSync(INGESTED_LOG)) {
    ingestedFiles = JSON.parse(fs.readFileSync(INGESTED_LOG, "utf-8"));
  }

  console.log(`🔍 Scanning ${files.length} extractions...`);
  let newIngestedCount = 0;

  for (const file of files) {
    if (ingestedFiles.includes(file)) {
      // console.log(`⏭️ Skipping ${file} (already ingested)`);
      continue;
    }

    const ticker = getTicker(file);
    if (!ticker) {
      console.warn(`⚠️ No ticker found for ${file}. Skipping.`);
      continue;
    }

    const content = fs.readFileSync(path.join(EXTRACTIONS_DIR, file), "utf-8");
    if (content.startsWith("REJECTED_BY_QUALITY_FILTER")) continue;

    console.log(`📦 Ingesting ${file} for Ticker: ${ticker}...`);
    const metrics = await parseMarkdownToJSON(content);
    
    if (metrics) {
      // Merge financials
      if (!masterData.financials[ticker]) {
        masterData.financials[ticker] = { name: ticker, sector: "Unknown", metrics: {}, ratios: {} };
      }

      // Ensure company exists in companies list (for homepage visibility)
      const companyExists = masterData.companies.some((c: any) => c.ticker === ticker);
      if (!companyExists) {
        console.log(`🆕 Registering new company: ${ticker}`);
        masterData.companies.push({
          ticker,
          name: masterData.financials[ticker].name || ticker,
          sector: masterData.financials[ticker].sector || "Unknown"
        });
        // Keep strictly alphabetical
        masterData.companies.sort((a: any, b: any) => a.ticker.localeCompare(b.ticker));
      }
      
      // Deep merge metrics
      for (const [year, data] of Object.entries(metrics)) {
        masterData.financials[ticker].metrics[year] = {
          ...(masterData.financials[ticker].metrics[year] || {}),
          ...(data as object)
        };
      }
      
      ingestedFiles.push(file);
      newIngestedCount++;
      
      // Save state incrementally
      // Save state incrementally
      fs.writeFileSync(DATA_FILE, JSON.stringify(masterData, null, 2));
      fs.writeFileSync(INGESTED_LOG, JSON.stringify(ingestedFiles, null, 2));
      console.log(`✅ Saved ${ticker} data.`);
      
      // Auto-Deploy every 50 items to avoid hitting Cloudflare limits
      if (newIngestedCount % 50 === 0) {
        await deployToR2();
      }

      // Throttle to respect rate limits
      await new Promise(r => setTimeout(r, 1000));
    }
  }

  if (newIngestedCount === 0) {
    console.log("💤 No new files to ingest.");
  } else {
    console.log(`\n🎉 Ingestion complete. ${newIngestedCount} new files merged.`);
    // Final deploy for any remainders
    if (newIngestedCount % 50 !== 0) {
        await deployToR2();
    }
  }
}

async function deployToR2() {
    console.log("🚀 Auto-Deploying to Cloudflare R2...");
    const proc = Bun.spawn([
      "npx", "wrangler", "r2", "object", "put", 
      "kenya-roic-financials/nse-data.json", 
      "--file", "data/nse-data.json",
      "--remote"
    ], {
      env: { 
        ...process.env,
        CLOUDFLARE_EMAIL: "iamkingori@gmail.com",
        CLOUDFLARE_API_KEY: "013dac06d0e4f28ee42433f39a048fb95fe75",
        CLOUDFLARE_ACCOUNT_ID: "c61fd30bce61d2d26de34db53b001e3d"
      }
    });

    const output = await new Response(proc.stdout).text();
    if (output.includes("Upload complete")) {
      console.log("✅ Cloudflare R2 Updated Automatically.");
    } else {
      console.log("⚠️ R2 Upload Output:", output);
    }
}

// Simple loop to watch for new files every 30 seconds
async function watch() {
  console.log("👀 Starting Ingestion Watcher (Polling every 30s)...");
  while (true) {
    await ingest();
    await new Promise(r => setTimeout(r, 30000));
  }
}

watch();
