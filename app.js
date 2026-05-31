const sectors = [
  "Technology",
  "Healthcare",
  "Financials",
  "Consumer",
  "Industrials",
  "Energy",
  "Communication",
  "Materials",
  "Utilities",
];

const agencyMap = {
  Technology: [
    { name: "FTC", reason: "competition / platform behavior" },
    { name: "DOJ", reason: "antitrust and M&A scrutiny" },
    { name: "FCC", reason: "spectrum / communications exposure" },
    { name: "SEC", reason: "disclosure and capital markets" },
  ],
  Healthcare: [
    { name: "FDA", reason: "approval and safety pathway" },
    { name: "CMS", reason: "reimbursement and payer access" },
    { name: "HHS", reason: "public health / policy sensitivity" },
    { name: "SEC", reason: "trial and guidance disclosure" },
  ],
  Financials: [
    { name: "SEC", reason: "filings and market structure" },
    { name: "Fed", reason: "rates and bank supervision" },
    { name: "OCC", reason: "bank safety and capital levels" },
    { name: "CFPB", reason: "consumer lending oversight" },
  ],
  Consumer: [
    { name: "FTC", reason: "deceptive practices / promotions" },
    { name: "CPSC", reason: "product safety / recalls" },
    { name: "SEC", reason: "guidance and demand trends" },
    { name: "DOJ", reason: "competition and labor issues" },
  ],
  Industrials: [
    { name: "FAA", reason: "aviation / logistics exposure" },
    { name: "EPA", reason: "environmental compliance" },
    { name: "DOT", reason: "transport and infrastructure" },
    { name: "SEC", reason: "capital planning and disclosures" },
  ],
  Energy: [
    { name: "DOE", reason: "energy policy and reserves" },
    { name: "EPA", reason: "emissions and compliance" },
    { name: "FERC", reason: "pipeline / grid approvals" },
    { name: "SEC", reason: "reserve and guidance reporting" },
  ],
  Communication: [
    { name: "FCC", reason: "spectrum and licensing" },
    { name: "FTC", reason: "consumer data scrutiny" },
    { name: "SEC", reason: "guidance and capital structure" },
    { name: "DOJ", reason: "competition and consolidation" },
  ],
  Materials: [
    { name: "EPA", reason: "environmental standards" },
    { name: "OSHA", reason: "workplace safety" },
    { name: "SEC", reason: "commodity and disclosure risk" },
    { name: "DOT", reason: "transport of goods" },
  ],
  Utilities: [
    { name: "FERC", reason: "rate-setting and grid rules" },
    { name: "EPA", reason: "environmental compliance" },
    { name: "DOE", reason: "grid reliability" },
    { name: "SEC", reason: "capital spending and disclosure" },
  ],
};

const knownCompanies = {
  AAPL: { name: "Apple Inc.", sector: "Technology" },
  MSFT: { name: "Microsoft Corp.", sector: "Technology" },
  NVDA: { name: "NVIDIA Corp.", sector: "Technology" },
  AMZN: { name: "Amazon.com Inc.", sector: "Consumer" },
  META: { name: "Meta Platforms Inc.", sector: "Communication" },
  GOOGL: { name: "Alphabet Inc.", sector: "Communication" },
  TSLA: { name: "Tesla Inc.", sector: "Consumer" },
  AMD: { name: "Advanced Micro Devices Inc.", sector: "Technology" },
  JPM: { name: "JPMorgan Chase & Co.", sector: "Financials" },
  LLY: { name: "Eli Lilly and Co.", sector: "Healthcare" },
  XOM: { name: "Exxon Mobil Corp.", sector: "Energy" },
  ORCL: { name: "Oracle Corp.", sector: "Technology" },
  BRK: { name: "Berkshire Hathaway Inc.", sector: "Financials" },
  NFLX: { name: "Netflix Inc.", sector: "Communication" },
  KO: { name: "Coca-Cola Co.", sector: "Consumer" },
  WMT: { name: "Walmart Inc.", sector: "Consumer" },
  COST: { name: "Costco Wholesale Corp.", sector: "Consumer" },
  UNH: { name: "UnitedHealth Group Inc.", sector: "Healthcare" },
  AVGO: { name: "Broadcom Inc.", sector: "Technology" },
  BAC: { name: "Bank of America Corp.", sector: "Financials" },
  GS: { name: "Goldman Sachs Group Inc.", sector: "Financials" },
  CAT: { name: "Caterpillar Inc.", sector: "Industrials" },
  BA: { name: "Boeing Co.", sector: "Industrials" },
  LIN: { name: "Linde plc", sector: "Materials" },
  PG: { name: "Procter & Gamble Co.", sector: "Consumer" },
  V: { name: "Visa Inc.", sector: "Financials" },
  MA: { name: "Mastercard Inc.", sector: "Financials" },
  PEP: { name: "PepsiCo Inc.", sector: "Consumer" },
  DIS: { name: "Walt Disney Co.", sector: "Communication" },
  CSCO: { name: "Cisco Systems Inc.", sector: "Technology" },
  IBM: { name: "International Business Machines Corp.", sector: "Technology" },
  NKE: { name: "Nike Inc.", sector: "Consumer" },
  TSM: { name: "Taiwan Semiconductor Manufacturing Co.", sector: "Technology" },
  CRM: { name: "Salesforce Inc.", sector: "Technology" },
  INTC: { name: "Intel Corp.", sector: "Technology" },
  QCOM: { name: "Qualcomm Inc.", sector: "Technology" },
  AMAT: { name: "Applied Materials Inc.", sector: "Technology" },
  TXN: { name: "Texas Instruments Inc.", sector: "Technology" },
  T: { name: "AT&T Inc.", sector: "Communication" },
  VZ: { name: "Verizon Communications Inc.", sector: "Communication" },
  PFE: { name: "Pfizer Inc.", sector: "Healthcare" },
  MRK: { name: "Merck & Co. Inc.", sector: "Healthcare" },
  ABBV: { name: "AbbVie Inc.", sector: "Healthcare" },
  CVX: { name: "Chevron Corp.", sector: "Energy" },
  SHEL: { name: "Shell plc", sector: "Energy" },
  MCD: { name: "McDonald's Corp.", sector: "Consumer" },
  HD: { name: "Home Depot Inc.", sector: "Consumer" },
  LOW: { name: "Lowe's Companies Inc.", sector: "Consumer" },
  SPGI: { name: "S&P Global Inc.", sector: "Financials" },
  CME: { name: "CME Group Inc.", sector: "Financials" },
  RTX: { name: "RTX Corp.", sector: "Industrials" },
  DE: { name: "Deere & Co.", sector: "Industrials" },
};

const watchlistTickers = ["AAPL", "MSFT", "NVDA", "AMZN", "JPM", "LLY", "XOM", "TSLA"];

const themes = {
  midnight: { label: "Midnight" },
  aurora: { label: "Aurora" },
  graphite: { label: "Graphite" },
  emerald: { label: "Emerald" },
  sunset: { label: "Sunset" },
  ocean: { label: "Ocean" },
  slate: { label: "Slate" },
  crimson: { label: "Crimson" },
  royal: { label: "Royal" },
  forest: { label: "Forest" },
  cyber: { label: "Cyber" },
};

const comparisonModes = {
  SPY: { label: "S&P 500", seed: "SPY" },
  QQQ: { label: "Nasdaq 100", seed: "QQQ" },
  SECTOR: { label: "Sector benchmark", seedPrefix: "sector" },
  PEER: { label: "Peer company", seedPrefix: "peer" },
};

const appState = {
  selectedTicker: "AAPL",
  chartRange: "1M",
  activeView: "overview",
  moversSeed: 7,
  theme: localStorage.getItem("nostrix-theme") || "midnight",
  compareMode: localStorage.getItem("nostrix-compare") || "SPY",
};

