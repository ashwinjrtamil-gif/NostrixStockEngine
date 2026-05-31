(() => {
  const core = window.NostrixMarketCore;
  const live = window.NostrixLiveMarket;
  const shell = window.NostrixShell;

  const indicatorDefs = [
    { id: "sma20", label: "SMA 20", group: "overlay" },
    { id: "sma50", label: "SMA 50", group: "overlay" },
    { id: "ema21", label: "EMA 21", group: "overlay" },
    { id: "ema200", label: "EMA 200", group: "overlay" },
    { id: "bollinger", label: "Bollinger Bands", group: "overlay" },
    { id: "vwap", label: "VWAP", group: "overlay" },
    { id: "rsi", label: "RSI", group: "oscillator" },
    { id: "macd", label: "MACD", group: "oscillator" },
    { id: "atr", label: "ATR", group: "oscillator" },
    { id: "obv", label: "OBV", group: "oscillator" },
  ];

  const rangeDefs = ["1M", "6M", "1Y", "3Y", "5Y", "10Y"];

  const state = {
    symbol: (new URLSearchParams(window.location.search).get("symbol") || "AAPL").toUpperCase(),
    range: "10Y",
    compareSymbols: (() => {
      try {
        return [...new Set(JSON.parse(localStorage.getItem("nostrix-chart-compares") || '["SPY","QQQ","DIA"]').map((item) => String(item).toUpperCase()))];
      } catch {
        return ["SPY", "QQQ", "DIA"];
      }
    })(),
    indicators: (() => {
      try {
        return JSON.parse(localStorage.getItem("nostrix-chart-indicators") || '["sma20","sma50","ema21","bollinger","vwap","rsi"]');
      } catch {
        return ["sma20", "sma50", "ema21", "bollinger", "vwap", "rsi"];
      }
    })(),
    theme: shell.initTheme("midnight"),
  };

  const el = {
    symbolSearch: document.getElementById("symbolSearch"),
    loadSymbol: document.getElementById("loadSymbol"),
    assetLabel: document.getElementById("assetLabel"),
    assetClassLabel: document.getElementById("assetClassLabel"),
    assetName: document.getElementById("assetName"),
    assetLast: document.getElementById("assetLast"),
    assetChange: document.getElementById("assetChange"),
    assetSector: document.getElementById("assetSector"),
    assetRange: document.getElementById("assetRange"),
    indicatorPicker: document.getElementById("indicatorPicker"),
    indicatorSummary: document.getElementById("indicatorSummary"),
    compareSummary: document.getElementById("compareSummary"),
    comparePicker: document.getElementById("comparePicker"),
    compareChart: document.getElementById("compareChart"),
    candlestickChart: document.getElementById("candlestickChart"),
    indicatorChart: document.getElementById("indicatorChart"),
    rangeButtons: document.getElementById("rangeButtons"),
    themeToggle: document.getElementById("themeToggle"),
  };

  function fromLiveHistory(history, quote = null) {
    const instrument = core.getInstrument(history.symbol);
    const candles = history.candles || [];
    const close = candles.map((item) => item.close);
    const volume = candles.map((item) => item.volume);
    const first = close[0] || 1;
    const last = close[close.length - 1] || first;
    const change = quote?.change ?? ((last - first) / first) * 100;
    const indicators = {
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
    };
    return {
      instrument,
      candles,
      close,
      volume,
      change,
      last: quote?.last ?? last,
      beta: Number((0.7 + (core.hashString(history.symbol) % 90) / 100).toFixed(2)),
      marketCap: instrument.assetClass === "equity" ? (50 + (core.hashString(history.symbol) % 2600)) * 1_000_000_000 : null,
      indicators,
      assetClass: quote?.assetClass || history.assetClass || instrument.assetClass,
    };
  }

  async function loadSnapshot(symbol = state.symbol, range = state.range) {
    if (live) {
      const [history, quote] = await Promise.all([live.loadHistory(symbol, range), live.loadQuote(symbol)]);
      if (history && history.candles && history.candles.length) {
        return fromLiveHistory(history, quote);
      }
    }
    return core.getSnapshot(symbol, range);
  }

  function getLatest(series) {
    for (let i = series.length - 1; i >= 0; i -= 1) {
      if (series[i] !== null && series[i] !== undefined) return series[i];
    }
    return null;
  }

  function normalize(series, base = 100) {
    const first = series.find((value) => value !== null && value !== undefined) ?? 1;
    return series.map((value) => (value === null || value === undefined ? null : (value / first) * base));
  }

  function scaledPath(series, box, domain = null) {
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

  function renderRangeButtons() {
    el.rangeButtons.innerHTML = rangeDefs
      .map(
        (range) => `
          <button class="site-link ${range === state.range ? "active" : ""}" data-range="${range}" type="button">${range}</button>
        `,
      )
      .join("");
    el.rangeButtons.querySelectorAll("[data-range]").forEach((button) => {
      button.addEventListener("click", () => {
        state.range = button.dataset.range;
        localStorage.setItem("nostrix-chart-range", state.range);
        render();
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
        localStorage.setItem("nostrix-chart-indicators", JSON.stringify(state.indicators));
        render();
      });
    });
  }

  function renderComparePicker() {
    const suggested = [
      ...new Set([
        ...core.compareCandidates(state.symbol),
        "SPY",
        "QQQ",
        "DIA",
        "XLK",
        "XLF",
        "GC",
      ]),
    ].slice(0, 10);
    el.comparePicker.innerHTML = suggested
      .map(
        (symbol) => `
          <button class="compare-chip ${state.compareSymbols.includes(symbol) ? "active" : ""}" data-compare="${symbol}" type="button">${symbol}</button>
        `,
      )
      .join("");
    el.comparePicker.querySelectorAll("[data-compare]").forEach((button) => {
      button.addEventListener("click", () => {
        const symbol = button.dataset.compare;
        if (state.compareSymbols.includes(symbol)) {
          state.compareSymbols = state.compareSymbols.filter((item) => item !== symbol);
        } else {
          state.compareSymbols = [...state.compareSymbols, symbol].slice(-3);
        }
        localStorage.setItem("nostrix-chart-compares", JSON.stringify(state.compareSymbols));
        render();
      });
    });
  }

  function overlaySeries(snapshot) {
    const close = snapshot.close;
    const indicators = snapshot.indicators;
    return {
      sma20: indicators.sma20,
      sma50: indicators.sma50,
      ema21: indicators.ema21,
      ema200: indicators.ema200,
      vwap: indicators.vwap,
      bollingerUpper: indicators.bollinger.upper,
      bollingerLower: indicators.bollinger.lower,
      rsi: indicators.rsi,
      macd: indicators.macd.macdLine,
      macdSignal: indicators.macd.signalLine,
      atr: indicators.atr,
      obv: indicators.obv,
      close,
    };
  }

  function renderCandles(snapshot) {
    const svg = el.candlestickChart;
    const candles = snapshot.candles;
    const box = { left: 68, top: 28, width: 1090, height: 500 };
    const overlay = overlaySeries(snapshot);
    const lines = [];
    if (state.indicators.includes("sma20")) lines.push({ key: "sma20", color: "var(--chart-primary)" });
    if (state.indicators.includes("sma50")) lines.push({ key: "sma50", color: "var(--chart-secondary)" });
    if (state.indicators.includes("ema21")) lines.push({ key: "ema21", color: "var(--chart-alt)" });
    if (state.indicators.includes("ema200")) lines.push({ key: "ema200", color: "var(--chart-benchmark)" });
    if (state.indicators.includes("vwap")) lines.push({ key: "vwap", color: "#9ee2ff" });
    if (state.indicators.includes("bollinger")) {
      lines.push({ key: "bollingerUpper", color: "rgba(255,202,115,0.9)" });
      lines.push({ key: "bollingerLower", color: "rgba(255,202,115,0.45)" });
    }
    const overlayValues = lines.flatMap((line) =>
      overlay[line.key].filter((value) => value !== null && value !== undefined),
    );
    const baseValues = candles.flatMap((candle) => [candle.high, candle.low]);
    const domain = {
      min: Math.min(...baseValues, ...overlayValues),
      max: Math.max(...baseValues, ...overlayValues),
    };
    const widthStep = box.width / candles.length;

    const candleMarkup = candles
      .map((candle, index) => {
        const x = box.left + index * widthStep + widthStep / 2;
        const openY = yScale(candle.open, domain.min, domain.max, box);
        const closeY = yScale(candle.close, domain.min, domain.max, box);
        const highY = yScale(candle.high, domain.min, domain.max, box);
        const lowY = yScale(candle.low, domain.min, domain.max, box);
        const up = candle.close >= candle.open;
        const color = up ? "var(--chart-primary)" : "var(--chart-alt)";
        const bodyTop = Math.min(openY, closeY);
        const bodyHeight = Math.max(1.5, Math.abs(closeY - openY));
        const bodyWidth = Math.max(2.5, widthStep * 0.6);
        return `
          <line x1="${x.toFixed(2)}" y1="${highY.toFixed(2)}" x2="${x.toFixed(2)}" y2="${lowY.toFixed(2)}" stroke="${color}" stroke-width="1.5" />
          <rect x="${(x - bodyWidth / 2).toFixed(2)}" y="${bodyTop.toFixed(2)}" width="${bodyWidth.toFixed(2)}" height="${bodyHeight.toFixed(2)}" rx="2" fill="${color}" opacity="0.92" />
        `;
      })
      .join("");

    const overlays = lines
      .map((line) => `<path d="${scaledPath(overlay[line.key], box, domain)}" fill="none" stroke="${line.color}" stroke-width="2.2" />`)
      .join("");

    const grid = Array.from({ length: 6 }, (_, i) => {
      const y = box.top + (box.height / 5) * i;
      const price = domain.max - ((domain.max - domain.min) / 5) * i;
      return `
        <line x1="${box.left}" y1="${y}" x2="${box.left + box.width}" y2="${y}" stroke="rgba(199,214,255,0.1)" />
        <text x="22" y="${y + 4}" fill="var(--muted-2)" font-size="12">${price.toFixed(snapshot.instrument.assetClass === "currency" ? 4 : 2)}</text>
      `;
    });

    svg.innerHTML = `
      <defs>
        <linearGradient id="chartGlow" x1="0" x2="1">
          <stop offset="0%" stop-color="var(--chart-primary)" />
          <stop offset="100%" stop-color="var(--chart-secondary)" />
        </linearGradient>
      </defs>
      ${grid.join("")}
      ${candleMarkup}
      ${overlays}
      <text x="${box.left}" y="18" fill="var(--text)" font-size="18" font-weight="700">${snapshot.instrument.symbol} candlestick chart</text>
      <text x="${box.left + 230}" y="18" fill="var(--muted)" font-size="12">Price overlays are toggled above the chart</text>
      <text x="${box.left + box.width - 180}" y="18" fill="var(--muted)" font-size="12" text-anchor="end">${state.range} max 10Y</text>
    `;
  }

  async function renderCompareChart() {
    const svg = el.compareChart;
    const series = [state.symbol, ...state.compareSymbols].slice(0, 4);
    const snapshots = await Promise.all(series.map((symbol) => loadSnapshot(symbol, state.range)));
    const width = 1200;
    const height = 220;
    const box = { left: 64, top: 26, width: 1080, height: 150 };
    const normalized = snapshots.map((snapshot) => normalize(snapshot.close));
    const max = 160;
    const min = 40;
    const colors = ["var(--chart-primary)", "var(--chart-secondary)", "var(--chart-benchmark)", "var(--chart-alt)"];
    const paths = normalized.map((seriesPoints) => scaledPath(seriesPoints, box, { min, max }));
    svg.innerHTML = `
      ${Array.from({ length: 4 }, (_, i) => {
        const y = box.top + (box.height / 3) * i;
        return `<line x1="${box.left}" y1="${y}" x2="${box.left + box.width}" y2="${y}" stroke="rgba(199,214,255,0.1)" />`;
      }).join("")}
      ${paths
        .map((path, index) => `<path d="${path}" fill="none" stroke="${colors[index]}" stroke-width="2.5" />`)
        .join("")}
      <text x="${box.left}" y="18" fill="var(--text)" font-size="16" font-weight="700">Multi-chart comparison</text>
      <text x="${box.left + 190}" y="18" fill="var(--muted)" font-size="12">Normalized to 100</text>
      ${snapshots
        .map(
          (snapshot, index) => `
            <text x="${box.left + index * 210}" y="${height - 8}" fill="${colors[index]}" font-size="12">${snapshot.instrument.symbol}</text>
          `,
        )
        .join("")}
    `;
  }

  function renderIndicatorChart(snapshot) {
    const svg = el.indicatorChart;
    const oscillatorKeys = state.indicators.filter((indicator) => ["rsi", "macd", "atr", "obv"].includes(indicator));
    const seriesMap = {
      rsi: snapshot.indicators.rsi,
      macd: snapshot.indicators.macd.macdLine,
      atr: snapshot.indicators.atr,
      obv: snapshot.indicators.obv,
    };
    const colors = {
      rsi: "var(--chart-primary)",
      macd: "var(--chart-secondary)",
      atr: "var(--chart-benchmark)",
      obv: "var(--chart-alt)",
    };
    const box = { left: 70, top: 24, width: 1080, height: 160 };
    if (!oscillatorKeys.length) {
      svg.innerHTML = `<text x="${box.left}" y="40" fill="var(--muted)">Select RSI, MACD, ATR, or OBV to view the oscillator panel.</text>`;
      return;
    }
    const normalizedSeries = oscillatorKeys.map((key) => {
      const series = seriesMap[key];
      const values = series.map((value) => (value === null || value === undefined ? null : Number(value)));
      const filtered = values.filter((value) => value !== null);
      const min = Math.min(...filtered);
      const max = Math.max(...filtered);
      const range = max - min || 1;
      return {
        key,
        values: values.map((value) => (value === null ? null : ((value - min) / range) * 100)),
      };
    });
    svg.innerHTML = `
      ${Array.from({ length: 4 }, (_, i) => {
        const y = box.top + (box.height / 3) * i;
        return `<line x1="${box.left}" y1="${y}" x2="${box.left + box.width}" y2="${y}" stroke="rgba(199,214,255,0.1)" />`;
      }).join("")}
      ${normalizedSeries
        .map(
          ({ key, values }) =>
            `<path d="${scaledPath(values, box, { min: 0, max: 100 })}" fill="none" stroke="${colors[key]}" stroke-width="2.2" />`,
        )
        .join("")}
      <text x="${box.left}" y="18" fill="var(--text)" font-size="16" font-weight="700">Indicator stack</text>
      <text x="${box.left + 150}" y="18" fill="var(--muted)" font-size="12">Normalized view of selected oscillators</text>
    `;
  }

  function renderAssetMeta(snapshot) {
    el.assetLabel.textContent = snapshot.instrument.symbol;
    el.assetClassLabel.textContent = snapshot.instrument.assetClass.charAt(0).toUpperCase() + snapshot.instrument.assetClass.slice(1);
    el.assetName.textContent = snapshot.instrument.name;
    const priceDigits = snapshot.assetClass === "currency" || snapshot.assetClass === "crypto" ? 4 : 2;
    el.assetLast.textContent = core.formatMoney(snapshot.last ?? snapshot.close[snapshot.close.length - 1], priceDigits);
    el.assetChange.textContent = core.formatPercent(snapshot.change);
    el.assetChange.className = snapshot.change >= 0 ? "positive" : "negative";
    el.assetSector.textContent = snapshot.instrument.sector || snapshot.instrument.assetClass;
    el.assetRange.textContent = state.range;
  }

  function renderIndicatorSummary(snapshot) {
    const entries = [
      ["SMA 20", getLatest(snapshot.indicators.sma20)],
      ["SMA 50", getLatest(snapshot.indicators.sma50)],
      ["EMA 21", getLatest(snapshot.indicators.ema21)],
      ["EMA 200", getLatest(snapshot.indicators.ema200)],
      ["RSI", getLatest(snapshot.indicators.rsi)],
      ["ATR", getLatest(snapshot.indicators.atr)],
      ["VWAP", getLatest(snapshot.indicators.vwap)],
      ["OBV", getLatest(snapshot.indicators.obv)],
      ["MACD", getLatest(snapshot.indicators.macd.macdLine)],
      ["Signal", getLatest(snapshot.indicators.macd.signalLine)],
    ];
    el.indicatorSummary.innerHTML = entries
      .map(
        ([name, value]) => `
          <div class="indicator-row">
            <span>${name}</span>
            <strong>${value === null ? "n/a" : typeof value === "number" ? value.toFixed(2) : value}</strong>
          </div>
        `,
      )
      .join("");
  }

  async function renderCompareSummary() {
    const items = await Promise.all([state.symbol, ...state.compareSymbols].slice(0, 4).map((symbol) => loadSnapshot(symbol, state.range)));
    el.compareSummary.innerHTML = items
      .map((snapshot) => {
        const last = snapshot.close[snapshot.close.length - 1];
        return `
          <div class="indicator-row" style="flex-direction: column; align-items: flex-start;">
            <div style="display:flex; width:100%; justify-content:space-between; gap:10px;">
              <span>${snapshot.instrument.symbol}</span>
              <strong class="${snapshot.change >= 0 ? "positive" : "negative"}">${core.formatPercent(snapshot.change)}</strong>
            </div>
            <div class="mini-indicator">${snapshot.instrument.name} · ${core.formatMoney(last, snapshot.instrument.assetClass === "currency" ? 4 : 2)}</div>
          </div>
        `;
      })
      .join("");
  }

  function syncThemeButton() {
    el.themeToggle.textContent = `Theme: ${document.body.dataset.theme || state.theme}`;
  }

  function bindThemeButton() {
    el.themeToggle.addEventListener("click", () => {
      const themes = ["midnight", "aurora", "graphite"];
      const current = document.body.dataset.theme || "midnight";
      const next = themes[(themes.indexOf(current) + 1) % themes.length];
      shell.setTheme(next);
      syncThemeButton();
      render();
    });
  }

  function loadSymbolInput() {
    const next = (el.symbolSearch.value || "").trim().toUpperCase();
    if (!next) return;
    state.symbol = next;
    render();
  }

  async function render() {
    const snapshot = await loadSnapshot();
    renderRangeButtons();
    renderIndicatorPicker();
    renderComparePicker();
    renderAssetMeta(snapshot);
    renderCandles(snapshot);
    await renderCompareChart();
    renderIndicatorChart(snapshot);
    renderIndicatorSummary(snapshot);
    await renderCompareSummary();
  }

  function bind() {
    el.loadSymbol.addEventListener("click", loadSymbolInput);
    el.symbolSearch.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        loadSymbolInput();
      }
    });
    el.symbolSearch.value = state.symbol;
  }

  shell.bindThemeSwitcher();
  shell.highlightNav();
  shell.bindThemeCycle();
  syncThemeButton();
  bindThemeButton();
  bind();
  render();
})();
