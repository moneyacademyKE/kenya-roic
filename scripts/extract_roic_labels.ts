import { chromium } from 'playwright';
import * as fs from 'fs';

async function extractLabels() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  try {
    console.log("🚀 Navigating to roic.ai...");
    await page.goto('https://roic.ai/company/AAPL', { waitUntil: 'domcontentloaded', timeout: 60000 });
    
    // Wait for the side menu or main content
    await page.waitForSelector('button');
    
    const tabs = ['Financials', 'Ratios'];
    let allExtractedLabels: string[] = [];
    
    for (const tabName of tabs) {
      console.log(`📂 Clicking ${tabName} tab...`);
      const buttons = await page.$$('button');
      for (const btn of buttons) {
        const text = await btn.innerText();
        if (text.includes(tabName)) {
          await btn.click();
          await page.waitForTimeout(3000);
          break;
        }
      }
      
      const labels = await page.evaluate(() => {
        const trs = Array.from(document.querySelectorAll('tr'));
        return trs.map(tr => {
          const cells = Array.from(tr.querySelectorAll('td, th'));
          if (cells.length > 0) {
            return cells[0].innerText.trim();
          }
          return null;
        }).filter(l => l && l.length > 2);
      });
      console.log(`✅ Found ${labels.length} labels in ${tabName}`);
      allExtractedLabels = [...allExtractedLabels, ...labels];
    }
    
    const uniqueLabels = Array.from(new Set(allExtractedLabels)).sort();
    fs.writeFileSync('data/roic_labels.json', JSON.stringify(uniqueLabels, null, 2));
    console.log(`🎉 Saved ${uniqueLabels.length} unique labels to data/roic_labels.json`);
    
  } catch (e) {
    console.error("❌ Error:", e);
  } finally {
    await browser.close();
  }
}

extractLabels();