const el = {
  searchForm: document.getElementById("searchForm"),
  searchInput: document.getElementById("tickerSearch"),
  searchHints: document.getElementById("searchHints"),
  selectedPrice: document.getElementById("selectedPrice"),
  selectedChange: document.getElementById("selectedChange"),
  selectedTicker: document.getElementById("selectedTicker"),
  selectedSector: document.getElementById("selectedSector"),
  selectedCap: document.getElementById("selectedCap"),
  signalBars: document.getElementById("signalBars"),
  moversCount: document.getElementById("moversCount"),
  newsCount: document.getElementById("newsCount"),
  privateCount: document.getElementById("privateCount"),
  agencyCount: document.getElementById("agencyCount"),
  topMovers: document.getElementById("topMovers"),
  priceChart: document.getElementById("priceChart"),
  comparisonChart: document.getElementById("comparisonChart"),
  volumeChart: document.getElementById("volumeChart"),
  comparisonIndicators: document.getElementById("comparisonIndicators"),
  relationshipGraph: document.getElementById("relationshipGraph"),
  detailName: document.getElementById("detailName"),
  detailPills: document.getElementById("detailPills"),
  detailPrice: document.getElementById("detailPrice"),
  detailChange: document.getElementById("detailChange"),
  detailVolume: document.getElementById("detailVolume"),
  detailBeta: document.getElementById("detailBeta"),
  detailIndicators: document.getElementById("detailIndicators"),
  detailSummary: document.getElementById("detailSummary"),
  newsFeed: document.getElementById("newsFeed"),
  agencyFeed: document.getElementById("agencyFeed"),
  privateFeed: document.getElementById("privateFeed"),
  watchlist: document.getElementById("watchlist"),
  themeSwitcher: document.getElementById("themeSwitcher"),
  compareSelect: document.getElementById("compareSelect"),
  detailPanel: document.getElementById("detailPanel"),
  overviewPanel: document.getElementById("overviewPanel"),
  marketPanel: document.getElementById("marketPanel"),
  networkPanel: document.getElementById("networkPanel"),
  newsPanel: document.getElementById("newsPanel"),
  agencyPanel: document.getElementById("agencyPanel"),
  privatePanel: document.getElementById("privatePanel"),
  sentimentFill: document.getElementById("sentimentFill"),
  sentimentValue: document.getElementById("sentimentValue"),
  sentimentAction: document.getElementById("sentimentAction"),
  detailActionSignal: document.getElementById("detailActionSignal"),
};

const live = window.NostrixLiveMarket;

const baseCompanies = Object.entries(knownCompanies).map(([ticker, meta]) => ({
  ticker,
  ...meta,
}));

function hashString(value) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = Math.imul(1664525, state) + 1013904223;
    return ((state >>> 0) % 1000000) / 1000000;
  };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function formatMoney(value, fractionDigits = 2) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits,
  }).format(value);
}

