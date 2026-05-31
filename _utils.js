const CACHE = new Map();

const RANGES = {
  "1M": 22, "6M": 126, "1Y": 252, "3Y": 756, "5Y": 1260, "10Y": 2520,
};

const COMMODITY_MAP = {
  GC: "gc.f", XAUUSD: "gc.f", SI: "si.f", XAGUSD: "si.f",
  CL: "cl.f", NG: "ng.f", HG: "hg.f",
  ZS: "zs.f", ZW: "zw.f", ZC: "zc.f", PA: "pa.f", PL: "pl.f",
};

const CURR_MAP = new Set([
  "EURUSD", "GBPUSD", "USDJPY", "USDCHF", "AUDUSD",
  "NZDUSD", "USDCAD", "USDCNH", "EURGBP", "BTCUSD",
]);

const EQUITY_ALIASES = {
  BRK: "brk-b.us", "BRK.B": "brk-b.us", "BRK.A": "brk-a.us",
};

const YAHOO_RANGE_MAP = {
  "1M": "1mo", "6M": "6mo", "1Y": "1y", "3Y": "3y", "5Y": "5y", "10Y": "10y", FULL: "max",
};

const YAHOO_COMMODITY_MAP = {
  GC: "GC=F", XAUUSD: "GC=F", XAU: "GC=F",
  SI: "SI=F", XAGUSD: "SI=F", XAG: "SI=F",
  CL: "CL=F", NG: "NG=F", HG: "HG=F",
  ZS: "ZS=F", ZW: "ZW=F", ZC: "ZC=F", PA: "PA=F", PL: "PL=F",
};

const YAHOO_CURRENCY_MAP = {
  EURUSD: "EURUSD=X", GBPUSD: "GBPUSD=X", USDJPY: "USDJPY=X",
  USDCHF: "USDCHF=X", AUDUSD: "AUDUSD=X", NZDUSD: "NZDUSD=X",
  USDCAD: "USDCAD=X", USDCNH: "USDCNH=X", EURGBP: "EURGBP=X", BTCUSD: "BTC-USD",
};

const YAHOO_INDEX_MAP = { SPY: "^GSPC", QQQ: "^IXIC", DIA: "^DJI", IWM: "^RUT" };

function stooqSymbol(symbol) {
  const clean = String(symbol || "").trim().toUpperCase();
  if (!clean) return null;
  if (EQUITY_ALIASES[clean]) return EQUITY_ALIASES[clean];
  if (COMMODITY_MAP[clean]) return COMMODITY_MAP[clean];
  if (CURR_MAP.has(clean)) return clean.toLowerCase();
  if (/^[A-Z]{1,5}$/.test(clean) || clean.includes(".") || clean.includes("-")) {
    return `${clean.replace(/\./g, "-").toLowerCase()}.us`;
  }
  return clean.toLowerCase();
}

function yahooSymbol(symbol) {
  const clean = String(symbol || "").trim().toUpperCase();
  if (!clean) return null;
  if (YAHOO_CURRENCY_MAP[clean]) return YAHOO_CURRENCY_MAP[clean];
  if (YAHOO_COMMODITY_MAP[clean]) return YAHOO_COMMODITY_MAP[clean];
  if (YAHOO_INDEX_MAP[clean]) return YAHOO_INDEX_MAP[clean];
  if (clean === "BRK.B") return "BRK-B";
  if (clean === "BRK.A") return "BRK-A";
  if (clean.includes(".")) return clean.replace(/\./g, "-");
  return clean;
}

function assetClass(symbol) {
  const clean = String(symbol || "").trim().toUpperCase();
  if (COMMODITY_MAP[clean]) return "commodity";
  if (CURR_MAP.has(clean)) return "currency";
  if (["SPY", "QQQ", "DIA", "IWM", "SMH", "ARKK"].includes(clean)) return "etf";
  return "equity";
}

function assetClassFromYahoo(meta = {}, symbol) {
  const kind = String(meta.instrumentType || "").toLowerCase();
  if (kind.includes("currency")) return "currency";
  if (kind.includes("future") || kind.includes("commodity")) return "commodity";
  if (kind.includes("crypto")) return "crypto";
  if (kind.includes("index")) return "index";
  if (kind.includes("etf")) return "etf";
  if (kind.includes("fund")) return "fund";
  return assetClass(symbol);
}

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  const rows = [];
  for (const line of lines.slice(1)) {
    if (!line.trim()) continue;
    const parts = line.split(",");
    if (parts.length < 6) continue;
    const [date, open, high, low, close, volume] = parts;
    const row = { date, open: Number(open), high: Number(high), low: Number(low), close: Number(close), volume: Number(volume || 0) };
    if ([row.open, row.high, row.low, row.close].some((n) => Number.isNaN(n))) continue;
    rows.push(row);
  }
  return rows;
}

function compressRows(rows, maxPoints) {
  if (rows.length <= maxPoints) return rows;
  const bucketSize = Math.ceil(rows.length / maxPoints);
  const out = [];
  for (let i = 0; i < rows.length; i += bucketSize) {
    const bucket = rows.slice(i, i + bucketSize);
    if (!bucket.length) continue;
    out.push({
      date: bucket[bucket.length - 1].date,
      open: bucket[0].open,
      high: Math.max(...bucket.map((r) => r.high)),
      low: Math.min(...bucket.map((r) => r.low)),
      close: bucket[bucket.length - 1].close,
      volume: bucket.reduce((sum, r) => sum + r.volume, 0),
    });
  }
  return out;
}

