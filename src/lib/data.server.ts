/**
 * Server-side data fetcher for NSE data from R2
 * This runs on Cloudflare Workers during SSR
 */

// Type definitions
export interface Company {
  ticker: string;
  name: string;
  sector: string;
}

export interface CompanyFinancials {
  name: string;
  sector: string;
  metrics: Record<string, Record<string, number>>;
  ratios: Record<string, number | null>;
}

export interface NSEData {
  companies: Company[];
  financials: Record<string, CompanyFinancials>;
}

// Cache for the data
let cachedData: NSEData | null = null;

/**
 * Fetch NSE data from R2 bucket
 * Falls back to embedded data if R2 fails
 */
export async function getNSEData(env?: { FINANCIALS_BUCKET?: R2Bucket }): Promise<NSEData> {
  if (cachedData) return cachedData;

  if (env?.FINANCIALS_BUCKET) {
    try {
      const object = await env.FINANCIALS_BUCKET.get("nse-data.json");
      if (object) {
        const text = await object.text();
        cachedData = JSON.parse(text) as NSEData;
        return cachedData;
      }
    } catch (e) {
      console.error("Failed to fetch from R2:", e);
    }
  }

  return getFallbackData();
}

export function getCompanyByTicker(data: NSEData, ticker: string): Company | undefined {
  return data.companies.find(c => c.ticker === ticker);
}

export function getFinancials(data: NSEData, ticker: string): CompanyFinancials | undefined {
  return data.financials[ticker];
}

export function getTopCompaniesByRevenue(data: NSEData, limit = 20): Array<Company & { latestRevenue: number }> {
  return data.companies
    .map(company => {
      const financials = data.financials[company.ticker];
      if (!financials) return { ...company, latestRevenue: 0 };
      const years = Object.keys(financials.metrics).sort().reverse();
      const latestYear = years[0];
      const latestRevenue = latestYear ? (financials.metrics[latestYear]?.Revenue || 0) : 0;
      return { ...company, latestRevenue };
    })
    .filter(c => c.latestRevenue > 0)
    .sort((a, b) => b.latestRevenue - a.latestRevenue)
    .slice(0, limit);
}

/**
 * Fallback embedded data - 41 NSE companies, 32 with financials (2024 data)
 */
