const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const url = require("node:url");

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || "127.0.0.1";
const CACHE = new Map();

const RANGES = {
  "1M": 22,
  "6M": 126,
  "1Y": 252,
  "3Y": 756,
  "5Y": 1260,
  "10Y": 2520,
};

const COMMODITY_MAP = {
  GC: "gc.f",
  XAUUSD: "gc.f",
  SI: "si.f",
  XAGUSD: "si.f",
  CL: "cl.f",
  NG: "ng.f",
  HG: "hg.f",
  ZS: "zs.f",
  ZW: "zw.f",
  ZC: "zc.f",
  PA: "pa.f",
  PL: "pl.f",
};

const CURR_MAP = new Set([
  "EURUSD",
  "GBPUSD",
  "USDJPY",
  "USDCHF",
  "AUDUSD",
  "NZDUSD",
  "USDCAD",
  "USDCNH",
  "EURGBP",
  "BTCUSD",
]);

const EQUITY_ALIASES = {
  BRK: "brk-b.us",
  "BRK.B": "brk-b.us",
  "BRK.A": "brk-a.us",
};

const YAHOO_RANGE_MAP = {
  "1M": "1mo",
  "6M": "6mo",
  "1Y": "1y",
  "3Y": "3y",
  "5Y": "5y",
  "10Y": "10y",
  FULL: "max",
};

const YAHOO_COMMODITY_MAP = {
  GC: "GC=F",
  XAUUSD: "GC=F",
  XAU: "GC=F",
  SI: "SI=F",
  XAGUSD: "SI=F",
  XAG: "SI=F",
  CL: "CL=F",
  NG: "NG=F",
  HG: "HG=F",
  ZS: "ZS=F",
  ZW: "ZW=F",
  ZC: "ZC=F",
  PA: "PA=F",
  PL: "PL=F",
};

const YAHOO_CURRENCY_MAP = {
  EURUSD: "EURUSD=X",
  GBPUSD: "GBPUSD=X",
  USDJPY: "USDJPY=X",
  USDCHF: "USDCHF=X",
  AUDUSD: "AUDUSD=X",
  NZDUSD: "NZDUSD=X",
  USDCAD: "USDCAD=X",
  USDCNH: "USDCNH=X",
  EURGBP: "EURGBP=X",
  BTCUSD: "BTC-USD",
};

const YAHOO_INDEX_MAP = {
  SPY: "^GSPC",
  QQQ: "^IXIC",
  DIA: "^DJI",
  IWM: "^RUT",
};

const BROWSER_HOST_ALLOWLIST = new Set([
  "finance.yahoo.com",
  "www.finance.yahoo.com",
  "query1.finance.yahoo.com",
  "query2.finance.yahoo.com",
  "www.sec.gov",
  "sec.gov",
  "www.alphavantage.co",
  "alphavantage.co",
  "www.stooq.com",
  "stooq.com",
  "www.marketwatch.com",
  "marketwatch.com",
  "www.investing.com",
  "investing.com",
]);