function formatCompact(value) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatPercent(value) {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

function setAppTheme(theme) {
  const nextTheme = themes[theme] ? theme : "midnight";
  appState.theme = nextTheme;
  document.body.dataset.theme = nextTheme;
  localStorage.setItem("nostrix-theme", nextTheme);
  document.querySelectorAll("#themeSwitcher [data-theme]").forEach((button) => {
    button.classList.toggle("active", button.dataset.theme === nextTheme);
  });
}

function normalizeSeries(series, base = 100) {
  const start = series[0] || 1;
  return series.map((value) => (value / start) * base);
}

function movingAverage(series, windowSize) {
  return series.map((_, index) => {
    if (index + 1 < windowSize) return null;
    let sum = 0;
    for (let i = index - windowSize + 1; i <= index; i += 1) {
      sum += series[i];
    }
    return Number((sum / windowSize).toFixed(2));
  });
}

function relativeChange(series) {
  const start = series[0] || 1;
  const last = series[series.length - 1] || start;
  return ((last - start) / start) * 100;
}

function movingAverageTail(series, windowSize) {
  if (series.length < windowSize) return null;
  let sum = 0;
  for (let i = series.length - windowSize; i < series.length; i += 1) {
    sum += series[i];
  }
  return sum / windowSize;
}

function computeRsi(series, period = 14) {
  if (series.length <= period) return null;
  let gains = 0;
  let losses = 0;
  for (let i = series.length - period; i < series.length; i += 1) {
    const delta = series[i] - series[i - 1];
    if (delta >= 0) gains += delta;
    else losses += Math.abs(delta);
  }
  const avgGain = gains / period;
  const avgLoss = losses / period;
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return Number((100 - 100 / (1 + rs)).toFixed(1));
}

function computeVolatility(series, windowSize = 10) {
  if (series.length <= windowSize) return null;
  const returns = [];
  for (let i = series.length - windowSize; i < series.length; i += 1) {
    const prev = series[i - 1];
    const current = series[i];
    if (!prev) continue;
    returns.push((current - prev) / prev);
  }
  const mean = returns.reduce((sum, v) => sum + v, 0) / returns.length;
  const variance =
    returns.reduce((sum, v) => sum + (v - mean) ** 2, 0) / Math.max(returns.length - 1, 1);
  return Number((Math.sqrt(variance) * 100).toFixed(2));
}

function formatMetric(value, suffix = "") {
  if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
  return `${value}${suffix}`;
}

function normalizeTicker(input) {
  return input.trim().toUpperCase().replace(/[^A-Z0-9.\-]/g, "");
}

function sectorForTicker(ticker) {
  if (knownCompanies[ticker]) {
    return knownCompanies[ticker].sector;
  }
  const index = hashString(ticker) % sectors.length;
  return sectors[index];
}

function nameForTicker(ticker) {
  if (knownCompanies[ticker]) {
    return knownCompanies[ticker].name;
  }
  const suffixes = ["Holdings", "Technologies", "Systems", "Industries", "Group", "Partners", "Works"];
  const rand = seededRandom(hashString(`${ticker}-name`));
  const suffix = suffixes[Math.floor(rand() * suffixes.length)];
  return `${ticker} ${suffix}`;
}

function buildSeries(seedValue, points, baseline, volatility, slope = 0) {
  const rand = seededRandom(seedValue);
  const series = [];
  let value = baseline;
  for (let i = 0; i < points; i += 1) {
    const pulse = Math.sin(i / 4 + rand() * 0.6) * volatility * 0.18;
    value += slope + (rand() - 0.5) * volatility + pulse;
    value = Math.max(1, value);
    series.push(Number(value.toFixed(2)));
  }
  return series;
}

function buildNewsItems(ticker, name, sector, priceMove, agencyList) {
  const sentiment =
    priceMove > 2
      ? "positive"
      : priceMove < -2
      ? "negative"
      : "neutral";
  const templates = [
    `Institutions rotate into ${ticker} after fresh earnings guidance`,
    `${name} expands strategic buyback and capital-return plan`,
    `Analysts tie ${ticker} to downstream demand in ${sector.toLowerCase()}`,
    `Supply-chain and margin checks keep ${ticker} in focus`,
    `Management commentary lifts conviction around ${ticker} margins`,
  ];
  const rand = seededRandom(hashString(`${ticker}-news`));
  const items = [];
  for (let i = 0; i < 4; i += 1) {
    const headline = templates[Math.floor(rand() * templates.length)];
    const influence = clamp(Math.round(70 + (priceMove * 7 + rand() * 20)), 12, 99);
    const agency = agencyList[Math.floor(rand() * agencyList.length)];
    items.push({
      headline,
      source: ["Bloomberg", "Reuters", "FT", "WSJ", "The Information"][Math.floor(rand() * 5)],
      age: `${Math.floor(rand() * 9) + 1}h`,
      sentiment,
      influence,
      agency,
      body: `Signals from ${agency.name} and sector checks suggest ${ticker} is drawing attention across ${sector.toLowerCase()} desks.`,
    });
  }
  return items;
}

function buildCompanyProfile(rawTicker) {
  const ticker = normalizeTicker(rawTicker) || "AAPL";
  const meta = knownCompanies[ticker];
  const sector = meta ? meta.sector : sectorForTicker(ticker);
  const name = meta ? meta.name : nameForTicker(ticker);
  const seed = hashString(ticker);
  const rand = seededRandom(seed);
  const basePrice = meta ? 120 + (seed % 420) : 20 + (seed % 760);
  const dayChange = Number(((rand() - 0.45) * 8).toFixed(2));
  const marketCap = basePrice * (200 + Math.floor(rand() * 3200)) * 1_000_000;
  const beta = Number((0.7 + rand() * 1.6).toFixed(2));
  const pe = Number((12 + rand() * 32).toFixed(1));
  const volume = Math.floor(6_000_000 + rand() * 160_000_000);
  const supplyCount = 3 + Math.floor(rand() * 2);
  const buyerCount = 3 + Math.floor(rand() * 2);
  const agencyList = agencyMap[sector];
  const agencies = agencyList.map((agency, index) => ({
    ...agency,
    score: clamp(Math.round(55 + rand() * 38 - index * 4), 8, 99),
  }));
  const supplierPool = pickPeers(ticker, supplyCount, "supplier");
  const buyerPool = pickPeers(ticker, buyerCount, "buyer");
  const priceSeries = buildSeries(seed, rangeLength(appState.chartRange), basePrice, Math.max(1.4, basePrice * 0.025), dayChange / 18);
  const volumeSeries = buildSeries(seed + 19, rangeLength(appState.chartRange), volume / 1_000_000, 3.5, 0.03);
  const news = buildNewsItems(ticker, name, sector, dayChange, agencies);
  const signals = [
    { label: "Price action", value: clamp(48 + dayChange * 6 + rand() * 25, 12, 98), color: "var(--accent)" },
    { label: "News heat", value: clamp(35 + rand() * 55, 12, 98), color: "var(--accent-2)" },
    { label: "Agency risk", value: clamp(20 + agencies[0].score * 0.72, 12, 98), color: "var(--danger)" },
    { label: "Private interest", value: clamp(22 + rand() * 68, 12, 98), color: "var(--accent-3)" },
  ];
  const privateMarket = [
    {
      title: "Late-stage round",
      meta: `${sector} adjacencies`,
      detail: `Growth investors are pricing downstream exposure around ${ticker} supply chains.`,
      size: `${(4 + rand() * 18).toFixed(1)}B`,
    },
    {
      title: "Secondary activity",
      meta: "Liquidity events",
      detail: `Secondary flows remain active as stakeholders rebalance around valuation resets.`,
      size: `${(1.2 + rand() * 4.4).toFixed(1)}B`,
    },
    {
      title: "Strategic investment",
      meta: "Corporate venture",
      detail: `Strategic capital is being used to secure optionality around ${ticker} ecosystems.`,
      size: `${(600 + rand() * 2200).toFixed(0)}M`,
    },
  ];
  return {
    ticker,
    name,
    sector,
    basePrice: Number(basePrice.toFixed(2)),
    dayChange,
    marketCap,
    beta,
    pe,
    volume,
    priceSeries,
    volumeSeries,
    supplierPool,
    buyerPool,
    agencies,
    news,
    signals,
    privateMarket,
    summary:
      `Modeled market intelligence for ${name}. The dashboard combines momentum, news intensity, dependency graphs, and government interest signals so you can move from first look to deep diligence in one place.`,
  };
}

function buildComparisonProfile(profile) {
  const mode = appState.compareMode;
  const points = rangeLength(appState.chartRange);
  if (mode === "SPY" || mode === "QQQ") {
    const cached = liveProfileCache.get(`${mode}:${appState.chartRange}`);
    if (cached && cached.candles && cached.candles.length) {
      return {
        label: comparisonModes[mode].label,
        series: cached.candles.map((candle) => candle.close),
      };
    }
    const seed = hashString(`${profile.ticker}-${mode}`);
    const base = mode === "SPY" ? 100 : 110;
    const series = buildSeries(seed, points, base, mode === "SPY" ? 0.9 : 1.15, mode === "SPY" ? 0.06 : 0.08);
    return {
      label: comparisonModes[mode].label,
      series,
    };
  }
  const peer =
    baseCompanies.find((entry) => entry.ticker !== profile.ticker && entry.sector === profile.sector) ||
    baseCompanies.find((entry) => entry.ticker !== profile.ticker) ||
    { ticker: "PEER", name: `${profile.sector} Peer`, sector: profile.sector };
  const seed = hashString(`${profile.ticker}-${mode}-${peer.ticker}`);
  const base = mode === "SECTOR" ? 102 : 104;
  const series = buildSeries(seed, points, base, 1.05, 0.07);
  return {
    label: mode === "SECTOR" ? `${profile.sector} benchmark` : `${peer.ticker} peer`,
    series,
    peer,
  };
}

const liveProfileCache = new Map();

async function loadLiveHistory(symbol, range = appState.chartRange) {
  if (!live) return null;
  const cacheKey = `${symbol}:${range}`;
  if (liveProfileCache.has(cacheKey)) return liveProfileCache.get(cacheKey);
  const history = await live.loadHistory(symbol, range);
  if (history && history.candles && history.candles.length) {
    liveProfileCache.set(cacheKey, history);
  }
  return history;
}

async function buildLiveProfile(rawTicker) {
  const profile = buildCompanyProfile(rawTicker);
  const [history, quote] = await Promise.all([
    loadLiveHistory(profile.ticker, appState.chartRange),
    live ? live.loadQuote(profile.ticker) : Promise.resolve(null),
  ]);
  if (!history || !history.candles || !history.candles.length) return profile;
  if (appState.compareMode === "SPY" || appState.compareMode === "QQQ") {
    await loadLiveHistory(appState.compareMode, appState.chartRange);
  }
  const candles = history.candles;
  const priceSeries = candles.map((candle) => candle.close);
  const volumeSeries = candles.map((candle) => candle.volume);
  const last = candles[candles.length - 1];
  const prev = candles[candles.length - 2] || last;
  const dayChange = prev.close ? ((last.close - prev.close) / prev.close) * 100 : 0;
  const assetClass = quote?.assetClass || history.assetClass || profile.sector;
  const priceDigits = assetClass === "currency" || assetClass === "crypto" ? 4 : 2;
  return {
    ...profile,
    assetClass,
    basePrice: Number((quote?.last ?? last.close).toFixed(priceDigits)),
    dayChange: Number((quote?.change ?? dayChange).toFixed(2)),
    volume: quote?.volume ?? last.volume,
    priceSeries,
    volumeSeries,
    marketCap: quote?.marketCap || profile.marketCap,
    summary: `${profile.summary} Live price history is loaded from a free market-data proxy.`,
  };
}

async function loadLiveMoverQuotes() {
  if (!live) return null;
  const symbols = baseCompanies.slice(0, 48).map((entry) => entry.ticker);
  const response = await live.loadQuotes(symbols);
  if (!response || !Array.isArray(response.quotes)) return null;
  return response.quotes.filter((quote) => !quote.error && typeof quote.last === "number");
}

async function loadLiveWatchlistQuotes() {
  if (!live) return null;
  const response = await live.loadQuotes(watchlistTickers);
  if (!response || !Array.isArray(response.quotes)) return null;
  return response.quotes.filter((quote) => !quote.error && typeof quote.last === "number");
}

function buildPriceIndicators(profile) {
  const ma20 = movingAverageTail(profile.priceSeries, Math.min(20, profile.priceSeries.length));
  const ma50 = movingAverageTail(profile.priceSeries, Math.min(50, profile.priceSeries.length));
  const rsi = computeRsi(profile.priceSeries);
  const volatility = computeVolatility(profile.priceSeries);
  const trendGap = ma20 && ma50 ? ((ma20 - ma50) / ma50) * 100 : null;
  return [
    { label: "RSI", value: formatMetric(rsi?.toFixed ? rsi.toFixed(1) : rsi, ""), hint: "Momentum" },
    { label: "MA20", value: formatMetric(ma20?.toFixed ? `$${ma20.toFixed(2)}` : ma20), hint: "Short trend" },
    { label: "MA50", value: formatMetric(ma50?.toFixed ? `$${ma50.toFixed(2)}` : ma50), hint: "Medium trend" },
    { label: "Trend gap", value: formatMetric(trendGap?.toFixed ? `${trendGap.toFixed(2)}%` : trendGap), hint: "MA spread" },
    { label: "Volatility", value: formatMetric(volatility?.toFixed ? `${volatility.toFixed(2)}%` : volatility), hint: "10-bar" },
  ];
}

function buildComparisonMetrics(profile, comparison) {
  const tickerReturn = relativeChange(profile.priceSeries);
  const benchmarkReturn = relativeChange(comparison.series);
  const alpha = tickerReturn - benchmarkReturn;
  const normalizedTicker = normalizeSeries(profile.priceSeries);
  const normalizedBenchmark = normalizeSeries(comparison.series);
  const spread = normalizedTicker[normalizedTicker.length - 1] - normalizedBenchmark[normalizedBenchmark.length - 1];
  const strength = alpha >= 0 ? "Leads" : "Lags";
  return [
    {
      label: "Ticker return",
      value: `${tickerReturn >= 0 ? "+" : ""}${tickerReturn.toFixed(2)}%`,
      note: profile.ticker,
    },
    {
      label: "Benchmark return",
      value: `${benchmarkReturn >= 0 ? "+" : ""}${benchmarkReturn.toFixed(2)}%`,
      note: comparison.label,
    },
    {
      label: "Alpha",
      value: `${alpha >= 0 ? "+" : ""}${alpha.toFixed(2)}%`,
      note: strength,
    },
    {
      label: "Spread",
      value: `${spread >= 0 ? "+" : ""}${spread.toFixed(2)}`,
      note: "Normalized gap",
    },
  ];
}

function rangeLength(range) {
  if (range === "6M") return 42;
  if (range === "1Y") return 90;
  return 22;
}

function pickPeers(ticker, count, role) {
  const seed = hashString(`${ticker}-${role}`);
  const rand = seededRandom(seed);
  const peers = [];
  const candidates = baseCompanies.filter((entry) => entry.ticker !== ticker);
  while (peers.length < count && candidates.length) {
    const index = Math.floor(rand() * candidates.length);
    const item = candidates.splice(index, 1)[0];
    peers.push({
      ticker: item.ticker,
      name: item.name,
      sector: item.sector,
      strength: Math.round(40 + rand() * 55),
    });
  }
  if (peers.length < count) {
    const extraNeeded = count - peers.length;
    for (let i = 0; i < extraNeeded; i += 1) {
      const syntheticTicker = `${role.slice(0, 1).toUpperCase()}${String(i + 1).padStart(2, "0")}${ticker.slice(0, 2)}`;
      peers.push({
        ticker: syntheticTicker,
        name: `${syntheticTicker} Partner`,
        sector: sectorForTicker(ticker),
        strength: Math.round(40 + rand() * 55),
      });
    }
  }
  return peers;
}

function buildMovers(seedValue) {
  const rand = seededRandom(seedValue);
  const items = [...baseCompanies].map((entry) => {
    const delta = Number(((rand() - 0.44) * 9).toFixed(2));
    const price = 40 + rand() * 800;
    const volume = 4_000_000 + rand() * 120_000_000;
    return {
      ...entry,
      price,
      delta,
      volume,
      momentum: Math.abs(delta) * 15 + rand() * 10,
    };
  });
  return items.sort((a, b) => b.momentum - a.momentum).slice(0, 10);
}

function sparkline(values, width = 72, height = 22) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1 || 1)) * width;
      const y = height - ((value - min) / range) * height;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="2" points="${points}" /></svg>`;
}

function renderSearchHints(query) {
  const normalized = normalizeTicker(query);
  const candidates = baseCompanies
    .filter((item) => item.ticker.includes(normalized) || item.name.toUpperCase().includes(normalized))
    .slice(0, 6);
  const fallback = normalized ? [normalized, `${normalized}Q`, `${normalized}.B`] : watchlistTickers.slice(0, 6);
  const items = candidates.length
    ? candidates.map((item) => ({ label: item.ticker, sub: item.name }))
    : fallback.map((ticker) => ({ label: ticker, sub: "Try this ticker" }));
  el.searchHints.innerHTML = items
    .map(
      (item) => `
        <button class="hint-chip" data-ticker="${item.label}">
          <strong>${item.label}</strong>
          <span>${item.sub}</span>
        </button>
      `,
    )
    .join("");
  el.searchHints.querySelectorAll("[data-ticker]").forEach((button) => {
    button.addEventListener("click", () => {
      void setSelectedTicker(button.dataset.ticker);
    });
  });
}

async function renderWatchlist() {
  const liveQuotes = await loadLiveWatchlistQuotes();
  const quoteMap = new Map((liveQuotes || []).map((quote) => [quote.symbol, quote]));
  el.watchlist.innerHTML = watchlistTickers
    .map((ticker) => {
      const profile = buildCompanyProfile(ticker);
      const quote = quoteMap.get(ticker);
      const change = quote ? quote.change : profile.dayChange;
      const price = quote ? quote.last : profile.basePrice;
      const sign = change >= 0 ? "up" : "down";
      return `
        <button class="watch-item" data-ticker="${ticker}">
          <div>
            <strong>${ticker}</strong>
            <span>${profile.name}</span>
          </div>
          <div class="watch-change ${sign}">
            ${formatPercent(change)}
            <small>${formatMoney(price, price < 10 ? 4 : 2)}</small>
          </div>
        </button>
      `;
    })
    .join("");
  el.watchlist.querySelectorAll("[data-ticker]").forEach((button) => {
    button.addEventListener("click", () => {
      void setSelectedTicker(button.dataset.ticker);
    });
  });
}

function computeMoverSignal(item) {
  const conv = Math.min(Math.round(Math.abs(item.delta) * 4 + (item.volume / 1e7)), 99);
  if (item.delta > 1.2) return { action: "buy", label: "BUY", conviction: conv + "%" };
  if (item.delta < -1.2) return { action: "sell", label: "SELL", conviction: conv + "%" };
  return { action: "hold", label: "HOLD", conviction: conv + "%" };
}

async function renderMovers() {
  const liveQuotes = await loadLiveMoverQuotes();
  const movers = liveQuotes && liveQuotes.length
    ? liveQuotes
        .map((quote) => {
          const meta = knownCompanies[quote.symbol] || {
            name: nameForTicker(quote.symbol),
            sector: sectorForTicker(quote.symbol),
          };
          return {
            ticker: quote.symbol,
            name: meta.name,
            sector: meta.sector,
            price: quote.last,
            delta: quote.change,
            volume: quote.volume || 0,
            momentum: Math.abs(quote.change) * 15 + Math.min((quote.volume || 0) / 1_000_000, 120),
          };
        })
        .sort((a, b) => b.momentum - a.momentum)
        .slice(0, 10)
    : buildMovers(appState.moversSeed);
  el.moversCount.textContent = `${movers.length}`;
  el.topMovers.innerHTML = movers
    .map((item) => {
      const sparkValues = buildSeries(hashString(item.ticker), 10, 100 + item.momentum, 4, item.delta / 3);
      const trend = item.delta >= 0 ? "\u2191" : "\u2193";
      const signal = computeMoverSignal(item);
      return `
        <button class="mover-row" data-ticker="${item.ticker}">
          <div class="mover-trend ${item.delta >= 0 ? "positive" : "negative"}">${trend}</div>
          <div>
            <div class="mover-ticker">${item.ticker}</div>
            <div class="mover-name">${item.name}</div>
          </div>
          <div class="mover-badge">${item.sector}</div>
          <div class="${item.delta >= 0 ? "positive" : "negative"}">${formatPercent(item.delta)}</div>
          <div class="mover-action ${signal.action}">${signal.label} ${signal.conviction}</div>
          <div class="spark">${sparkline(sparkValues)}</div>
        </button>
      `;
    })
    .join("");
  el.topMovers.querySelectorAll("[data-ticker]").forEach((button) => {
    button.addEventListener("click", () => {
      void setSelectedTicker(button.dataset.ticker);
    });
  });
}

function renderSelected(profile) {
  const priceDigits = profile.assetClass === "currency" || profile.assetClass === "crypto" ? 4 : 2;
  el.selectedPrice.textContent = formatMoney(profile.basePrice, priceDigits);
  el.selectedChange.textContent = formatPercent(profile.dayChange);
  el.selectedChange.className = profile.dayChange >= 0 ? "positive" : "negative";
  el.selectedTicker.textContent = profile.ticker;
  el.selectedSector.textContent = profile.sector;
  el.selectedCap.textContent = profile.marketCap ? `${formatCompact(profile.marketCap / 1_000_000_000)}B` : "n/a";

  el.detailName.textContent = `${profile.name} (${profile.ticker})`;
  el.detailPrice.textContent = formatMoney(profile.basePrice, priceDigits);
  el.detailChange.textContent = formatPercent(profile.dayChange);
  el.detailChange.className = profile.dayChange >= 0 ? "positive" : "negative";
  el.detailVolume.textContent = formatCompact(profile.volume);
  el.detailBeta.textContent = profile.beta.toFixed(2);
  el.detailSummary.textContent = profile.summary;

  const actionSig = computeDetailSignal(profile);
  el.detailActionSignal.innerHTML = `
    <span class="action-signal-tag ${actionSig.tag}">${actionSig.label}</span>
    <span class="action-signal-score">${actionSig.score}</span>
    <span class="action-signal-desc">${actionSig.reason}</span>
  `;

  el.detailPills.innerHTML = [
    profile.sector,
    `${profile.pe.toFixed(1)}x P/E`,
    `${formatCompact(profile.volume)} vol`,
    profile.dayChange >= 0 ? "Inflow" : "Risk-off",
  ]
    .map((pill) => `<span class="pill">${pill}</span>`)
    .join("");

  el.newsCount.textContent = `${profile.news.length}`;
  el.privateCount.textContent = `${profile.privateMarket.length}`;
  el.agencyCount.textContent = `${profile.agencies.length}`;

  renderSignalBars(profile.signals);
  renderNews(profile.news);
  renderAgencies(profile.agencies);
  renderPrivateMarket(profile.privateMarket);
  renderChart(profile);
  renderRelationships(profile);
}

function computeDetailSignal(profile) {
  const avgSignal = profile.signals.reduce((s, sig) => s + sig.value, 0) / profile.signals.length;
  const mom = profile.dayChange;
  const momentumScore = Math.abs(mom) * 10;
  const total = Math.round(avgSignal * 0.5 + momentumScore * 0.3 + (profile.pe < 20 ? 15 : 0) + (profile.beta < 1.1 ? 10 : 0));
  const score = Math.min(Math.max(total, 10), 99);
  if (score >= 65 && mom > 0) return { tag: "buy", label: "BUY", score: score + "/99", reason: "Strong momentum + favorable signals" };
  if (score >= 50) return { tag: "hold", label: "HOLD", score: score + "/99", reason: "Mixed signals, watch for confirmation" };
  if (mom < -0.5) return { tag: "sell", label: "SELL", score: score + "/99", reason: "Negative momentum + elevated risk" };
  return { tag: "hold", label: "HOLD", score: score + "/99", reason: "Awaiting clearer directional bias" };
}

function renderSignalBars(signals) {
  el.signalBars.innerHTML = signals
    .map(
      (signal) => `
        <div class="signal-row">
          <div>${signal.label}</div>
          <div class="signal-track"><div class="signal-fill" style="width:${signal.value}%; background:${signal.color}"></div></div>
          <div>${Math.round(signal.value)}%</div>
        </div>
      `,
    )
    .join("");
}

function renderNews(news) {
  el.newsFeed.innerHTML = news
    .map(
      (item) => `
        <article class="news-card">
          <div class="news-meta">
            <span class="tag">${item.source}</span>
            <span class="tag">${item.age}</span>
            <span class="tag sentiment ${item.sentiment}-bg">${item.sentiment}</span>
            <span class="tag">Impact ${item.influence}</span>
          </div>
          <h3>${item.headline}</h3>
          <p>${item.body}</p>
        </article>
      `,
    )
    .join("");
}

function renderAgencies(agencies) {
  el.agencyFeed.innerHTML = agencies
    .map(
      (agency) => `
        <article class="agency-card">
          <div class="agency-title">
            <h3>${agency.name}</h3>
            <span class="tag">${agency.score}%</span>
          </div>
          <div class="agency-meta">
            <span class="tag">${agency.reason}</span>
          </div>
          <div class="agency-bar"><span style="width:${agency.score}%"></span></div>
        </article>
      `,
    )
    .join("");
}

function renderPrivateMarket(items) {
  el.privateFeed.innerHTML = items
    .map(
      (item) => `
        <article class="private-card">
          <div class="private-title">
            <h3>${item.title}</h3>
            <span class="tag">${item.size}</span>
          </div>
          <div class="private-meta">
            <span class="tag">${item.meta}</span>
          </div>
          <p>${item.detail}</p>
        </article>
      `,
    )
    .join("");
}

function renderChart(profile) {
  const comparison = buildComparisonProfile(profile);
  renderPriceChart(el.priceChart, profile, comparison);
  renderComparisonChart(el.comparisonChart, profile, comparison);
  renderBarChart(el.volumeChart, profile.volumeSeries);
  renderComparisonIndicators(profile, comparison);
  renderDetailIndicators(profile);
}

function renderPriceChart(svg, profile, comparison) {
  const values = profile.priceSeries;
  const styles = getComputedStyle(document.body);
  const primaryColor = styles.getPropertyValue("--chart-primary").trim() || "#78f0c2";
  const secondaryColor = styles.getPropertyValue("--chart-secondary").trim() || "#6ea8ff";
  const width = 680;
  const height = 280;
  const padding = { top: 22, right: 18, bottom: 38, left: 42 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values.map((value, index) => {
    const x = padding.left + (index / (values.length - 1 || 1)) * innerWidth;
    const y = padding.top + innerHeight - ((value - min) / range) * innerHeight;
    return { x, y, value };
  });
  const ma20 = movingAverage(values, Math.min(20, values.length));
  const ma50 = movingAverage(values, Math.min(50, values.length));
  const path = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(" ");
  const area = [
    `M ${points[0].x.toFixed(2)} ${height - padding.bottom}`,
    ...points.map((point) => `L ${point.x.toFixed(2)} ${point.y.toFixed(2)}`),
    `L ${points[points.length - 1].x.toFixed(2)} ${height - padding.bottom}`,
    "Z",
  ].join(" ");
  const ma20Path = buildChartPath(ma20, padding, innerWidth, innerHeight, min, max);
  const ma50Path = buildChartPath(ma50, padding, innerWidth, innerHeight, min, max);
  svg.innerHTML = `
    <defs>
      <linearGradient id="priceGradient" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0%" stop-color="${primaryColor}" />
        <stop offset="100%" stop-color="${secondaryColor}" />
      </linearGradient>
    </defs>
    <g class="chart-grid">
      ${Array.from({ length: 4 }, (_, i) => {
        const y = padding.top + (innerHeight / 3) * i;
        return `<line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" />`;
      }).join("")}
    </g>
    <path class="price-area" d="${area}" />
    <path class="price-line" d="${path}" />
    <path class="secondary-line" d="${ma20Path}" />
    <path class="benchmark-line" d="${ma50Path}" />
    ${points
      .filter((_, index) => index % Math.ceil(points.length / 4) === 0 || index === points.length - 1)
      .map(
        (point) => `
          <circle cx="${point.x}" cy="${point.y}" r="4.5" fill="${primaryColor}" />
          <text class="chart-label" x="${point.x}" y="${height - 12}" text-anchor="middle">${Math.round(point.value)}</text>
        `,
      )
      .join("")}
  `;
}

function renderComparisonChart(svg, profile, comparison) {
  const primary = normalizeSeries(profile.priceSeries);
  const benchmark = normalizeSeries(comparison.series);
  const width = 680;
  const height = 220;
  const padding = { top: 24, right: 18, bottom: 34, left: 42 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const min = Math.min(...primary, ...benchmark);
  const max = Math.max(...primary, ...benchmark);
  const range = max - min || 1;

  const buildPoints = (series) =>
    series.map((value, index) => {
      const x = padding.left + (index / (series.length - 1 || 1)) * innerWidth;
      const y = padding.top + innerHeight - ((value - min) / range) * innerHeight;
      return { x, y, value };
    });

  const tickerPoints = buildPoints(primary);
  const benchmarkPoints = buildPoints(benchmark);
  const tickerPath = tickerPoints.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(" ");
  const benchmarkPath = benchmarkPoints
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(" ");

  svg.innerHTML = `
    <g class="chart-grid">
      ${Array.from({ length: 4 }, (_, i) => {
        const y = padding.top + (innerHeight / 3) * i;
        return `<line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" />`;
      }).join("")}
    </g>
    <path class="area-fill" d="M ${tickerPoints[0].x.toFixed(2)} ${height - padding.bottom} ${tickerPoints
      .map((point) => `L ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
      .join(" ")} L ${tickerPoints[tickerPoints.length - 1].x.toFixed(2)} ${height - padding.bottom} Z" />
    <path class="primary-line" d="${tickerPath}" />
    <path class="benchmark-line" d="${benchmarkPath}" />
    <text class="chart-label" x="42" y="18">${profile.ticker} vs ${comparison.label}</text>
    <text class="chart-label" x="${width - 80}" y="18" text-anchor="end">Normalized to 100</text>
  `;
}