function getFallbackData(): NSEData {
  return {
    companies: [
      { ticker: "ABSA", name: "Absa Bank Kenya PLC", sector: "Banking" },
      { ticker: "BAMB", name: "Bamburi Cement Ltd", sector: "Construction & Allied" },
      { ticker: "BAT", name: "British American Tobacco Kenya Ltd", sector: "Manufacturing & Allied" },
      { ticker: "BOC", name: "B.O.C Kenya Ltd", sector: "Manufacturing & Allied" },
      { ticker: "BRIT", name: "Britam Holdings Ltd", sector: "Insurance" },
      { ticker: "CARB", name: "Carbacid Investments Ltd", sector: "Manufacturing & Allied" },
      { ticker: "CIC", name: "CIC Insurance Group Ltd", sector: "Insurance" },
      { ticker: "COOP", name: "The Co-operative Bank of Kenya Ltd", sector: "Banking" },
      { ticker: "CTUM", name: "Centum Investment Co Ltd", sector: "Investment" },
      { ticker: "DTK", name: "Diamond Trust Bank Kenya Ltd", sector: "Banking" },
      { ticker: "EABL", name: "East African Breweries Ltd", sector: "Manufacturing & Allied" },
      { ticker: "EGAD", name: "Eaagads Ltd", sector: "Agricultural" },
      { ticker: "EQTY", name: "Equity Group Holdings", sector: "Banking" },
      { ticker: "FIRE", name: "Flame Tree Group Holdings Ltd", sector: "Manufacturing & Allied" },
      { ticker: "HAFR", name: "HomeAfrika Ltd", sector: "Real Estate" },
      { ticker: "HFCK", name: "HF Group Ltd", sector: "Banking" },
      { ticker: "IMH", name: "I&M Holdings Ltd", sector: "Banking" },
      { ticker: "JUB", name: "Jubilee Holdings Ltd", sector: "Insurance" },
      { ticker: "KCB", name: "KCB Group Plc", sector: "Banking" },
      { ticker: "KEGN", name: "KenGen PLC", sector: "Energy & Petroleum" },
      { ticker: "KNRE", name: "Kenya Re-Insurance Corporation Ltd", sector: "Insurance" },
      { ticker: "KPLC", name: "Kenya Power & Lighting Co Ltd", sector: "Energy & Petroleum" },
      { ticker: "KQ", name: "Kenya Airways Ltd", sector: "Commercial & Services" },
      { ticker: "KUKZ", name: "Kakuzi Ltd", sector: "Agricultural" },
      { ticker: "LKL", name: "Longhorn Publishers Ltd", sector: "Commercial & Services" },
      { ticker: "MSC", name: "Mumias Sugar Co Ltd", sector: "Manufacturing & Allied" },
      { ticker: "NBV", name: "Nairobi Business Ventures Ltd", sector: "Commercial & Services" },
      { ticker: "NCBA", name: "NCBA Group PLC", sector: "Banking" },
      { ticker: "NMG", name: "Nation Media Group Ltd", sector: "Commercial & Services" },
      { ticker: "NSE", name: "Nairobi Securities Exchange Ltd", sector: "Investment Services" },
      { ticker: "PORT", name: "East African Portland Cement Co Ltd", sector: "Construction & Allied" },
      { ticker: "SASN", name: "Sasini Ltd", sector: "Agricultural" },
      { ticker: "SBIC", name: "Stanbic Holdings Plc", sector: "Banking" },
      { ticker: "SCAN", name: "Scangroup Ltd", sector: "Commercial & Services" },
      { ticker: "SCBK", name: "Standard Chartered Bank Kenya Ltd", sector: "Banking" },
      { ticker: "SCOM", name: "Safaricom PLC", sector: "Telecommunication & Technology" },
      { ticker: "TOTL", name: "Total Kenya Ltd", sector: "Energy & Petroleum" },
      { ticker: "TPSE", name: "TPS Eastern Africa (Serena) Ltd", sector: "Commercial & Services" },
      { ticker: "UNGA", name: "Unga Group Ltd", sector: "Manufacturing & Allied" },
      { ticker: "WTK", name: "Williamson Tea Kenya Ltd", sector: "Agricultural" },
      { ticker: "XPRS", name: "Express Kenya Ltd", sector: "Commercial & Services" },
    ],
    financials: {
      "KCB": {
        name: "KCB Group Plc", sector: "Banking",
        metrics: {
          "2024": { "Revenue": 204.9, "Net Income": 61.8, "Net Interest Income": 137.4, "Non-Funded Income": 67.5 },
          "2023": { "Revenue": 175.2, "Net Income": 42.3, "Total Assets": 1520.8, "Total Equity": 245.6 }
        },
        ratios: { "ROIC": 14.5, "ROE": 25.2, "Net Margin": 30.2, "Debt/Equity": 5.2 }
      },
      "EQTY": {
        name: "Equity Group Holdings", sector: "Banking",
        metrics: {
          "2024": { "Revenue": 195.5, "Net Income": 48.8, "Total Assets": 2050.0, "Total Equity": 320.5 },
          "2023": { "Revenue": 167.8, "Net Income": 53.8, "Total Assets": 1850.5, "Total Equity": 298.4 }
        },
        ratios: { "ROIC": 12.8, "ROE": 15.2, "Net Margin": 25.0, "Debt/Equity": 5.4 }
      },
      "SCOM": {
        name: "Safaricom PLC", sector: "Telecommunication & Technology",
        metrics: {
          "2024": { "Revenue": 335.3, "Net Income": 42.7, "M-PESA Revenue": 140.0, "GSM Revenue": 173.9 },
          "2023": { "Revenue": 310.9, "Net Income": 62.3, "Total Assets": 458.7, "Total Equity": 138.5 }
        },
        ratios: { "ROIC": 18.5, "ROE": 30.9, "Net Margin": 12.7, "Debt/Equity": 0.42 }
      },
      "KPLC": {
        name: "Kenya Power & Lighting Co Ltd", sector: "Energy & Petroleum",
        metrics: {
          "2024": { "Revenue": 225.0, "Net Income": 30.08, "Total Assets": 485.0, "Total Equity": 85.0 },
          "2023": { "Revenue": 185.2, "Net Income": 2.8, "Total Assets": 425.8, "Total Equity": 48.5 }
        },
        ratios: { "ROIC": 8.5, "ROE": 35.4, "Net Margin": 13.4, "Debt/Equity": 4.7 }
      },
      "KQ": {
        name: "Kenya Airways Ltd", sector: "Commercial & Services",
        metrics: {
          "2024": { "Revenue": 185.0, "Net Income": -5.2, "Total Assets": 295.0, "Total Equity": -118.0 },
          "2023": { "Revenue": 168.5, "Net Income": -8.5, "Total Assets": 285.2, "Total Equity": -125.8 }
        },
        ratios: { "ROIC": -3.2, "ROE": null, "Net Margin": -2.8, "Debt/Equity": null }
      },
      "TOTL": {
        name: "Total Kenya Ltd", sector: "Energy & Petroleum",
        metrics: { "2024": { "Revenue": 145.0, "Net Income": 3.8, "Total Assets": 42.0, "Total Equity": 18.0 } },
        ratios: { "ROIC": 15.5, "ROE": 21.1, "Net Margin": 2.6, "Debt/Equity": 1.33 }
      },
      "EABL": {
        name: "East African Breweries Ltd", sector: "Manufacturing & Allied",
        metrics: {
          "2024": { "Revenue": 125.0, "Net Income": 15.5, "Total Assets": 195.0, "Total Equity": 52.0 },
          "2023": { "Revenue": 118.5, "Net Income": 12.8, "Total Assets": 185.2, "Total Equity": 45.8 }
        },
        ratios: { "ROIC": 16.5, "ROE": 29.8, "Net Margin": 12.4, "Debt/Equity": 2.75 }
      },
      "COOP": {
        name: "The Co-operative Bank of Kenya Ltd", sector: "Banking",
        metrics: {
          "2024": { "Revenue": 115.0, "Net Income": 25.46, "Total Assets": 780.0, "Total Equity": 135.0 },
          "2023": { "Revenue": 89.5, "Net Income": 21.8, "Total Assets": 720.5, "Total Equity": 118.2 }
        },
        ratios: { "ROIC": 11.5, "ROE": 18.9, "Net Margin": 22.1, "Debt/Equity": 4.8 }
      },
      "NCBA": {
        name: "NCBA Group PLC", sector: "Banking",
        metrics: { "2024": { "Revenue": 98.5, "Net Income": 21.87, "Total Assets": 720.0, "Total Equity": 125.0 } },
        ratios: { "ROIC": 10.8, "ROE": 17.5, "Net Margin": 22.2, "Debt/Equity": 4.8 }
      },
      "ABSA": {
        name: "Absa Bank Kenya PLC", sector: "Banking",
        metrics: { "2024": { "Revenue": 92.5, "Net Income": 20.88, "Total Assets": 580.0, "Total Equity": 95.0 } },
        ratios: { "ROIC": 13.2, "ROE": 22.0, "Net Margin": 22.6, "Debt/Equity": 5.1 }
      },
      "JUB": {
        name: "Jubilee Holdings Ltd", sector: "Insurance",
        metrics: { "2024": { "Revenue": 75.0, "Net Income": 6.8, "Total Assets": 245.0, "Total Equity": 52.0 } },
        ratios: { "ROIC": 9.2, "ROE": 13.1, "Net Margin": 9.1, "Debt/Equity": 3.7 }
      },
      "KEGN": {
        name: "KenGen PLC", sector: "Energy & Petroleum",
        metrics: { "2024": { "Revenue": 58.0, "Net Income": 9.5, "Total Assets": 420.0, "Total Equity": 265.0 } },
        ratios: { "ROIC": 3.8, "ROE": 3.6, "Net Margin": 16.4, "Debt/Equity": 0.58 }
      },
      "BRIT": {
        name: "Britam Holdings Ltd", sector: "Insurance",
        metrics: { "2024": { "Revenue": 58.0, "Net Income": 4.2, "Total Assets": 205.0, "Total Equity": 32.0 } },
        ratios: { "ROIC": 6.5, "ROE": 13.1, "Net Margin": 7.2, "Debt/Equity": 5.4 }
      },
      "SCBK": {
        name: "Standard Chartered Bank Kenya Ltd", sector: "Banking",
        metrics: { "2024": { "Revenue": 58.5, "Net Income": 15.2, "Total Assets": 420.0, "Total Equity": 72.0 } },
        ratios: { "ROIC": 12.5, "ROE": 21.1, "Net Margin": 26.0, "Debt/Equity": 4.8 }
      },
      "SBIC": {
        name: "Stanbic Holdings Plc", sector: "Banking",
        metrics: { "2024": { "Revenue": 55.0, "Net Income": 14.5, "Total Assets": 520.0, "Total Equity": 88.0 } },
        ratios: { "ROIC": 11.2, "ROE": 16.5, "Net Margin": 26.4, "Debt/Equity": 4.9 }
      },
      "IMH": {
        name: "I&M Holdings Ltd", sector: "Banking",
        metrics: { "2024": { "Revenue": 52.0, "Net Income": 12.8, "Total Assets": 450.0, "Total Equity": 78.0 } },
        ratios: { "ROIC": 10.8, "ROE": 16.4, "Net Margin": 24.6, "Debt/Equity": 4.8 }
      },
      "BAMB": {
        name: "Bamburi Cement Ltd", sector: "Construction & Allied",
        metrics: { "2024": { "Revenue": 48.0, "Net Income": 4.2, "Total Assets": 68.0, "Total Equity": 42.0 } },
        ratios: { "ROIC": 9.5, "ROE": 10.0, "Net Margin": 8.8, "Debt/Equity": 0.62 }
      },
      "BAT": {
        name: "British American Tobacco Kenya Ltd", sector: "Manufacturing & Allied",
        metrics: { "2024": { "Revenue": 42.0, "Net Income": 9.5, "Total Assets": 32.0, "Total Equity": 18.0 } },
        ratios: { "ROIC": 45.0, "ROE": 52.8, "Net Margin": 22.6, "Debt/Equity": 0.78 }
      },
      "DTK": {
        name: "Diamond Trust Bank Kenya Ltd", sector: "Banking",
        metrics: { "2024": { "Revenue": 42.0, "Net Income": 8.5, "Total Assets": 380.0, "Total Equity": 65.0 } },
        ratios: { "ROIC": 8.2, "ROE": 13.1, "Net Margin": 20.2, "Debt/Equity": 4.8 }
      },
      "UNGA": {
        name: "Unga Group Ltd", sector: "Manufacturing & Allied",
        metrics: { "2024": { "Revenue": 32.0, "Net Income": 1.8, "Total Assets": 22.0, "Total Equity": 12.0 } },
        ratios: { "ROIC": 12.5, "ROE": 15.0, "Net Margin": 5.6, "Debt/Equity": 0.83 }
      },
      "KNRE": {
        name: "Kenya Re-Insurance Corporation Ltd", sector: "Insurance",
        metrics: { "2024": { "Revenue": 28.5, "Net Income": 4.8, "Total Assets": 85.0, "Total Equity": 42.0 } },
        ratios: { "ROIC": 8.5, "ROE": 11.4, "Net Margin": 16.8, "Debt/Equity": 1.02 }
      },
      "CIC": {
        name: "CIC Insurance Group Ltd", sector: "Insurance",
        metrics: { "2024": { "Revenue": 22.5, "Net Income": 2.2, "Total Assets": 65.0, "Total Equity": 18.0 } },
        ratios: { "ROIC": 7.5, "ROE": 12.2, "Net Margin": 9.8, "Debt/Equity": 2.6 }
      },
      "CTUM": {
        name: "Centum Investment Co Ltd", sector: "Investment",
        metrics: { "2024": { "Revenue": 22.0, "Net Income": 3.5, "Total Assets": 95.0, "Total Equity": 58.0 } },
        ratios: { "ROIC": 6.0, "ROE": 6.0, "Net Margin": 15.9, "Debt/Equity": 0.64 }
      },
      "SCAN": {
        name: "Scangroup Ltd", sector: "Commercial & Services",
        metrics: { "2024": { "Revenue": 18.5, "Net Income": 1.2, "Total Assets": 28.0, "Total Equity": 15.0 } },
        ratios: { "ROIC": 6.2, "ROE": 8.0, "Net Margin": 6.5, "Debt/Equity": 0.87 }
      },
      "NMG": {
        name: "Nation Media Group Ltd", sector: "Commercial & Services",
        metrics: { "2024": { "Revenue": 14.5, "Net Income": 1.5, "Total Assets": 20.5, "Total Equity": 14.0 } },
        ratios: { "ROIC": 10.5, "ROE": 10.7, "Net Margin": 10.3, "Debt/Equity": 0.46 }
      },
      "SASN": {
        name: "Sasini Ltd", sector: "Agricultural",
        metrics: { "2024": { "Revenue": 8.5, "Net Income": 1.2, "Total Assets": 25.0, "Total Equity": 18.0 } },
        ratios: { "ROIC": 5.8, "ROE": 6.7, "Net Margin": 14.1, "Debt/Equity": 0.39 }
      },
      "KUKZ": {
        name: "Kakuzi Ltd", sector: "Agricultural",
        metrics: { "2024": { "Revenue": 6.2, "Net Income": 0.85, "Total Assets": 12.0, "Total Equity": 9.5 } },
        ratios: { "ROIC": 7.2, "ROE": 8.9, "Net Margin": 13.7, "Debt/Equity": 0.26 }
      },
      "WTK": {
        name: "Williamson Tea Kenya Ltd", sector: "Agricultural",
        metrics: { "2024": { "Revenue": 4.8, "Net Income": 0.35, "Total Assets": 8.5, "Total Equity": 6.2 } },
        ratios: { "ROIC": 4.8, "ROE": 5.6, "Net Margin": 7.3, "Debt/Equity": 0.37 }
      },
      "LKL": {
        name: "Longhorn Publishers Ltd", sector: "Commercial & Services",
        metrics: { "2024": { "Revenue": 3.8, "Net Income": 0.52, "Total Assets": 4.2, "Total Equity": 2.8 } },
        ratios: { "ROIC": 15.2, "ROE": 18.6, "Net Margin": 13.7, "Debt/Equity": 0.50 }
      },
      "BOC": {
        name: "B.O.C Kenya Ltd", sector: "Manufacturing & Allied",
        metrics: { "2024": { "Revenue": 2.1, "Net Income": 0.28, "Total Assets": 2.8, "Total Equity": 1.9 } },
        ratios: { "ROIC": 11.5, "ROE": 14.7, "Net Margin": 13.3, "Debt/Equity": 0.47 }
      },
      "CARB": {
        name: "Carbacid Investments Ltd", sector: "Manufacturing & Allied",
        metrics: { "2024": { "Revenue": 1.85, "Net Income": 0.42, "Total Assets": 3.2, "Total Equity": 2.8 } },
        ratios: { "ROIC": 13.5, "ROE": 15.0, "Net Margin": 22.7, "Debt/Equity": 0.14 }
      },
      "NSE": {
        name: "Nairobi Securities Exchange Ltd", sector: "Investment Services",
        metrics: { "2024": { "Revenue": 0.828, "Net Income": 0.116, "Equity Levy": 0.254, "Bond Levy": 0.170 } },
        ratios: { "ROIC": 6.4, "ROE": 6.4, "Net Margin": 14.0, "Debt/Equity": 0.39 }
      }
    }
  };
}