function sliceByRange(rows, range) {
  const max = RANGES[range] || rows.length;
  return rows.slice(-max);
}

async function fetchStooqHistory(symbol) {
  const stooq = stooqSymbol(symbol);
  if (!stooq) throw new Error("Invalid symbol");
  const cacheKey = `stooq:${stooq}`;
  const cached = CACHE.get(cacheKey);
  const now = Date.now();
  if (cached && now - cached.at < 5 * 60 * 1000) return cached.data;
  const url = `https://stooq.com/q/d/l/?s=${encodeURIComponent(stooq)}&i=d`;
  const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`Stooq request failed: ${res.status}`);
  const text = await res.text();
  const rows = parseCsv(text);
  if (!rows.length) throw new Error(`No market data for ${symbol}`);
  const data = { symbol: String(symbol).trim().toUpperCase(), stooqSymbol: stooq, assetClass: assetClass(symbol), rows };
  CACHE.set(cacheKey, { at: now, data });
  return data;
}

async function fetchYahooHistory(symbol, range = "10Y") {
  const yahoo = yahooSymbol(symbol);
  if (!yahoo) throw new Error("Invalid symbol");
  const cacheKey = `yahoo:${yahoo}:${range}`;
  const cached = CACHE.get(cacheKey);
  const now = Date.now();
  if (cached && now - cached.at < 2 * 60 * 1000) return cached.data;
  const yahooRange = YAHOO_RANGE_MAP[range] || "1y";
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahoo)}?range=${encodeURIComponent(yahooRange)}&interval=1d&includePrePost=true&events=div%2Csplits`;
  const res = await fetch(url, {
    headers: { "user-agent": "Mozilla/5.0", accept: "application/json,text/plain,*/*", referer: "https://finance.yahoo.com/" },
  });
  if (!res.ok) throw new Error(`Yahoo chart request failed: ${res.status}`);
  const data = await res.json();
  const chart = data?.chart?.result?.[0];
  if (!chart || !chart.timestamp || !chart.indicators?.quote?.[0]) {
    throw new Error(data?.chart?.error?.description || `No Yahoo chart data for ${symbol}`);
  }
  const quote = chart.indicators.quote[0];
  const adjclose = chart.indicators.adjclose?.[0]?.adjclose || [];
  const rows = chart.timestamp
    .map((ts, i) => ({
      date: new Date(ts * 1000).toISOString().slice(0, 10),
      open: quote.open?.[i], high: quote.high?.[i], low: quote.low?.[i],
      close: quote.close?.[i] ?? adjclose[i], volume: quote.volume?.[i] ?? 0,
    }))
    .filter((r) => [r.open, r.high, r.low, r.close].every((v) => v !== null && v !== undefined && !Number.isNaN(Number(v))));
  if (!rows.length) throw new Error(`No Yahoo rows for ${symbol}`);
  const result = { symbol: String(symbol).trim().toUpperCase(), yahooSymbol: yahoo, assetClass: assetClassFromYahoo(chart.meta, symbol), rows, meta: chart.meta || {} };
  CACHE.set(cacheKey, { at: now, data: result });
  return result;
}

async function fetchMarketHistory(symbol, range = "10Y") {
  try {
    return await fetchYahooHistory(symbol, range);
  } catch { return fetchStooqHistory(symbol); }
}

async function fetchMarketQuote(symbol) {
  const history = await fetchMarketHistory(symbol, "1Y");
  const rows = sliceByRange(history.rows, "1Y");
  const last = rows[rows.length - 1];
  const prev = rows[rows.length - 2] || last;
  const meta = history.meta || {};
  const price = Number(meta.regularMarketPrice ?? meta.postMarketPrice ?? last.close);
  const open = Number(meta.regularMarketOpen ?? last.open);
  const high = Number(meta.regularMarketDayHigh ?? last.high);
  const low = Number(meta.regularMarketDayLow ?? last.low);
  const volume = Number(meta.regularMarketVolume ?? last.volume);
  const change = Number(meta.regularMarketChangePercent ?? (prev.close ? ((price - prev.close) / prev.close) * 100 : 0));
  return {
    symbol: String(symbol).trim().toUpperCase(),
    assetClass: history.assetClass,
    source: history.yahooSymbol ? "yahoo" : "stooq",
    marketState: meta.marketState,
    exchangeName: meta.fullExchangeName || meta.exchangeName,
    longName: meta.longName || meta.shortName || symbol,
    last: price, change, open, high, low, volume,
    date: last.date,
    marketCap: Number(meta.marketCap) || null,
    previousClose: Number(meta.previousClose ?? prev.close) || null,
    fiftyTwoWeekHigh: Number(meta.fiftyTwoWeekHigh) || null,
    fiftyTwoWeekLow: Number(meta.fiftyTwoWeekLow) || null,
  };
}

async function fetchYahooSearchData(q) {
  const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=12&newsCount=8&enableFuzzyQuery=true`;
  const res = await fetch(url, {
    headers: { "user-agent": "Mozilla/5.0", accept: "application/json,text/plain,*/*", referer: "https://finance.yahoo.com/" },
  });
  if (!res.ok) return null;
  return res.json();
}

function json(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(payload));
}

function getQueryParams(req) {
  const u = new URL(req.url, "http://localhost");
  const params = {};
  u.searchParams.forEach((v, k) => { params[k] = v; });
  return params;
}

module.exports = {
  RANGES, yahooSymbol, sliceByRange, compressRows,
  fetchMarketHistory, fetchMarketQuote, fetchYahooSearchData, json, getQueryParams,
};
