import * as fs from "fs";
import * as path from "path";
import { execSync } from "child_process";

// CONFIGURATION
const EXTRACTION_DIR = "data/extractions";
const MASTER_DATA_FILE = "data/nse-data.json";
const MAPPING_FILE = "data/label_mapping.json";

// LOAD MAPPING
const labelMap = JSON.parse(fs.readFileSync(MAPPING_FILE, "utf-8"));

const TICKER_MAP: any = {
  "ABSA": "ABSA", "BARCLAYS": "ABSA", "BAT": "BAT", "B A T": "BAT", "KCB": "KCB", 
  "SCOM": "SCOM", "SAFARI": "SCOM", "EQTY": "EQTY", "EQUITY": "EQTY", 
  "COOP": "COOP", "CO OPERATIVE": "COOP", "DTK": "DTK", "DIAMOND": "DTK",
  "EABL": "EABL", "EAST AFRICAN BREWERIES": "EABL", "BRIT": "BRIT", "BRITAM": "BRIT", 
  "BAMB": "BAMB", "CIC": "CIC", "NCBA": "NCBA", "NIC": "NCBA", "IM": "IM", "I&M": "IM",
  "BOC": "BOC", "HF": "HF", "HOUSING FINANCE": "HF", "SCAN": "SCAN", "WPP": "SCAN",
  "LBTY": "LBTY", "LIBERTY": "LBTY", "CARB": "CARB", "CARBACID": "CARB",
  "UNGA": "UNGA", "TOTL": "TOTL", "TOTALENERGIES": "TOTL", "TOTAL": "TOTL",
  "PORT": "PORT", "BAMBURI": "BAMB", "KEGN": "KEGN", "KENGEN": "KEGN", 
  "KPLC": "KPLC", "KENYA POWER": "KPLC", "CABL": "CABL", "EAST AFRICAN CABLES": "CABL",
  "NSE": "NSE", "NAIROBI SECURITIES": "NSE", "TPSE": "TPSE", "TPS": "TPSE", "SERENA": "TPSE",
  "CTUM": "CTUM", "CENTUM": "CTUM", "OCH": "OCH", "ORCHARD": "OCH", "OLYMPIA": "OCH",
  "SGL": "SGL", "STANDARD GROUP": "SGL", "KAPU": "KAPU", "LIME": "LIME", 
  "CRWN": "CRWN", "CROWN PAINTS": "CRWN", "LAPR": "LAPR", "LAPTRUST": "LAPR",
  "CGEN": "CGEN", "CAR & GENERAL": "CGEN", "CAR GENERAL": "CGEN",
  "FAHR": "FAHR", "FAHARI": "FAHR", "ILAM": "FAHR", "KMRC": "KMRC", "ACORN": "ACORN",
  "KUKZ": "KUKZ", "KAKUZI": "KUKZ", "SASN": "SASN", "SASINI": "SASN", "WTK": "WTK",
  "WILLIAMSON": "WTK", "KAPCHORUA": "KAPU", "EGAD": "EGAD", "EAAGADS": "EGAD",
  "KQ": "KQ", "KENYA AIRWAYS": "KQ", "KNRE": "KNRE", "KENYA RE": "KNRE",
  "FIRE": "FIRE", "SAMEER": "FIRE", "NMG": "NMG", "NATION MEDIA": "NMG",
  "LKL": "LKL", "LONGHORN": "LKL", "PAX": "PAX", "SANLAM": "PAX", "SBIC": "SBIC",
  "STANBIC": "SBIC", "SCBK": "SCBK", "STANDARD CHARTERED": "SCBK", "TCL": "TCL",
  "TRANSCENTURY": "TCL", "JUB": "JUB", "JUBILEE": "JUB", "MSC": "MSC", "MUMIAS": "MSC",
  "UCHM": "UCHM", "UCHUMI": "UCHM", "UMME": "UMME", "UMEME": "UMME", "HAFR": "HAFR",
  "HOME AFRIKA": "HAFR", "HBE": "HBE", "HOMEBOYZ": "HBE", "FTGH": "FTGH", "FLAME TREE": "FTGH",
  "BK": "BK", "ARM": "ARM", "DEACONS": "DCON", "DCON": "DCON", "NBK": "NBK",
  "NATIONAL BANK": "NBK", "NBV": "NBV", "UAP": "UAP", "KURW": "KURW", "KURWITU": "KURW",
  "GLD": "GLD", "NEWGOLD": "GLD", "SHAF": "SHAF", "SHELTER": "SHAF", "BOND": "BOND"
};

function getTicker(filename: string): string | null {
  const cleanFilename = filename.toUpperCase().replace(/[^A-Z0-9\s]/g, " ").replace(/\s+/g, " ");
  for (const [key, val] of Object.entries(TICKER_MAP)) {
    const cleanKey = key.toUpperCase().replace(/[^A-Z0-9\s]/g, " ").replace(/\s+/g, " ");
    if (cleanFilename.includes(cleanKey)) return val as string;
  }
  return null;
}