const WORLD_REGION_SPECS = [
  {
    id: "north-america",
    name: "North America",
    countries: ["US", "CA", "MX"],
    lon: -102,
    lat: 41,
    fallbackGrowth: 2.1,
    routeRisk: 58,
    routeLabel: "Panama / Pacific logistics",
    conflict: "Tariff resets, reshoring, and election-cycle policy shifts",
    trade: "Semis, autos, industrial supply chains",
    sectors: ["Technology", "Industrials", "Financials", "Consumer"],
    routes: ["Panama Canal", "Pacific lanes"],
  },
  {
    id: "europe",
    name: "Europe",
    countries: ["GB", "DE", "FR", "IT", "ES", "NL", "PL"],
    lon: 12,
    lat: 52,
    fallbackGrowth: 1.0,
    routeRisk: 69,
    routeLabel: "Black Sea / Baltic / energy routes",
    conflict: "Ukraine spillover, sanctions, and energy resilience",
    trade: "Energy, autos, capital goods, defense",
    sectors: ["Energy", "Industrials", "Financials", "Consumer", "Materials"],
    routes: ["Black Sea", "Baltic", "North Sea"],
  },
  {
    id: "east-asia",
    name: "East Asia",
    countries: ["CN", "JP", "KR", "TW", "SG"],
    lon: 118,
    lat: 31,
    fallbackGrowth: 3.7,
    routeRisk: 84,
    routeLabel: "Taiwan Strait / South China Sea",
    conflict: "Chip supply concentration and trade controls",
    trade: "Semiconductors, electronics, shipping",
    sectors: ["Technology", "Communication", "Industrials", "Consumer"],
    routes: ["Taiwan Strait", "South China Sea", "Malacca"],
  },
  {
    id: "south-asia",
    name: "South Asia",
    countries: ["IN", "PK", "BD"],
    lon: 78,
    lat: 22,
    fallbackGrowth: 5.3,
    routeRisk: 63,
    routeLabel: "Indian Ocean trade corridor",
    conflict: "Inflation sensitivity and commodity import exposure",
    trade: "Energy, shipping, software, textiles",
    sectors: ["Technology", "Energy", "Consumer", "Industrials"],
    routes: ["Arabian Sea", "Indian Ocean"],
  },
  {
    id: "middle-east",
    name: "Middle East",
    countries: ["SA", "AE", "IL", "EG"],
    lon: 43,
    lat: 25,
    fallbackGrowth: 3.2,
    routeRisk: 92,
    routeLabel: "Red Sea / Hormuz",
    conflict: "War premium, shipping reroutes, oil sensitivity",
    trade: "Energy, defense, logistics, fertilizer",
    sectors: ["Energy", "Industrials", "Financials", "Materials"],
    routes: ["Red Sea", "Strait of Hormuz", "Suez Canal"],
  },
  {
    id: "russia-europe",
    name: "Russia / Eastern Europe",
    countries: ["RU", "UA", "RO", "CZ"],
    lon: 38,
    lat: 52,
    fallbackGrowth: 1.2,
    routeRisk: 88,
    routeLabel: "Black Sea / pipeline / grain routes",
    conflict: "War, sanctions, and commodity supply shocks",
    trade: "Grains, energy, fertilizer, metals",
    sectors: ["Energy", "Materials", "Industrials", "Consumer"],
    routes: ["Black Sea", "Pipeline corridors"],
  },
  {
    id: "latin-america",
    name: "Latin America",
    countries: ["BR", "MX", "AR", "CL", "CO"],
    lon: -63,
    lat: -14,
    fallbackGrowth: 2.3,
    routeRisk: 52,
    routeLabel: "Panama / Atlantic trade lanes",
    conflict: "Commodity cycles and fiscal volatility",
    trade: "Agriculture, mining, energy, consumer",
    sectors: ["Materials", "Energy", "Consumer", "Financials"],
    routes: ["Panama Canal", "Atlantic lanes"],
  },
  {
    id: "africa",
    name: "Africa",
    countries: ["ZA", "NG", "EG", "KE"],
    lon: 22,
    lat: 4,
    fallbackGrowth: 3.1,
    routeRisk: 61,
    routeLabel: "Suez / Gulf / mineral corridor",
    conflict: "Route fragility, project finance, and commodity supply",
    trade: "Metals, energy, food, logistics",
    sectors: ["Materials", "Energy", "Industrials", "Financials"],
    routes: ["Suez Canal", "Red Sea", "Indian Ocean"],
  },
];

