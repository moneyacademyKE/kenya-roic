import { GoogleGenerativeAI } from "@google/generative-ai";
const TICKER_MAP: Record<string, string> = {
  "Absa-Bank": "ABSA",
  "BK-Group": "BK",
  "Liberty-Kenya": "LBTY",
  "NCBA": "NCBA",
  "Family-Bank": "FAMB"
};

function getTicker(filename: string): string | null {
  const cleanName = filename.toLowerCase();
  const tickers = Object.values(TICKER_MAP);
  for (const t of tickers) {
    const pattern = new RegExp(`(^|[-])${t.toLowerCase()}([-]|$)`);
    if (pattern.test(cleanName)) return t;
  }
  for (const [key, ticker] of Object.entries(TICKER_MAP)) {
    if (cleanName.includes(key.toLowerCase())) return ticker;
  }
  return null;
}

const tests = [
  "Liberty-Kenya-Holdings-Plc-Unaudited...",
  "BK-Group-Plc-Audited...",
  "NCBA-Group-Plc-Audited...",
  "Family-Bank-Ltd-Audited..."
];

tests.forEach(t => console.log(`${t} => ${getTicker(t)}`));