function renderComparisonIndicators(profile, comparison) {
  const metrics = buildComparisonMetrics(profile, comparison);
  el.comparisonIndicators.innerHTML = metrics
    .map(
      (metric) => `
        <article class="comparison-card">
          <span>${metric.label}</span>
          <strong>${metric.value}</strong>
          <small>${metric.note}</small>
        </article>
      `,
    )
    .join("");
}

function renderDetailIndicators(profile) {
  const indicators = buildPriceIndicators(profile);
  el.detailIndicators.innerHTML = indicators
    .map(
      (indicator) => `
        <article class="indicator-card">
          <span>${indicator.label}</span>
          <strong>${indicator.value}</strong>
          <small>${indicator.hint}</small>
        </article>
      `,
    )
    .join("");
}

function renderBarChart(svg, values) {
  const width = 680;
  const height = 150;
  const padding = { top: 20, right: 18, bottom: 28, left: 42 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const max = Math.max(...values);
  const barWidth = innerWidth / values.length;
  svg.innerHTML = `
    <g class="chart-grid">
      ${Array.from({ length: 3 }, (_, i) => {
        const y = padding.top + (innerHeight / 2) * i;
        return `<line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" />`;
      }).join("")}
    </g>
    ${values
      .map((value, index) => {
        const h = (value / max) * innerHeight;
        const x = padding.left + index * barWidth + barWidth * 0.18;
        const y = height - padding.bottom - h;
        return `<rect class="volume-bar" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${(barWidth * 0.64).toFixed(2)}" height="${h.toFixed(2)}" rx="6" />`;
      })
      .join("")}
    <text class="chart-label" x="42" y="18">Volume pulse</text>
  `;
}

function buildChartPath(series, padding, innerWidth, innerHeight, min, max) {
  const filtered = series
    .map((value, index) => ({ value, index }))
    .filter((item) => item.value !== null && item.value !== undefined);
  if (!filtered.length) return "";
  const range = max - min || 1;
  return filtered
    .map((item) => {
      const x = padding.left + (item.index / (series.length - 1 || 1)) * innerWidth;
      const y = padding.top + innerHeight - ((item.value - min) / range) * innerHeight;
      return `${item.index === filtered[0].index ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

function renderRelationships(profile) {
  const width = 680;
  const height = 340;
  const center = { x: width / 2, y: height / 2 };
  const nodes = [
    { ...profile, role: "company", x: center.x, y: center.y, r: 30, fill: "#78f0c2" },
    ...profile.supplierPool.map((item, index) => ({
      ...item,
      role: "supplier",
      x: center.x - 180 + index * 30,
      y: center.y - 85 + index * 55,
      r: 22,
      fill: "#ffca73",
    })),
    ...profile.buyerPool.map((item, index) => ({
      ...item,
      role: "buyer",
      x: center.x + 160 - index * 18,
      y: center.y - 100 + index * 65,
      r: 22,
      fill: "#6ea8ff",
    })),
    ...profile.agencies.slice(0, 3).map((item, index) => ({
      ...item,
      ticker: item.name,
      role: "agency",
      x: center.x + (index - 1) * 150,
      y: center.y + 125,
      r: 18,
      fill: "#ff7a90",
    })),
  ];
  const links = nodes
    .filter((node) => node.role !== "company")
    .map((node) => ({
      x1: center.x,
      y1: center.y,
      x2: node.x,
      y2: node.y,
      role: node.role,
    }));

  el.relationshipGraph.innerHTML = `
    <defs>
      <filter id="graphGlow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="5" result="blur" />
        <feColorMatrix
          in="blur"
          type="matrix"
          values="1 0 0 0 0
                  0 1 0 0 0
                  0 0 1 0 0
                  0 0 0 16 -6"
          result="glow"
        />
        <feMerge>
          <feMergeNode in="glow" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    ${links
      .map(
        (link) => `<line x1="${link.x1}" y1="${link.y1}" x2="${link.x2}" y2="${link.y2}" stroke="rgba(199,214,255,0.24)" stroke-width="2" />`,
      )
      .join("")}
    ${nodes
      .map(
        (node) => `
          <g filter="url(#graphGlow)">
            <circle cx="${node.x}" cy="${node.y}" r="${node.r}" fill="${node.fill}" opacity="0.24" />
            <circle cx="${node.x}" cy="${node.y}" r="${Math.max(6, node.r - 5)}" fill="${node.fill}" />
          </g>
          <text x="${node.x}" y="${node.y + node.r + 16}" text-anchor="middle" fill="#dce7ff" font-size="12">
            ${node.role === "company" ? `${node.ticker}` : `${node.ticker || node.name}`}
          </text>
        `,
      )
      .join("")}
  `;
}

async function setSelectedTicker(ticker) {
  appState.selectedTicker = normalizeTicker(ticker) || "AAPL";
  const profile = await buildLiveProfile(appState.selectedTicker);
  renderSelected(profile);
  renderSearchHints(appState.selectedTicker);
}

async function setChartRange(range) {
  appState.chartRange = range;
  await setSelectedTicker(appState.selectedTicker);
}

function setActiveView(view) {
  appState.activeView = view;
  const sections = {
    overview: el.overviewPanel,
    news: el.newsPanel,
    network: el.networkPanel,
    private: el.privatePanel,
  };
  Object.entries(sections).forEach(([key, section]) => {
    section.style.outline = key === view ? "1px solid rgba(120,240,194,0.55)" : "none";
    section.style.boxShadow = key === view ? "0 24px 80px rgba(120,240,194,0.08)" : "var(--shadow)";
  });
}

function bindEvents() {
  el.searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    void setSelectedTicker(el.searchInput.value);
    el.searchInput.value = appState.selectedTicker;
  });

  el.searchInput.addEventListener("input", () => {
    renderSearchHints(el.searchInput.value);
  });

  document.getElementById("shuffleMovers").addEventListener("click", () => {
    appState.moversSeed += 1;
    void renderMovers();
  });

  document.getElementById("chartRange").addEventListener("click", (event) => {
    const button = event.target.closest("[data-range]");
    if (!button) return;
    appState.chartRange = button.dataset.range;
    document.querySelectorAll("#chartRange .toggle").forEach((item) => {
      item.classList.toggle("active", item.dataset.range === appState.chartRange);
    });
    void setChartRange(appState.chartRange);
  });

  el.themeSwitcher.addEventListener("click", (event) => {
    const button = event.target.closest("[data-theme]");
    if (!button) return;
    setAppTheme(button.dataset.theme);
    void setSelectedTicker(appState.selectedTicker);
  });

  el.compareSelect.addEventListener("change", (event) => {
    appState.compareMode = event.target.value;
    localStorage.setItem("nostrix-compare", appState.compareMode);
    void setSelectedTicker(appState.selectedTicker);
  });

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach((item) => {
        item.classList.toggle("active", item === button);
      });
      setActiveView(button.dataset.view);
    });
  });
}

