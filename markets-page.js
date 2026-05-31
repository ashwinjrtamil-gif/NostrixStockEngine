(() => {
  const core = window.NostrixMarketCore;
  const shell = window.NostrixShell;

  const state = {
    query: "",
    theme: shell.initTheme("midnight"),
  };

  const el = {
    marketSearch: document.getElementById("marketSearch"),
    marketTheme: document.getElementById("marketTheme"),
    fieldGrid: document.getElementById("fieldGrid"),
    equityList: document.getElementById("equityList"),
    currencyList: document.getElementById("currencyList"),
    commodityList: document.getElementById("commodityList"),
  };

  function go(symbol) {
    window.location.href = `./chart.html?symbol=${encodeURIComponent(symbol)}`;
  }

  function matches(item) {
    if (!state.query) return true;
    const q = state.query.toLowerCase();
    return [item.symbol, item.name, item.sector || ""].some((value) => value.toLowerCase().includes(q));
  }

  function renderFields() {
    const fields = core.topFields().filter((item) => {
      if (!state.query) return true;
      return item.sector.toLowerCase().includes(state.query.toLowerCase()) || item.tickers.some((ticker) => ticker.toLowerCase().includes(state.query.toLowerCase()));
    });
    el.fieldGrid.innerHTML = fields
      .map(
        (field) => `
          <button class="field-card asset-card" data-field="${field.sector}" type="button">
            <span>${field.count} names</span>
            <h3>${field.sector}</h3>
            <div class="asset-list">
              ${field.tickers
                .map((ticker) => `<div class="asset-row"><strong>${ticker}</strong><span>Open chart</span></div>`)
                .join("")}
            </div>
          </button>
        `,
      )
      .join("");
    el.fieldGrid.querySelectorAll("[data-field]").forEach((button) => {
      button.addEventListener("click", () => {
        const sector = button.dataset.field;
        const first = core.equities.find((item) => item.sector === sector);
        if (first) go(first.symbol);
      });
    });
  }

  function renderList(container, items) {
    container.innerHTML = items
      .filter(matches)
      .map(
        (item) => `
          <button class="asset-row" data-symbol="${item.symbol}" type="button">
            <div>
              <strong>${item.symbol}</strong>
              <span>${item.name}</span>
            </div>
            <span>${item.sector || item.assetClass}</span>
          </button>
        `,
      )
      .join("");
    container.querySelectorAll("[data-symbol]").forEach((button) => {
      button.addEventListener("click", () => go(button.dataset.symbol));
    });
  }

  function render() {
    renderFields();
    renderList(el.equityList, core.allAssets().equities);
    renderList(el.currencyList, core.allAssets().currencies);
    renderList(el.commodityList, core.allAssets().commodities);
  }

  function bind() {
    el.marketSearch.addEventListener("input", () => {
      state.query = el.marketSearch.value.trim();
      render();
    });
    el.marketTheme.addEventListener("click", () => {
      const themes = ["midnight", "aurora", "graphite"];
      const current = document.body.dataset.theme || "midnight";
      const next = themes[(themes.indexOf(current) + 1) % themes.length];
      shell.setTheme(next);
      el.marketTheme.textContent = `Theme: ${next}`;
    });
    el.marketTheme.textContent = `Theme: ${document.body.dataset.theme}`;
  }

  shell.bindThemeSwitcher();
  shell.highlightNav();
  shell.bindThemeCycle();
  bind();
  render();
})();