const WORLD_EVENT_SPECS = [
  {
    id: "ukraine",
    zone: "russia-europe",
    title: "Ukraine war and Black Sea spillover",
    type: "War zone",
    risk: 88,
    impact: "Energy, grains, industrial inputs, European defense",
    affectedSectors: ["Energy", "Materials", "Industrials", "Financials"],
  },
  {
    id: "red-sea",
    zone: "middle-east",
    title: "Red Sea shipping disruption",
    type: "Route risk",
    risk: 94,
    impact: "Consumer imports, industrial components, energy freight",
    affectedSectors: ["Consumer", "Industrials", "Energy", "Materials"],
  },
  {
    id: "taiwan-strait",
    zone: "east-asia",
    title: "Taiwan Strait semiconductor exposure",
    type: "War risk",
    risk: 96,
    impact: "Semiconductors, phones, cloud hardware, autos",
    affectedSectors: ["Technology", "Communication", "Consumer", "Industrials"],
  },
  {
    id: "us-china-trade",
    zone: "east-asia",
    title: "US-China trade controls and export limits",
    type: "Trade dispute",
    risk: 82,
    impact: "AI hardware, semis, industrial tooling, rare earths",
    affectedSectors: ["Technology", "Industrials", "Materials", "Consumer"],
  },
  {
    id: "hormuz",
    zone: "middle-east",
    title: "Strait of Hormuz energy risk",
    type: "Route risk",
    risk: 90,
    impact: "Oil, shipping, chemicals, inflation-sensitive stocks",
    affectedSectors: ["Energy", "Materials", "Financials", "Consumer"],
  },
  {
    id: "panama",
    zone: "north-america",
    title: "Panama Canal congestion and drought risk",
    type: "Route risk",
    risk: 67,
    impact: "Retail, autos, freight, agriculture exports",
    affectedSectors: ["Consumer", "Industrials", "Materials"],
  },
];

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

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

function assetClass(symbol) {
  const clean = String(symbol || "").trim().toUpperCase();
  if (COMMODITY_MAP[clean]) return "commodity";
  if (CURR_MAP.has(clean)) return "currency";
  if (clean === "SPY" || clean === "QQQ" || clean === "DIA" || clean === "IWM" || clean === "SMH" || clean === "ARKK") return "etf";
  return "equity";
}

function weightedAverage(values) {
  const filtered = values.filter((item) => Number.isFinite(item));
  if (!filtered.length) return null;
  return filtered.reduce((sum, value) => sum + value, 0) / filtered.length;
}

async function fetchWorldBankGrowth(countryCodes) {
  const codes = [...new Set(countryCodes.map((code) => String(code || "").trim().toUpperCase()).filter(Boolean))];
  if (!codes.length) return new Map();
  const url = `https://api.worldbank.org/v2/country/${codes.join(";")}/indicator/NY.GDP.MKTP.KD.ZG?format=json&per_page=2000`;
  const res = await fetch(url, {
    headers: {
      "user-agent": "Mozilla/5.0",
      accept: "application/json,text/plain,*/*",
    },
  });
  if (!res.ok) throw new Error(`World Bank request failed: ${res.status}`);
  const payload = await res.json();
  const rows = Array.isArray(payload) ? payload[1] || [] : [];
  const latest = new Map();
  for (const row of rows) {
    const country = row?.country?.id;
    const value = row?.value;
    const year = Number(row?.date || 0);
    if (!country || value === null || value === undefined || Number.isNaN(Number(value))) continue;
    const existing = latest.get(country);
    if (!existing || year > existing.year) {
      latest.set(country, {
        country,
        countryName: row?.country?.value || country,
        year,
        growth: Number(value),
      });
    }
  }
  return latest;
}

function regionFromGrowth(region, growthMap) {
  const countryRows = region.countries
    .map((code) => growthMap.get(code))
    .filter(Boolean)
    .sort((a, b) => b.year - a.year);
  const growth = weightedAverage(countryRows.map((row) => row.growth)) ?? region.fallbackGrowth ?? null;
  const latestYear = countryRows.length ? Math.max(...countryRows.map((row) => row.year)) : null;
  const tone = growth === null ? "neutral" : growth >= 3 ? "positive" : growth <= 0 ? "negative" : "neutral";
  return {
    ...region,
    gdpGrowth: growth === null ? null : Number(growth.toFixed(1)),
    latestYear,
    tone,
    countryRows,
  };
}

