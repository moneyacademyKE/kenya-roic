# Kenya-ROIC Architecture

> Edge-native financial terminal for Nairobi Securities Exchange data

## System Overview

```mermaid
graph TB
    subgraph "Client Browser"
        A[SolidJS App]
    end
    
    subgraph "Cloudflare Edge"
        B[Workers Runtime]
        C[R2 Storage]
        D[Static Assets]
    end
    
    A -->|HTTPS| B
    B -->|SSR Fetch| C
    B -->|Serve| D
    D --> A
```

## Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Framework** | SolidJS + SolidStart | Reactive UI with SSR |
| **Build** | Vinxi + Vite | Modern bundling |
| **Runtime** | Cloudflare Workers | Edge compute |
| **Storage** | Cloudflare R2 | JSON data storage |
| **CDN** | Cloudflare Assets | Static file serving |

## Directory Structure

```
roic/
├── src/
│   ├── app.css              # Design system
│   ├── app.tsx              # Root component
│   ├── entry-client.tsx     # Client hydration
│   ├── entry-server.tsx     # SSR handler
│   ├── lib/
│   │   └── data.server.ts   # R2 data fetcher
│   └── routes/
│       └── index.tsx        # Main page
├── data/
│   └── nse-data.json        # NSE company data
├── wrangler.toml            # Cloudflare config
└── app.config.ts            # SolidStart config
```

## Data Flow

```mermaid
sequenceDiagram
    participant Browser
    participant Worker
    participant R2
    
    Browser->>Worker: GET /
    Worker->>R2: Fetch nse-data.json
    R2-->>Worker: JSON data
    Worker->>Worker: SSR render HTML
    Worker-->>Browser: Complete HTML + hydration JS
    Browser->>Browser: Hydrate SolidJS
```

## Key Components

### 1. Data Server (`lib/data.server.ts`)
- Fetches JSON from R2 bucket
- Provides fallback embedded data
- Exports typed helpers: `getNSEData()`, `getFinancials()`, `getTopCompaniesByRevenue()`

### 2. Main Route (`routes/index.tsx`)
- Uses `query()` for server-side data loading
- `createAsync()` for reactive data access
- Four tabs: Summary, Financials, Ratios, Screener

### 3. Design System (`app.css`)
- CSS custom properties for theming
- Light/dark mode via `prefers-color-scheme`
- Professional data-dense typography

## Cloudflare Bindings

| Binding | Type | Purpose |
|---------|------|---------|
| `FINANCIALS_BUCKET` | R2 | NSE data storage |

## Performance

| Metric | Value |
|--------|-------|
| Client Bundle | ~35KB gzipped |
| Worker Startup | ~22ms |
| First Paint | <500ms |
| SSR | Full page rendered server-side |

## Deployment

```bash
# Build
bun run build

# Deploy
npx wrangler deploy
```

**Live URL:** https://nse.moecapital.com