/* ===== Feature 1: Smart Watchlist Manager ===== */
const WL_KEY = "nostrix-watchlists";
let watchlists = loadWatchlists();
let activeWl = "Default";

function loadWatchlists() {
  try { return JSON.parse(localStorage.getItem(WL_KEY)) || { Default: [] }; }
  catch { return { Default: [] }; }
}

function saveWatchlists() {
  localStorage.setItem(WL_KEY, JSON.stringify(watchlists));
  renderWlSelector();
  renderWlItems();
}

function renderWlSelector() {
  const sel = document.getElementById("wlListSelector");
  if (!sel) return;
  sel.innerHTML = Object.keys(watchlists).map((name) =>
    `<option value="${name}" ${name === activeWl ? "selected" : ""}>${name} (${(watchlists[name] || []).length})</option>`
  ).join("");
}

function renderWlItems() {
  const container = document.getElementById("wlItems");
  if (!container) return;
  const items = watchlists[activeWl] || [];
  container.innerHTML = items.length
    ? items.map((ticker) => `
      <div class="wl-item">
        <strong>${ticker}</strong>
        <button class="wl-remove" data-wl-remove="${ticker}">&times;</button>
      </div>
    `).join("")
    : '<div style="font-size:12px;color:var(--muted-2);padding:8px">Watchlist is empty. Add tickers above.</div>';
  container.querySelectorAll("[data-wl-remove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ticker = btn.dataset.wlRemove;
      if (watchlists[activeWl]) {
        watchlists[activeWl] = watchlists[activeWl].filter((t) => t !== ticker);
        saveWatchlists();
      }
    });
  });
}

