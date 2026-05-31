(() => {
  const core = window.NostrixMarketCore;
  const live = window.NostrixLiveMarket;
  const shell = window.NostrixShell;

  const state = {
    target: new URLSearchParams(window.location.search).get("target") || "AAPL",
    data: null,
  };

  const el = {
    browserTarget: document.getElementById("browserTarget"),
    browserGo: document.getElementById("browserGo"),
    browserSearch: document.getElementById("browserSearch"),
    browserHome: document.getElementById("browserHome"),
    browserQuicklinks: document.getElementById("browserQuicklinks"),
    readerTitle: document.getElementById("readerTitle"),
    readerSummary: document.getElementById("readerSummary"),
    readerMeta: document.getElementById("readerMeta"),
    readerSections: document.getElementById("readerSections"),
    readerLinks: document.getElementById("readerLinks"),
    quoteTitle: document.getElementById("quoteTitle"),
    browserQuote: document.getElementById("browserQuote"),
    browserSearchResults: document.getElementById("browserSearchResults"),
    browserSuggestions: document.getElementById("browserSuggestions"),
  };

  const quickTargets = ["AAPL", "MSFT", "NVDA", "SPY", "QQQ", "GC", "EURUSD", "BTCUSD", "https://finance.yahoo.com/markets/"];

  function normalizeTarget(value) {
    return String(value || "").trim();
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setLocationTarget(target) {
    const next = normalizeTarget(target);
    const url = new URL(window.location.href);
    url.searchParams.set("target", next);
    window.history.replaceState({}, "", url.toString());
    state.target = next;
    el.browserTarget.value = next;
  }

  function cardRow(label, value) {
    return `
        <div class="metric">
        <span>${escapeHtml(label)}</span>
        <strong>${value}</strong>
      </div>
    `;
  }

  function renderQuote(quote) {
    if (!quote) {
      el.quoteTitle.textContent = "No quote";
      el.browserQuote.innerHTML = `<div class="metric"><span>Status</span><strong>Unavailable</strong></div>`;
      return;
    }
    el.quoteTitle.textContent = `${quote.longName || quote.symbol} (${quote.symbol})`;
    el.browserQuote.innerHTML = [
      cardRow("Last", core.formatMoney(quote.last, quote.assetClass === "currency" ? 4 : 2)),
      cardRow("Change", `<span class="${quote.change >= 0 ? "positive" : "negative"}">${core.formatPercent(quote.change || 0)}</span>`),
      cardRow("Open", core.formatMoney(quote.open || 0, quote.assetClass === "currency" ? 4 : 2)),
      cardRow("Volume", core.formatCompact(quote.volume || 0)),
      cardRow("High", core.formatMoney(quote.high || 0, quote.assetClass === "currency" ? 4 : 2)),
      cardRow("Low", core.formatMoney(quote.low || 0, quote.assetClass === "currency" ? 4 : 2)),
      quote.manualPrice ? cardRow("Override", core.formatMoney(quote.overridePrice, quote.assetClass === "currency" ? 4 : 2)) : "",
    ].join("");
  }

  function renderReader(data) {
    el.readerTitle.textContent = data.title || data.target;
    el.readerSummary.textContent = data.summary || "";
    el.readerMeta.innerHTML = [
      data.type ? `<span class="site-pill">${escapeHtml(data.type)}</span>` : "",
      data.url ? `<a class="site-link" href="${escapeHtml(data.url)}" target="_blank" rel="noreferrer">Open source</a>` : "",
    ].join("");

    el.readerSections.innerHTML = (data.sections || [])
      .map(
        (section) => `
          <article class="reader-section">
            <h4>${escapeHtml(section.heading)}</h4>
            <p>${escapeHtml(section.text)}</p>
          </article>
        `,
      )
      .join("") || `<article class="reader-section"><p>No readable sections returned.</p></article>`;

    el.readerLinks.innerHTML = (data.links || [])
      .map(
        (link) => `
          <a class="reader-link" href="${escapeHtml(link.url)}" target="_blank" rel="noreferrer">
            <strong>${escapeHtml(link.label)}</strong>
            <span>Open</span>
          </a>
        `,
      )
      .join("") || `<div class="reader-section"><p>No links extracted.</p></div>`;

    renderQuote(data.quote);
    renderSearchResults(data.searchResults);
  }

  function renderSearchResults(searchResults) {
    if (!searchResults) {
      el.browserSearchResults.innerHTML = `<div class="reader-section"><p>No search results yet.</p></div>`;
      return;
    }
    const quoteItems = (searchResults.quotes || [])
      .map(
        (item) => `
          <button class="browser-search-item" data-open-symbol="${escapeHtml(item.symbol)}" type="button">
            <div>
              <strong>${escapeHtml(item.symbol)}</strong>
              <span>${escapeHtml(item.name)}</span>
            </div>
            <span>${escapeHtml(item.exchange || item.quoteType || "")}</span>
          </button>
        `,
      )
      .join("");
    const newsItems = (searchResults.news || [])
      .map(
        (item) => `
          <a class="browser-search-item" href="${escapeHtml(item.link)}" target="_blank" rel="noreferrer">
            <div>
              <strong>${escapeHtml(item.title)}</strong>
              <span>${escapeHtml(item.publisher || "News")}</span>
            </div>
            <span>Read</span>
          </a>
        `,
      )
      .join("");
    const content = [];
    if (quoteItems) {
      content.push(`<div class="reader-section"><h4>Quotes</h4><div class="browser-search-items">${quoteItems}</div></div>`);
    }
    if (newsItems) {
      content.push(`<div class="reader-section"><h4>News</h4><div class="browser-search-items">${newsItems}</div></div>`);
    }
    el.browserSearchResults.innerHTML = content.join("") || `<div class="reader-section"><p>No results returned.</p></div>`;
    el.browserSearchResults.querySelectorAll("[data-open-symbol]").forEach((button) => {
      button.addEventListener("click", () => {
        void loadTarget(button.dataset.openSymbol);
      });
    });
  }

  function renderSuggestions() {
      const targets = quickTargets
      .map(
        (target) => `
          <button class="site-link" data-target="${escapeHtml(target)}" type="button">${escapeHtml(target)}</button>
        `,
      )
      .join("");
    el.browserSuggestions.innerHTML = targets;
    el.browserSuggestions.querySelectorAll("[data-target]").forEach((button) => {
      button.addEventListener("click", () => {
        void loadTarget(button.dataset.target);
      });
    });
  }

  async function loadTarget(target) {
    const next = normalizeTarget(target) || "AAPL";
    setLocationTarget(next);
    const data = await live.browse(next);
    state.data = data || {
      type: "error",
      target: next,
      title: "Unable to load target",
      summary: "The reader could not fetch this target.",
      sections: [{ heading: "Error", text: "Try a ticker like AAPL or a URL like https://finance.yahoo.com/markets/." }],
      links: [],
      quote: null,
      searchResults: null,
    };
    renderReader(state.data);
  }

  function bind() {
    el.browserTarget.value = state.target;
    el.browserGo.addEventListener("click", () => {
      void loadTarget(el.browserTarget.value);
    });
    el.browserSearch.addEventListener("click", () => {
      const query = el.browserTarget.value.trim();
      if (!query) return;
      void loadTarget(query);
    });
    el.browserHome.addEventListener("click", () => {
      void loadTarget("AAPL");
    });
    el.browserTarget.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        void loadTarget(el.browserTarget.value);
      }
    });
  }

  shell.bindThemeSwitcher();
  shell.highlightNav();
  shell.bindThemeCycle();
  renderSuggestions();
  bind();
  void loadTarget(state.target);
})();
