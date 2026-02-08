import { chromium } from "playwright";

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  console.log("📸 Navigating to Homepage...");
  await page.goto("https://nse.moecapital.com", { waitUntil: "networkidle" });
  await page.screenshot({ path: "homepage_live.png", fullPage: true });
  
  // Check for KES elements on homepage
  const homepageFullText = await page.textContent("body");
  const kesMatches = homepageFullText?.match(/KES\s+[0-9,.]+/g);
  console.log(`✅ Homepage captured. Found ${kesMatches?.length || 0} price tags (KES).`);
  if (kesMatches && kesMatches.length > 0) {
      console.log("Sample prices:", kesMatches.slice(0, 5));
  }

  console.log("📸 Navigating to SCOM Ticker...");
  await page.goto("https://nse.moecapital.com/ticker/SCOM", { waitUntil: "networkidle" });
  await page.screenshot({ path: "scom_live.png", fullPage: true });
  
  // Check for SCOM specific price
  const scomText = await page.textContent("body");
  const liveBadge = await page.$("text=LIVE");
  console.log(`✅ SCOM Ticker captured. LIVE badge found: ${!!liveBadge}`);
  const scomPrices = scomText?.match(/KES\s+[0-9,.]+/g);
  console.log("SCOM Page Prices:", scomPrices?.slice(0, 5));

  await browser.close();
})();