async function buildWorldMapData() {
  const cacheKey = "world:dashboard";
  const cached = CACHE.get(cacheKey);
  const now = Date.now();
  if (cached && now - cached.at < 6 * 60 * 60 * 1000) return cached.data;
  let growthMap = new Map();
  try {
    growthMap = await fetchWorldBankGrowth(WORLD_REGION_SPECS.flatMap((region) => region.countries));
  } catch {
    growthMap = new Map();
  }
  const regions = WORLD_REGION_SPECS.map((region) => regionFromGrowth(region, growthMap));
  const events = WORLD_EVENT_SPECS.map((event) => {
    const zone = regions.find((region) => region.id === event.zone);
    return {
      ...event,
      zoneName: zone ? zone.name : event.zone,
      routeRisk: zone ? zone.routeRisk : event.risk,
    };
  });
  const routes = [
    {
      id: "suez",
      label: "Asia to Europe via Suez",
      from: "east-asia",
      to: "europe",
      risk: 92,
      sectors: ["Consumer", "Industrials", "Energy", "Materials"],
      description: "Anything moving from Asian factories to Europe is exposed to rerouting and insurance spikes.",
    },
    {
      id: "panama",
      label: "Asia to North America via Panama",
      from: "east-asia",
      to: "north-america",
      risk: 67,
      sectors: ["Consumer", "Industrials", "Materials"],
      description: "Retail inventory, autos, and agriculture shipments feel the congestion first.",
    },
    {
      id: "black-sea",
      label: "Black Sea grain and energy corridor",
      from: "russia-europe",
      to: "middle-east",
      risk: 84,
      sectors: ["Energy", "Materials", "Consumer"],
      description: "Grains, fertilizer, and energy freight flow through a volatile corridor.",
    },
    {
      id: "malacca",
      label: "Malacca and South China Sea shipping lane",
      from: "east-asia",
      to: "south-asia",
      risk: 78,
      sectors: ["Technology", "Consumer", "Industrials"],
      description: "Electronics, semis, and consumer goods routes depend on this lane staying open.",
    },
  ];
  const data = {
    updatedAt: new Date().toISOString(),
    regions,
    routes,
    events,
    summary: {
      hotZones: events
        .sort((a, b) => b.routeRisk - a.routeRisk)
        .slice(0, 3)
        .map((event) => event.title),
      latestYears: regions.map((region) => region.latestYear).filter(Boolean),
    },
  };
  CACHE.set(cacheKey, { at: now, data });
  return data;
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
    const parsed = {
      date,
      open: Number(open),
      high: Number(high),
      low: Number(low),
      close: Number(close),
      volume: Number(volume || 0),
    };
    if ([parsed.open, parsed.high, parsed.low, parsed.close].some((n) => Number.isNaN(n))) continue;
    rows.push(parsed);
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
      high: Math.max(...bucket.map((item) => item.high)),
      low: Math.min(...bucket.map((item) => item.low)),
      close: bucket[bucket.length - 1].close,
      volume: bucket.reduce((sum, item) => sum + item.volume, 0),
    });
  }
  return out;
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
  const data = {
    symbol: String(symbol).trim().toUpperCase(),
    stooqSymbol: stooq,
    assetClass: assetClass(symbol),
    rows,
  };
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
    headers: {
      "user-agent": "Mozilla/5.0",
      accept: "application/json,text/plain,*/*",
      referer: "https://finance.yahoo.com/",
    },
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
    .map((timestamp, index) => ({
      date: new Date(timestamp * 1000).toISOString().slice(0, 10),
      open: quote.open?.[index],
      high: quote.high?.[index],
      low: quote.low?.[index],
      close: quote.close?.[index] ?? adjclose[index],
      volume: quote.volume?.[index] ?? 0,
    }))
    .filter((row) => [row.open, row.high, row.low, row.close].every((value) => value !== null && value !== undefined && !Number.isNaN(Number(value))));
  if (!rows.length) throw new Error(`No Yahoo rows for ${symbol}`);
  const dataRow = {
    symbol: String(symbol).trim().toUpperCase(),
    yahooSymbol: yahoo,
    assetClass: assetClassFromYahoo(chart.meta, symbol),
    rows,
    meta: chart.meta || {},
  };
  CACHE.set(cacheKey, { at: now, data: dataRow });
  return dataRow;
}

