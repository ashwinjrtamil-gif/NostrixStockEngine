(() => {
  const core = window.NostrixMarketCore;
  const live = window.NostrixLiveMarket;
  const shell = window.NostrixShell;

  const indicatorDefs = [
    { id: "sma20", label: "SMA 20", group: "overlay" },
    { id: "sma50", label: "SMA 50", group: "overlay" },
    { id: "ema21", label: "EMA 21", group: "overlay" },
    { id: "ema200", label: "EMA 200", group: "overlay" },
    { id: "bollinger", label: "Bollinger", group: "overlay" },
    { id: "vwap", label: "VWAP", group: "overlay" },
    { id: "rsi", label: "RSI", group: "oscillator" },
    { id: "macd", label: "MACD", group: "oscillator" },
    { id: "atr", label: "ATR", group: "oscillator" },
    { id: "obv", label: "OBV", group: "oscillator" },
  ];

  const rangeDefs = ["1M", "6M", "1Y", "3Y", "5Y", "10Y"];

  const sectorAgencies = {
    Technology: [
      { name: "FTC", reason: "Competition and platform scrutiny" },
      { name: "DOJ", reason: "Antitrust and M&A" },
      { name: "SEC", reason: "Disclosure and capital markets" },
      { name: "FCC", reason: "Comms and spectrum exposure" },
    ],
    Healthcare: [
      { name: "FDA", reason: "Approval and safety path" },
      { name: "CMS", reason: "Reimbursement pressure" },
      { name: "HHS", reason: "Policy and public health" },
      { name: "SEC", reason: "Trial and guidance disclosure" },
    ],
    Financials: [
      { name: "SEC", reason: "Filings and structure" },
      { name: "Fed", reason: "Rates and supervision" },
      { name: "OCC", reason: "Capital and bank oversight" },
      { name: "CFPB", reason: "Consumer lending oversight" },
    ],
    Consumer: [
      { name: "FTC", reason: "Deceptive practices" },
      { name: "CPSC", reason: "Product safety" },
      { name: "DOJ", reason: "Competition and labor" },
      { name: "SEC", reason: "Guidance and demand" },
    ],
    Industrials: [
      { name: "DOT", reason: "Transport and logistics" },
      { name: "FAA", reason: "Aviation exposure" },
      { name: "EPA", reason: "Environmental compliance" },
      { name: "SEC", reason: "Capital planning" },
    ],
    Energy: [
      { name: "DOE", reason: "Energy policy and reserves" },
      { name: "EPA", reason: "Emissions and compliance" },
      { name: "FERC", reason: "Pipeline and grid rules" },
      { name: "SEC", reason: "Reserve disclosures" },
    ],
    Communication: [
      { name: "FCC", reason: "Licensing and spectrum" },
      { name: "FTC", reason: "Data and consumer issues" },
      { name: "SEC", reason: "Guidance and capital structure" },
      { name: "DOJ", reason: "Competition and consolidation" },
    ],
    Materials: [
      { name: "EPA", reason: "Environmental standards" },
      { name: "OSHA", reason: "Workplace safety" },
      { name: "SEC", reason: "Commodity and disclosure risk" },
      { name: "DOT", reason: "Goods transport" },
    ],
    Utilities: [
      { name: "FERC", reason: "Rate and grid rules" },
      { name: "EPA", reason: "Environmental compliance" },
      { name: "DOE", reason: "Grid reliability" },
      { name: "SEC", reason: "Capex and disclosure" },
    ],
    "Real Estate": [
      { name: "SEC", reason: "Capital markets disclosure" },
      { name: "HUD", reason: "Housing policy and finance" },
      { name: "EPA", reason: "Property compliance" },
      { name: "Fed", reason: "Rates and property yields" },
    ],
  };

  const state = {
    symbol: new URLSearchParams(window.location.search).get("symbol")?.toUpperCase() || "AAPL",
    range: "10Y",
    compareMode: localStorage.getItem("nostrix-screener-compare-mode") || "SPY",
    compareSymbols: parseList(localStorage.getItem("nostrix-screener-compares"), ["SPY", "QQQ", "DIA"]),
    indicators: parseList(localStorage.getItem("nostrix-screener-indicators"), ["sma20", "sma50", "ema21", "bollinger", "vwap", "rsi"]),
    layout: "grid",
    query: "",
    assetFilter: "all",
    sectorFilter: "all",
    snapshot: null,
    compareSnapshots: [],
    searchResults: { quotes: [], news: [] },
    selectedResults: { quotes: [], news: [] },
    loadToken: 0,
  };

  const el = {
    screenerSearch: document.getElementById("screenerSearch"),
    screenerSearchButton: document.getElementById("screenerSearchButton"),
    screenerTheme: document.getElementById("screenerTheme"),
    assetFilter: document.getElementById("assetFilter"),
    sectorFilter: document.getElementById("sectorFilter"),
    searchQuoteResults: document.getElementById("searchQuoteResults"),
    searchNewsResults: document.getElementById("searchNewsResults"),
    topFields: document.getElementById("topFields"),
    equityList: document.getElementById("equityList"),
    currencyList: document.getElementById("currencyList"),
    commodityList: document.getElementById("commodityList"),
    selectedTitle: document.getElementById("selectedTitle"),
    selectedMeta: document.getElementById("selectedMeta"),
    rangeButtons: document.getElementById("rangeButtons"),
    compareMode: document.getElementById("compareMode"),
    compareChips: document.getElementById("compareChips"),
    indicatorPicker: document.getElementById("indicatorPicker"),
    candlestickChart: document.getElementById("candlestickChart"),
    comparisonIndicators: document.getElementById("comparisonIndicators"),
    comparisonChart: document.getElementById("comparisonChart"),
    volumeChart: document.getElementById("volumeChart"),
    analysisNarrative: document.getElementById("analysisNarrative"),
    detailName: document.getElementById("detailName"),
    detailPills: document.getElementById("detailPills"),
    detailMetrics: document.getElementById("detailMetrics"),
    indicatorSummary: document.getElementById("indicatorSummary"),
    relationshipGraph: document.getElementById("relationshipGraph"),
    agencyFeed: document.getElementById("agencyFeed"),
    newsFeed: document.getElementById("newsFeed"),
    focusChart: document.getElementById("focusChart"),
    resetLayout: document.getElementById("resetLayout"),
  };

  function parseList(value, fallback) {
    try {
      const parsed = JSON.parse(value || "null");
      if (Array.isArray(parsed) && parsed.length) return [...new Set(parsed.map((item) => String(item).toUpperCase()))];
    } catch {}
    return fallback;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function latest(series) {
    for (let i = series.length - 1; i >= 0; i -= 1) {
      if (series[i] !== null && series[i] !== undefined) return series[i];
    }
    return null;
  }

  function debounce(fn, delay = 250) {
    let timer = null;
    return (...args) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => fn(...args), delay);
    };
  }

  function formatMoney(value, assetClass = "equity") {
    const fractionDigits = assetClass === "currency" || assetClass === "crypto" ? 4 : 2;
    return core.formatMoney(Number(value || 0), fractionDigits);
  }

  function formatPercent(value) {
    return `${value >= 0 ? "+" : ""}${Number(value || 0).toFixed(2)}%`;
  }

  function setLayout(layout) {
    state.layout = layout;
    document.body.dataset.layout = layout;
    document.querySelectorAll("[data-layout]").forEach((button) => {
      button.classList.toggle("active", button.dataset.layout === layout);
    });
  }

  function setThemeCycle() {
    const themes = ["midnight", "aurora", "graphite"];
    const current = document.body.dataset.theme || "midnight";
    const next = themes[(themes.indexOf(current) + 1) % themes.length];
    shell.setTheme(next);
    el.screenerTheme.textContent = `Theme: ${next}`;
  }

  function setCompareMode(mode) {
    state.compareMode = mode;
    localStorage.setItem("nostrix-screener-compare-mode", mode);
    if (mode === "SPY") state.compareSymbols = ["SPY"];
    else if (mode === "QQQ") state.compareSymbols = ["QQQ"];
    else if (mode === "DIA") state.compareSymbols = ["DIA"];
    else {
      state.compareSymbols = core.compareCandidates(state.symbol).filter((item) => item !== state.symbol).slice(0, 3);
    }
    localStorage.setItem("nostrix-screener-compares", JSON.stringify(state.compareSymbols));
  }

  function normalizeCompareSymbols() {
    const candidates = new Set(core.compareCandidates(state.symbol));
    candidates.add("SPY");
    candidates.add("QQQ");
    candidates.add("DIA");
    if (state.compareMode === "SECTOR") {
      const sectorPeers = core.compareCandidates(state.symbol).filter((item) => item !== state.symbol).slice(0, 3);
      state.compareSymbols = sectorPeers.length ? sectorPeers : ["SPY"];
    } else if (!state.compareSymbols.length) {
      state.compareSymbols = [state.compareMode];
    }
    state.compareSymbols = [...new Set(state.compareSymbols.map((item) => String(item).toUpperCase()).filter(Boolean))].filter((item) => candidates.has(item) || item === state.compareMode);
    if (!state.compareSymbols.length) state.compareSymbols = [state.compareMode];
    if (state.compareSymbols.length > 3) state.compareSymbols = state.compareSymbols.slice(0, 3);
    localStorage.setItem("nostrix-screener-compares", JSON.stringify(state.compareSymbols));
  }

  function assetClassLabel(assetClass) {
    return assetClass.charAt(0).toUpperCase() + assetClass.slice(1);
  }

  function buildSnapshotFromLive(history, quote = null) {
    const instrument = core.getInstrument(history.symbol);
    const candles = history.candles || [];
    const close = candles.map((item) => item.close);
    const last = close[close.length - 1] || quote?.last || 0;
    const first = close[0] || last || 1;
    const change = quote?.change ?? (((last - first) / first) * 100 || 0);
    return {
      instrument,
      candles,
      close,
      volume: candles.map((item) => item.volume),
      change,
      last: quote?.last ?? last,
      beta: Number((0.7 + (core.hashString(history.symbol) % 90) / 100).toFixed(2)),
      marketCap: instrument.assetClass === "equity" ? (50 + (core.hashString(history.symbol) % 2600)) * 1_000_000_000 : null,
      assetClass: quote?.assetClass || history.assetClass || instrument.assetClass,
      indicators: {
        sma20: core.sma(close, Math.min(20, close.length)),
        sma50: core.sma(close, Math.min(50, close.length)),
        ema21: core.ema(close, Math.min(21, Math.max(close.length - 1, 2))),
        ema200: core.ema(close, Math.min(200, Math.max(close.length - 1, 2))),
        bollinger: core.bollinger(close),
        rsi: core.rsi(close),
        macd: core.macd(close),
        atr: core.atr(candles),
        vwap: core.vwap(candles),
        obv: core.obv(candles),
      },
    };
  }

  async function loadSnapshot(symbol = state.symbol, range = state.range) {
    if (live) {
      try {
        const [history, quote] = await Promise.all([live.loadHistory(symbol, range), live.loadQuote(symbol)]);
        if (history && history.candles && history.candles.length) return buildSnapshotFromLive(history, quote);
      } catch {}
    }
    return core.getSnapshot(symbol, range);
  }

  function relativeChange(series) {
    const first = series.find((value) => value !== null && value !== undefined);
    const last = [...series].reverse().find((value) => value !== null && value !== undefined);
    if (first === null || first === undefined || last === null || last === undefined || !first) return 0;
    return ((last - first) / first) * 100;
  }

  function normalizeSeries(series, base = 100) {
    const first = series.find((value) => value !== null && value !== undefined) ?? 1;
    return series.map((value) => (value === null || value === undefined ? null : (value / first) * base));
  }

  function movingAverage(series, windowSize) {
    return series.map((_, index) => {
      if (index + 1 < windowSize) return null;
      let sum = 0;
      for (let i = index - windowSize + 1; i <= index; i += 1) sum += series[i];
      return Number((sum / windowSize).toFixed(4));
    });
  }

  function buildLinePath(series, box, domain = null) {
    const filtered = series.map((value, index) => ({ value, index })).filter((item) => item.value !== null && item.value !== undefined);
    if (!filtered.length) return "";
    const values = filtered.map((item) => item.value);
    const min = domain?.min ?? Math.min(...values);
    const max = domain?.max ?? Math.max(...values);
    const range = max - min || 1;
    return filtered
      .map((item, idx) => {
        const x = box.left + (item.index / Math.max(series.length - 1, 1)) * box.width;
        const y = box.top + box.height - ((item.value - min) / range) * box.height;
        return `${idx === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(" ");
  }

  function yScale(value, min, max, box) {
    const range = max - min || 1;
    return box.top + box.height - ((value - min) / range) * box.height;
  }

  function overlaySeries(snapshot) {
    const indicators = snapshot.indicators || {};
    return {
      close: snapshot.close,
      sma20: indicators.sma20,
      sma50: indicators.sma50,
      ema21: indicators.ema21,
      ema200: indicators.ema200,
      vwap: indicators.vwap,
      bollingerUpper: indicators.bollinger?.upper || [],
      bollingerLower: indicators.bollinger?.lower || [],
      rsi: indicators.rsi || [],
      macd: indicators.macd?.macdLine || [],
      macdSignal: indicators.macd?.signalLine || [],
      atr: indicators.atr || [],
      obv: indicators.obv || [],
    };
  }

  function indicatorValue(snapshot, id) {
    const indicators = snapshot.indicators || {};
    switch (id) {
      case "sma20":
        return latest(indicators.sma20);
      case "sma50":
        return latest(indicators.sma50);
      case "ema21":
        return latest(indicators.ema21);
      case "ema200":
        return latest(indicators.ema200);
      case "bollinger":
        return latest(indicators.bollinger?.mid || indicators.bollinger?.upper || []);
      case "vwap":
        return latest(indicators.vwap);
      case "rsi":
        return latest(indicators.rsi);
      case "macd":
        return latest(indicators.macd?.macdLine || []);
      case "atr":
        return latest(indicators.atr);
      case "obv":
        return latest(indicators.obv);
      default:
        return null;
    }
  }

  function indicatorValueLabel(snapshot, id) {
    const value = indicatorValue(snapshot, id);
    if (value === null || value === undefined) return "n/a";
    if (id === "rsi" || id === "atr") return Number(value).toFixed(2);
    if (id === "obv") return core.formatCompact(Number(value));
    if (id === "macd") return Number(value).toFixed(4);
    return formatMoney(Number(value), snapshot.assetClass);
  }

  function renderRangeButtons() {
    el.rangeButtons.innerHTML = rangeDefs
      .map(
        (range) => `
          <button class="toggle ${range === state.range ? "active" : ""}" data-range="${range}" type="button">${range}</button>
        `,
      )
      .join("");
    el.rangeButtons.querySelectorAll("[data-range]").forEach((button) => {
      button.addEventListener("click", () => {
        state.range = button.dataset.range;
        renderWorkspace();
      });
    });
  }

  function renderIndicatorPicker() {
    el.indicatorPicker.innerHTML = indicatorDefs
      .map(
        (indicator) => `
          <button class="indicator-chip ${state.indicators.includes(indicator.id) ? "active" : ""}" data-indicator="${indicator.id}" type="button">
            ${indicator.label}
          </button>
        `,
      )
      .join("");
    el.indicatorPicker.querySelectorAll("[data-indicator]").forEach((button) => {
      button.addEventListener("click", () => {
        const id = button.dataset.indicator;
        if (state.indicators.includes(id)) {
          state.indicators = state.indicators.filter((item) => item !== id);
        } else {
          if (state.indicators.length >= 10) return;
          state.indicators = [...state.indicators, id];
        }
        localStorage.setItem("nostrix-screener-indicators", JSON.stringify(state.indicators));
        renderWorkspace();
      });
    });
  }

  function renderComparePicker() {
    const suggestions = [...new Set([...core.compareCandidates(state.symbol), "SPY", "QQQ", "DIA", "XLK", "XLF", "XLE", "GC"])].slice(0, 10);
    el.compareChips.innerHTML = suggestions
      .map(
        (symbol) => `
          <button class="compare-chip ${state.compareSymbols.includes(symbol) ? "active" : ""}" data-compare="${symbol}" type="button">${symbol}</button>
        `,
      )
      .join("");
    el.compareChips.querySelectorAll("[data-compare]").forEach((button) => {
      button.addEventListener("click", () => {
        const symbol = button.dataset.compare;
        if (state.compareSymbols.includes(symbol)) {
          state.compareSymbols = state.compareSymbols.filter((item) => item !== symbol);
        } else {
          state.compareSymbols = [...state.compareSymbols, symbol].slice(-3);
        }
        localStorage.setItem("nostrix-screener-compares", JSON.stringify(state.compareSymbols));
        renderWorkspace();
      });
    });
  }

  function renderCompareIndicators(snapshot, compareSnapshots) {
    const primary = compareSnapshots[0] || core.getSnapshot(state.compareMode, state.range);
    const tickerReturn = relativeChange(snapshot.close);
    const benchmarkReturn = relativeChange(primary.close || []);
    const alpha = tickerReturn - benchmarkReturn;
    const normalizedTicker = normalizeSeries(snapshot.close);
    const normalizedBenchmark = normalizeSeries(primary.close || []);
    const spread = normalizedTicker[normalizedTicker.length - 1] - normalizedBenchmark[normalizedBenchmark.length - 1];
    const strength = alpha >= 0 ? "Leads" : "Lags";
    el.comparisonIndicators.innerHTML = [
      { label: "Ticker return", value: `${tickerReturn >= 0 ? "+" : ""}${tickerReturn.toFixed(2)}%`, note: state.symbol },
      { label: "Benchmark return", value: `${benchmarkReturn >= 0 ? "+" : ""}${benchmarkReturn.toFixed(2)}%`, note: primary.instrument?.symbol || state.compareMode },
      { label: "Alpha", value: `${alpha >= 0 ? "+" : ""}${alpha.toFixed(2)}%`, note: strength },
      { label: "Spread", value: `${spread >= 0 ? "+" : ""}${spread.toFixed(2)}`, note: "Normalized gap" },
    ]
      .map(
        (item) => `
          <div class="metric">
            <span>${escapeHtml(item.label)}</span>
            <strong>${escapeHtml(item.value)}</strong>
            <small>${escapeHtml(item.note)}</small>
          </div>
        `,
      )
      .join("");
  }

  function renderCandles(snapshot) {
    const svg = el.candlestickChart;
    const candles = snapshot.candles || [];
    const box = { left: 70, top: 30, width: 1060, height: 310 };
    const overlay = overlaySeries(snapshot);
    const lines = [];
    if (state.indicators.includes("sma20")) lines.push({ key: "sma20", color: "var(--chart-primary)" });
    if (state.indicators.includes("sma50")) lines.push({ key: "sma50", color: "var(--chart-secondary)" });
    if (state.indicators.includes("ema21")) lines.push({ key: "ema21", color: "var(--chart-alt)" });
    if (state.indicators.includes("ema200")) lines.push({ key: "ema200", color: "var(--chart-benchmark)" });
    if (state.indicators.includes("vwap")) lines.push({ key: "vwap", color: "#9ee2ff" });
    if (state.indicators.includes("bollinger")) {
      lines.push({ key: "bollingerUpper", color: "rgba(255,202,115,0.88)" });
      lines.push({ key: "bollingerLower", color: "rgba(255,202,115,0.4)" });
    }
    const overlayValues = lines.flatMap((line) => overlay[line.key].filter((value) => value !== null && value !== undefined));
    const baseValues = candles.flatMap((candle) => [candle.high, candle.low]);
    const domain = {
      min: Math.min(...baseValues, ...overlayValues),
      max: Math.max(...baseValues, ...overlayValues),
    };
    const widthStep = box.width / Math.max(candles.length, 1);
    const candleMarkup = candles
      .map((candle, index) => {
        const x = box.left + index * widthStep + widthStep * 0.5;
        const openY = yScale(candle.open, domain.min, domain.max, box);
        const closeY = yScale(candle.close, domain.min, domain.max, box);
        const highY = yScale(candle.high, domain.min, domain.max, box);
        const lowY = yScale(candle.low, domain.min, domain.max, box);
        const up = candle.close >= candle.open;
        const bodyY = Math.min(openY, closeY);
        const bodyHeight = Math.max(Math.abs(closeY - openY), 1.5);
        const fill = up ? "var(--chart-primary)" : "var(--danger)";
        return `
          <g>
            <line x1="${x.toFixed(2)}" y1="${highY.toFixed(2)}" x2="${x.toFixed(2)}" y2="${lowY.toFixed(2)}" stroke="${fill}" stroke-width="1.5" opacity="0.9" />
            <rect x="${(x - widthStep * 0.24).toFixed(2)}" y="${bodyY.toFixed(2)}" width="${(widthStep * 0.48).toFixed(2)}" height="${bodyHeight.toFixed(2)}" rx="2" fill="${fill}" opacity="${up ? 0.95 : 0.8}" />
          </g>
        `;
      })
      .join("");
    const linePaths = lines
      .map((line) => {
        const path = buildLinePath(overlay[line.key], box, domain);
        return path ? `<path d="${path}" fill="none" stroke="${line.color}" stroke-width="2" opacity="0.9" />` : "";
      })
      .join("");
    svg.innerHTML = `
      <g class="chart-grid">
        ${Array.from({ length: 4 }, (_, i) => {
          const y = box.top + (box.height / 3) * i;
          return `<line x1="${box.left}" y1="${y}" x2="${box.left + box.width}" y2="${y}" />`;
        }).join("")}
      </g>
      ${candleMarkup}
      ${linePaths}
      <text x="${box.left}" y="20" fill="var(--text)" font-size="18" font-weight="700">${snapshot.instrument.symbol} candlestick chart</text>
      <text x="${box.left}" y="38" fill="var(--muted)" font-size="12">${snapshot.instrument.name}</text>
    `;
  }

  function renderComparisonChart(snapshot, compareSnapshots) {
    const svg = el.comparisonChart;
    const width = 1180;
    const height = 250;
    const box = { left: 70, top: 30, width: 1060, height: 170 };
    const styles = getComputedStyle(document.body);
    const colors = [
      styles.getPropertyValue("--chart-primary").trim() || "#78f0c2",
      styles.getPropertyValue("--chart-secondary").trim() || "#6ea8ff",
      styles.getPropertyValue("--chart-benchmark").trim() || "#ffca73",
      styles.getPropertyValue("--chart-alt").trim() || "#ff7a90",
    ];

    const series = [
      { label: snapshot.instrument.symbol, values: normalizeSeries(snapshot.close), color: colors[0] },
      ...compareSnapshots.map((item, index) => ({
        label: item.instrument.symbol,
        values: normalizeSeries(item.close || []),
        color: colors[(index + 1) % colors.length],
      })),
    ];
    const flat = series.flatMap((item) => item.values.filter((value) => value !== null && value !== undefined));
    const min = Math.min(...flat);
    const max = Math.max(...flat);
    const domain = { min, max };

    svg.innerHTML = `
      <g class="chart-grid">
        ${Array.from({ length: 3 }, (_, i) => {
          const y = box.top + (box.height / 2) * i;
          return `<line x1="${box.left}" y1="${y}" x2="${box.left + box.width}" y2="${y}" />`;
        }).join("")}
      </g>
      ${series
        .map((item) => {
          const path = buildLinePath(item.values, box, domain);
          if (!path) return "";
          return `<path d="${path}" fill="none" stroke="${item.color}" stroke-width="2.25" opacity="0.95" />`;
        })
        .join("")}
      ${series
        .map((item, index) => {
          const last = item.values[item.values.length - 1];
          if (last === null || last === undefined) return "";
          const x = box.left + box.width - 8;
          const y = yScale(last, min, max, box);
          return `
            <circle cx="${x}" cy="${y}" r="4.5" fill="${item.color}" />
            <text x="${x - 12}" y="${y - 8 - index * 14}" fill="${item.color}" font-size="11" text-anchor="end">${escapeHtml(item.label)}</text>
          `;
        })
        .join("")}
      <text x="${box.left}" y="18" fill="var(--text)" font-size="16" font-weight="700">Relative strength comparison</text>
    `;
  }

  function renderVolumeChart(snapshot) {
    const svg = el.volumeChart;
    const values = snapshot.volume || [];
    const width = 1180;
    const height = 190;
    const padding = { top: 22, right: 16, bottom: 26, left: 50 };
    const innerWidth = width - padding.left - padding.right;
    const innerHeight = height - padding.top - padding.bottom;
    const max = Math.max(...values, 1);
    const barWidth = innerWidth / Math.max(values.length, 1);
    const bars = values
      .map((value, index) => {
        const barHeight = (value / max) * innerHeight;
        const x = padding.left + index * barWidth;
        const y = padding.top + innerHeight - barHeight;
        return `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${Math.max(barWidth - 1, 1).toFixed(2)}" height="${Math.max(barHeight, 1).toFixed(2)}" fill="rgba(110,168,255,0.58)" />`;
      })
      .join("");
    svg.innerHTML = `
      <g class="chart-grid">
        ${Array.from({ length: 3 }, (_, i) => {
          const y = padding.top + (innerHeight / 2) * i;
          return `<line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" />`;
        }).join("")}
      </g>
      ${bars}
      <text x="${padding.left}" y="18" fill="var(--text)" font-size="16" font-weight="700">Volume pulse</text>
    `;
  }

  function renderIndicatorSummary(snapshot) {
    const cards = state.indicators.slice(0, 10).map((id) => {
      const def = indicatorDefs.find((item) => item.id === id);
      return {
        label: def ? def.label : id.toUpperCase(),
        value: indicatorValueLabel(snapshot, id),
        hint: def ? def.group : "",
      };
    });
    el.indicatorSummary.innerHTML = cards
      .map(
        (item) => `
          <div class="metric">
            <span>${escapeHtml(item.label)}</span>
            <strong>${escapeHtml(item.value)}</strong>
            <small>${escapeHtml(item.hint)}</small>
          </div>
        `,
      )
      .join("");
  }

  function buildNarrative(snapshot, compareSnapshots) {
    const primary = compareSnapshots[0] || core.getSnapshot(state.compareMode, state.range);
    const ma20 = latest(snapshot.indicators?.sma20 || []);
    const ma50 = latest(snapshot.indicators?.sma50 || []);
    const trendGap = ma20 && ma50 ? ((ma20 - ma50) / ma50) * 100 : 0;
    const rsi = latest(snapshot.indicators?.rsi || []);
    const tickerReturn = relativeChange(snapshot.close);
    const benchmarkReturn = relativeChange(primary.close || []);
    const alpha = tickerReturn - benchmarkReturn;
    const volatility = latest(snapshot.indicators?.atr || []);
    return [
      `Trend gap is ${trendGap >= 0 ? "positive" : "negative"} at ${trendGap.toFixed(2)}%, with ${snapshot.instrument.symbol} trading ${trendGap >= 0 ? "above" : "below"} its medium trend.`,
      `Relative strength vs ${primary.instrument?.symbol || state.compareMode}: ${alpha >= 0 ? "outperforming" : "lagging"} by ${Math.abs(alpha).toFixed(2)}%.`,
      `RSI sits at ${Number(rsi || 0).toFixed(2)} and ATR prints ${Number(volatility || 0).toFixed(2)}. That gives a live read on momentum and turbulence.`,
    ];
  }

  function buildAgencyFeed(snapshot) {
    const sector = snapshot.instrument.sector || snapshot.instrument.assetClass || "Technology";
    const base = sectorAgencies[sector] || sectorAgencies.Technology;
    const seed = core.hashString(`${snapshot.instrument.symbol}-${sector}`);
    return base.map((agency, index) => ({
      ...agency,
      score: Math.round(45 + ((seed >> (index * 2)) % 55)),
    }));
  }

  function renderAgencies(snapshot) {
    const agencies = buildAgencyFeed(snapshot);
    el.agencyFeed.innerHTML = agencies
      .map(
        (agency) => `
          <div class="indicator-row">
            <div>
              <span>${escapeHtml(agency.name)}</span>
              <div class="mini-indicator">${escapeHtml(agency.reason)}</div>
            </div>
            <strong>${agency.score}%</strong>
          </div>
        `,
      )
      .join("");
  }

  function renderRelationshipGraph(snapshot, compareSnapshots) {
    const svg = el.relationshipGraph;
    const peers = [...new Set([...core.compareCandidates(snapshot.instrument.symbol), ...state.compareSymbols])]
      .filter((item) => item !== snapshot.instrument.symbol)
      .slice(0, 5);
    const agencies = buildAgencyFeed(snapshot).slice(0, 3).map((item) => item.name);
    const nodes = [
      { label: snapshot.instrument.symbol, x: 170, y: 140, r: 30, fill: "var(--chart-primary)", role: "core" },
      ...peers.map((peer, index) => ({
        label: peer,
        x: 60 + (index % 3) * 125,
        y: index < 3 ? 50 : 225,
        r: 18,
        fill: "var(--chart-secondary)",
        role: "peer",
      })),
      ...agencies.map((agency, index) => ({
        label: agency,
        x: 250 + index * 18,
        y: 95 + index * 62,
        r: 16,
        fill: "var(--accent-3)",
        role: "agency",
      })),
    ];
    const links = nodes.slice(1).map((node) => {
      const cx = 170;
      const cy = 140;
      return `<line x1="${cx}" y1="${cy}" x2="${node.x}" y2="${node.y}" stroke="rgba(199,214,255,0.18)" />`;
    });
    svg.innerHTML = `
      ${links.join("")}
      ${nodes
        .map(
          (node) => `
            <g>
              <circle cx="${node.x}" cy="${node.y}" r="${node.r + 8}" fill="rgba(255,255,255,0.02)" />
              <circle cx="${node.x}" cy="${node.y}" r="${node.r}" fill="${node.fill}" opacity="0.9" />
              <text x="${node.x}" y="${node.y + node.r + 16}" text-anchor="middle" fill="var(--text)" font-size="11">${escapeHtml(node.label)}</text>
            </g>
          `,
        )
        .join("")}
    `;
  }

  function renderDetail(snapshot, compareSnapshots) {
    const primary = compareSnapshots[0] || core.getSnapshot(state.compareMode, state.range);
    const tickerReturn = relativeChange(snapshot.close);
    const benchmarkReturn = relativeChange(primary.close || []);
    const alpha = tickerReturn - benchmarkReturn;
    const trendGap = latest(snapshot.indicators?.sma20 || []) && latest(snapshot.indicators?.sma50 || [])
      ? (((latest(snapshot.indicators?.sma20 || []) || 0) - (latest(snapshot.indicators?.sma50 || []) || 0)) / (latest(snapshot.indicators?.sma50 || []) || 1)) * 100
      : 0;
    const volatility = latest(snapshot.indicators?.atr || []);
    el.selectedTitle.textContent = snapshot.instrument.symbol;
    el.selectedMeta.innerHTML = `
      <span class="site-pill">${assetClassLabel(snapshot.assetClass || snapshot.instrument.assetClass)}</span>
      <span class="site-pill">${snapshot.instrument.sector || "n/a"}</span>
      <span class="site-pill">${state.range}</span>
    `;
    el.detailName.textContent = `${snapshot.instrument.name} (${snapshot.instrument.symbol})`;
    el.detailPills.innerHTML = [
      snapshot.instrument.sector || snapshot.assetClass,
      `${Number(snapshot.beta || 0).toFixed(2)} beta`,
      `${core.formatCompact(snapshot.marketCap || 0)} mkt cap`,
      `${state.compareMode} compare`,
    ]
      .map((item) => `<span class="pill">${escapeHtml(item)}</span>`)
      .join("");

    el.detailMetrics.innerHTML = [
      { label: "Price", value: formatMoney(snapshot.last, snapshot.assetClass) },
      { label: "Day change", value: formatPercent(snapshot.change) },
      { label: "Volume", value: core.formatCompact(snapshot.volume?.[snapshot.volume.length - 1] || 0) },
      { label: "Beta", value: Number(snapshot.beta || 0).toFixed(2) },
      { label: "Market cap", value: snapshot.marketCap ? `${core.formatCompact(snapshot.marketCap / 1_000_000_000)}B` : "n/a" },
      { label: "Trend gap", value: `${trendGap >= 0 ? "+" : ""}${trendGap.toFixed(2)}%` },
      { label: "Relative strength", value: `${alpha >= 0 ? "+" : ""}${alpha.toFixed(2)}%` },
      { label: "ATR", value: Number(volatility || 0).toFixed(2) },
    ]
      .map(
        (item) => `
          <div class="metric">
            <span>${escapeHtml(item.label)}</span>
            <strong>${escapeHtml(item.value)}</strong>
          </div>
        `,
      )
      .join("");
  }

  function renderNarrative(snapshot, compareSnapshots) {
    el.analysisNarrative.innerHTML = buildNarrative(snapshot, compareSnapshots)
      .map((line) => `<p>${escapeHtml(line)}</p>`)
      .join("");
  }

  function assetMatches(item, assetClass) {
    if (state.assetFilter !== "all" && assetClass !== state.assetFilter) return false;
    if (state.sectorFilter !== "all" && item.sector !== state.sectorFilter) return false;
    if (!state.query) return true;
    const q = state.query.toLowerCase();
    return [item.symbol, item.name, item.sector || ""].some((value) => String(value).toLowerCase().includes(q));
  }

  function renderUniverse() {
    const assets = core.allAssets();
    const sectors = ["all", ...core.sectors];
    el.sectorFilter.innerHTML = sectors.map((sector) => `<option value="${escapeHtml(sector)}">${escapeHtml(sector === "all" ? "All sectors" : sector)}</option>`).join("");
    el.sectorFilter.value = state.sectorFilter;
    const topFields = core.topFields();
    el.topFields.innerHTML = topFields
      .filter((field) => state.sectorFilter === "all" || field.sector === state.sectorFilter)
      .map(
        (field) => `
          <button class="asset-card field-card" data-field="${escapeHtml(field.sector)}" type="button">
            <span>${field.count} names</span>
            <h3>${escapeHtml(field.sector)}</h3>
            <div class="asset-list">
              ${field.tickers.map((ticker) => `<div class="asset-row"><strong>${escapeHtml(ticker)}</strong><span>Open chart</span></div>`).join("")}
            </div>
          </button>
        `,
      )
      .join("");
    el.topFields.querySelectorAll("[data-field]").forEach((button) => {
      button.addEventListener("click", () => {
        state.sectorFilter = button.dataset.field;
        renderUniverse();
      });
    });

    const renderAssetList = (container, items, assetClass, label = "") => {
      container.innerHTML = items
        .filter((item) => assetMatches(item, assetClass))
        .map(
          (item) => `
            <button class="asset-row" data-symbol="${escapeHtml(item.symbol)}" type="button">
              <div>
                <strong>${escapeHtml(item.symbol)}</strong>
                <span>${escapeHtml(item.name)}</span>
              </div>
              <span>${escapeHtml(item.sector || label)}</span>
            </button>
          `,
        )
        .join("");
      container.querySelectorAll("[data-symbol]").forEach((button) => {
        button.addEventListener("click", () => void setSymbol(button.dataset.symbol));
      });
    };

    renderAssetList(el.equityList, assets.equities, "equity", "equity");
    renderAssetList(el.currencyList, assets.currencies, "currency", "currency");
    renderAssetList(el.commodityList, assets.commodities, "commodity", "commodity");
  }

  function renderSearchResults(queryResults, selectedResults) {
    const quoteCards = (queryResults.quotes || []).slice(0, 8);
    el.searchQuoteResults.innerHTML = quoteCards.length
      ? quoteCards
          .map(
            (item) => `
              <button class="asset-row" data-search-symbol="${escapeHtml(item.symbol)}" type="button">
                <div>
                  <strong>${escapeHtml(item.symbol)}</strong>
                  <span>${escapeHtml(item.name)}</span>
                </div>
                <span>${escapeHtml(item.quoteType || item.exchange || "")}</span>
              </button>
            `,
          )
          .join("")
      : `<div class="reader-section"><p>No quote hits yet. Try a ticker, sector, or company name.</p></div>`;
    el.searchQuoteResults.querySelectorAll("[data-search-symbol]").forEach((button) => {
      button.addEventListener("click", () => void setSymbol(button.dataset.searchSymbol));
    });

    const newsCards = (queryResults.news || []).slice(0, 6);
    el.searchNewsResults.innerHTML = newsCards.length
      ? newsCards
          .map(
            (item) => `
              <article class="news-card">
                <div class="news-meta">
                  <span class="tag">${escapeHtml(item.publisher || "Yahoo Finance")}</span>
                  <span class="tag">${item.providerPublishTime ? new Date(item.providerPublishTime * 1000).toLocaleDateString() : "news"}</span>
                </div>
                <h3>${escapeHtml(item.title)}</h3>
              </article>
            `,
          )
          .join("")
      : `<div class="reader-section"><p>No news hits yet.</p></div>`;

    el.newsFeed.innerHTML = (selectedResults.news || [])
      .slice(0, 6)
      .map(
        (item) => `
          <article class="news-card">
            <div class="news-meta">
              <span class="tag">${escapeHtml(item.publisher || "Yahoo Finance")}</span>
              <span class="tag">${item.providerPublishTime ? new Date(item.providerPublishTime * 1000).toLocaleDateString() : "news"}</span>
            </div>
            <h3>${escapeHtml(item.title)}</h3>
          </article>
        `,
      )
      .join("") || `<div class="reader-section"><p>Selected ticker headlines will appear here.</p></div>`;
  }

  async function loadSearchResults(query, target = "query") {
    const normalized = String(query || "").trim();
    if (!normalized || !live) {
      return { quotes: [], news: [] };
    }
    try {
      const results = await live.search(normalized);
      return results || { quotes: [], news: [] };
    } catch {
      return { quotes: [], news: [] };
    }
  }

  async function setSymbol(symbol) {
    state.symbol = String(symbol || "").toUpperCase();
    state.query = "";
    el.screenerSearch.value = "";
    normalizeCompareSymbols();
    await loadWorkspace();
  }

  async function loadWorkspace() {
    const token = ++state.loadToken;
    const selected = await loadSnapshot(state.symbol, state.range);
    const compareSnapshots = [];
    for (const compareSymbol of state.compareSymbols) {
      if (compareSymbol === state.symbol) continue;
      // eslint-disable-next-line no-await-in-loop
      const compare = await loadSnapshot(compareSymbol, state.range);
      compareSnapshots.push(compare);
    }
    const query = state.query || `${selected.instrument.symbol} ${selected.instrument.name}`;
    const selectedQuery = `${selected.instrument.symbol} ${selected.instrument.name}`;
    const [queryResults, selectedResults] = await Promise.all([loadSearchResults(query), loadSearchResults(selectedQuery)]);
    if (token !== state.loadToken) return;
    state.snapshot = selected;
    state.compareSnapshots = compareSnapshots;
    state.searchResults = queryResults;
    state.selectedResults = selectedResults;
    renderWorkspace();
  }

  function renderWorkspace() {
    if (!state.snapshot) return;
    renderRangeButtons();
    renderIndicatorPicker();
    renderComparePicker();
    renderUniverse();
    renderSearchResults(state.searchResults, state.selectedResults);
    renderCompareIndicators(state.snapshot, state.compareSnapshots);
    renderCandles(state.snapshot);
    renderComparisonChart(state.snapshot, state.compareSnapshots);
    renderVolumeChart(state.snapshot);
    renderDetail(state.snapshot, state.compareSnapshots);
    renderIndicatorSummary(state.snapshot);
    renderRelationshipGraph(state.snapshot, state.compareSnapshots);
    renderAgencies(state.snapshot);
    renderNarrative(state.snapshot, state.compareSnapshots);
    el.compareMode.value = state.compareMode;
    el.selectedTitle.textContent = state.snapshot.instrument.symbol;
    setLayout(state.layout);
    el.screenerSearch.value = state.query;
  }

  function bind() {
    document.body.dataset.layout = state.layout;
    el.screenerTheme.textContent = `Theme: ${document.body.dataset.theme}`;
    el.screenerSearch.addEventListener(
      "input",
      debounce(async () => {
        state.query = el.screenerSearch.value.trim();
        state.searchResults = await loadSearchResults(state.query);
        renderUniverse();
        renderSearchResults(state.searchResults, state.selectedResults);
      }, 220),
    );
    el.screenerSearchButton.addEventListener("click", () => {
      state.query = el.screenerSearch.value.trim();
      void loadSearchResults(state.query).then((results) => {
        state.searchResults = results;
        renderSearchResults(state.searchResults, state.selectedResults);
      });
    });
    el.assetFilter.addEventListener("change", () => {
      state.assetFilter = el.assetFilter.value;
      renderUniverse();
    });
    el.sectorFilter.addEventListener("change", () => {
      state.sectorFilter = el.sectorFilter.value;
      renderUniverse();
    });
    el.compareMode.addEventListener("change", () => {
      setCompareMode(el.compareMode.value);
      void loadWorkspace();
    });
    el.focusChart.addEventListener("click", () => setLayout("chart"));
    el.resetLayout.addEventListener("click", () => setLayout("grid"));
    document.querySelectorAll("[data-layout]").forEach((button) => {
      button.addEventListener("click", () => setLayout(button.dataset.layout));
    });
    el.screenerTheme.addEventListener("click", setThemeCycle);
  }

  shell.bindThemeSwitcher();
  shell.highlightNav();
  shell.bindThemeCycle();
  bind();
  normalizeCompareSymbols();
  renderRangeButtons();
  renderIndicatorPicker();
  renderComparePicker();
  setLayout(state.layout);
  void loadWorkspace();
})();
