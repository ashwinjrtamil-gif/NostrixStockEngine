(() => {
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
    "Real Estate",
  ];

  const equities = [
    { symbol: "AAPL", name: "Apple Inc.", sector: "Technology" },
    { symbol: "MSFT", name: "Microsoft Corp.", sector: "Technology" },
    { symbol: "NVDA", name: "NVIDIA Corp.", sector: "Technology" },
    { symbol: "AMZN", name: "Amazon.com Inc.", sector: "Consumer" },
    { symbol: "META", name: "Meta Platforms Inc.", sector: "Communication" },
    { symbol: "GOOGL", name: "Alphabet Inc.", sector: "Communication" },
    { symbol: "TSLA", name: "Tesla Inc.", sector: "Consumer" },
    { symbol: "AMD", name: "Advanced Micro Devices Inc.", sector: "Technology" },
    { symbol: "JPM", name: "JPMorgan Chase & Co.", sector: "Financials" },
    { symbol: "LLY", name: "Eli Lilly and Co.", sector: "Healthcare" },
    { symbol: "XOM", name: "Exxon Mobil Corp.", sector: "Energy" },
    { symbol: "ORCL", name: "Oracle Corp.", sector: "Technology" },
    { symbol: "BRK.B", name: "Berkshire Hathaway Inc.", sector: "Financials" },
    { symbol: "NFLX", name: "Netflix Inc.", sector: "Communication" },
    { symbol: "KO", name: "Coca-Cola Co.", sector: "Consumer" },
    { symbol: "WMT", name: "Walmart Inc.", sector: "Consumer" },
    { symbol: "COST", name: "Costco Wholesale Corp.", sector: "Consumer" },
    { symbol: "UNH", name: "UnitedHealth Group Inc.", sector: "Healthcare" },
    { symbol: "AVGO", name: "Broadcom Inc.", sector: "Technology" },
    { symbol: "BAC", name: "Bank of America Corp.", sector: "Financials" },
    { symbol: "GS", name: "Goldman Sachs Group Inc.", sector: "Financials" },
    { symbol: "CAT", name: "Caterpillar Inc.", sector: "Industrials" },
    { symbol: "BA", name: "Boeing Co.", sector: "Industrials" },
    { symbol: "LIN", name: "Linde plc", sector: "Materials" },
    { symbol: "PG", name: "Procter & Gamble Co.", sector: "Consumer" },
    { symbol: "V", name: "Visa Inc.", sector: "Financials" },
    { symbol: "MA", name: "Mastercard Inc.", sector: "Financials" },
    { symbol: "PEP", name: "PepsiCo Inc.", sector: "Consumer" },
    { symbol: "DIS", name: "Walt Disney Co.", sector: "Communication" },
    { symbol: "CSCO", name: "Cisco Systems Inc.", sector: "Technology" },
    { symbol: "IBM", name: "International Business Machines Corp.", sector: "Technology" },
    { symbol: "NKE", name: "Nike Inc.", sector: "Consumer" },
    { symbol: "TSM", name: "Taiwan Semiconductor Manufacturing Co.", sector: "Technology" },
    { symbol: "CRM", name: "Salesforce Inc.", sector: "Technology" },
    { symbol: "INTC", name: "Intel Corp.", sector: "Technology" },
    { symbol: "QCOM", name: "Qualcomm Inc.", sector: "Technology" },
    { symbol: "AMAT", name: "Applied Materials Inc.", sector: "Technology" },
    { symbol: "TXN", name: "Texas Instruments Inc.", sector: "Technology" },
    { symbol: "T", name: "AT&T Inc.", sector: "Communication" },
    { symbol: "VZ", name: "Verizon Communications Inc.", sector: "Communication" },
    { symbol: "PFE", name: "Pfizer Inc.", sector: "Healthcare" },
    { symbol: "MRK", name: "Merck & Co. Inc.", sector: "Healthcare" },
    { symbol: "ABBV", name: "AbbVie Inc.", sector: "Healthcare" },
    { symbol: "CVX", name: "Chevron Corp.", sector: "Energy" },
    { symbol: "SHEL", name: "Shell plc", sector: "Energy" },
    { symbol: "MCD", name: "McDonald's Corp.", sector: "Consumer" },
    { symbol: "HD", name: "Home Depot Inc.", sector: "Consumer" },
    { symbol: "LOW", name: "Lowe's Companies Inc.", sector: "Consumer" },
    { symbol: "SPGI", name: "S&P Global Inc.", sector: "Financials" },
    { symbol: "CME", name: "CME Group Inc.", sector: "Financials" },
    { symbol: "RTX", name: "RTX Corp.", sector: "Industrials" },
    { symbol: "DE", name: "Deere & Co.", sector: "Industrials" },
    { symbol: "AMT", name: "American Tower Corp.", sector: "Real Estate" },
    { symbol: "PLD", name: "Prologis Inc.", sector: "Real Estate" },
    { symbol: "O", name: "Realty Income Corp.", sector: "Real Estate" },
    { symbol: "EQIX", name: "Equinix Inc.", sector: "Real Estate" },
    { symbol: "SPG", name: "Simon Property Group Inc.", sector: "Real Estate" },
    { symbol: "XLK", name: "Technology Select Sector SPDR Fund", sector: "Technology" },
    { symbol: "XLF", name: "Financial Select Sector SPDR Fund", sector: "Financials" },
    { symbol: "XLE", name: "Energy Select Sector SPDR Fund", sector: "Energy" },
    { symbol: "XLV", name: "Health Care Select Sector SPDR Fund", sector: "Healthcare" },
    { symbol: "XLY", name: "Consumer Discretionary Select Sector SPDR Fund", sector: "Consumer" },
    { symbol: "XLP", name: "Consumer Staples Select Sector SPDR Fund", sector: "Consumer" },
    { symbol: "XLI", name: "Industrial Select Sector SPDR Fund", sector: "Industrials" },
    { symbol: "XLB", name: "Materials Select Sector SPDR Fund", sector: "Materials" },
    { symbol: "XLU", name: "Utilities Select Sector SPDR Fund", sector: "Utilities" },
    { symbol: "XLC", name: "Communication Services Select Sector SPDR Fund", sector: "Communication" },
    { symbol: "XLRE", name: "Real Estate Select Sector SPDR Fund", sector: "Real Estate" },
    { symbol: "SPY", name: "SPDR S&P 500 ETF Trust", sector: "Financials" },
    { symbol: "QQQ", name: "Invesco QQQ Trust", sector: "Technology" },
    { symbol: "DIA", name: "SPDR Dow Jones Industrial Average ETF Trust", sector: "Industrials" },
    { symbol: "IWM", name: "iShares Russell 2000 ETF", sector: "Financials" },
    { symbol: "SMH", name: "VanEck Semiconductor ETF", sector: "Technology" },
    { symbol: "ARKK", name: "ARK Innovation ETF", sector: "Technology" },
  ];

  const currencies = [
    { symbol: "EURUSD", name: "Euro / US Dollar" },
    { symbol: "GBPUSD", name: "British Pound / US Dollar" },
    { symbol: "USDJPY", name: "US Dollar / Japanese Yen" },
    { symbol: "USDCHF", name: "US Dollar / Swiss Franc" },
    { symbol: "AUDUSD", name: "Australian Dollar / US Dollar" },
    { symbol: "NZDUSD", name: "New Zealand Dollar / US Dollar" },
    { symbol: "USDCAD", name: "US Dollar / Canadian Dollar" },
    { symbol: "USDCNH", name: "US Dollar / Offshore Yuan" },
    { symbol: "EURGBP", name: "Euro / British Pound" },
    { symbol: "BTCUSD", name: "Bitcoin / US Dollar" },
  ];

  const commodities = [
    { symbol: "GC", name: "Gold" },
    { symbol: "SI", name: "Silver" },
    { symbol: "CL", name: "Crude Oil" },
    { symbol: "NG", name: "Natural Gas" },
    { symbol: "HG", name: "Copper" },
    { symbol: "ZS", name: "Soybeans" },
    { symbol: "ZW", name: "Wheat" },
    { symbol: "ZC", name: "Corn" },
    { symbol: "PA", name: "Palladium" },
    { symbol: "PL", name: "Platinum" },
  ];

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
    return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
  }

  function formatPercent(value) {
    const sign = value >= 0 ? "+" : "";
    return `${sign}${value.toFixed(2)}%`;
  }

  function rangePoints(range) {
    if (range === "1M") return 22;
    if (range === "6M") return 63;
    if (range === "1Y") return 252;
    if (range === "3Y") return 756;
    if (range === "5Y") return 1260;
    if (range === "10Y") return 2520;
    return 252;
  }

  function assetClassFor(symbol) {
    if (equities.some((item) => item.symbol === symbol)) return "equity";
    if (currencies.some((item) => item.symbol === symbol)) return "currency";
    if (commodities.some((item) => item.symbol === symbol)) return "commodity";
    if (symbol === "DXY") return "index";
    return "synthetic";
  }

  function getInstrument(symbol) {
    const equity = equities.find((item) => item.symbol === symbol);
    if (equity) return { ...equity, assetClass: "equity" };
    const currency = currencies.find((item) => item.symbol === symbol);
    if (currency) return { ...currency, assetClass: "currency" };
    const commodity = commodities.find((item) => item.symbol === symbol);
    if (commodity) return { ...commodity, assetClass: "commodity" };
    if (symbol === "DXY") return { symbol, name: "US Dollar Index", assetClass: "index" };
    return { symbol, name: `${symbol} Synthetic`, assetClass: "synthetic" };
  }

  function buildSeries(seedValue, points, baseline, volatility, slope = 0) {
    const rand = seededRandom(seedValue);
    const series = [];
    let value = baseline;
    for (let i = 0; i < points; i += 1) {
      const pulse = Math.sin(i / 4 + rand() * 0.6) * volatility * 0.18;
      value += slope + (rand() - 0.5) * volatility + pulse;
      value = Math.max(0.01, value);
      series.push(Number(value.toFixed(4)));
    }
    return series;
  }

  function buildCandles(symbol, range, assetClass = assetClassFor(symbol)) {
    const points = rangePoints(range);
    const seed = hashString(`${symbol}-${range}-${assetClass}`);
    const rand = seededRandom(seed);
    let baseline;
    let volatility;
    let slope;

    if (assetClass === "currency") {
      baseline = 0.6 + (seed % 1000) / 1000;
      volatility = baseline * 0.004;
      slope = (rand() - 0.5) * baseline * 0.0005;
    } else if (assetClass === "commodity") {
      baseline = 25 + (seed % 180);
      volatility = baseline * 0.018;
      slope = (rand() - 0.5) * baseline * 0.001;
    } else if (assetClass === "index") {
      baseline = 100 + (seed % 250);
      volatility = baseline * 0.012;
      slope = (rand() - 0.5) * baseline * 0.0009;
    } else {
      baseline = 20 + (seed % 800);
      volatility = baseline * 0.028;
      slope = (rand() - 0.45) * baseline * 0.0015;
    }

    const closes = buildSeries(seed, points, baseline, volatility, slope);
    const candles = closes.map((close, index) => {
      const prev = closes[index - 1] || close;
      const drift = close - prev;
      const open = Number((prev + drift * 0.22 + (rand() - 0.5) * volatility * 0.18).toFixed(4));
      const high = Number((Math.max(open, close) + Math.abs(drift) * 0.3 + rand() * volatility * 0.2).toFixed(4));
      const low = Number((Math.min(open, close) - Math.abs(drift) * 0.3 - rand() * volatility * 0.2).toFixed(4));
      const volume = Math.floor((assetClass === "currency" ? 6_000_000 : assetClass === "commodity" ? 12_000_000 : 18_000_000) + rand() * 120_000_000);
      return {
        index,
        open: Math.max(0.01, open),
        high: Math.max(0.01, high),
        low: Math.max(0.01, low),
        close: Math.max(0.01, close),
        volume,
      };
    });
    return compressCandles(candles, 420);
  }

  function compressCandles(candles, limit) {
    if (candles.length <= limit) return candles;
    const bucketSize = Math.ceil(candles.length / limit);
    const compressed = [];
    for (let i = 0; i < candles.length; i += bucketSize) {
      const bucket = candles.slice(i, i + bucketSize);
      if (!bucket.length) continue;
      compressed.push({
        index: compressed.length,
        open: bucket[0].open,
        high: Math.max(...bucket.map((item) => item.high)),
        low: Math.min(...bucket.map((item) => item.low)),
        close: bucket[bucket.length - 1].close,
        volume: bucket.reduce((sum, item) => sum + item.volume, 0),
      });
    }
    return compressed;
  }

  function closes(candles) {
    return candles.map((item) => item.close);
  }

  function highs(candles) {
    return candles.map((item) => item.high);
  }

  function lows(candles) {
    return candles.map((item) => item.low);
  }

  function volumes(candles) {
    return candles.map((item) => item.volume);
  }

  function sma(series, windowSize) {
    return series.map((_, index) => {
      if (index + 1 < windowSize) return null;
      let sum = 0;
      for (let i = index - windowSize + 1; i <= index; i += 1) sum += series[i];
      return Number((sum / windowSize).toFixed(4));
    });
  }

  function ema(series, windowSize) {
    const k = 2 / (windowSize + 1);
    const output = [];
    let prev = null;
    series.forEach((value, index) => {
      if (index + 1 < windowSize) {
        output.push(null);
        return;
      }
      if (prev === null) {
        let sum = 0;
        for (let i = 0; i < windowSize; i += 1) sum += series[i];
        prev = sum / windowSize;
      } else {
        prev = value * k + prev * (1 - k);
      }
      output.push(Number(prev.toFixed(4)));
    });
    return output;
  }

  function rsi(series, period = 14) {
    const output = [];
    let gains = 0;
    let losses = 0;
    for (let i = 1; i < series.length; i += 1) {
      const delta = series[i] - series[i - 1];
      if (i <= period) {
        if (delta >= 0) gains += delta;
        else losses += Math.abs(delta);
        output.push(null);
        continue;
      }
      const avgGain = gains / period;
      const avgLoss = losses / period;
      const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
      const next = 100 - 100 / (1 + rs);
      output.push(Number(next.toFixed(2)));
      if (delta >= 0) {
        gains = gains - gains / period + delta;
        losses = losses - losses / period;
      } else {
        gains = gains - gains / period;
        losses = losses - losses / period + Math.abs(delta);
      }
    }
    output.unshift(null);
    return output;
  }

  function macd(series, fast = 12, slow = 26, signal = 9) {
    const fastEma = ema(series, fast);
    const slowEma = ema(series, slow);
    const macdLine = series.map((_, i) => {
      if (fastEma[i] === null || slowEma[i] === null) return null;
      return Number((fastEma[i] - slowEma[i]).toFixed(4));
    });
    const signalLine = ema(macdLine.map((value) => value ?? 0), signal);
    const histogram = macdLine.map((value, i) => {
      if (value === null || signalLine[i] === null) return null;
      return Number((value - signalLine[i]).toFixed(4));
    });
    return { macdLine, signalLine, histogram };
  }

  function bollinger(series, windowSize = 20, multiplier = 2) {
    const mid = sma(series, windowSize);
    const upper = [];
    const lower = [];
    for (let i = 0; i < series.length; i += 1) {
      if (mid[i] === null) {
        upper.push(null);
        lower.push(null);
        continue;
      }
      const window = series.slice(i - windowSize + 1, i + 1);
      const mean = mid[i];
      const variance = window.reduce((sum, value) => sum + (value - mean) ** 2, 0) / window.length;
      const sd = Math.sqrt(variance);
      upper.push(Number((mean + sd * multiplier).toFixed(4)));
      lower.push(Number((mean - sd * multiplier).toFixed(4)));
    }
    return { mid, upper, lower };
  }

  function atr(candles, period = 14) {
    const values = [null];
    for (let i = 1; i < candles.length; i += 1) {
      const high = candles[i].high;
      const low = candles[i].low;
      const prevClose = candles[i - 1].close;
      const tr = Math.max(high - low, Math.abs(high - prevClose), Math.abs(low - prevClose));
      values.push(Number(tr.toFixed(4)));
    }
    return sma(values.map((v) => v ?? 0), period);
  }

  function vwap(candles) {
    let cumulativePV = 0;
    let cumulativeVolume = 0;
    return candles.map((item) => {
      const typical = (item.high + item.low + item.close) / 3;
      cumulativePV += typical * item.volume;
      cumulativeVolume += item.volume;
      return Number((cumulativePV / cumulativeVolume).toFixed(4));
    });
  }

  function obv(candles) {
    let current = 0;
    const values = [0];
    for (let i = 1; i < candles.length; i += 1) {
      if (candles[i].close > candles[i - 1].close) current += candles[i].volume;
      else if (candles[i].close < candles[i - 1].close) current -= candles[i].volume;
      values.push(current);
    }
    return values;
  }

  function stochastic(candles, period = 14) {
    const kValues = [];
    for (let i = 0; i < candles.length; i += 1) {
      if (i + 1 < period) {
        kValues.push(null);
        continue;
      }
      const window = candles.slice(i - period + 1, i + 1);
      const highest = Math.max(...window.map((item) => item.high));
      const lowest = Math.min(...window.map((item) => item.low));
      const current = candles[i].close;
      const k = highest === lowest ? 50 : ((current - lowest) / (highest - lowest)) * 100;
      kValues.push(Number(k.toFixed(2)));
    }
    return kValues;
  }

  function getSnapshot(symbol, range) {
    const instrument = getInstrument(symbol);
    const candles = buildCandles(symbol, range, instrument.assetClass);
    const close = closes(candles);
    const volume = volumes(candles);
    const rsiSeries = rsi(close);
    const macdSeries = macd(close);
    const bb = bollinger(close);
    const atrSeries = atr(candles);
    const vwapSeries = vwap(candles);
    const obvSeries = obv(candles);
    const stochSeries = stochastic(candles);
    const first = close[0];
    const last = close[close.length - 1];
    const change = ((last - first) / first) * 100;
    const beta = 0.7 + (hashString(symbol) % 90) / 100;
    const marketCap = instrument.assetClass === "equity" ? (50 + (hashString(symbol) % 2600)) * 1_000_000_000 : null;
    const moving20 = sma(close, Math.min(20, close.length));
    const moving50 = sma(close, Math.min(50, close.length));
    const moving200 = sma(close, Math.min(200, close.length));
    return {
      instrument,
      candles,
      close,
      volume,
      change,
      beta: Number(beta.toFixed(2)),
      marketCap,
      indicators: {
        sma20: moving20,
        sma50: moving50,
        sma200: moving200,
        ema21: ema(close, Math.min(21, close.length - 1 || 2)),
        ema200: ema(close, Math.min(200, close.length - 1 || 2)),
        bollinger: bb,
        rsi: rsiSeries,
        macd: macdSeries,
        atr: atrSeries,
        vwap: vwapSeries,
        obv: obvSeries,
        stochastic: stochSeries,
      },
    };
  }

  function topFields() {
    const counts = sectors.map((sector) => ({
      sector,
      count: equities.filter((item) => item.sector === sector).length,
      tickers: equities.filter((item) => item.sector === sector).slice(0, 5).map((item) => item.symbol),
    }));
    return counts.sort((a, b) => b.count - a.count).slice(0, 10);
  }

  function allAssets() {
    return {
      equities: [...equities],
      currencies: [...currencies],
      commodities: [...commodities],
    };
  }

  function compareCandidates(symbol) {
    const instrument = getInstrument(symbol);
    const peerSymbols = equities
      .filter((item) => item.sector === instrument.sector && item.symbol !== symbol)
      .slice(0, 3)
      .map((item) => item.symbol);
    return ["SPY", "QQQ", "DIA", ...peerSymbols];
  }

  window.NostrixMarketCore = {
    sectors,
    equities,
    currencies,
    commodities,
    hashString,
    seededRandom,
    clamp,
    formatMoney,
    formatCompact,
    formatPercent,
    rangePoints,
    assetClassFor,
    getInstrument,
    buildCandles,
    getSnapshot,
    topFields,
    allAssets,
    compareCandidates,
    closes,
    highs,
    lows,
    volumes,
    sma,
    ema,
    rsi,
    macd,
    bollinger,
    atr,
    vwap,
    obv,
    stochastic,
  };
})();