async function fetchMarketHistory(symbol, range = "10Y") {
  try {
    return await fetchYahooHistory(symbol, range);
  } catch (error) {
    return fetchStooqHistory(symbol);
  }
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
  const change = Number(
    meta.regularMarketChangePercent ??
      (prev.close ? ((price - prev.close) / prev.close) * 100 : 0),
  );
  return {
    symbol: String(symbol).trim().toUpperCase(),
    assetClass: history.assetClass,
    source: history.yahooSymbol ? "yahoo" : "stooq",
    marketState: meta.marketState,
    exchangeName: meta.fullExchangeName || meta.exchangeName,
    longName: meta.longName || meta.shortName || symbol,
    last: price,
    change,
    open,
    high,
    low,
    volume,
    date: last.date,
    marketCap: Number(meta.marketCap) || null,
    previousClose: Number(meta.previousClose ?? prev.close) || null,
    fiftyTwoWeekHigh: Number(meta.fiftyTwoWeekHigh) || null,
    fiftyTwoWeekLow: Number(meta.fiftyTwoWeekLow) || null,
  };
}

function sliceByRange(rows, range) {
  const max = RANGES[range] || rows.length;
  return rows.slice(-max);
}

async function quoteHandler(query, res) {
  const symbol = String(query.symbol || "").trim().toUpperCase();
  if (!symbol) return json(res, 400, { error: "symbol is required" });
  const quote = await fetchMarketQuote(symbol);
  json(res, 200, quote);
}

async function historyHandler(query, res) {
  const symbol = String(query.symbol || "").trim().toUpperCase();
  const range = String(query.range || "10Y").toUpperCase();
  if (!symbol) return json(res, 400, { error: "symbol is required" });
  const history = await fetchMarketHistory(symbol, range);
  let rows = sliceByRange(history.rows, range);
  if (range === "10Y") rows = rows.slice(-RANGES["10Y"]);
  if (range === "FULL") rows = history.rows;
  rows = compressRows(rows, range === "10Y" ? 420 : range === "5Y" ? 360 : range === "3Y" ? 280 : 180);
  json(res, 200, {
    symbol,
    assetClass: history.assetClass,
    source: history.yahooSymbol ? "yahoo" : "stooq",
    yahooSymbol: history.yahooSymbol || null,
    stooqSymbol: history.stooqSymbol || null,
    candles: rows,
    range,
  });
}

async function batchQuotesHandler(query, res) {
  const symbols = String(query.symbols || "")
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .slice(0, 30);
  const quotes = await Promise.all(
    symbols.map(async (symbol) => {
      try {
        return await fetchMarketQuote(symbol);
      } catch (error) {
        return { symbol, error: error.message };
      }
    }),
  );
  json(res, 200, { quotes });
}

