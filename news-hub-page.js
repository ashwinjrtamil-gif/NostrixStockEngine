(() => {
  const core = window.NostrixMarketCore;
  const live = window.NostrixLiveMarket;
  const shell = window.NostrixShell;

  const agencyMap = {
    Technology: ["FTC", "DOJ", "FCC", "SEC"],
    Healthcare: ["FDA", "CMS", "HHS", "SEC"],
    Financials: ["SEC", "Fed", "OCC", "CFPB"],
    Consumer: ["FTC", "CPSC", "SEC", "DOJ"],
    Industrials: ["FAA", "EPA", "DOT", "SEC"],
    Energy: ["DOE", "EPA", "FERC", "SEC"],
    Communication: ["FCC", "FTC", "SEC", "DOJ"],
    Materials: ["EPA", "OSHA", "SEC", "DOT"],
    Utilities: ["FERC", "EPA", "DOE", "SEC"],
    "Real Estate": ["SEC", "HUD", "EPA", "Fed"],
  };

  const headlineTemplates = [
    "{name} {verb} {direction} on {topic} {context}",
    "Analysts {action} {name} after {trigger}",
    "{name} {event} {metric} in {timeframe}",
    "Institutional {flow} detected at {name} ahead of {catalyst}",
    "{name} faces {pressure} from {source} over {issue}",
    "{name} {move} {target} as {reason}",
    "Market {reaction} to {name} {development}",
    "{name} {signal} {outlook} for {sector} sector",
  ];

  const verbBank = [
    { verb: "surges", direction: "breakout", flow: "buys", pressure: "scrutiny", move: "raises", signal: "flashes" },
    { verb: "slides", direction: "sell-off", flow: "selling", pressure: "headwinds", move: "lowers", signal: "signals" },
    { verb: "rallies", direction: "momentum", flow: "accumulation", pressure: "pressure", move: "targets", signal: "confirms" },
    { verb: "dips", direction: "weakness", flow: "rotation", pressure: "uncertainty", move: "acquires", signal: "warns" },
    { verb: "holds", direction: "support", flow: "positioning", pressure: "overhang", move: "invests", signal: "outlines" },
  ];

  const contextMap = {
    Technology: ["AI capex cycle", "semiconductor demand", "cloud migration", "regulatory framework", "patent portfolio"],
    Healthcare: ["drug pipeline", "FDA approval path", "reimbursement changes", "clinical trial data", "patent cliff"],
    Financials: ["rate environment", "capital requirements", "M&A cycle", "consumer credit", "investment banking"],
    Consumer: ["consumer spending", "inflation impact", "supply chain", "brand loyalty", "e-commerce shift"],
    Industrials: ["infrastructure spend", "defense budget", "reshoring trend", "transport demand", "factory utilization"],
    Energy: ["crude prices", "renewable transition", "geopolitical risk", "production quotas", "refining margins"],
    Communication: ["subscription growth", "ad market", "content spend", "spectrum auctions", "streaming competition"],
    Materials: ["commodity cycle", "china demand", "environmental regs", "infrastructure bill", "input costs"],
    Utilities: ["grid reliability", "rate cases", "renewable mandate", "natural gas demand", "nuclear policy"],
    "Real Estate": ["interest rates", "occupancy trends", "cap rate compression", "development pipeline", "REIT valuations"],
  };

  const state = {
    search: "",
    sectorFilter: "all",
    sentimentFilter: "all",
    sourceFilter: "all",
    articles: [],
    loadToken: 0,
  };

  const el = {
    nhSearch: document.getElementById("nhSearch"),
    nhSearchBtn: document.getElementById("nhSearchBtn"),
    nhSectorFilter: document.getElementById("nhSectorFilter"),
    nhSentimentFilter: document.getElementById("nhSentimentFilter"),
    nhSourceFilter: document.getElementById("nhSourceFilter"),
    nhTopics: document.getElementById("nhTopics"),
    nhActiveTickers: document.getElementById("nhActiveTickers"),
    nhFeed: document.getElementById("nhFeed"),
    nhResultCount: document.getElementById("nhResultCount"),
  };

  function escapeHtml(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function seededRandom(seed) {
    let state2 = seed >>> 0;
    return () => {
      state2 = Math.imul(1664525, state2) + 1013904223;
      return ((state2 >>> 0) % 1000000) / 1000000;
    };
  }

  function pick(templates, rand) {
    return templates[Math.floor(rand() * templates.length)];
  }

  function buildArticle(ticker, index) {
    const instrument = core.getInstrument(ticker);
    const sector = instrument.sector || "Technology";
    const name = instrument.name;
    const seed = core.hashString(`${ticker}-nh-${index}`);
    const rand = seededRandom(seed);
    const vb = pick(verbBank, rand);
    const context = pick(contextMap[sector] || contextMap.Technology, rand);
    const template = pick(headlineTemplates, rand);
    const headline = template
      .replace("{name}", name)
      .replace("{verb}", vb.verb)
      .replace("{direction}", vb.direction)
      .replace("{action}", vb.verb)
      .replace("{event}", vb.move)
      .replace("{flow}", vb.flow)
      .replace("{pressure}", vb.pressure)
      .replace("{move}", vb.move)
      .replace("{signal}", vb.signal)
      .replace("{reaction}", vb.direction)
      .replace("{topic}", context)
      .replace("{trigger}", context)
      .replace("{metric}", "guidance")
      .replace("{timeframe}", `Q${(index % 4) + 1}`)
      .replace("{catalyst}", "earnings")
      .replace("{source}", agencyMap[sector]?.[index % 4] || "SEC")
      .replace("{issue}", context)
      .replace("{target}", "estimates")
      .replace("{reason}", context)
      .replace("{development}", context)
      .replace("{outlook}", vb.direction)
      .replace("{sector}", sector);
    const sentiment = vb.verb === "surges" || vb.verb === "rallies" || vb.verb === "holds" ? "positive"
      : vb.verb === "slides" || vb.verb === "dips" ? "negative" : "neutral";
    const sources = ["Bloomberg", "Reuters", "FT", "WSJ", "The Information"];
    const source = sources[Math.floor(rand() * sources.length)];
    const body = `${name} (${ticker}) ${vb.verb} as ${context} drives market attention. ${source} reports that analysts are watching ${ticker} closely for ${sector.toLowerCase()} sector positioning. Institutional ${vb.flow} activity suggests ${sentiment === "positive" ? "conviction" : "caution"} around current valuation levels.`;
    const agencies = agencyMap[sector] || agencyMap.Technology;
    return {
      headline, source, age: `${Math.floor(rand() * 23 + 1)}h`, sentiment, influence: Math.round(50 + rand() * 48),
      body, ticker, sector, agency: agencies[Math.floor(rand() * agencies.length)],
    };
  }

  function generateFeed() {
    const allTickers = core.equities.map((e) => e.symbol);
    const tickers = state.search
      ? allTickers.filter((t) => t.includes(state.search.toUpperCase()) || core.getInstrument(t).name.toUpperCase().includes(state.search.toUpperCase()))
      : allTickers;
    const articles = [];
    for (let i = 0; i < 120; i += 1) {
      const t = tickers[i % tickers.length];
      if (!t) continue;
      articles.push(buildArticle(t, i));
    }
    return articles;
  }

  function filterArticles(articles) {
    return articles.filter((a) => {
      if (state.sectorFilter !== "all" && a.sector !== state.sectorFilter) return false;
      if (state.sentimentFilter !== "all" && a.sentiment !== state.sentimentFilter) return false;
      if (state.sourceFilter !== "all" && a.source !== state.sourceFilter) return false;
      return true;
    });
  }

  function renderSectors() {
    const sectors = ["all", ...core.sectors];
    el.nhSectorFilter.innerHTML = sectors.map((s) =>
      `<option value="${s}">${s === "all" ? "All sectors" : s}</option>`
    ).join("");
    el.nhSectorFilter.value = state.sectorFilter;
  }

  function renderTopics() {
    const topics = [
      "Earnings season", "Fed policy", "AI & semis", "M&A wave",
      "Commodity rally", "Energy transition", "Crypto", "IPO pipeline",
      "China trade", "Defense spending",
    ];
    el.nhTopics.innerHTML = topics.map((t) =>
      `<button class="nh-topic-btn" data-topic="${t}">${t}</button>`
    ).join("");
    el.nhTopics.querySelectorAll("[data-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.search = btn.dataset.topic;
        el.nhSearch.value = state.search;
        renderFeed();
      });
    });
  }

  function renderActiveTickers() {
    const tickers = core.equities.sort((a, b) => {
      const seedA = core.hashString(`${a.symbol}-act`);
      const seedB = core.hashString(`${b.symbol}-act`);
      return seededRandom(seedB)() - seededRandom(seedA)();
    }).slice(0, 20);
    el.nhActiveTickers.innerHTML = tickers.map((t) =>
      `<button class="nh-ticker-btn" data-ticker="${t.symbol}">
        <strong>${t.symbol}</strong>
        <span>${t.sector}</span>
      </button>`
    ).join("");
    el.nhActiveTickers.querySelectorAll("[data-ticker]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.search = btn.dataset.ticker;
        el.nhSearch.value = state.search;
        renderFeed();
      });
    });
  }

  function renderFeed() {
    const all = generateFeed();
    state.articles = filterArticles(all);
    el.nhResultCount.textContent = `${state.articles.length} articles`;
    el.nhFeed.innerHTML = state.articles.map((a) => {
      const scoreBar = a.sentiment === "positive" ? "var(--chart-primary)"
        : a.sentiment === "negative" ? "var(--danger)" : "var(--chart-benchmark)";
      return `<article class="nh-article" data-ticker="${a.ticker}">
        <div class="nh-article-bar" style="background:${scoreBar}"></div>
        <div class="nh-article-body">
          <div class="news-meta">
            <span class="tag">${a.source}</span>
            <span class="tag">${a.age}</span>
            <span class="tag sentiment ${a.sentiment}-bg">${a.sentiment}</span>
            <span class="tag">Impact ${a.influence}</span>
            <span class="tag">${a.ticker}</span>
            <span class="tag">${a.sector}</span>
          </div>
          <h3>${escapeHtml(a.headline)}</h3>
          <p>${escapeHtml(a.body)}</p>
          <div class="nh-article-footer">
            <span class="mini-indicator">Agency: ${a.agency.name || a.agency}</span>
          </div>
        </div>
      </article>`;
    }).join("");
    el.nhFeed.querySelectorAll("[data-ticker]").forEach((article) => {
      article.addEventListener("click", () => {
        window.open(`./fundamentals.html?symbol=${article.dataset.ticker}`, "_blank");
      });
    });
  }

  function renderFeedDebounced() {
    renderFeed();
  }

  function bind() {
    el.nhSearchBtn.addEventListener("click", () => {
      state.search = el.nhSearch.value.trim();
      renderFeed();
    });
    el.nhSearch.addEventListener("keydown", (e) => {
      if (e.key === "Enter") el.nhSearchBtn.click();
    });
    el.nhSectorFilter.addEventListener("change", () => {
      state.sectorFilter = el.nhSectorFilter.value;
      renderFeed();
    });
    el.nhSentimentFilter.addEventListener("change", () => {
      state.sentimentFilter = el.nhSentimentFilter.value;
      renderFeed();
    });
    el.nhSourceFilter.addEventListener("change", () => {
      state.sourceFilter = el.nhSourceFilter.value;
      renderFeed();
    });
  }

  shell.bindThemeSwitcher();
  shell.highlightNav();
  shell.bindThemeCycle();
  renderSectors();
  renderTopics();
  renderActiveTickers();
  bind();
  renderFeed();
})();
