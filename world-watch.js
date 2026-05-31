(() => {
  const core = window.NostrixMarketCore;
  const live = window.NostrixLiveMarket;
  const shell = window.NostrixShell;

  const exchanges = [
    { id: "NYSE", name: "New York Stock Exchange", country: "US", region: "North America", tz: "America/New_York" },
    { id: "NASDAQ", name: "NASDAQ", country: "US", region: "North America", tz: "America/New_York" },
    { id: "LSE", name: "London Stock Exchange", country: "GB", region: "Europe", tz: "Europe/London" },
    { id: "TSE", name: "Tokyo Stock Exchange", country: "JP", region: "East Asia", tz: "Asia/Tokyo" },
    { id: "SSE", name: "Shanghai Stock Exchange", country: "CN", region: "East Asia", tz: "Asia/Shanghai" },
    { id: "HKEX", name: "Hong Kong Exchange", country: "HK", region: "East Asia", tz: "Asia/Hong_Kong" },
    { id: "EURONEXT", name: "Euronext", country: "EU", region: "Europe", tz: "Europe/Paris" },
    { id: "TSX", name: "Toronto Stock Exchange", country: "CA", region: "North America", tz: "America/Toronto" },
    { id: "ASX", name: "Australian Securities Exchange", country: "AU", region: "South Asia", tz: "Australia/Sydney" },
    { id: "BSE", name: "Bombay Stock Exchange", country: "IN", region: "South Asia", tz: "Asia/Kolkata" },
  ];

  const exchangeTickers = {
    NYSE: ["BRK.B", "JPM", "BAC", "GS", "CAT", "BA", "XOM", "CVX", "SHEL", "WMT", "PG", "KO", "PEP", "DIS", "NKE", "MCD", "HD", "LOW", "V", "MA", "UNH", "PFE", "MRK", "ABBV", "LLY", "LIN", "DE", "RTX", "SPGI", "CME", "T", "VZ", "IBM", "SPY", "DIA"],
    NASDAQ: ["AAPL", "MSFT", "NVDA", "AMZN", "META", "GOOGL", "TSLA", "AMD", "AVGO", "NFLX", "CSCO", "QCOM", "AMAT", "TXN", "INTC", "TSM", "ORCL", "COST", "QQQ", "SMH", "IWM", "ARKK"],
    LSE: ["SHEL", "LIN"],
    TSE: [],
    SSE: [],
    HKEX: [],
    EURONEXT: [],
    TSX: [],
    ASX: [],
    BSE: [],
  };

  const sectorMap = {};
  core.equities.forEach((item) => { sectorMap[item.symbol] = item.sector; });

  const state = {
    exchange: localStorage.getItem("ww-exchange") || "NYSE",
    search: "",
    sectorFilter: "all",
    tickers: [],
    quotes: [],
    loadToken: 0,
  };

  const el = {
    exchangeList: document.getElementById("exchangeList"),
    wwWatchlist: document.getElementById("wwWatchlist"),
    wwExchangeTitle: document.getElementById("wwExchangeTitle"),
    wwExchangeMeta: document.getElementById("wwExchangeMeta"),
    wwSearch: document.getElementById("wwSearch"),
    wwSectorFilter: document.getElementById("wwSectorFilter"),
    wwRefresh: document.getElementById("wwRefresh"),
    wwMoversGrid: document.getElementById("wwMoversGrid"),
    wwTickerList: document.getElementById("wwTickerList"),
    wwCount: document.getElementById("wwCount"),
    wwHeat: document.getElementById("wwHeat"),
  };

  function escapeHtml(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getTickersForExchange(exchangeId) {
    const predefined = exchangeTickers[exchangeId] || [];
    const allKnown = core.equities.map((item) => item.symbol);
    const combined = [...new Set([...predefined, ...allKnown])];
    if (exchangeId === "NYSE") return combined.filter((s) => !["AAPL", "MSFT", "NVDA", "AMZN", "META", "GOOGL", "TSLA", "AMD", "NFLX", "CSCO", "QCOM", "AMAT", "TXN", "INTC", "TSM", "ORCL", "COST", "QQQ", "SMH", "IWM", "ARKK", "AVGO"].includes(s) || ["BRK.B", "JPM", "BAC", "GS", "CAT", "BA", "XOM", "CVX", "SHEL", "WMT", "PG", "KO", "PEP", "DIS", "NKE", "MCD", "HD", "LOW", "V", "MA", "UNH", "PFE", "MRK", "ABBV", "LLY", "LIN", "DE", "RTX", "SPGI", "CME", "T", "VZ", "IBM", "SPY", "DIA"].includes(s));
    if (exchangeId === "NASDAQ") return combined.filter((s) => ["AAPL", "MSFT", "NVDA", "AMZN", "META", "GOOGL", "TSLA", "AMD", "AVGO", "NFLX", "CSCO", "QCOM", "AMAT", "TXN", "INTC", "TSM", "ORCL", "COST"].includes(s));
    return combined;
  }

  function assignRandomSectors() {
    const allSectors = [...core.sectors];
    core.equities.forEach((item) => { sectorMap[item.symbol] = item.sector; });
  }
  assignRandomSectors();

  function sectorFor(symbol) {
    return sectorMap[symbol] || "Technology";
  }

  function renderExchanges() {
    el.exchangeList.innerHTML = exchanges.map((ex) => `
      <button class="ww-exchange-btn ${ex.id === state.exchange ? "active" : ""}" data-exchange="${ex.id}">
        <strong>${ex.id}</strong>
        <span>${ex.country} &middot; ${ex.region}</span>
      </button>
    `).join("");
    el.exchangeList.querySelectorAll("[data-exchange]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.exchange = btn.dataset.exchange;
        localStorage.setItem("ww-exchange", state.exchange);
        renderExchanges();
        loadExchange();
      });
    });
  }

  function renderSectorFilter() {
    const sectors = ["all", ...core.sectors];
    el.wwSectorFilter.innerHTML = sectors.map((s) => `
      <option value="${s}">${s === "all" ? "All sectors" : s}</option>
    `).join("");
    el.wwSectorFilter.value = state.sectorFilter;
    el.wwSectorFilter.addEventListener("change", () => {
      state.sectorFilter = el.wwSectorFilter.value;
      renderLists();
    });
  }

  function filterTickers() {
    return state.tickers.filter((t) => {
      if (state.sectorFilter !== "all" && sectorFor(t) !== state.sectorFilter) return false;
      if (state.search) {
        const q = state.search.toLowerCase();
        if (!t.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }

  async function loadExchange() {
    const token = ++state.loadToken;
    const ex = exchanges.find((e) => e.id === state.exchange);
    if (!ex) return;
    el.wwExchangeTitle.textContent = ex.id;
    el.wwExchangeMeta.textContent = `${ex.name} &middot; ${ex.region}`;
    state.tickers = getTickersForExchange(ex.id);
    state.quotes = [];
    renderLists();
    if (live) {
      try {
        const batch = await live.loadQuotes(state.tickers.slice(0, 30));
        if (token !== state.loadToken) return;
        if (batch && batch.quotes) {
          state.quotes = batch.quotes.filter((q) => !q.error);
          renderLists();
          renderMoversGrid();
        }
      } catch {}
    }
    renderMoversGrid();
    renderHeat();
  }

  function buildMovers() {
    const items = state.tickers.map((t) => {
      const existing = state.quotes.find((q) => q.symbol === t);
      const seed = core.hashString(`${t}-mover-${state.exchange}`);
      const rand = core.seededRandom(seed);
      const delta = existing ? existing.change : Number(((rand() - 0.44) * 9).toFixed(2));
      const price = existing ? existing.last : 20 + (seed % 780);
      return { ticker: t, price, delta, momentum: Math.abs(delta) * 15 + rand() * 10 };
    });
    return items.sort((a, b) => b.momentum - a.momentum);
  }

  function renderMoversGrid() {
    const movers = buildMovers().slice(0, 100);
    const prevPrices = JSON.parse(sessionStorage.getItem("ww-prev-prices") || "{}");
    const prices = {};
    el.wwMoversGrid.innerHTML = movers.map((m) => {
      const oldPrice = prevPrices[m.ticker];
      const blinkUp = oldPrice && m.price > oldPrice;
      const blinkDown = oldPrice && m.price < oldPrice;
      prices[m.ticker] = m.price;
      const cls = blinkUp ? "ww-cell blink-up" : blinkDown ? "ww-cell blink-down" : "ww-cell";
      return `<div class="${cls}" data-ticker="${m.ticker}">
        <span class="ww-cell-ticker">${m.ticker}</span>
        <span class="ww-cell-price">${core.formatMoney(m.price)}</span>
      </div>`;
    }).join("");
    sessionStorage.setItem("ww-prev-prices", JSON.stringify(prices));
    el.wwMoversGrid.querySelectorAll("[data-ticker]").forEach((cell) => {
      cell.addEventListener("click", () => {
        window.open(`./chart.html?symbol=${cell.dataset.ticker}`, "_blank");
      });
    });
  }

  function renderLists() {
    const filtered = filterTickers();
    el.wwCount.textContent = filtered.length;
    el.wwTickerList.innerHTML = filtered.map((t) => {
      const sector = sectorFor(t);
      const q = state.quotes.find((q) => q.symbol === t);
      const price = q ? q.last : null;
      const change = q ? q.change : null;
      return `<button class="ww-ticker-row" data-ticker="${t}">
        <div>
          <strong>${t}</strong>
          <span>${sector}</span>
        </div>
        <div class="${change !== null && change >= 0 ? "positive" : change !== null && change < 0 ? "negative" : ""}">
          ${price !== null ? core.formatMoney(price) : "—"}
          ${change !== null ? core.formatPercent(change) : ""}
        </div>
      </button>`;
    }).join("");
    el.wwTickerList.querySelectorAll("[data-ticker]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.open(`./chart.html?symbol=${btn.dataset.ticker}`, "_blank");
      });
    });
    renderWatchlist();
  }

  function renderWatchlist() {
    const watchTickers = ["AAPL", "MSFT", "NVDA", "AMZN", "GOOGL", "TSLA", "SPY", "QQQ"];
    el.wwWatchlist.innerHTML = watchTickers.map((t) => {
      const q = state.quotes.find((x) => x.symbol === t);
      const price = q ? q.last : null;
      const change = q ? q.change : null;
      return `<button class="ww-watch-row" data-ticker="${t}">
        <span>${t}</span>
        <span class="${change !== null && change >= 0 ? "positive" : change !== null && change < 0 ? "negative" : ""}">
          ${price !== null ? core.formatMoney(price) : "—"}
        </span>
      </button>`;
    }).join("");
    el.wwWatchlist.querySelectorAll("[data-ticker]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.open(`./chart.html?symbol=${btn.dataset.ticker}`, "_blank");
      });
    });
  }

  function renderHeat() {
    const sectors = {};
    state.tickers.forEach((t) => {
      const s = sectorFor(t);
      if (!sectors[s]) sectors[s] = { count: 0, up: 0, down: 0 };
      sectors[s].count += 1;
      const q = state.quotes.find((x) => x.symbol === t);
      if (q) {
        if (q.change >= 0) sectors[s].up += 1;
        else sectors[s].down += 1;
      }
    });
    el.wwHeat.innerHTML = Object.entries(sectors).sort((a, b) => b[1].count - a[1].count).slice(0, 6).map(([sector, data]) => {
      const total = data.up + data.down || 1;
      const upPct = (data.up / total) * 100;
      const dnPct = (data.down / total) * 100;
      return `<div class="ww-heat-row">
        <span>${sector}</span>
        <div class="ww-heat-bar">
          <div class="ww-heat-up" style="flex:${upPct.toFixed(0)}"></div>
          <div class="ww-heat-down" style="flex:${dnPct.toFixed(0)}"></div>
        </div>
        <span>${data.count}</span>
      </div>`;
    }).join("");
  }

  function bind() {
    el.wwSearch.addEventListener("input", () => {
      state.search = el.wwSearch.value.trim();
      renderLists();
    });
    el.wwRefresh.addEventListener("click", loadExchange);
  }

  shell.bindThemeSwitcher();
  shell.highlightNav();
  shell.bindThemeCycle();
  bind();
  renderExchanges();
  renderSectorFilter();
  loadExchange();

  setInterval(() => {
    void loadExchange();
  }, 30000);
})();
