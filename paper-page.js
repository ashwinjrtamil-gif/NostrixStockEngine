(() => {
  const core = window.NostrixMarketCore;
  const live = window.NostrixLiveMarket;
  const shell = window.NostrixShell;
  const STORAGE_KEY = "nostrix-paper-account";

  const state = {
    theme: shell.initTheme("midnight"),
    account: loadAccount(),
    symbol: "AAPL",
  };

  const el = {
    paperTheme: document.getElementById("paperTheme"),
    resetAccount: document.getElementById("resetAccount"),
    orderForm: document.getElementById("orderForm"),
    orderSymbol: document.getElementById("orderSymbol"),
    orderSide: document.getElementById("orderSide"),
    orderType: document.getElementById("orderType"),
    orderQty: document.getElementById("orderQty"),
    orderLimit: document.getElementById("orderLimit"),
    accountSummary: document.getElementById("accountSummary"),
    positionsTable: document.getElementById("positionsTable"),
    tradeFeed: document.getElementById("tradeFeed"),
    equityCurve: document.getElementById("equityCurve"),
  };

  function loadAccount() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // fall through to default account
      }
    }
    const seedEquity = 100000;
    return {
      cash: seedEquity,
      realizedPnl: 0,
      positions: {},
      trades: [],
      openOrders: [],
      equityHistory: [{ time: Date.now(), value: seedEquity }],
    };
  }

  function saveAccount() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.account));
  }

  async function currentQuote(symbol) {
    const normalized = normalizeSymbol(symbol);
    if (live) {
      const quote = await live.loadQuote(normalized);
      if (quote && typeof quote.last === "number") {
        const instrument = core.getInstrument(normalized);
        return {
          symbol: normalized,
          instrument,
          last: quote.last,
          change: Number(quote.change || 0),
          assetClass: quote.assetClass || instrument.assetClass,
        };
      }
    }
    const fallback = core.getSnapshot(normalized, "1Y");
    return {
      symbol: normalized,
      instrument: fallback.instrument,
      last: fallback.close[fallback.close.length - 1],
      change: fallback.change,
      assetClass: fallback.instrument.assetClass,
    };
  }

  function normalizeSymbol(value) {
    return (value || "").trim().toUpperCase();
  }

  async function buildQuoteMap(symbols) {
    const unique = [...new Set(symbols.map((symbol) => normalizeSymbol(symbol)).filter(Boolean))];
    const quotes = await Promise.all(unique.map((symbol) => currentQuote(symbol)));
    return new Map(quotes.map((quote) => [quote.symbol, quote]));
  }

  function positionMark(symbol, quoteMap) {
    const position = state.account.positions[symbol];
    if (!position) return null;
    const quote = quoteMap.get(symbol);
    const mark = quote ? quote.last : position.avgCost;
    const value = position.qty * mark;
    const cost = position.qty * position.avgCost;
    const pnl = value - cost;
    return { mark, value, cost, pnl, quote };
  }

  function computeEquity(quoteMap) {
    const positionsValue = Object.keys(state.account.positions).reduce((sum, symbol) => {
      const mark = positionMark(symbol, quoteMap);
      return sum + (mark ? mark.value : 0);
    }, 0);
    return state.account.cash + positionsValue;
  }

  async function appendEquityPoint() {
    const quoteMap = await buildQuoteMap(Object.keys(state.account.positions));
    state.account.equityHistory.push({ time: Date.now(), value: computeEquity(quoteMap) });
    state.account.equityHistory = state.account.equityHistory.slice(-120);
  }

  async function submitOrder(side) {
    const symbol = normalizeSymbol(el.orderSymbol.value || state.symbol);
    const qty = Math.max(1, Number(el.orderQty.value || 0));
    const orderType = el.orderType.value;
    const limit = Number(el.orderLimit.value || 0);
    const quote = await currentQuote(symbol);
    const marketPrice = quote.last;
    const instrument = quote.instrument;

    if (!symbol || Number.isNaN(qty)) return;

    let fillPrice = marketPrice;
    let filled = true;
    if (orderType === "limit") {
      if (side === "buy" && limit > 0 && limit >= marketPrice) fillPrice = limit;
      else if (side === "sell" && limit > 0 && limit <= marketPrice) fillPrice = limit;
      else filled = false;
    }

    const trade = {
      id: `${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      time: new Date().toISOString(),
      symbol,
      side,
      qty,
      type: orderType,
      price: Number(fillPrice.toFixed(instrument.assetClass === "currency" ? 4 : 2)),
      status: filled ? "filled" : "working",
    };

    if (!filled) {
      state.account.openOrders.unshift(trade);
      state.account.openOrders = state.account.openOrders.slice(0, 20);
      state.account.trades.unshift(trade);
      saveAccount();
      void render();
      return;
    }

    if (side === "buy") {
      const cost = fillPrice * qty;
      if (state.account.cash < cost) {
        trade.status = "rejected";
        trade.reason = "Insufficient cash";
        state.account.trades.unshift(trade);
        saveAccount();
        void render();
        return;
      }
      const existing = state.account.positions[symbol] || { qty: 0, avgCost: 0 };
      const newQty = existing.qty + qty;
      const newAvg = (existing.qty * existing.avgCost + cost) / newQty;
      state.account.positions[symbol] = {
        qty: newQty,
        avgCost: Number(newAvg.toFixed(4)),
      };
      state.account.cash -= cost;
    } else {
      const existing = state.account.positions[symbol];
      if (!existing || existing.qty <= 0) {
        trade.status = "rejected";
        trade.reason = "No position to sell";
        state.account.trades.unshift(trade);
        saveAccount();
        void render();
        return;
      }
      const sellQty = Math.min(qty, existing.qty);
      const proceeds = fillPrice * sellQty;
      const realized = (fillPrice - existing.avgCost) * sellQty;
      state.account.cash += proceeds;
      state.account.realizedPnl += realized;
      existing.qty -= sellQty;
      if (existing.qty <= 0) delete state.account.positions[symbol];
      trade.qty = sellQty;
      trade.realized = Number(realized.toFixed(2));
    }

    state.account.trades.unshift(trade);
    state.account.trades = state.account.trades.slice(0, 50);
    await appendEquityPoint();
    saveAccount();
    void render();
  }

  function resetAccount() {
    localStorage.removeItem(STORAGE_KEY);
    state.account = loadAccount();
    saveAccount();
    void render();
  }

  async function renderSummary(quoteMap) {
    const equity = computeEquity(quoteMap);
    const positionsValue = Object.keys(state.account.positions).reduce((sum, symbol) => {
      const mark = positionMark(symbol, quoteMap);
      return sum + (mark ? mark.value : 0);
    }, 0);
    const unrealized = Object.keys(state.account.positions).reduce((sum, symbol) => {
      const mark = positionMark(symbol, quoteMap);
      return sum + (mark ? mark.pnl : 0);
    }, 0);
    const openOrders = state.account.openOrders.length;
    const positionCount = Object.keys(state.account.positions).length;
    el.accountSummary.innerHTML = `
      <div class="paper-metric"><span>Cash</span><strong>${core.formatMoney(state.account.cash)}</strong></div>
      <div class="paper-metric"><span>Equity</span><strong>${core.formatMoney(equity)}</strong></div>
      <div class="paper-metric"><span>Realized P/L</span><strong class="${state.account.realizedPnl >= 0 ? "positive" : "negative"}">${core.formatMoney(state.account.realizedPnl)}</strong></div>
      <div class="paper-metric"><span>Unrealized P/L</span><strong class="${unrealized >= 0 ? "positive" : "negative"}">${core.formatMoney(unrealized)}</strong></div>
      <div class="paper-metric"><span>Positions</span><strong>${positionCount}</strong></div>
      <div class="paper-metric"><span>Open orders</span><strong>${openOrders}</strong></div>
      <div class="paper-metric"><span>Buying power</span><strong>${core.formatMoney(state.account.cash * 2)}</strong></div>
      <div class="paper-metric"><span>Invested</span><strong>${core.formatMoney(positionsValue)}</strong></div>
    `;
  }

  function renderPositions(quoteMap) {
    const rows = Object.entries(state.account.positions);
    if (!rows.length) {
      el.positionsTable.innerHTML = `<tr><td colspan="5">No positions yet.</td></tr>`;
      return;
    }
    el.positionsTable.innerHTML = rows
      .map(([symbol, position]) => {
        const mark = positionMark(symbol, quoteMap);
        const instrument = mark?.quote?.instrument || core.getInstrument(symbol);
        return `
          <tr>
            <td><strong>${symbol}</strong></td>
            <td>${position.qty}</td>
            <td>${core.formatMoney(position.avgCost, instrument.assetClass === "currency" ? 4 : 2)}</td>
            <td>${core.formatMoney(mark?.mark || 0, instrument.assetClass === "currency" ? 4 : 2)}</td>
            <td class="${mark && mark.pnl >= 0 ? "positive" : "negative"}">${core.formatMoney(mark?.pnl || 0)}</td>
          </tr>
        `;
      })
      .join("");
  }

  function renderTrades() {
    if (!state.account.trades.length) {
      el.tradeFeed.innerHTML = `<div class="indicator-row"><span>No fills yet</span><strong>Submit your first paper trade</strong></div>`;
      return;
    }
    el.tradeFeed.innerHTML = state.account.trades.slice(0, 10).map((trade) => {
      const tone = trade.status === "filled" ? (trade.side === "buy" ? "positive" : "negative") : trade.status === "rejected" ? "negative" : "";
      return `
        <div class="indicator-row">
          <div>
            <span>${trade.symbol} · ${trade.side} · ${trade.type}</span>
            <div class="mini-indicator">${new Date(trade.time).toLocaleString()}</div>
          </div>
          <strong class="${tone}">${trade.status === "filled" ? `${trade.qty} @ ${core.formatMoney(trade.price, core.getInstrument(trade.symbol).assetClass === "currency" ? 4 : 2)}` : trade.status}</strong>
        </div>
      `;
    }).join("");
  }

  function renderEquityCurve() {
    const svg = el.equityCurve;
    const history = state.account.equityHistory;
    const box = { left: 64, top: 20, width: 1060, height: 190 };
    const values = history.map((item) => item.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const path = history
      .map((point, index) => {
        const x = box.left + (index / Math.max(history.length - 1, 1)) * box.width;
        const y = box.top + box.height - ((point.value - min) / range) * box.height;
        return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(" ");
    svg.innerHTML = `
      ${Array.from({ length: 4 }, (_, i) => {
        const y = box.top + (box.height / 3) * i;
        return `<line x1="${box.left}" y1="${y}" x2="${box.left + box.width}" y2="${y}" stroke="rgba(199,214,255,0.1)" />`;
      }).join("")}
      <path d="${path}" fill="none" stroke="var(--chart-primary)" stroke-width="3" />
      <text x="${box.left}" y="16" fill="var(--text)" font-size="16" font-weight="700">Equity curve</text>
      <text x="${box.left + box.width}" y="16" fill="var(--muted)" font-size="12" text-anchor="end">Recent trades only</text>
    `;
  }

  async function render() {
    const symbols = [state.symbol, normalizeSymbol(el.orderSymbol.value || state.symbol), ...Object.keys(state.account.positions)];
    const quoteMap = await buildQuoteMap(symbols);
    await renderSummary(quoteMap);
    renderPositions(quoteMap);
    renderTrades();
    renderEquityCurve();
    state.symbol = normalizeSymbol(el.orderSymbol.value || state.symbol || "AAPL");
  }

  function bind() {
    el.orderSymbol.value = state.symbol;
    el.orderSymbol.addEventListener("input", () => {
      state.symbol = normalizeSymbol(el.orderSymbol.value);
    });
    el.paperTheme.addEventListener("click", () => {
      const themes = ["midnight", "aurora", "graphite"];
      const current = document.body.dataset.theme || "midnight";
      const next = themes[(themes.indexOf(current) + 1) % themes.length];
      shell.setTheme(next);
      el.paperTheme.textContent = `Theme: ${next}`;
    });
    el.paperTheme.textContent = `Theme: ${document.body.dataset.theme}`;
    el.resetAccount.addEventListener("click", resetAccount);
    el.orderForm.addEventListener("submit", (event) => event.preventDefault());
    el.orderForm.querySelectorAll("[data-submit-side]").forEach((button) => {
      button.addEventListener("click", () => {
        void submitOrder(button.dataset.submitSide);
      });
    });
  }

  shell.bindThemeSwitcher();
  shell.highlightNav();
  shell.bindThemeCycle();
  bind();
  void render();
})();