function initWatchlistManager() {
  renderWlSelector();
  renderWlItems();
  const sel = document.getElementById("wlListSelector");
  const input = document.getElementById("wlInput");
  const addBtn = document.getElementById("wlAddBtn");
  const addListBtn = document.getElementById("wlAddList");
  const delListBtn = document.getElementById("wlDelList");
  if (sel) sel.addEventListener("change", () => { activeWl = sel.value; renderWlItems(); });
  if (addBtn && input) {
    addBtn.addEventListener("click", () => {
      const t = input.value.trim().toUpperCase();
      if (!t) return;
      if (!watchlists[activeWl]) watchlists[activeWl] = [];
      if (!watchlists[activeWl].includes(t)) watchlists[activeWl].push(t);
      input.value = "";
      saveWatchlists();
    });
  }
  if (addListBtn) {
    addListBtn.addEventListener("click", () => {
      const name = prompt("New watchlist name:");
      if (name && name.trim() && !watchlists[name.trim()]) {
        watchlists[name.trim()] = [];
        activeWl = name.trim();
        saveWatchlists();
      }
    });
  }
  if (delListBtn) {
    delListBtn.addEventListener("click", () => {
      if (Object.keys(watchlists).length <= 1) return;
      delete watchlists[activeWl];
      activeWl = Object.keys(watchlists)[0];
      saveWatchlists();
    });
  }
}

