(() => {
  const OVERRIDE_KEY = "nostrix-price-overrides";

  async function fetchJSON(url) {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    return res.json();
  }

  function normalizeSymbol(value) {
    return String(value || "").trim().toUpperCase();
  }

  function readOverrides() {
    try {
      return JSON.parse(localStorage.getItem(OVERRIDE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function writeOverrides(overrides) {
    localStorage.setItem(OVERRIDE_KEY, JSON.stringify(overrides || {}));
  }

  function getOverride(symbol) {
    const overrides = readOverrides();
    return overrides[normalizeSymbol(symbol)] || null;
  }

  function setOverride(symbol, price) {
    const normalized = normalizeSymbol(symbol);
    const overrides = readOverrides();
    overrides[normalized] = {
      price: Number(price),
      updatedAt: Date.now(),
    };
    writeOverrides(overrides);
    return overrides[normalized];
  }

  function clearOverride(symbol) {
    const normalized = normalizeSymbol(symbol);
    const overrides = readOverrides();
    delete overrides[normalized];
    writeOverrides(overrides);
  }

  function listOverrides() {
    return readOverrides();
  }

  function applyQuoteOverride(quote) {
    if (!quote || !quote.symbol) return quote;
    const override = getOverride(quote.symbol);
    if (!override || Number.isNaN(Number(override.price))) return quote;
    const previousClose = Number(quote.previousClose ?? quote.last ?? override.price);
    const last = Number(override.price);
    const change = previousClose ? ((last - previousClose) / previousClose) * 100 : 0;
    return {
      ...quote,
      last,
      change,
      overridePrice: last,
      manualPrice: true,
      source: `${quote.source || "market"}+override`,
    };
  }

  function applyHistoryOverride(history) {
    if (!history || !history.symbol || !Array.isArray(history.candles) || !history.candles.length) return history;
    const override = getOverride(history.symbol);
    if (!override || Number.isNaN(Number(override.price))) return history;
    const candles = history.candles.slice();
    const last = { ...candles[candles.length - 1] };
    const price = Number(override.price);
    last.close = price;
    if (typeof last.open === "number") last.open = price;
    if (typeof last.high === "number") last.high = Math.max(last.high, price);
    if (typeof last.low === "number") last.low = Math.min(last.low, price);
    candles[candles.length - 1] = last;
    return {
      ...history,
      candles,
      manualPrice: true,
      overridePrice: price,
    };
  }

  async function loadHistory(symbol, range = "10Y") {
    try {
      const data = await fetchJSON(`/api/history?symbol=${encodeURIComponent(symbol)}&range=${encodeURIComponent(range)}`);
      return applyHistoryOverride(data);
    } catch (error) {
      return null;
    }
  }

  async function loadQuote(symbol) {
    try {
      const quote = await fetchJSON(`/api/quote?symbol=${encodeURIComponent(symbol)}`);
      return applyQuoteOverride(quote);
    } catch (error) {
      return null;
    }
  }

  async function loadQuotes(symbols) {
    try {
      const data = await fetchJSON(`/api/quotes?symbols=${encodeURIComponent(symbols.join(","))}`);
      return {
        ...data,
        quotes: (data.quotes || []).map(applyQuoteOverride),
      };
    } catch (error) {
      return null;
    }
  }

  async function search(query) {
    try {
      return await fetchJSON(`/api/search?q=${encodeURIComponent(query)}`);
    } catch (error) {
      return null;
    }
  }

  async function browse(target) {
    try {
      return await fetchJSON(`/api/browser?target=${encodeURIComponent(target)}`);
    } catch (error) {
      return null;
    }
  }

  async function loadWorld() {
    try {
      return await fetchJSON("/api/world");
    } catch (error) {
      return null;
    }
  }

  window.NostrixLiveMarket = {
    loadHistory,
    loadQuote,
    loadQuotes,
    search,
    browse,
    loadWorld,
    getOverride,
    setOverride,
    clearOverride,
    listOverrides,
  };
})();