async function searchHandler(query, res) {
  const q = String(query.q || query.query || "").trim();
  if (!q) return json(res, 400, { error: "q is required" });
  const data = await fetchYahooSearchData(q);
  if (!data) return json(res, 502, { error: "Yahoo search failed" });
  json(res, 200, {
    query: q,
    quotes: (data?.quotes || []).slice(0, 12).map((item) => ({
      symbol: item.symbol,
      name: item.shortname || item.longname || item.symbol,
      exchange: item.exchange || item.exchDisp,
      quoteType: item.quoteType,
      marketState: item.marketState,
      score: item.score,
    })),
    news: (data?.news || []).slice(0, 8).map((item) => ({
      title: item.title,
      publisher: item.publisher,
      link: item.link,
      providerPublishTime: item.providerPublishTime,
      type: item.type,
    })),
  });
}

async function fetchYahooSearchData(q) {
  const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=12&newsCount=8&enableFuzzyQuery=true`;
  const response = await fetch(url, {
    headers: {
      "user-agent": "Mozilla/5.0",
      accept: "application/json,text/plain,*/*",
      referer: "https://finance.yahoo.com/",
    },
  });
  if (!response.ok) return null;
  return response.json();
}

function isLikelyUrl(value) {
  return /^https?:\/\//i.test(value) || /^www\./i.test(value) || /^[a-z0-9.-]+\.[a-z]{2,}(?:\/|$)/i.test(value);
}

function extractTagText(html, tagName) {
  const match = html.match(new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\/${tagName}>`, "i"));
  return match ? stripHtml(match[1]).trim() : "";
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+\n/g, "\n")
    .replace(/\n\s+/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function extractMeta(html, name) {
  const regex = new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]+content=["']([^"']+)["']`, "i");
  const match = html.match(regex);
  return match ? match[1].trim() : "";
}

function extractLinks(html, baseUrl, limit = 10) {
  const links = [];
  const regex = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = regex.exec(html)) && links.length < limit) {
    const href = match[1];
    const text = stripHtml(match[2]).replace(/\s+/g, " ").trim();
    if (!href || href.startsWith("javascript:") || href.startsWith("#")) continue;
    try {
      links.push({
        label: text || href,
        url: new URL(href, baseUrl).href,
      });
    } catch {
      continue;
    }
  }
  return links;
}

function buildReaderSections(html, limit = 6) {
  const sections = [];
  const regex = /<(h[1-3]|p|li)[^>]*>([\s\S]*?)<\/\1>/gi;
  let match;
  while ((match = regex.exec(html)) && sections.length < limit) {
    const text = stripHtml(match[2]).replace(/\s+/g, " ").trim();
    if (!text) continue;
    sections.push({
      heading: match[1].toUpperCase(),
      text: text.slice(0, 420),
    });
  }
  return sections;
}

async function browserHandler(query, res) {
  const target = String(query.target || query.url || query.q || "").trim();
  if (!target) return json(res, 400, { error: "target is required" });

  if (!isLikelyUrl(target) && /^[A-Z0-9.^=\-]{1,15}$/i.test(target)) {
    const symbol = target.toUpperCase();
    const [quote, history, searchData] = await Promise.all([
      fetchMarketQuote(symbol).catch(() => null),
      fetchMarketHistory(symbol, "1Y").catch(() => null),
      fetchYahooSearchData(symbol).catch(() => null),
    ]);
    return json(res, 200, {
      type: "quote",
      target: symbol,
      title: quote?.longName || symbol,
      url: `https://finance.yahoo.com/quote/${encodeURIComponent(yahooSymbol(symbol) || symbol)}`,
      summary: `Live market snapshot for ${quote?.longName || symbol} from the market data proxy.`,
      quote,
      history: history
        ? {
            source: history.yahooSymbol ? "yahoo" : "stooq",
            range: "1Y",
            points: history.rows.length,
          }
        : null,
      sections: [
        {
          heading: "Market State",
          text: `${quote?.marketState || "n/a"} on ${quote?.exchangeName || "unknown exchange"}.`,
        },
        {
          heading: "What to inspect next",
          text: "Open the chart page for candle detail, the terminal for commands, or the paper-trading page for simulated fills.",
        },
      ],
      links: [
        { label: "Open chart", url: `./chart.html?symbol=${encodeURIComponent(symbol)}` },
        { label: "Open terminal", url: "./terminal.html" },
        { label: "Open paper trade", url: "./paper.html" },
      ],
      searchResults: searchData
        ? {
            quotes: (searchData.quotes || []).slice(0, 6),
            news: (searchData.news || []).slice(0, 6),
          }
        : null,
    });
  }

  if (!isLikelyUrl(target)) {
    const searchData = await fetchYahooSearchData(target).catch(() => null);
    return json(res, 200, {
      type: "search",
      target,
      title: `Search results for "${target}"`,
      url: `https://finance.yahoo.com/lookup?s=${encodeURIComponent(target)}`,
      summary: `Yahoo Finance search results for ${target}.`,
      quote: null,
      history: null,
      sections: [
        {
          heading: "Results",
          text: `${searchData?.quotes?.length || 0} quote matches and ${searchData?.news?.length || 0} news items found.`,
        },
      ],
      links: [
        { label: "Open chart", url: "./chart.html" },
        { label: "Open terminal", url: "./terminal.html" },
      ],
      searchResults: searchData
        ? {
            quotes: (searchData.quotes || []).slice(0, 10),
            news: (searchData.news || []).slice(0, 10),
          }
        : null,
    });
  }

  const normalizedUrl = isLikelyUrl(target) ? (target.startsWith("http") ? target : `https://${target}`) : target;
  const urlObject = new URL(normalizedUrl);
  if (!BROWSER_HOST_ALLOWLIST.has(urlObject.hostname)) {
    return json(res, 400, { error: `Host not allowed: ${urlObject.hostname}` });
  }
  const response = await fetch(urlObject.href, {
    headers: {
      "user-agent": "Mozilla/5.0",
      accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    },
  });
  if (!response.ok) return json(res, 502, { error: `Fetch failed: ${response.status}` });
  const html = await response.text();
  const title = extractTagText(html, "title") || urlObject.hostname;
  const description = extractMeta(html, "description") || extractMeta(html, "og:description") || "";
  const sections = buildReaderSections(html);
  const links = extractLinks(html, urlObject.href);
  json(res, 200, {
    type: "page",
    target: target,
    title,
    url: urlObject.href,
    summary: description || sections[0]?.text || `Reader preview for ${urlObject.hostname}.`,
    quote: null,
    history: null,
    sections,
    links,
    searchResults: null,
  });
}

