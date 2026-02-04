
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data/nse-data.json');

interface Company {
  ticker: string;
  name: string;
  sector: string;
}

interface NSEData {
  companies: Company[];
  financials: Record<string, any>;
}

function backfill() {
  if (!fs.existsSync(DATA_FILE)) {
    console.error("❌ Data file not found:", DATA_FILE);
    return;
  }

  const data: NSEData = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  const existingTickers = new Set(data.companies.map(c => c.ticker));
  let addedCount = 0;

  for (const ticker of Object.keys(data.financials)) {
    if (!existingTickers.has(ticker)) {
      console.log(`➕ Adding missing ticker to companies list: ${ticker}`);
      
      // Try to get name/sector from financials if available, otherwise default
      const fin = data.financials[ticker];
      
      data.companies.push({
        ticker,
        name: fin.name || ticker,
        sector: fin.sector || "Unknown"
      });
      
      addedCount++;
    }
  }

  if (addedCount > 0) {
    // Sort companies alphabetically
    data.companies.sort((a, b) => a.ticker.localeCompare(b.ticker));
    
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    console.log(`✅ Backfilled ${addedCount} companies into nse-data.json`);
  } else {
    console.log("✨ No missing companies found.");
  }
}

backfill();