/* ===== Feature 2: Price Alerts ===== */
const ALERT_KEY = "nostrix-alerts";
const ALERT_LOG_KEY = "nostrix-alert-log";
let priceAlerts = loadAlerts();
let alertLog = loadAlertLog();

function loadAlerts() {
  try { return JSON.parse(localStorage.getItem(ALERT_KEY)) || []; }
  catch { return []; }
}

function loadAlertLog() {
  try { return JSON.parse(localStorage.getItem(ALERT_LOG_KEY)) || []; }
  catch { return []; }
}

function saveAlerts() {
  localStorage.setItem(ALERT_KEY, JSON.stringify(priceAlerts));
  renderAlerts();
}

function saveAlertLog() {
  localStorage.setItem(ALERT_LOG_KEY, JSON.stringify(alertLog.slice(-50)));
  renderAlertLog();
}

function renderAlerts() {
  const container = document.getElementById("alertList");
  if (!container) return;
  container.innerHTML = priceAlerts.length
    ? priceAlerts.map((a, i) => `
      <div class="alert-row">
        <span><strong>${a.ticker}</strong> ${a.dir} ${a.price}</span>
        <button class="alert-remove" data-alert-idx="${i}">&times;</button>
      </div>
    `).join("")
    : '<div style="font-size:12px;color:var(--muted-2);padding:4px">No alerts set.</div>';
  container.querySelectorAll("[data-alert-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      priceAlerts.splice(Number(btn.dataset.alertIdx), 1);
      saveAlerts();
    });
  });
}

function renderAlertLog() {
  const container = document.getElementById("alertLog");
  if (!container) return;
  container.innerHTML = alertLog.length
    ? alertLog.slice(-10).reverse().map((entry) =>
      `<div class="alert-log-item">${entry.ticker} ${entry.dir} $${entry.price} &mdash; ${entry.time}</div>`
    ).join("")
    : '';
}

async function checkAlerts() {
  for (const alert of priceAlerts) {
    try {
      const quote = live ? await live.loadQuote(alert.ticker) : null;
      const price = quote ? quote.last : null;
      if (price === null) continue;
      const triggered = alert.dir === "above" ? price >= Number(alert.price) : price <= Number(alert.price);
      if (triggered) {
        const msg = `${alert.ticker} ${alert.dir} $${alert.price} — now $${price.toFixed(2)}`;
        alertLog.push({ ticker: alert.ticker, dir: alert.dir, price: alert.price, time: new Date().toLocaleTimeString() });
        saveAlertLog();
        if (Notification.permission === "granted") {
          new Notification("Price Alert", { body: msg });
        }
        priceAlerts = priceAlerts.filter((a) => a !== alert);
        saveAlerts();
      }
    } catch {}
  }
}

function initAlerts() {
  if (Notification && Notification.permission === "default") Notification.requestPermission();
  renderAlerts();
  renderAlertLog();
  const tickerInput = document.getElementById("alertTicker");
  const priceInput = document.getElementById("alertPrice");
  const dirSelect = document.getElementById("alertDir");
  const addBtn = document.getElementById("alertAddBtn");
  const clearBtn = document.getElementById("alertClearAll");
  if (addBtn && tickerInput && priceInput) {
    addBtn.addEventListener("click", () => {
      const ticker = tickerInput.value.trim().toUpperCase();
      const price = Number(priceInput.value);
      const dir = dirSelect ? dirSelect.value : "above";
      if (!ticker || !price) return;
      priceAlerts.push({ ticker, price, dir });
      tickerInput.value = "";
      priceInput.value = "";
      saveAlerts();
    });
  }
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      priceAlerts = [];
      saveAlerts();
    });
  }
  setInterval(checkAlerts, 15000);
}

