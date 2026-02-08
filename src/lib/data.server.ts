/**
 * Server-side data fetcher for NSE data from R2
 * This runs on Cloudflare Workers during SSR
 */

import { getRequestEvent } from "solid-js/web";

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

export interface MarketData {
  prices: Record<string, number>;
  lastUpdated: string;
  source?: string;
}

export interface NSEData {
  companies: Company[];
  financials: Record<string, CompanyFinancials>;
  market?: MarketData;
}

// Cache for the data with TTL
let cachedData: { data: NSEData, timestamp: number } | null = null;
const CACHE_TTL = 60 * 1000; // 1 minute

/**
 * Fetch NSE data from R2 bucket
 * Falls back to embedded data if R2 fails
 */
export async function getNSEData(env?: { FINANCIALS_BUCKET?: R2Bucket }): Promise<NSEData> {
  const now = Date.now();
  if (cachedData && (now - cachedData.timestamp < CACHE_TTL)) {
    return cachedData.data;
  }

  let bucket: R2Bucket | undefined = env?.FINANCIALS_BUCKET;

  if (!bucket) {
    const event = getRequestEvent();
    // @ts-ignore - Cloudflare context typing
    bucket = event?.nativeEvent?.context?.cloudflare?.env?.FINANCIALS_BUCKET;
  }

  if (bucket) {
    try {
      const object = await bucket.get("nse-data.json");
      if (object) {
        const text = await object.text();
        const data = JSON.parse(text) as NSEData;
        cachedData = { data, timestamp: now };
        return data;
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

export function getPrice(data: NSEData, ticker: string): number | null {
  return data.market?.prices[ticker] || null;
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
 * DEPRECATED: User requested full site only.
 */
function getFallbackData(): NSEData {
  return {
    companies: [], financials: {}
  };
}
