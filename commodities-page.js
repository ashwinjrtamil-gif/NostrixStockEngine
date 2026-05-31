(() => {
  const core = window.NostrixMarketCore;
  const live = window.NostrixLiveMarket;
  const shell = window.NostrixShell;

  shell.initTheme();
  shell.highlightNav();

  const commodities = [
    { id: "gold", code: "GC", name: "Gold", unit: "oz", color: "#e8c84a",
      basePrice: 2360, decimals: 1,
      positiveSectors: ["Financials", "Consumer"], negativeSectors: ["Technology", "Industrials", "Communication"],
      strength: 0.74 },
    { id: "silver", code: "SI", name: "Silver", unit: "oz", color: "#b0b8c8",
      basePrice: 28.5, decimals: 3,
      positiveSectors: ["Technology", "Industrials"], negativeSectors: ["Consumer", "Communication"],
      strength: 0.62 },
    { id: "copper", code: "HG", name: "Copper", unit: "lb", color: "#d4825a",
      basePrice: 4.12, decimals: 4,
      positiveSectors: ["Industrials", "Energy", "Materials"], negativeSectors: ["Consumer", "Healthcare"],
      strength: 0.81 },
    { id: "crude", code: "CL", name: "Crude Oil", unit: "bbl", color: "#d44a4a",
      basePrice: 82.4, decimals: 2,
      positiveSectors: ["Energy"], negativeSectors: ["Industrials", "Consumer", "Communication"],
      strength: 0.88 },
    { id: "natgas", code: "NG", name: "Natural Gas", unit: "mmBtu", color: "#6ab0e0",
      basePrice: 2.65, decimals: 4,
      positiveSectors: ["Energy", "Materials"], negativeSectors: ["Industrials", "Consumer"],
      strength: 0.71 },
    { id: "platinum", code: "PL", name: "Platinum", unit: "oz", color: "#a0a8b0",
      basePrice: 960, decimals: 2,
      positiveSectors: ["Materials", "Technology"], negativeSectors: ["Financials"],
      strength: 0.55 },
    { id: "palladium", code: "PA", name: "Palladium", unit: "oz", color: "#889098",
      basePrice: 1050, decimals: 2,
      positiveSectors: ["Materials", "Technology", "Industrials"], negativeSectors: ["Financials", "Consumer"],
      strength: 0.58 },
    { id: "wheat", code: "ZW", name: "Wheat", unit: "bu", color: "#d4b06a",
      basePrice: 5.85, decimals: 4,
      positiveSectors: ["Consumer"], negativeSectors: ["Industrials", "Energy"],
      strength: 0.45 },
    { id: "corn", code: "ZC", name: "Corn", unit: "bu", color: "#c8b040",
      basePrice: 4.32, decimals: 4,
      positiveSectors: ["Consumer", "Energy"], negativeSectors: ["Industrials", "Materials"],
      strength: 0.42 },
  ];

  const baseCompanies = (core.equities || []).map((item) => ({
    ticker: item.symbol, name: item.name, sector: item.sector,
  }));

  let quotes = {};
  let historyCache = {};

  const state = {
    selected: commodities[0],
    search: "",
    loading: true,
  };

  const el = {
    list: document.getElementById("cmCommodityList"),
    search: document.getElementById("cmSearch"),
    title: document.getElementById("cmTitle"),
    subtitle: document.getElementById("cmSubtitle"),
    price: document.getElementById("cmPrice"),
    change: document.getElementById("cmChange"),
    sparkline: document.getElementById("cmSparkline"),
    positive: document.getElementById("cmPositive"),
    negative: document.getElementById("cmNegative"),
    sectorGrid: document.getElementById("cmSectorBreakdown"),
    summary: document.getElementById("cmSummary"),
  };

  function formatMoney(value, decimals = 2) {
    if (value >= 1e12) return "$" + (value / 1e12).toFixed(2) + "T";
    if (value >= 1e9) return "$" + (value / 1e9).toFixed(2) + "B";
    if (value >= 1e6) return "$" + (value / 1e6).toFixed(2) + "M";
    return "$" + value.toFixed(decimals);
  }

  function sparkSVG(values, width = 180, height = 36) {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const points = values.map((v, i) => {
      const x = (i / (values.length - 1 || 1)) * width;
      const y = height - ((v - min) / range) * height;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");
    const color = values[values.length - 1] >= values[0] ? "var(--chart-primary)" : "var(--danger)";
    return `<svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto"><polyline fill="none" stroke="${color}" stroke-width="2.5" points="${points}" /><polyline fill="none" stroke="${color}" stroke-width="2.5" opacity="0.3" transform="translate(0,3)" points="${points}" /></svg>`;
  }

  function quoteFor(c) {
    return quotes[c.code];
  }

  function livePrice(c) {
    const q = quoteFor(c);
    return q ? q.last : null;
  }

  function liveChange(c) {
    const q = quoteFor(c);
    return q ? q.change : null;
  }

  async function refreshQuotes() {
    try {
      if (!live) return;
      const codes = commodities.map((c) => c.code);
      const data = await live.loadQuotes(codes);
      const arr = data && data.quotes ? data.quotes : data && data.length ? data : [];
      if (arr.length) {
        const map = {};
        arr.forEach((q) => { if (q && q.symbol) map[q.symbol] = q; });
        quotes = map;
      }
    } catch (e) {
      quotes = {};
    }
    state.loading = false;
    renderList();
    renderSummary();
    renderDetail();
  }

  async function refreshHistory(code) {
    try {
      if (!live) return null;
      const key = code + "-1M";
      if (historyCache[key]) return historyCache[key];
      const data = await live.loadHistory(code, "1M");
      if (data && data.candles && data.candles.length) {
        const closes = data.candles.map((c) => c.close);
        historyCache[key] = closes;
        return closes;
      }
    } catch (e) {}
    return null;
  }

  function fallbackPrice(c) {
    const s = hashString(c.code + "-today");
    const r = seededRandom(s);
    const change = Number(((r() - 0.44) * 5).toFixed(2));
    return { price: c.basePrice * (1 + change / 100), change };
  }

  function hashString(value) {
    let h = 2166136261;
    for (let i = 0; i < value.length; i++) { h ^= value.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function seededRandom(seed) {
    let s = seed;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return (s & 0x7fffffff) / 0x7fffffff; };
  }

  function buildSeries(seed, length, base, volatility, drift) {
    const rng = seededRandom(seed);
    let value = base;
    const arr = [];
    for (let i = 0; i < length; i++) { value += (rng() - 0.5) * volatility + drift; arr.push(value); }
    return arr;
  }

  function renderList() {
    const html = commodities
      .filter((c) => !state.search || c.name.toLowerCase().includes(state.search.toLowerCase()))
      .map((c) => {
        const active = state.selected.id === c.id ? "active" : "";
        const p = livePrice(c) || fallbackPrice(c).price;
        const dec = p < 10 ? 4 : c.decimals;
        return `
          <button class="cm-list-item ${active}" data-id="${c.id}">
            <span class="cm-list-dot" style="background:${c.color}"></span>
            <span class="cm-list-name">${c.name}</span>
            <span class="cm-list-price">${formatMoney(p, dec)}</span>
          </button>
        `;
      })
      .join("");
    el.list.innerHTML = html;
    el.list.querySelectorAll("[data-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const match = commodities.find((c) => c.id === btn.dataset.id);
        if (match) {
          state.selected = match;
          renderDetail();
          renderList();
        }
      });
    });
  }

  function renderSummary() {
    let up = 0;
    let down = 0;
    commodities.forEach((c) => {
      const ch = liveChange(c);
      if (ch === null) {
        const fb = fallbackPrice(c);
        if (fb.change >= 0) up++; else down++;
      } else {
        if (ch >= 0) up++; else down++;
      }
    });
    el.summary.innerHTML = `
      <div class="cm-summary-row"><span>Advancing</span><strong class="positive">${up}</strong></div>
      <div class="cm-summary-row"><span>Declining</span><strong class="negative">${down}</strong></div>
      <div class="cm-summary-row"><span>Total tracked</span><strong>${commodities.length}</strong></div>
    `;
  }

  async function renderDetail() {
    const c = state.selected;
    const p = livePrice(c);
    let ch = liveChange(c);
    let useLive = p !== null;

    let price, change;
    if (useLive) {
      price = p;
      change = ch;
    } else {
      const fb = fallbackPrice(c);
      price = fb.price;
      change = fb.change;
    }

    const dec = price < 10 ? 4 : c.decimals;
    const trend = change >= 0 ? "positive" : "negative";
    const arrow = change >= 0 ? "\u2191" : "\u2193";

    el.title.textContent = c.name;
    el.subtitle.textContent = c.code + " \u00b7 " + c.unit + " \u00b7 Correlation strength: " + (c.strength * 100).toFixed(0) + "% \u00b7 " + (useLive ? "Real-time data" : "Estimated");
    el.price.textContent = formatMoney(price, dec);
    el.change.textContent = arrow + " " + (change >= 0 ? "+" : "") + change.toFixed(2) + "%";
    el.change.className = "cm-change " + trend;

    el.sparkline.innerHTML = '<div style="padding:20px;text-align:center;color:var(--muted);font-size:12px">Loading chart...</div>';

    let closes = await refreshHistory(c.code);
    if (!closes) {
      const s = hashString(c.code + "-history");
      closes = buildSeries(s, 20, price, price * 0.012, change / 25);
    }
    el.sparkline.innerHTML = sparkSVG(closes);

    const posItems = [];
    const negItems = [];
    c.positiveSectors.forEach((sector) => {
      const matches = baseCompanies.filter((b) => b.sector === sector).slice(0, 4);
      matches.forEach((m) => {
        const s = hashString(c.code + "-" + m.ticker);
        const rng = seededRandom(s);
        const v = Number(((rng() * 0.25 + c.strength) * 100).toFixed(0));
        const label = v >= 75 ? "Strong" : v >= 55 ? "Moderate" : "Weak";
        posItems.push({ ticker: m.ticker, sector, corr: v, label });
      });
    });
    c.negativeSectors.forEach((sector) => {
      const matches = baseCompanies.filter((b) => b.sector === sector).slice(0, 4);
      matches.forEach((m) => {
        const s = hashString(c.code + "-inv-" + m.ticker);
        const rng = seededRandom(s);
        const v = Number(((rng() * 0.2 + 0.65) * 100).toFixed(0));
        negItems.push({ ticker: m.ticker, sector, corr: v });
      });
    });

    posItems.sort((a, b) => b.corr - a.corr);
    negItems.sort((a, b) => b.corr - a.corr);

    el.positive.innerHTML = posItems.length
      ? posItems.map((item) => `
          <div class="cm-correlation-item">
            <div>
              <strong>${item.ticker}</strong>
              <span class="cm-item-sector">${item.sector}</span>
            </div>
            <div class="cm-corr-bar-wrap">
              <div class="cm-corr-bar" style="width:${item.corr}%;background:var(--chart-primary)"></div>
            </div>
            <span class="cm-corr-label">${item.corr}% ${item.label}</span>
          </div>
        `).join("")
      : '<div class="cm-empty">No positive correlations</div>';

    el.negative.innerHTML = negItems.length
      ? negItems.map((item) => `
          <div class="cm-correlation-item">
            <div>
              <strong>${item.ticker}</strong>
              <span class="cm-item-sector">${item.sector}</span>
            </div>
            <div class="cm-corr-bar-wrap">
              <div class="cm-corr-bar" style="width:${item.corr}%;background:var(--danger)"></div>
            </div>
            <span class="cm-corr-label">${item.corr}% inverse</span>
          </div>
        `).join("")
      : '<div class="cm-empty">No negative correlations</div>';

    const allSectors = [...new Set([...c.positiveSectors, ...c.negativeSectors])];
    el.sectorGrid.innerHTML = allSectors.map((sector) => {
      const impact = c.positiveSectors.includes(sector) ? "positive" : "negative";
      return `
        <div class="cm-sector-card">
          <div class="cm-sector-name">${sector}</div>
          <div class="cm-sector-impact ${impact}">${impact === "positive" ? "\u25b2 Positive" : "\u25bc Negative"}</div>
        </div>
      `;
    }).join("");
  }

  el.search.addEventListener("input", () => {
    state.search = el.search.value;
    renderList();
  });

  renderList();
  el.price.textContent = "Loading...";
  el.change.textContent = "";
  el.sparkline.innerHTML = '<div style="padding:20px;text-align:center;color:var(--muted);font-size:12px">Loading market data...</div>';

  refreshQuotes().then(() => {
    renderDetail();
    setInterval(refreshQuotes, 30000);
  });
  shell.bindThemeCycle();
})();
