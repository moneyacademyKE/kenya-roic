import { Title } from "@solidjs/meta";
import { createSignal, For, Show } from "solid-js";
import { createAsync, query } from "@solidjs/router";
import { getNSEData, getFinancials, getTopCompaniesByRevenue, type NSEData, type CompanyFinancials } from "~/lib/data.server";

// Server function to load NSE data
const loadNSEData = query(async (): Promise<NSEData> => {
  "use server";
  return getNSEData();
}, "nse-data");

export default function Home() {
  const [ticker, setTicker] = createSignal<string | null>(null);
  const [activeTab, setActiveTab] = createSignal("financials");

  const nseData = createAsync(() => loadNSEData());

  // All companies sorted alphabetically
  const allCompanies = () => {
    const data = nseData();
    if (!data) return [];
    return [...data.companies].sort((a, b) => a.ticker.localeCompare(b.ticker));
  };

  // Companies with financials for screener
  const topCompanies = () => {
    const data = nseData();
    if (!data) return [];
    return getTopCompaniesByRevenue(data, 30);
  };

  const company = () => {
    const data = nseData();
    const t = ticker();
    if (!data || !t) return null;
    return data.companies.find(c => c.ticker === t) || { ticker: t, name: t, sector: "Unknown" };
  };

  const financials = (): CompanyFinancials | undefined => {
    const data = nseData();
    const t = ticker();
    if (!data || !t) return undefined;
    return getFinancials(data, t);
  };

  const periods = () => {
    const fin = financials();
    if (!fin) return [];
    return Object.keys(fin.metrics).sort().reverse();
  };

  const metrics = () => {
    const fin = financials();
    if (!fin || periods().length === 0) return [];
    const firstPeriod = periods()[0];
    return Object.keys(fin.metrics[firstPeriod] || {});
  };

  const latestRevenue = () => {
    const fin = financials();
    if (!fin) return 0;
    const latest = periods()[0];
    return latest ? (fin.metrics[latest]?.Revenue || 0) : 0;
  };

  const latestNetIncome = () => {
    const fin = financials();
    if (!fin) return 0;
    const latest = periods()[0];
    return latest ? (fin.metrics[latest]?.["Net Income"] || 0) : 0;
  };

  return (
    <>
      <Title>Kenya-ROIC{ticker() ? ` | ${ticker()}` : ""}</Title>
      
      {/* Site Header */}
      <header class="site-header">
        <a href="/" class="site-logo" onClick={(e) => { e.preventDefault(); setTicker(null); }}>
          KENYA-<span>ROIC</span>
        </a>
        <Show when={ticker()}>
          <button 
            onClick={() => setTicker(null)}
            style={{ 
              padding: "8px 16px", 
              background: "var(--bg-secondary)", 
              border: "1px solid var(--border-color)",
              "border-radius": "6px",
              color: "var(--text-primary)",
              cursor: "pointer"
            }}
          >
            ← All Stocks
          </button>
        </Show>
      </header>

      {/* Homepage: All Stocks List */}
      <Show when={!ticker()}>
        <div class="content-area">
          <div class="data-section">
            <h2 class="section-title">NSE Listed Companies</h2>
            <p style={{ color: "var(--text-secondary)", "margin-bottom": "1rem", "font-size": "0.875rem" }}>
              Click any stock to view financials
            </p>
            <div class="stock-grid">
              <For each={allCompanies()}>
                {(stock) => (
                  <div 
                    class="stock-card"
                    onClick={() => { setTicker(stock.ticker); setActiveTab("financials"); }}
                  >
                    <div class="stock-card-ticker">{stock.ticker}</div>
                    <div class="stock-card-name">{stock.name}</div>
                    <div class="stock-card-sector">{stock.sector}</div>
                  </div>
                )}
              </For>
            </div>
          </div>
        </div>
      </Show>

      {/* Stock Detail View */}
      <Show when={ticker() && company()}>
        {/* Stock Header */}
        <div class="stock-header">
          <div class="stock-title-row">
            <div class="stock-logo">{ticker()!.slice(0, 2)}</div>
            <div>
              <h1 class="stock-name">{company()!.name}</h1>
              <div class="stock-meta">
                <span>{ticker()}</span>
                <span>•</span>
                <span>NSE</span>
                <span>•</span>
                <span>{company()!.sector}</span>
              </div>
            </div>
          </div>
          <Show when={financials()}>
            <div style={{ display: "flex", "align-items": "center", gap: "1rem", "margin-top": "1rem" }}>
              <span class="stock-price">KES {latestRevenue().toFixed(1)}B</span>
              <span style={{ color: "var(--text-secondary)", "font-size": "0.875rem" }}>Revenue (Latest)</span>
            </div>
          </Show>
        </div>

        {/* Navigation Tabs */}
        <nav class="nav-tabs">
          <a class={`nav-tab ${activeTab() === "summary" ? "active" : ""}`} onClick={() => setActiveTab("summary")}>Summary</a>
          <a class={`nav-tab ${activeTab() === "financials" ? "active" : ""}`} onClick={() => setActiveTab("financials")}>Financials</a>
          <a class={`nav-tab ${activeTab() === "ratios" ? "active" : ""}`} onClick={() => setActiveTab("ratios")}>Ratios</a>
        </nav>

        {/* Content Area */}
        <div class="content-area">
          
          {/* Capital Structure Stats */}
          <Show when={financials() && (activeTab() === "summary" || activeTab() === "financials")}>
            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-label">Revenue (LTM)</div>
                <div class="stat-value">KES {latestRevenue().toFixed(1)}B</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">Net Income (LTM)</div>
                <div class="stat-value">KES {latestNetIncome().toFixed(1)}B</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">ROIC</div>
                <div class="stat-value">{financials()?.ratios?.ROIC?.toFixed(1) || "-"}%</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">ROE</div>
                <div class="stat-value">{financials()?.ratios?.ROE?.toFixed(1) || "-"}%</div>
              </div>
            </div>
          </Show>

          {/* Financial Table */}
          <Show when={activeTab() === "financials"}>
            <div class="data-section">
              <h2 class="section-title">Income Statement (KES Billions)</h2>
              <Show when={financials()} fallback={<p class="loading">No financial data for {ticker()}</p>}>
                <table>
                  <thead>
                    <tr>
                      <th>Metric</th>
                      <For each={periods()}>
                        {(period) => <th>{period}</th>}
                      </For>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={metrics()}>
                      {(metric) => (
                        <tr>
                          <td class="metric-name">{metric}</td>
                          <For each={periods()}>
                            {(period) => (
                              <td class="period-val">
                                {financials()?.metrics[period]?.[metric]?.toFixed(1) || "-"}
                              </td>
                            )}
                          </For>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
              </Show>
            </div>
          </Show>

          {/* Summary Tab */}
          <Show when={activeTab() === "summary"}>
            <div class="company-description">
              <h3>Company Description</h3>
              <p>
                {company()!.name} is a leading company in the {company()!.sector} sector, 
                listed on the Nairobi Securities Exchange (NSE).
              </p>
            </div>
          </Show>

          {/* Ratios Tab */}
          <Show when={activeTab() === "ratios"}>
            <div class="data-section">
              <h2 class="section-title">Key Ratios</h2>
              <Show when={financials()?.ratios} fallback={<p class="loading">No ratio data for {ticker()}</p>}>
                <table>
                  <thead>
                    <tr>
                      <th>Ratio</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={Object.entries(financials()?.ratios || {})}>
                      {([name, value]) => (
                        <tr>
                          <td class="metric-name">{name}</td>
                          <td class="period-val">
                            {value !== null ? (typeof value === "number" ? value.toFixed(2) : value) : "N/A"}
                            {name.includes("Margin") || name === "ROIC" || name === "ROE" ? "%" : ""}
                          </td>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
              </Show>
            </div>
          </Show>

        </div>
      </Show>
    </>
  );
}
