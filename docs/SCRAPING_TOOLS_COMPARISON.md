# Scraping Tools Comparison for NSE Website

| Tool | Type | Pros | Cons | Best Use Case |
|------|------|------|------|---------------|
| **Cheerio + Fetch** | HTTP + HTML Parser | • **Extremely Fast** (just text parsing)<br>• Low resource usage<br>• Reliable for standard CMS (WordPress)<br>• Easy to traverse DOM (jQuery-like) | • Cannot execute JavaScript<br>• Cannot handle dynamic content loaded via JS/AJAX matches | Static or Server-Side Rendered sites (most WordPress sites). |
| **Playwright/Puppeteer** | Headless Browser | • Handles full JS rendering<br>• Visual interactions (screenshots)<br>• Robust against anti-bot checks | • **Slow** (loads full browser)<br>• Heavy resource usage<br>• Brittle selectors (as seen in previous attempts) | Single Page Apps (SPAs) or complex interaction flows. |
| **Curl + Regex** | CLI Utilities | • Zero dependencies<br>• Instant | • Very brittle (HTML changes break regex)<br>• Hard to handle complex logic/pagination | Quick checks or downloading files. |

## Recommendation for this Task
**We are using `Cheerio + Fetch`** because:
1. **Speed**: We need to traverse 50+ pages of archives. Playwright would take 10-20 minutes; Cheerio will verify pages in seconds.
2. **Structure**: The NSE site appears to be a standard WordPress setup (`/listed-company-announcements/page/2/`), serving HTML statically.
3. **Reliability**: We avoid "Timeout" errors waiting for JS selectors. We just parse exactly what the server sends.

*Implementation: We will write a TypeScript script using `bun`, `fetch`, and `cheerio` to iterate pages until we hit events from 2014.*