/* ===== Feature 3: Sector Performance ===== */
function renderSectorPerformance() {
  const grid = document.getElementById("sectorGrid");
  if (!grid) return;
  const now = Date.now();
  grid.innerHTML = sectors.map((sector) => {
    const tickersInSector = baseCompanies.filter((c) => c.sector === sector).slice(0, 5);
    const seed = hashString(`${sector}-perf-${Math.floor(now / 60000)}`);
    const rand = seededRandom(seed);
    const perf = Number(((rand() - 0.38) * 6).toFixed(2));
    const count = baseCompanies.filter((c) => c.sector === sector).length;
    return `<div class="sector-card">
      <div class="sector-name">${sector}</div>
      <div class="sector-change ${perf >= 0 ? "positive" : "negative"}">${formatPercent(perf)}</div>
      <div class="sector-count">${count} tickers</div>
    </div>`;
  }).join("");
  setTimeout(renderSectorPerformance, 60000);
}

/* ===== Feature 4: Portfolio Tracker ===== */
const PF_KEY = "nostrix-portfolio";

function loadPortfolio() {
  try { return JSON.parse(localStorage.getItem(PF_KEY)) || []; }
  catch { return []; }
}

let portfolio = loadPortfolio();

function savePortfolio() {
  localStorage.setItem(PF_KEY, JSON.stringify(portfolio));
  renderPfSummary();
  renderPfHoldings();
}

function renderPfSummary() {
  const container = document.getElementById("pfSummary");
  if (!container) return;
  const totalInvested = portfolio.reduce((sum, p) => sum + p.shares * p.avgPrice, 0);
  const totalValue = portfolio.reduce((sum, p) => sum + p.shares * (p.currentPrice || p.avgPrice), 0);
  const pnl = totalValue - totalInvested;
  const pnlPct = totalInvested ? (pnl / totalInvested) * 100 : 0;
  container.innerHTML = `
    <div class="pf-summary-item"><span>Invested</span><strong>${formatMoney(totalInvested)}</strong></div>
    <div class="pf-summary-item"><span>Value</span><strong>${formatMoney(totalValue)}</strong></div>
    <div class="pf-summary-item"><span>P&amp;L</span><strong class="${pnl >= 0 ? "positive" : "negative"}">${formatMoney(pnl)} (${formatPercent(pnlPct)})</strong></div>
    <div class="pf-summary-item"><span>Positions</span><strong>${portfolio.length}</strong></div>
  `;
}

function renderPfHoldings() {
  const container = document.getElementById("pfHoldings");
  if (!container) return;
  container.innerHTML = portfolio.length
    ? portfolio.map((p, i) => {
      const cost = p.shares * p.avgPrice;
      const value = p.shares * (p.currentPrice || p.avgPrice);
      const pnl = value - cost;
      const pnlPct = cost ? (pnl / cost) * 100 : 0;
      return `<div class="pf-row">
        <div>
          <strong>${p.ticker}</strong>
          <span style="color:var(--muted);font-size:11px"> ${p.shares} sh @ ${formatMoney(p.avgPrice)}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <span>${formatMoney(p.currentPrice || p.avgPrice)}</span>
          <span class="${pnl >= 0 ? "positive" : "negative"}">${formatMoney(pnl)}</span>
          <button class="pf-remove" data-pf-idx="${i}">&times;</button>
        </div>
      </div>`;
    }).join("")
    : '<div style="font-size:12px;color:var(--muted-2);padding:8px">No positions. Add holdings above.</div>';
  container.querySelectorAll("[data-pf-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      portfolio.splice(Number(btn.dataset.pfIdx), 1);
      savePortfolio();
    });
  });
}

async function refreshPortfolioPrices() {
  for (const pos of portfolio) {
    try {
      if (live) {
        const q = await live.loadQuote(pos.ticker);
        if (q && q.last) pos.currentPrice = q.last;
      }
    } catch {}
  }
  savePortfolio();
}

function initPortfolio() {
  renderPfSummary();
  renderPfHoldings();
  const tickerInput = document.getElementById("pfTicker");
  const sharesInput = document.getElementById("pfShares");
  const avgInput = document.getElementById("pfAvgPrice");
  const addBtn = document.getElementById("pfAddBtn");
  const clearBtn = document.getElementById("pfClear");
  if (addBtn && tickerInput && sharesInput && avgInput) {
    addBtn.addEventListener("click", () => {
      const ticker = tickerInput.value.trim().toUpperCase();
      const shares = Number(sharesInput.value);
      const avgPrice = Number(avgInput.value);
      if (!ticker || !shares || !avgPrice) return;
      const existing = portfolio.find((p) => p.ticker === ticker);
      if (existing) {
        const totalCost = existing.shares * existing.avgPrice + shares * avgPrice;
        existing.shares += shares;
        existing.avgPrice = totalCost / existing.shares;
      } else {
        portfolio.push({ ticker, shares, avgPrice, currentPrice: avgPrice });
      }
      tickerInput.value = "";
      sharesInput.value = "";
      avgInput.value = "";
      savePortfolio();
      void refreshPortfolioPrices();
    });
  }
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      portfolio = [];
      savePortfolio();
    });
  }
  void refreshPortfolioPrices();
  setInterval(refreshPortfolioPrices, 30000);
}

function renderMarketSentiment() {
  const tickers = watchlistTickers.length ? watchlistTickers : ["AAPL", "MSFT", "GOOGL", "AMZN", "JPM"];
  const weights = [];
  for (let i = 0; i < tickers.length; i++) {
    const profile = buildCompanyProfile(tickers[i]);
    weights.push(profile.dayChange);
  }
  const avgChange = weights.reduce((a, b) => a + b, 0) / weights.length;
  const pct = Math.round(((avgChange + 4) / 8) * 100);
  const fill = Math.min(Math.max(pct, 4), 96);
  el.sentimentFill.style.width = fill + "%";
  el.sentimentFill.style.background = avgChange > 0.3 ? "var(--chart-primary)" : avgChange < -0.3 ? "var(--danger)" : "rgb(255,200,60)";
  if (avgChange > 0.8) {
    el.sentimentValue.textContent = "Strong bullish";
    el.sentimentAction.innerHTML = '<span style="color:var(--chart-primary)">\u25b2 Aggressive buy window</span>';
  } else if (avgChange > 0.2) {
    el.sentimentValue.textContent = "Bullish";
    el.sentimentAction.innerHTML = '<span style="color:var(--chart-primary)">\u25b2 Accumulate on dips</span>';
  } else if (avgChange < -0.8) {
    el.sentimentValue.textContent = "Strong bearish";
    el.sentimentAction.innerHTML = '<span style="color:var(--danger)">\u25bc Reduce exposure</span>';
  } else if (avgChange < -0.2) {
    el.sentimentValue.textContent = "Bearish";
    el.sentimentAction.innerHTML = '<span style="color:var(--danger)">\u25bc Hedge or wait</span>';
  } else {
    el.sentimentValue.textContent = "Neutral";
    el.sentimentAction.innerHTML = "<span style=\"color:rgb(255,200,60)\">\u25c6 Range-bound, selective picks</span>";
  }
}

function init() {
  setAppTheme(appState.theme);
  el.compareSelect.value = appState.compareMode;
  void renderWatchlist();
  void renderMovers();
  bindEvents();
  void setSelectedTicker(appState.selectedTicker);
  setActiveView(appState.activeView);
  renderSearchHints("");
  initWatchlistManager();
  initAlerts();
  renderSectorPerformance();
  initPortfolio();
  renderMarketSentiment();
}

init();
