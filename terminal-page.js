(() => {
  const core = window.NostrixMarketCore;
  const live = window.NostrixLiveMarket;
  const shell = window.NostrixShell;
  const PAPER_KEY = "nostrix-paper-account";

  const state = {
    lastSymbol: "AAPL",
    output: [],
  };

  const el = {
    terminalOutput: document.getElementById("terminalOutput"),
    terminalForm: document.getElementById("terminalForm"),
    terminalInput: document.getElementById("terminalInput"),
    terminalShortcuts: document.getElementById("terminalShortcuts"),
    terminalQuote: document.getElementById("terminalQuote"),
    terminalAccount: document.getElementById("terminalAccount"),
  };

  const shortcuts = [
    "help",
    "quote AAPL",
    "history NVDA 1Y",
    "search gold",
    "browser finance.yahoo.com/markets/",
    "chart TSLA",
    "world",
    "paper buy AAPL 10",
    "paper sell AAPL 5",
    "setprice AAPL 250",
    "clearprice AAPL",
  ];

  function loadPaperAccount() {
    const raw = localStorage.getItem(PAPER_KEY);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // use default account
      }
    }
    return {
      cash: 100000,
      realizedPnl: 0,
      positions: {},
      trades: [],
      openOrders: [],
      equityHistory: [],
    };
  }

  function savePaperAccount(account) {
    localStorage.setItem(PAPER_KEY, JSON.stringify(account));
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function addLine(command, html) {
    const entry = { command, html };
    state.output.unshift(entry);
    state.output = state.output.slice(0, 40);
    renderOutput();
  }

  function renderOutput() {
    el.terminalOutput.innerHTML = state.output
      .map(
        (entry) => `
          <div class="terminal-line">
            <div><span class="prompt">nostrix&gt;</span><span class="command">${escapeHtml(entry.command)}</span></div>
            <div class="result">${entry.html}</div>
          </div>
        `,
      )
      .join("");
  }

  function metric(label, value) {
    return `
      <div class="metric">
        <span>${label}</span>
        <strong>${value}</strong>
      </div>
    `;
  }

  function renderShortcuts() {
    el.terminalShortcuts.innerHTML = shortcuts
      .map(
        (item) => `
          <button class="site-link" data-shortcut="${escapeHtml(item)}" type="button">${escapeHtml(item)}</button>
        `,
      )
      .join("");
    el.terminalShortcuts.querySelectorAll("[data-shortcut]").forEach((button) => {
      button.addEventListener("click", () => {
        el.terminalInput.value = button.dataset.shortcut;
        el.terminalForm.requestSubmit();
      });
    });
  }

  async function renderQuote(symbol) {
    const quote = await live.loadQuote(symbol);
    if (!quote) {
      el.terminalQuote.innerHTML = `<div class="metric"><span>Status</span><strong>Unavailable</strong></div>`;
      return;
    }
    state.lastSymbol = quote.symbol;
    el.terminalQuote.innerHTML = [
      metric("Symbol", quote.symbol),
      metric("Last", core.formatMoney(quote.last, quote.assetClass === "currency" ? 4 : 2)),
      metric("Change", `<span class="${quote.change >= 0 ? "positive" : "negative"}">${core.formatPercent(quote.change || 0)}</span>`),
      metric("State", quote.marketState || "n/a"),
    ].join("");
  }

  function renderAccount() {
    const account = loadPaperAccount();
    const positions = Object.values(account.positions || {});
    const invested = positions.reduce((sum, pos) => sum + pos.qty * pos.avgCost, 0);
    el.terminalAccount.innerHTML = [
      metric("Cash", core.formatMoney(account.cash || 0)),
      metric("Realized", `<span class="${(account.realizedPnl || 0) >= 0 ? "positive" : "negative"}">${core.formatMoney(account.realizedPnl || 0)}</span>`),
      metric("Positions", String(Object.keys(account.positions || {}).length)),
      metric("Invested", core.formatMoney(invested)),
    ].join("");
  }

  function renderOverrides() {
    const overrides = live.listOverrides();
    const items = Object.entries(overrides);
    if (!items.length) {
      return `<div class="terminal-entry"><p>No manual price overrides set.</p></div>`;
    }
    return `
      <div class="terminal-entry">
        <h4>Manual prices</h4>
        <div class="indicator-stack">
          ${items
            .map(
              ([symbol, value]) => `
                <div class="indicator-row">
                  <span>${escapeHtml(symbol)}</span>
                  <strong>${core.formatMoney(value.price, value.price < 10 ? 4 : 2)}</strong>
                </div>
              `,
            )
            .join("")}
        </div>
      </div>
    `;
  }

  async function paperTrade(side, symbol, qty) {
    const account = loadPaperAccount();
    const quote = await live.loadQuote(symbol);
    if (!quote || typeof quote.last !== "number") {
      return `Could not fetch a live quote for ${symbol}.`;
    }
    const price = quote.last;
    if (side === "buy") {
      const cost = price * qty;
      if (account.cash < cost) return `Rejected: insufficient cash for ${symbol}.`;
      const current = account.positions[symbol] || { qty: 0, avgCost: 0 };
      const newQty = current.qty + qty;
      const newAvg = (current.qty * current.avgCost + cost) / newQty;
      account.positions[symbol] = { qty: newQty, avgCost: Number(newAvg.toFixed(4)) };
      account.cash -= cost;
    } else {
      const current = account.positions[symbol];
      if (!current || current.qty <= 0) return `Rejected: no position to sell in ${symbol}.`;
      const sellQty = Math.min(qty, current.qty);
      account.cash += price * sellQty;
      account.realizedPnl += (price - current.avgCost) * sellQty;
      current.qty -= sellQty;
      if (current.qty <= 0) delete account.positions[symbol];
    }
    account.trades = account.trades || [];
    account.trades.unshift({
      symbol,
      side,
      qty,
      price,
      time: new Date().toISOString(),
      status: "filled",
    });
    account.trades = account.trades.slice(0, 50);
    savePaperAccount(account);
    renderAccount();
    return `Filled ${side} ${qty} ${symbol} @ ${core.formatMoney(price, quote.assetClass === "currency" ? 4 : 2)}.`;
  }

  async function runCommand(raw) {
    const input = raw.trim();
    if (!input) return;
    const [command, ...rest] = input.split(/\s+/);
    const lower = command.toLowerCase();

    if (lower === "help") {
      addLine(input, `
        <div class="terminal-entry">
          <h4>Commands</h4>
          <p>quote SYMBOL, history SYMBOL RANGE, search QUERY, browser TARGET, chart SYMBOL, compare AAPL MSFT, paper buy SYMBOL QTY, paper sell SYMBOL QTY, setprice SYMBOL PRICE, clearprice SYMBOL, prices</p>
        </div>
      `);
      return;
    }

    if (lower === "quote") {
      const symbol = (rest[0] || state.lastSymbol).toUpperCase();
      const quote = await live.loadQuote(symbol);
      if (!quote) {
        addLine(input, `<div class="terminal-entry">No quote found for ${escapeHtml(symbol)}.</div>`);
        return;
      }
      state.lastSymbol = symbol;
      await renderQuote(symbol);
      addLine(
        input,
        `<div class="terminal-entry">
          <h4>${escapeHtml(symbol)} quote</h4>
          <p>${core.formatMoney(quote.last, quote.assetClass === "currency" ? 4 : 2)} (${quote.change >= 0 ? "+" : ""}${quote.change.toFixed(2)}%)</p>
          <p>Open ${core.formatMoney(quote.open || 0, quote.assetClass === "currency" ? 4 : 2)} · High ${core.formatMoney(quote.high || 0, quote.assetClass === "currency" ? 4 : 2)} · Low ${core.formatMoney(quote.low || 0, quote.assetClass === "currency" ? 4 : 2)}</p>
          ${quote.manualPrice ? `<p>Manual override active at ${core.formatMoney(quote.overridePrice, quote.assetClass === "currency" ? 4 : 2)}.</p>` : ""}
        </div>`,
      );
      return;
    }

    if (lower === "history") {
      const symbol = (rest[0] || state.lastSymbol).toUpperCase();
      const range = (rest[1] || "1Y").toUpperCase();
      const history = await live.loadHistory(symbol, range);
      if (!history) {
        addLine(input, `<div class="terminal-entry">History unavailable for ${escapeHtml(symbol)}.</div>`);
        return;
      }
      const last = history.candles[history.candles.length - 1];
      addLine(
        input,
        `<div class="terminal-entry">
          <h4>${escapeHtml(symbol)} history</h4>
          <p>${history.candles.length} candles loaded for ${range}. Last close ${core.formatMoney(last.close, history.assetClass === "currency" ? 4 : 2)}.</p>
        </div>`,
      );
      return;
    }

    if (lower === "search") {
      const query = rest.join(" ");
      const result = await live.search(query);
      if (!result) {
        addLine(input, `<div class="terminal-entry">Search failed for ${escapeHtml(query)}.</div>`);
        return;
      }
      addLine(
        input,
        `<div class="terminal-entry">
          <h4>Search: ${escapeHtml(query)}</h4>
          <p>${result.quotes.length} quote hits, ${result.news.length} news items.</p>
          <p>${result.quotes.slice(0, 5).map((item) => escapeHtml(item.symbol)).join(", ")}</p>
        </div>`,
      );
      return;
    }

    if (lower === "browser" || lower === "open") {
      const target = rest.join(" ") || state.lastSymbol;
      addLine(input, `<div class="terminal-entry">Opening browser for ${escapeHtml(target)}.</div>`);
      window.location.href = `./browser.html?target=${encodeURIComponent(target)}`;
      return;
    }

    if (lower === "world" || lower === "geo" || lower === "map") {
      window.location.href = "./world.html";
      addLine(input, `<div class="terminal-entry">Opening the world risk map.</div>`);
      return;
    }

    if (lower === "chart") {
      const symbol = (rest[0] || state.lastSymbol).toUpperCase();
      window.location.href = `./chart.html?symbol=${encodeURIComponent(symbol)}`;
      addLine(input, `<div class="terminal-entry">Opening chart for ${escapeHtml(symbol)}.</div>`);
      return;
    }

    if (lower === "compare") {
      const left = (rest[0] || "AAPL").toUpperCase();
      const right = (rest[1] || "MSFT").toUpperCase();
      const [a, b] = await Promise.all([live.loadHistory(left, "1Y"), live.loadHistory(right, "1Y")]);
      if (!a || !b) {
        addLine(input, `<div class="terminal-entry">Comparison failed.</div>`);
        return;
      }
      const aLast = a.candles[a.candles.length - 1];
      const bLast = b.candles[b.candles.length - 1];
      addLine(
        input,
        `<div class="terminal-entry">
          <h4>Compare ${escapeHtml(left)} vs ${escapeHtml(right)}</h4>
          <p>${escapeHtml(left)} last ${core.formatMoney(aLast.close, a.assetClass === "currency" ? 4 : 2)} · ${escapeHtml(right)} last ${core.formatMoney(bLast.close, b.assetClass === "currency" ? 4 : 2)}</p>
        </div>`,
      );
      return;
    }

    if (lower === "paper") {
      const side = (rest[0] || "").toLowerCase();
      const symbol = (rest[1] || state.lastSymbol).toUpperCase();
      const qty = Math.max(1, Number(rest[2] || 0));
      if (!["buy", "sell"].includes(side) || !symbol || Number.isNaN(qty)) {
        addLine(input, `<div class="terminal-entry">Usage: paper buy|sell SYMBOL QTY</div>`);
        return;
      }
      const message = await paperTrade(side, symbol, qty);
      addLine(input, `<div class="terminal-entry">${escapeHtml(message)}</div>`);
      return;
    }

    if (lower === "setprice") {
      const symbol = (rest[0] || state.lastSymbol).toUpperCase();
      const price = Number(rest[1]);
      if (!symbol || Number.isNaN(price)) {
        addLine(input, `<div class="terminal-entry">Usage: setprice SYMBOL PRICE</div>`);
        return;
      }
      live.setOverride(symbol, price);
      await renderQuote(symbol);
      renderAccount();
      addLine(input, `<div class="terminal-entry">Manual price set for ${escapeHtml(symbol)} at ${core.formatMoney(price, price < 10 ? 4 : 2)}.</div>`);
      return;
    }

    if (lower === "clearprice") {
      const symbol = (rest[0] || state.lastSymbol).toUpperCase();
      live.clearOverride(symbol);
      await renderQuote(symbol);
      renderAccount();
      addLine(input, `<div class="terminal-entry">Manual price cleared for ${escapeHtml(symbol)}.</div>`);
      return;
    }

    if (lower === "prices") {
      addLine(input, renderOverrides());
      return;
    }

    addLine(input, `<div class="terminal-entry">Unknown command. Type <strong>help</strong>.</div>`);
  }

  function bind() {
    el.terminalForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const command = el.terminalInput.value;
      el.terminalInput.value = "";
      void runCommand(command);
    });
  }

  shell.bindThemeSwitcher();
  shell.highlightNav();
  shell.bindThemeCycle();
  renderShortcuts();
  renderAccount();
  bind();
  void renderQuote(state.lastSymbol);
  el.terminalOutput.insertAdjacentHTML("beforeend", renderOverrides());
  addLine("help", `<div class="terminal-entry"><h4>Welcome</h4><p>Live market terminal ready. Type <strong>help</strong> to see commands.</p></div>`);
})();
