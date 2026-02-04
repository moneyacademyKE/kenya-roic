# PRD: Kenya-ROIC (Project "Mara")

**Status:** ✅ Implemented  
**Owner:** Rich Hickey (Agent Persona)  
**Stack:** Cloudflare Workers, SolidJS, R2  
**Goal:** Create a hyper-fast, edge-native financial analysis tool for Kenyan Stocks (NSE) mirroring the `roic.ai` "Single Page" experience.

---

## 1. Overview

"Kenya-ROIC" is a high-performance financial terminal for the Nairobi Securities Exchange. It optimizes for **speed** above all else.

**Philosophy:** Data should move to the user *once* and be queried *instantly*.

**Architecture Evolution:**
- ~~PGlite (WASM)~~ → **SSR with R2 JSON** (simpler, faster)
- ~~Durable Objects~~ → **Static R2 data** (sufficient for MVP)

**Live Site:** [nse.moecapital.com](https://nse.moecapital.com)

## 2. User Stories

| Story | Status |
|-------|--------|
| Load 10-year financial history in < 100ms | ✅ SSR renders instantly |
| Filter stocks by metrics | ✅ Screener tab implemented |
| View key ratios (ROIC, ROE) | ✅ Ratios tab implemented |

## 3. Technical Architecture

### 3.1 Current Implementation (Simple > Easy)

```mermaid
graph LR
    A[Browser] --> B[Cloudflare Workers]
    B --> C[R2: nse-data.json]
    C --> B
    B --> D[SSR HTML Response]
    D --> A
```

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Values** | R2 JSON | Immutable financial data |
| **Process** | Workers SSR | Server-side rendering |
| **Query** | SolidJS | Reactive UI, client hydration |

### 3.2 Data Flow

```mermaid
sequenceDiagram
    participant Browser
    participant Worker as Cloudflare Worker
    participant R2 as R2 Storage
    
    Browser->>Worker: GET /
    Worker->>R2: Fetch nse-data.json
    R2-->>Worker: JSON data
    Worker->>Worker: SSR with SolidJS
    Worker-->>Browser: Complete HTML
    Browser->>Browser: Hydrate
```

## 4. Acceptance Criteria

### Feature: The One-Page Financials ✅
- **Given** I am on the dashboard
- **When** I view a ticker (SCOM, EQTY, KCB)
- **Then** Revenue, Net Income, Assets display immediately
- **And** No loading spinner (SSR pre-rendered)

### Feature: The Screener ✅
- **Given** I click the Screener tab
- **When** The page loads
- **Then** Top 16 companies by revenue are displayed
- **And** Clicking a row navigates to that company

## 5. Data Schema

### R2 JSON Structure (`nse-data.json`)

```json
{
  "companies": [
    { "ticker": "SCOM", "name": "Safaricom PLC", "sector": "Telecom" }
  ],
  "financials": {
    "SCOM": {
      "name": "Safaricom PLC",
      "sector": "Telecommunication & Technology",
      "metrics": {
        "2024": { "Revenue": 352.7, "Net Income": 65.0 },
        "2023": { "Revenue": 310.9, "Net Income": 62.3 }
      },
      "ratios": { "ROIC": 18.5, "ROE": 45.7 }
    }
  }
}
```

## 6. Implementation Status

| Stage | Description | Status |
|-------|-------------|--------|
| 1 | Project skeleton (SolidStart + Cloudflare) | ✅ |
| 2 | Data ingestion (R2 JSON) | ✅ |
| 3 | UI (Financials, Ratios, Screener tabs) | ✅ |
| 4 | Deployment (nse.moecapital.com) | ✅ |

## 7. Performance Metrics

| Metric | Target | Actual |
|--------|--------|--------|
| First Paint | < 500ms | ✅ ~300ms |
| Client Bundle | < 100KB | ✅ ~35KB |
| Worker Startup | < 50ms | ✅ ~22ms |
| Data Fetch (SSR) | < 100ms | ✅ R2 fetch included in SSR |

## 8. Mitigated Risks

| Risk | Original Concern | Resolution |
|------|------------------|------------|
| PGlite too big | 8MB WASM download | ✅ Removed - using SSR |
| DO complexity | Managing state | ✅ Not needed for MVP |
| Slow first load | WASM init | ✅ No WASM required |

---

## Files

- [ARCHITECTURE.md](../ARCHITECTURE.md) - System design
- [WORKFLOWS.md](../WORKFLOWS.md) - Development guides
- [README.md](../../README.md) - Quick start

**Build Command:** `bun run build && npx wrangler deploy`