async function worldHandler(_query, res) {
  try {
    const data = await buildWorldMapData();
    json(res, 200, data);
  } catch (error) {
    json(res, 500, { error: error.message });
  }
}

function json(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(payload));
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const map = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
  };
  res.writeHead(200, { "Content-Type": map[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
}

function notFound(res) {
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found");
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname || "/";

  try {
    if (pathname === "/api/quote") return quoteHandler(parsed.query, res);
    if (pathname === "/api/history") return historyHandler(parsed.query, res);
    if (pathname === "/api/quotes") return batchQuotesHandler(parsed.query, res);
    if (pathname === "/api/search") return searchHandler(parsed.query, res);
    if (pathname === "/api/browser") return browserHandler(parsed.query, res);
    if (pathname === "/api/world") return worldHandler(parsed.query, res);
    const normalized = pathname === "/" ? "/index.html" : pathname;
    const filePath = path.join(ROOT, decodeURIComponent(normalized));
    if (!filePath.startsWith(ROOT)) return notFound(res);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) return notFound(res);
    return sendFile(res, filePath);
  } catch (error) {
    json(res, 500, { error: error.message });
  }
});

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`Nostrix server running at http://${HOST}:${PORT}`);
  });
}

module.exports = {
  server,
  stooqSymbol,
  assetClass,
  fetchStooqHistory,
  quoteHandler,
  historyHandler,
  batchQuotesHandler,
  searchHandler,
  browserHandler,
  worldHandler,
  buildWorldMapData,
};
