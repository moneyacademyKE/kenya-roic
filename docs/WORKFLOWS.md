# Kenya-ROIC Workflows

## Development

### Local Development
```bash
# Install dependencies
bun install

# Start dev server
bun run dev
# Opens http://localhost:3000
```

### Code Structure
```
src/
├── lib/data.server.ts   # Server-side data (modify NSE data here)
├── routes/index.tsx     # UI components and layout
└── app.css              # Styling
```

---

## Data Management

### Update NSE Data

1. Edit `data/nse-data.json`:
```json
{
  "companies": [...],
  "financials": {
    "TICKER": {
      "name": "Company Name",
      "sector": "Sector",
      "metrics": { "2024": { "Revenue": 100.0 } },
      "ratios": { "ROIC": 15.0 }
    }
  }
}
```

2. Upload to R2:
```bash
npx wrangler r2 object put kenya-roic-financials/nse-data.json \
  --file=data/nse-data.json \
  --content-type="application/json" \
  --remote
```

---

## Deployment

### Build & Deploy
```bash
# Clean build
rm -rf .vinxi .output

# Build for Cloudflare
bun run build

# Deploy
npx wrangler deploy
```

### Environment Variables
Required in shell or `.env`:
```
CLOUDFLARE_EMAIL=your@email.com
CLOUDFLARE_API_KEY=your-api-key
CLOUDFLARE_ACCOUNT_ID=your-account-id
```

### Verify Deployment
```bash
# Check live site
curl -s https://nse.moecapital.com | grep -oE "(SCOM|Revenue)"

# Screenshot with Playwright
npx playwright screenshot --full-page "https://nse.moecapital.com" screenshot.png
```

---

## Adding New Features

### Add a New Tab
1. Add tab button in `routes/index.tsx`:
```tsx
<a class={`nav-tab ${activeTab() === "newtab" ? "active" : ""}`} 
   onClick={() => setActiveTab("newtab")}>New Tab</a>
```

2. Add content section:
```tsx
<Show when={activeTab() === "newtab"}>
  {/* Tab content */}
</Show>
```

### Add New Company Data
1. Add to `data/nse-data.json`
2. Upload to R2 (see Data Management)
3. Redeploy is NOT required (data fetched at runtime)

---

## Troubleshooting

### Build Errors
```bash
# Clear all caches
rm -rf .vinxi .output node_modules/.cache
bun install
bun run build
```

### R2 Access Issues
Ensure `wrangler.toml` has:
```toml
[[r2_buckets]]
binding = "FINANCIALS_BUCKET"
bucket_name = "kenya-roic-financials"
```

### SSR Not Loading Data
Check `lib/data.server.ts` fallback data is valid.