function extractDateFromFilename(filename: string, content: string): string {
  const dateMatch = filename.match(/^20\d{6}/);
  if (dateMatch) return `${dateMatch[0].slice(0,4)}-${dateMatch[0].slice(4,6)}-${dateMatch[0].slice(6,8)}`;
  const preview = content.slice(0, 1000);
  const textDateMatch = preview.match(/(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(20\d{2})/i);
  if (textDateMatch) {
     const months: any = { jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06", jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12" };
     const m = months[textDateMatch[2].toLowerCase().slice(0, 3)];
     const d = textDateMatch[1].padStart(2, "0");
     return `${textDateMatch[3]}-${m}-${d}`;
  }
  const yearMatch = filename.match(/20\d{2}/);
  return yearMatch ? yearMatch[0] : "2024";
}

function extractInsights(content: string, filename: string): any[] {
  const insights: any[] = [];
  const lines = content.split("\n");
  lines.forEach(line => {
    if (line.match(/dividend of KSh|dividend of FRW|interim dividend|final dividend/i)) {
      if (line.length > 20 && line.length < 300 && !line.includes("|")) insights.push({ category: "Dividend", content: line.trim(), source: filename });
    }
    if (line.match(/unqualified opinion|qualified opinion|emphasis of matter|material uncertainty/i)) {
        if (line.length > 30 && line.length < 400 && !line.includes("|")) insights.push({ category: "Audit", content: line.trim(), source: filename });
    }
    if (line.match(/appointed as|resignation of|Managing Director|CEO|Chairman of the Board/i)) {
        if (line.length > 15 && line.length < 350 && !line.includes("|")) insights.push({ category: "Governance", content: line.trim(), source: filename });
    }
    if (line.match(/active customers|number of employees|market share|headcount/i)) {
        if (line.length > 10 && line.length < 300 && !line.includes("|")) insights.push({ category: "Operational", content: line.trim(), source: filename });
    }
    if (line.match(/Top 10 share|Principal share|Shareholding of/i)) {
        if (line.length > 10 && line.length < 300 && !line.includes("|")) insights.push({ category: "Ownership", content: line.trim(), source: filename });
    }
    if (line.match(/CEO Quote|Message from the CEO|said the CEO/i) || (line.startsWith(">") && line.length > 100)) {
        if (line.length > 50 && line.length < 600) insights.push({ category: "Strategy", content: line.trim(), source: filename });
    }
  });
  return insights;
}

function normalizeLabel(label: string): string | null {
  let cleaned = label.replace(/\*\*|\*|\[|\]/g, "").trim();
  cleaned = cleaned.replace(/^[0-9.]+\s+/, ""); 
  cleaned = cleaned.replace(/^\([a-z]\)\s+/, ""); 
  if (labelMap[cleaned]) return labelMap[cleaned];
  const tokens = cleaned.toLowerCase();
  const mappings: any = {
    "revenue": "Revenue", "turnover": "Revenue", "net revenue": "Revenue",
    "profit for the year": "Net Income", "profit after tax": "Net Income", "profit for the period": "Net Income",
    "total assets": "Total Assets", "total liabilities": "Total Liabilities",
    "total equity": "Total Equity", "shareholders' funds": "Total Equity",
    "net assets": "Total Equity", "share capital": "Share Capital",
    "staff costs": "Staff Costs", "core capital": "Core Capital",
    "liquidity ratio": "Liquidity Ratio %", "total risk weighted assets": "Total Risk Weighted Assets",
    "loan loss provision": "Loan Loss Provision", "gross earned premium": "Gross Earned Premiums"
  };
  for (const [key, val] of Object.entries(mappings)) {
    if (tokens.includes(key)) return val as string;
  }
  return null;
}

function parseYear(yearStr: string): string | null {
  const match = yearStr.match(/20\d{2}/);
  return match ? match[0] : null;
}

function normalizeValue(valStr: string, docScale: number): number | null {
  const cleaned = valStr.replace(/,/g, "").replace(/\(/g, "-").replace(/\)/g, "").trim();
  const num = parseFloat(cleaned);
  if (isNaN(num)) return null;
  
  // Heuristic adjustment if scale seems wrong
  let adjusted = num * docScale;
  const abs = Math.abs(adjusted);
  
  // If result is > 500,000 (Trillion in KES), likely scale was wrong
  if (abs > 500000) return adjusted / 1000;
  
  return adjusted;
}

async function processFile(filePath: string, data: any) {
  const filename = path.basename(filePath);
  const ticker = getTicker(filename);
  if (!ticker) return false;
  const content = fs.readFileSync(filePath, "utf-8");
  if (!data.financials[ticker]) data.financials[ticker] = { metrics: {}, ratios: {}, announcements: [], insights: [] };
  const date = extractDateFromFilename(filename, content);
  data.financials[ticker].announcements.push({ date, title: filename.replace(".pdf.md", "").replace(/-/g, " "), file: filename });
  const fileInsights = extractInsights(content, filename);
  fileInsights.forEach(ins => data.financials[ticker].insights.push({ ...ins, date }));
  
  // Detect Doc Scale
  let docScale = 1; // Default to Billions
  if (content.match(/\(KES Mn\)|Kshs Mn|KES Million|\(KES Million\)/i)) docScale = 0.001;
  else if (content.match(/\(KES '000\)|Kshs '000|KES Thousands/i)) docScale = 0.000001;

  const lines = content.split("\n");
  let currentYearHeaders: string[] = [];
  let headerColIndices: number[] = [];
  lines.forEach(line => {
    if (line.includes("|") && line.match(/20\d{2}/)) {
      const parts = line.split("|").map(p => p.trim());
      const detectedYears = parts.map(p => parseYear(p) || "");
      if (detectedYears.some(y => y !== "")) {
        headerColIndices = [];
        detectedYears.forEach((yr, i) => {
          if (yr !== "" && (parts[i].toUpperCase().includes("GROUP") || parts[i].toUpperCase().includes("CONSOLIDATED") || (!parts[i].toUpperCase().includes("KENYA") && !parts[i].toUpperCase().includes("ETHIOPIA")))) {
             headerColIndices.push(i);
          }
        });
        currentYearHeaders = detectedYears;
      }
    }
    if (line.startsWith("|") && currentYearHeaders.length > 0) {
      const parts = line.split("|").map(p => p.trim());
      if (parts.length >= 2) {
        const standardKey = normalizeLabel(parts[1]);
        if (standardKey) {
          headerColIndices.forEach(idx => {
            const year = currentYearHeaders[idx];
            if (year && idx < parts.length) {
              const val = normalizeValue(parts[idx], docScale);
              if (val !== null && data.financials[ticker].metrics[year]?.[standardKey] === undefined) {
                if (!data.financials[ticker].metrics[year]) data.financials[ticker].metrics[year] = {};
                data.financials[ticker].metrics[year][standardKey] = val;
              }
            }
          });
        }
      }
    }
  });
  return true;
}

function calculateRatios(data: any) {
    for (const ticker of Object.keys(data.financials)) {
        const company = data.financials[ticker];
        for (const year of Object.keys(company.metrics)) {
            const m = company.metrics[year];
            if (!company.ratios[year]) company.ratios[year] = {};
            const r = company.ratios[year];

            if (m["Net Income"] !== undefined && m["Total Equity"] !== undefined && Math.abs(m["Total Equity"]) > 0.01) {
                r["ROE (%)"] = (m["Net Income"] / m["Total Equity"]) * 100;
            }
            if (m["Net Income"] !== undefined && m["Total Assets"] !== undefined && Math.abs(m["Total Assets"]) > 0.01) {
                r["ROA (%)"] = (m["Net Income"] / m["Total Assets"]) * 100;
            }
            if (m["Net Income"] !== undefined && m["Revenue"] !== undefined && Math.abs(m["Revenue"]) > 0.01) {
                r["Net Margin (%)"] = (m["Net Income"] / m["Revenue"]) * 100;
            }
            if (m["Revenue"] !== undefined && m["Total Assets"] !== undefined && Math.abs(m["Total Assets"]) > 0.01) {
                r["Asset Turnover (x)"] = m["Revenue"] / m["Total Assets"];
            }
        }
    }
}

async function run() {
  const data = JSON.parse(fs.readFileSync(MASTER_DATA_FILE, "utf-8"));
  data.financials = {}; 
  const files = fs.readdirSync(EXTRACTION_DIR).filter(f => f.endsWith(".md"));
  for (const file of files) await processFile(path.join(EXTRACTION_DIR, file), data);
  calculateRatios(data);
  for (const ticker of Object.keys(data.financials)) {
      data.financials[ticker].announcements.sort((a, b) => b.date.localeCompare(a.date));
      const unique = new Map();
      data.financials[ticker].insights.forEach(ins => unique.set(ins.content, ins));
      data.financials[ticker].insights = Array.from(unique.values()).sort((a, b) => b.date.localeCompare(a.date));
  }
  fs.writeFileSync(MASTER_DATA_FILE, JSON.stringify(data, null, 3));
  console.log(`✅ Precision Analysis Finished. Processed ${Object.keys(data.financials).length} tickers.`);
  try {
     execSync("wrangler r2 object put kenya-roic-financials/nse-data.json --file data/nse-data.json", { stdio: "inherit" });
  } catch (e) {}
}
run();
