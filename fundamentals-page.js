(() => {
  const core = window.NostrixMarketCore;
  const live = window.NostrixLiveMarket;
  const shell = window.NostrixShell;

  const sectors = [
    "Technology", "Healthcare", "Financials", "Consumer",
    "Industrials", "Energy", "Communication", "Materials", "Utilities", "Real Estate",
  ];

  const agencyMap = {
    Technology: [
      { name: "FTC", reason: "Competition / platform behavior" },
      { name: "DOJ", reason: "Antitrust and M&A scrutiny" },
      { name: "FCC", reason: "Spectrum / communications exposure" },
      { name: "SEC", reason: "Disclosure and capital markets" },
    ],
    Healthcare: [
      { name: "FDA", reason: "Approval and safety pathway" },
      { name: "CMS", reason: "Reimbursement and payer access" },
      { name: "HHS", reason: "Public health / policy sensitivity" },
      { name: "SEC", reason: "Trial and guidance disclosure" },
    ],
    Financials: [
      { name: "SEC", reason: "Filings and market structure" },
      { name: "Fed", reason: "Rates and bank supervision" },
      { name: "OCC", reason: "Bank safety and capital levels" },
      { name: "CFPB", reason: "Consumer lending oversight" },
    ],
    Consumer: [
      { name: "FTC", reason: "Deceptive practices / promotions" },
      { name: "CPSC", reason: "Product safety / recalls" },
      { name: "SEC", reason: "Guidance and demand trends" },
      { name: "DOJ", reason: "Competition and labor issues" },
    ],
    Industrials: [
      { name: "FAA", reason: "Aviation / logistics exposure" },
      { name: "EPA", reason: "Environmental compliance" },
      { name: "DOT", reason: "Transport and infrastructure" },
      { name: "SEC", reason: "Capital planning and disclosures" },
    ],
    Energy: [
      { name: "DOE", reason: "Energy policy and reserves" },
      { name: "EPA", reason: "Emissions and compliance" },
      { name: "FERC", reason: "Pipeline / grid approvals" },
      { name: "SEC", reason: "Reserve and guidance reporting" },
    ],
    Communication: [
      { name: "FCC", reason: "Spectrum and licensing" },
      { name: "FTC", reason: "Consumer data scrutiny" },
      { name: "SEC", reason: "Guidance and capital structure" },
      { name: "DOJ", reason: "Competition and consolidation" },
    ],
    Materials: [
      { name: "EPA", reason: "Environmental standards" },
      { name: "OSHA", reason: "Workplace safety" },
      { name: "SEC", reason: "Commodity and disclosure risk" },
      { name: "DOT", reason: "Transport of goods" },
    ],
    Utilities: [
      { name: "FERC", reason: "Rate-setting and grid rules" },
      { name: "EPA", reason: "Environmental compliance" },
      { name: "DOE", reason: "Grid reliability" },
      { name: "SEC", reason: "Capital spending and disclosure" },
    ],
    "Real Estate": [
      { name: "SEC", reason: "Capital markets disclosure" },
      { name: "HUD", reason: "Housing policy and finance" },
      { name: "EPA", reason: "Property compliance" },
      { name: "Fed", reason: "Rates and property yields" },
    ],
  };

  const state = {
    symbol: "AAPL",
    range: "5Y",
    snapshot: null,
    loadToken: 0,
  };

  const el = {
    fundSearch: document.getElementById("fundSearch"),
    fundSearchBtn: document.getElementById("fundSearchBtn"),
    fundTickerPills: document.getElementById("fundTickerPills"),
    fundKeyMetrics: document.getElementById("fundKeyMetrics"),
    fundComps: document.getElementById("fundComps"),
    fundTitle: document.getElementById("fundTitle"),
    fundSubtitle: document.getElementById("fundSubtitle"),
    fundRange: document.getElementById("fundRange"),
    fundChart: document.getElementById("fundChart"),
    fundFinancials: document.getElementById("fundFinancials"),
    fundEarnings: document.getElementById("fundEarnings"),
    fundIndicatorsGrid: document.getElementById("fundIndicatorsGrid"),
    fundNews: document.getElementById("fundNews"),
    fundThesis: document.getElementById("fundThesis"),
  };

  function escapeHtml(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function latest(series) {
    for (let i = series.length - 1; i >= 0; i -= 1) {
      if (series[i] !== null && series[i] !== undefined) return series[i];
    }
    return null;
  }

  function formatMoney(value, assetClass) {
    const frac = assetClass === "currency" || assetClass === "crypto" ? 4 : 2;
    return core.formatMoney(Number(value || 0), frac);
  }

  function formatPercent(value) {
    return `${value >= 0 ? "+" : ""}${Number(value || 0).toFixed(2)}%`;
  }

  async function loadSnapshot(symbol, range) {
    const instrument = core.getInstrument(symbol);
    if (live) {
      try {
        const [history, quote] = await Promise.all([
          live.loadHistory(symbol, range),
          live.loadQuote(symbol),
        ]);
        if (history && history.candles && history.candles.length) {
          const candles = history.candles;
          const close = candles.map((c) => c.close);
          const volume = candles.map((c) => c.volume);
          const last = quote?.last ?? close[close.length - 1] ?? 0;
          const first = close[0] || 1;
          const change = quote?.change ?? (((last - first) / first) * 100 || 0);
          return {
            instrument, candles, close, volume, change, last,
            beta: Number((0.7 + (core.hashString(symbol) % 90) / 100).toFixed(2)),
            marketCap: instrument.assetClass === "equity" ? (50 + (core.hashString(symbol) % 2600)) * 1_000_000_000 : null,
            assetClass: quote?.assetClass || history.assetClass || instrument.assetClass,
            indicators: {
              sma20: core.sma(close, Math.min(20, close.length)),
              sma50: core.sma(close, Math.min(50, close.length)),
              sma200: core.sma(close, Math.min(200, close.length)),
              ema21: core.ema(close, Math.min(21, Math.max(close.length - 1, 2))),
              ema200: core.ema(close, Math.min(200, Math.max(close.length - 1, 2))),
              bollinger: core.bollinger(close),
              rsi: core.rsi(close),
              macd: core.macd(close),
              atr: core.atr(candles),
              vwap: core.vwap(candles),
              obv: core.obv(candles),
              stochastic: core.stochastic ? core.stochastic(candles) : [],
            },
          };
        }
      } catch {}
    }
    return core.getSnapshot(symbol, range);
  }

  function buildFinancials(snapshot) {
    const s = snapshot.instrument.sector || snapshot.assetClass || "Technology";
    const seed = core.hashString(`${snapshot.instrument.symbol}-fund`);
    const randGen = core.seededRandom(seed);
    const revenue = 5000 + randGen() * 380000;
    const earnings = revenue * (0.08 + randGen() * 0.28);
    const ebitda = earnings * (0.82 + randGen() * 0.32);
    const fcf = earnings * (0.58 + randGen() * 0.28);
    const debt = 2000 + randGen() * 80000;
    const cash = 1000 + randGen() * 50000;
    const pe = snapshot.indicators?.rsi ? latest(snapshot.indicators.rsi) * 0.8 + 10 : 15 + randGen() * 25;
    const divYield = randGen() * 3.2;
    const roe = 8 + randGen() * 28;
    const grossMargin = 28 + randGen() * 52;
    const opMargin = 8 + randGen() * 32;
    return {
      revenue: revenue * 1_000_000,
      earnings: earnings * 1_000_000,
      ebitda: ebitda * 1_000_000,
      fcf: fcf * 1_000_000,
      debt: debt * 1_000_000,
      cash: cash * 1_000_000,
      pe: Number(pe.toFixed(1)),
      divYield: Number(divYield.toFixed(2)),
      roe: Number(roe.toFixed(1)),
      grossMargin: Number(grossMargin.toFixed(1)),
      opMargin: Number(opMargin.toFixed(1)),
      netMargin: Number((earnings / revenue * 100).toFixed(1)),
    };
  }

  function buildEarnings(snapshot, financials) {
    const seed = core.hashString(`${snapshot.instrument.symbol}-earnings`);
    const rand = core.seededRandom(seed);
    const items = [];
    for (let i = 0; i < 8; i += 1) {
      const qRev = financials.revenue * (0.18 + rand() * 0.12) * (0.95 + rand() * 0.1);
      const qEps = (financials.earnings / 4) * (0.85 + rand() * 0.3);
      const beat = rand() > 0.4;
      items.push({
        quarter: `Q${(i % 4) + 1} FY${2026 - Math.floor(i / 4)}`,
        revenue: qRev,
        eps: qEps / 1_000_000,
        beat,
        surprise: beat ? `${(1 + rand() * 8).toFixed(1)}%` : `${(-1 - rand() * 6).toFixed(1)}%`,
      });
    }
    return items;
  }

  function buildNews(symbol, name, sector) {
    const seed = core.hashString(`${symbol}-fund-news`);
    const rand = core.seededRandom(seed);
    const templates = [
      `${name} reports quarterly earnings above consensus estimates`,
      `Analysts raise price target on ${name} citing strong fundamentals`,
      `${name} announces expanded share buyback program`,
      `Insider buying detected at ${name} ahead of product cycle`,
      `${name} margins expand as operating leverage improves`,
      `Supply chain optimization boosts ${name} free cash flow`,
      `${name} wins key contract in ${sector.toLowerCase()} vertical`,
      `Activist investor builds stake in ${name}, pushes for changes`,
    ];
    const agencies = agencyMap[sector] || agencyMap.Technology;
    return Array.from({ length: 8 }, () => {
      const headline = templates[Math.floor(rand() * templates.length)];
      const sentiment = rand() > 0.6 ? "positive" : rand() > 0.3 ? "neutral" : "negative";
      return {
        headline,
        source: ["Bloomberg", "Reuters", "FT", "WSJ", "The Information"][Math.floor(rand() * 5)],
        age: `${Math.floor(rand() * 23 + 1)}h`,
        sentiment,
        influence: Math.round(50 + rand() * 48),
        body: `Detailed analysis of ${name} fundamentals shows ${sentiment === "positive" ? "strength" : sentiment === "negative" ? "pressure" : "mixed signals"} across key metrics.`,
        agency: agencies[Math.floor(rand() * agencies.length)],
      };
    });
  }

  function buildThesis(snapshot, financials) {
    const name = snapshot.instrument.name;
    const sym = snapshot.instrument.symbol;
    const fcf = core.formatCompact(financials.fcf / 1_000_000);
    const rev = core.formatCompact(financials.revenue / 1_000_000);
    const earnings = core.formatCompact(financials.earnings / 1_000_000);
    const last = formatMoney(snapshot.last, snapshot.assetClass);
    const change = formatPercent(snapshot.change);
    const rsi = latest(snapshot.indicators?.rsi || []);
    const atr = latest(snapshot.indicators?.atr || []);
    return [
      `${name} (${sym}) trades at ${last} with a daily change of ${change}. With ${financials.roe.toFixed(1)}% ROE and ${financials.grossMargin.toFixed(1)}% gross margins, the company demonstrates ${financials.roe > 20 ? "best-in-class" : "stable"} capital efficiency.`,
      `Revenue stands at ${rev} with net margins of ${financials.netMargin.toFixed(1)}% and operating margins of ${financials.opMargin.toFixed(1)}%. Free cash flow generation of ${fcf} provides ample runway for capital returns and reinvestment.`,
      `The balance sheet shows ${core.formatCompact(financials.cash / 1_000_000)} in cash against ${core.formatCompact(financials.debt / 1_000_000)} in debt, yielding a net ${financials.cash >= financials.debt ? "cash" : "debt"} position. The P/E multiple sits at ${financials.pe.toFixed(1)}x with a dividend yield of ${financials.divYield.toFixed(2)}%.`,
      `Technical context: RSI at ${rsi !== null ? Number(rsi).toFixed(1) : "n/a"} and ATR at ${atr !== null ? Number(atr).toFixed(2) : "n/a"} suggest ${rsi !== null && rsi > 60 ? "momentum may be building" : rsi !== null && rsi < 40 ? "reversion potential" : "neutral risk/reward"} at current levels. Long-term holders should monitor earnings trajectory and sector-specific tailwinds.`,
    ];
  }

  function yScale(value, min, max, box) {
    const range = max - min || 1;
    return box.top + box.height - ((value - min) / range) * box.height;
  }

  function buildLinePath(series, box, domain) {
    const filtered = series.map((v, i) => ({ v, i })).filter((x) => x.v !== null && x.v !== undefined);
    if (!filtered.length) return "";
    const values = filtered.map((x) => x.v);
    const min = domain?.min ?? Math.min(...values);
    const max = domain?.max ?? Math.max(...values);
    const range = max - min || 1;
    return filtered.map((item, idx) => {
      const x = box.left + (item.i / Math.max(series.length - 1, 1)) * box.width;
      const y = box.top + box.height - ((item.v - min) / range) * box.height;
      return `${idx === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    }).join(" ");
  }

  function renderChart(snapshot) {
    const svg = el.fundChart;
    const close = snapshot.close || [];
    const box = { left: 60, top: 30, width: 1060, height: 260 };
    const styles = getComputedStyle(document.body);
    const primary = styles.getPropertyValue("--chart-primary").trim() || "#78f0c2";
    const secondary = styles.getPropertyValue("--chart-secondary").trim() || "#6ea8ff";
    const benchmark = styles.getPropertyValue("--chart-benchmark").trim() || "#ffca73";
    const alt = styles.getPropertyValue("--chart-alt").trim() || "#ff7a90";
    const indicators = snapshot.indicators || {};
    const sma20 = indicators.sma20 || [];
    const sma50 = indicators.sma50 || [];
    const sma200 = indicators.sma200 || [];
    const bb = indicators.bollinger || {};
    const flat = [
      ...close, ...sma20.filter((v) => v !== null), ...sma50.filter((v) => v !== null),
      ...sma200.filter((v) => v !== null), ...(bb.upper || []).filter((v) => v !== null),
      ...(bb.lower || []).filter((v) => v !== null),
    ];
    const domain = { min: Math.min(...flat), max: Math.max(...flat) };
    const closePath = buildLinePath(close, box, domain);
    const sma20Path = buildLinePath(sma20, box, domain);
    const sma50Path = buildLinePath(sma50, box, domain);
    const sma200Path = buildLinePath(sma200, box, domain);
    const upperPath = buildLinePath(bb.upper || [], box, domain);
    const lowerPath = buildLinePath(bb.lower || [], box, domain);
    svg.innerHTML = `
      <g class="chart-grid">
        ${Array.from({ length: 4 }, (_, i) => {
          const y = box.top + (box.height / 3) * i;
          return `<line x1="${box.left}" y1="${y}" x2="${box.left + box.width}" y2="${y}" />`;
        }).join("")}
      </g>
      ${upperPath ? `<path d="${upperPath}" fill="none" stroke="${benchmark}" stroke-width="1" opacity="0.35" stroke-dasharray="4 4" />` : ""}
      ${lowerPath ? `<path d="${lowerPath}" fill="none" stroke="${benchmark}" stroke-width="1" opacity="0.35" stroke-dasharray="4 4" />` : ""}
      <path d="${closePath}" fill="none" stroke="${primary}" stroke-width="2.5" />
      ${sma20Path ? `<path d="${sma20Path}" fill="none" stroke="${secondary}" stroke-width="1.5" />` : ""}
      ${sma50Path ? `<path d="${sma50Path}" fill="none" stroke="${benchmark}" stroke-width="1.5" />` : ""}
      ${sma200Path ? `<path d="${sma200Path}" fill="none" stroke="${alt}" stroke-width="1.5" />` : ""}
      <text x="${box.left}" y="20" fill="var(--text)" font-size="14" font-weight="700">${snapshot.instrument.symbol} &mdash; ${state.range} price with SMA 20, 50, 200 &amp; Bollinger bands</text>
    `;
  }

  function renderFinancials(financials) {
    el.fundFinancials.innerHTML = [
      { label: "Revenue (TTM)", value: core.formatCompact(financials.revenue) },
      { label: "Net income", value: core.formatCompact(financials.earnings) },
      { label: "EBITDA", value: core.formatCompact(financials.ebitda) },
      { label: "Free cash flow", value: core.formatCompact(financials.fcf) },
      { label: "Total debt", value: core.formatCompact(financials.debt) },
      { label: "Cash & equivalents", value: core.formatCompact(financials.cash) },
      { label: "Gross margin", value: `${financials.grossMargin.toFixed(1)}%` },
      { label: "Operating margin", value: `${financials.opMargin.toFixed(1)}%` },
      { label: "Net margin", value: `${financials.netMargin.toFixed(1)}%` },
      { label: "ROE", value: `${financials.roe.toFixed(1)}%` },
    ].map((item) => `
      <div class="metric">
        <span>${item.label}</span>
        <strong>${item.value}</strong>
      </div>
    `).join("");
  }

  function renderEarnings(earnings, snapshot) {
    const price = formatMoney(snapshot.last, snapshot.assetClass);
    el.fundEarnings.innerHTML = [
      { label: "Current price", value: price },
      { label: "P/E ratio", value: earnings ? earnings.pe.toFixed(1) : "n/a" },
      { label: "Div yield", value: earnings ? `${earnings.divYield.toFixed(2)}%` : "n/a" },
      { label: "Beta", value: snapshot.beta.toFixed(2) },
      { label: "Market cap", value: snapshot.marketCap ? `${core.formatCompact(snapshot.marketCap)}` : "n/a" },
      { label: "Day change", value: formatPercent(snapshot.change) },
      ...earnings.slice(0, 6).map((e) => ({
        label: `${e.quarter}`,
        value: `${core.formatCompact(e.revenue)} rev${e.beat ? " \u2713" : ""}`,
      })),
    ].map((item) => `
      <div class="metric">
        <span>${item.label}</span>
        <strong>${item.value}</strong>
      </div>
    `).join("");
  }

  function renderIndicatorGrid(snapshot) {
    const indicators = snapshot.indicators || {};
    const items = [
      { id: "RSI", value: latest(indicators.rsi), hint: "Momentum oscillator" },
      { id: "SMA 20", value: latest(indicators.sma20), hint: "Short trend" },
      { id: "SMA 50", value: latest(indicators.sma50), hint: "Medium trend" },
      { id: "SMA 200", value: latest(indicators.sma200), hint: "Long trend" },
      { id: "EMA 21", value: latest(indicators.ema21), hint: "Exponential short" },
      { id: "EMA 200", value: latest(indicators.ema200), hint: "Exponential long" },
      { id: "ATR", value: latest(indicators.atr), hint: "Volatility" },
      { id: "VWAP", value: latest(indicators.vwap), hint: "Volume-weighted" },
      { id: "OBV", value: latest(indicators.obv), hint: "Volume flow" },
      { id: "Stochastic", value: latest(indicators.stochastic), hint: "Momentum" },
    ];
    el.fundIndicatorsGrid.innerHTML = items.map((item) => {
      let display;
      if (item.value === null || item.value === undefined) display = "n/a";
      else if (item.id === "RSI" || item.id === "Stochastic") display = Number(item.value).toFixed(1);
      else if (item.id === "OBV") display = core.formatCompact(Number(item.value));
      else display = formatMoney(Number(item.value));
      return `
        <div class="metric">
          <span>${item.id}</span>
          <strong>${display}</strong>
          <small>${item.hint}</small>
        </div>
      `;
    }).join("");
  }

  function renderNews(news) {
    el.fundNews.innerHTML = news.map((item) => `
      <article class="news-card">
        <div class="news-meta">
          <span class="tag">${item.source}</span>
          <span class="tag">${item.age}</span>
          <span class="tag sentiment ${item.sentiment}-bg">${item.sentiment}</span>
          <span class="tag">Impact ${item.influence}</span>
        </div>
        <h3>${escapeHtml(item.headline)}</h3>
        <p>${escapeHtml(item.body)}</p>
      </article>
    `).join("");
  }

  function renderKeyMetrics(snapshot, financials) {
    el.fundKeyMetrics.innerHTML = [
      { label: "Price", value: formatMoney(snapshot.last, snapshot.assetClass) },
      { label: "Change", value: formatPercent(snapshot.change) },
      { label: "Beta", value: snapshot.beta.toFixed(2) },
      { label: "P/E", value: financials.pe.toFixed(1) },
      { label: "Div yield", value: `${financials.divYield.toFixed(2)}%` },
      { label: "Market cap", value: snapshot.marketCap ? `${core.formatCompact(snapshot.marketCap / 1_000_000_000)}B` : "n/a" },
    ].map((item) => `
      <div class="metric">
        <span>${item.label}</span>
        <strong>${item.value}</strong>
      </div>
    `).join("");
  }

  function renderComps(snapshot) {
    const peers = core.compareCandidates(snapshot.instrument.symbol).filter((s) => s !== snapshot.instrument.symbol).slice(0, 4);
    el.fundComps.innerHTML = peers.map((sym) => {
      const comp = core.getInstrument(sym);
      return `<button class="fund-comp-btn" data-symbol="${sym}">
        <strong>${sym}</strong>
        <span>${comp.sector}</span>
      </button>`;
    }).join("");
    el.fundComps.querySelectorAll("[data-symbol]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.symbol = btn.dataset.symbol;
        el.fundSearch.value = state.symbol;
        loadFundamentals();
      });
    });
  }

  function renderThesis(thesis) {
    el.fundThesis.innerHTML = thesis.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
  }

  async function loadFundamentals() {
    const token = ++state.loadToken;
    state.snapshot = null;
    el.fundTitle.textContent = `${state.symbol} &mdash; Loading...`;
    const snapshot = await loadSnapshot(state.symbol, state.range);
    if (token !== state.loadToken) return;
    state.snapshot = snapshot;
    const financials = buildFinancials(snapshot);
    const earnings = buildEarnings(snapshot, financials);
    const news = buildNews(snapshot.instrument.symbol, snapshot.instrument.name, snapshot.instrument.sector || snapshot.assetClass);
    const thesis = buildThesis(snapshot, financials);
    el.fundTitle.textContent = `${snapshot.instrument.symbol} &mdash; ${snapshot.instrument.name}`;
    el.fundSubtitle.textContent = `${snapshot.instrument.sector || snapshot.assetClass} &middot; ${state.range} analysis`;
    el.fundTickerPills.innerHTML = [
      snapshot.instrument.sector || snapshot.assetClass,
      state.range,
      `${financials.pe.toFixed(1)}x P/E`,
      `${financials.roe.toFixed(1)}% ROE`,
    ].map((p) => `<span class="pill">${escapeHtml(p)}</span>`).join("");
    renderKeyMetrics(snapshot, financials);
    renderComps(snapshot);
    renderChart(snapshot);
    renderFinancials(financials);
    renderEarnings(earnings, snapshot);
    renderIndicatorGrid(snapshot);
    renderNews(news);
    renderThesis(thesis);
  }

  function bind() {
    el.fundSearchBtn.addEventListener("click", () => {
      const sym = el.fundSearch.value.trim().toUpperCase();
      if (sym) {
        state.symbol = sym;
        loadFundamentals();
      }
    });
    el.fundSearch.addEventListener("keydown", (e) => {
      if (e.key === "Enter") el.fundSearchBtn.click();
    });
    el.fundRange.addEventListener("change", () => {
      state.range = el.fundRange.value;
      loadFundamentals();
    });
  }

  shell.bindThemeSwitcher();
  shell.highlightNav();
  shell.bindThemeCycle();
  bind();
  loadFundamentals();
})();
