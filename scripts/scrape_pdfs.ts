import * as fs from 'fs';
import * as path from 'path';
import * as cheerio from 'cheerio';

interface PDLLink {
  date: string;
  company: string;
  subject: string;
  link: string;
  year: number;
}

const BASE_URL = 'https://www.nse.co.ke/listed-company-announcements/';
const DATA_DIR = path.join(process.cwd(), 'data');

async function scrape() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
  }

  const allPdfs: PDLLink[] = [];
  let page = 1;
  let keepGoing = true;

  console.log("🚀 Starting scraper (Cheerio + Fetch)...");

  while (keepGoing) {
    const url = page === 1 ? BASE_URL : `${BASE_URL}page/${page}/`;
    console.log(`\n📄 Fetching Page ${page}: ${url}`);

    try {
      const resp = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });

      if (resp.status === 404) {
        console.log("🛑 404 reached. Stopping.");
        break;
      }

      if (!resp.ok) {
        console.error(`❌ Error fetching page ${page}: ${resp.status}`);
        break;
      }

      const html = await resp.text();
      const $ = cheerio.load(html);
      
      let foundOnPage = 0;
      let minYearOnPage = 2030;

      // Select all links ending in .pdf
      $('a[href$=".pdf"]').each((_, el) => {
        const link = $(el).attr('href') || '';
        const parent = $(el).closest('tr').length ? $(el).closest('tr') : $(el).closest('p, div, li');
        let fullText = parent.text().replace(/\s+/g, ' ').trim();
        
        // If context text is too short, grab previous siblings
        if (fullText.length < 20) {
            fullText += " " + parent.prev().text().replace(/\s+/g, ' ').trim();
        }

        // Try to extract date
        const yearMatch = fullText.match(/\b20(1[5-9]|2[0-5])\b/); // Matches 2015-2025
        const oldYearMatch = fullText.match(/\b201[0-4]\b/); // Matches 2010-2014

        if (oldYearMatch) {
             console.log(`   ⚠️ Found old year ${oldYearMatch[0]}. Marking stop.`);
             keepGoing = false;
        }

        let year = new Date().getFullYear();
        if (yearMatch) {
            year = parseInt(yearMatch[0]);
        }

        // Min year tracking for this page
        if (year < minYearOnPage) minYearOnPage = year;

        // Company Name Extraction Heuristic
        // Look for typical NSE tickers or known names
        // Simple heuristic: Text before "Financial" or first few words
        const subject = $(el).text().trim() || "Announcement";
        
        // We will deduplicate by link later
        allPdfs.push({
            date: "Unknown", // extraction hard without consistent structure
            company: "Unknown", // refined later
            subject: fullText.substring(0, 100),
            link,
            year
        });
        foundOnPage++;
      });

      console.log(`   Found ${foundOnPage} PDF links. Min Year: ${minYearOnPage}`);

      if (foundOnPage === 0) {
        // Fallback: If no PDFs found in standard way, check if we might be blocked or structure changed
        // But likely just end of content if pages go deeper
        // We'll trust the 404 check mostly, but if 0 links for 3 pages, parse error?
        // Let's just create a safety check.
        const pageTextLen = $('body').text().length;
        if (pageTextLen < 500) {
             console.log("   ⚠️ Page content suspiciously short. Blocked?");
             break;
        }
      }

      if (minYearOnPage < 2015) {
        console.log("🛑 Reached year < 2015. Stopping.");
        keepGoing = false;
      }

      page++;
      // Polite delay
      await new Promise(r => setTimeout(r, 500));

    } catch (e) {
      console.error("Critical Error:", e);
      break;
    }
  }

  // Deduplicate
  const uniquePdfs = Array.from(new Map(allPdfs.map(item => [item.link, item])).values());

  console.log(`\n✅ Scrape Complete. Found ${uniquePdfs.length} unique PDFs.`);
  
  fs.writeFileSync(path.join(DATA_DIR, 'nse_pdf_links.json'), JSON.stringify(uniquePdfs, null, 2));
}

scrape();
