
import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

const OUTPUT_DIR = path.join(process.cwd(), 'data/roic_benchmarks');
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

async function capture() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 1200 },
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();

  console.log("🚀 Navigating to roic.ai/company/AAPL...");
  try {
    // Use 'commit' to get past the initial load even if network stays busy
    await page.goto('https://roic.ai/company/AAPL', { waitUntil: 'commit', timeout: 60000 });
    
    // Wait for the main container or header
    await page.waitForSelector('h1', { timeout: 30000 });
    console.log("✅ Landing page loaded.");

    const tabs = ['Summary', 'Financials', 'Ratios'];
    
    for (const tab of tabs) {
      console.log(`📸 Processing ${tab} tab...`);
      
      // Navigate to tab
      if (tab !== 'Summary') {
        const tabButton = page.getByRole('link', { name: tab, exact: true }).or(page.getByText(tab, { exact: true }));
        if (await tabButton.count() > 0) {
            await tabButton.first().click();
            await page.waitForTimeout(3000); 
        }
      }

      // Deep scroll in chunks to ensure all data is rendered
      console.log(`📜 Scrolling ${tab}...`);
      for (let i = 0; i < 10; i++) {
        await page.mouse.wheel(0, 1500);
        await page.waitForTimeout(500);
      }
      
      // Scroll back up to capture the top part if fullPage is not enough or flaky
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(1000);

      await page.screenshot({ 
        path: path.join(OUTPUT_DIR, `apple_${tab.toLowerCase()}.png`), 
        fullPage: true 
      });
      console.log(`✅ Saved ${tab} screenshot.`);
    }

  } catch (e) {
    console.error("❌ Capture failed:", e.message);
    await page.screenshot({ path: path.join(OUTPUT_DIR, 'failure_retry.png'), fullPage: true });
  } finally {
    await browser.close();
  }
}

capture();
