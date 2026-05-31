const { yahooSymbol, fetchMarketQuote, fetchMarketHistory, fetchYahooSearchData, json, getQueryParams } = require("./_utils");

const BROWSER_HOST_ALLOWLIST = new Set([
  "finance.yahoo.com", "www.finance.yahoo.com",
  "query1.finance.yahoo.com", "query2.finance.yahoo.com",
  "www.sec.gov", "sec.gov",
  "www.alphavantage.co", "alphavantage.co",
  "www.stooq.com", "stooq.com",
  "www.marketwatch.com", "marketwatch.com",
  "www.investing.com", "investing.com",
]);

function isLikelyUrl(value) {
  return /^https?:\/\//i.test(value) || /^www\./i.test(value) || /^[a-z0-9.-]+\.[a-z]{2,}(?:\/|$)/i.test(value);
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ").replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, "\n").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+\n/g, "\n").replace(/\n\s+/g, "\n")
    .replace(/[ \t]{2,}/g, " ").trim();
}

function extractTagText(html, tagName) {
  const match = html.match(new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\/${tagName}>`, "i"));
  return match ? stripHtml(match[1]).trim() : "";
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
    if (href.startsWith("javascript:") || href.startsWith("#")) continue;
    try { links.push({ label: stripHtml(match[2]).replace(/\s+/g, " ").trim() || href, url: new URL(href, baseUrl).href }); } catch { continue; }
  }
  return links;
}

function buildReaderSections(html, limit = 6) {
  const sections = [];
  const regex = /<(h[1-3]|p|li)[^>]*>([\s\S]*?)<\/\1>/gi;
  let match;
  while ((match = regex.exec(html)) && sections.length < limit) {
    const text = stripHtml(match[2]).replace(/\s+/g, " ").trim();
    if (text) sections.push({ heading: match[1].toUpperCase(), text: text.slice(0, 420) });
  }
  return sections;
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  const query = getQueryParams(req);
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
      type: "quote", target: symbol,
      title: quote?.longName || symbol,
      url: `https://finance.yahoo.com/quote/${encodeURIComponent(yahooSymbol(symbol) || symbol)}`,
      summary: `Live market snapshot for ${quote?.longName || symbol} from the market data proxy.`,
      quote,
      history: history ? { source: history.yahooSymbol ? "yahoo" : "stooq", range: "1Y", points: history.rows.length } : null,
      sections: [
        { heading: "Market State", text: `${quote?.marketState || "n/a"} on ${quote?.exchangeName || "unknown exchange"}.` },
        { heading: "What to inspect next", text: "Open the chart page for candle detail, the terminal for commands, or the paper-trading page for simulated fills." },
      ],
      links: [
        { label: "Open chart", url: `./chart.html?symbol=${encodeURIComponent(symbol)}` },
        { label: "Open terminal", url: "./terminal.html" },
        { label: "Open paper trade", url: "./paper.html" },
      ],
      searchResults: searchData ? { quotes: (searchData.quotes || []).slice(0, 6), news: (searchData.news || []).slice(0, 6) } : null,
    });
  }

  if (!isLikelyUrl(target)) {
    const searchData = await fetchYahooSearchData(target).catch(() => null);
    return json(res, 200, {
      type: "search", target,
      title: `Search results for "${target}"`,
      url: `https://finance.yahoo.com/lookup?s=${encodeURIComponent(target)}`,
      summary: `Yahoo Finance search results for ${target}.`,
      quote: null, history: null,
      sections: [{ heading: "Results", text: `${searchData?.quotes?.length || 0} quote matches and ${searchData?.news?.length || 0} news items found.` }],
      links: [{ label: "Open chart", url: "./chart.html" }, { label: "Open terminal", url: "./terminal.html" }],
      searchResults: searchData ? { quotes: (searchData.quotes || []).slice(0, 10), news: (searchData.news || []).slice(0, 10) } : null,
    });
  }

  try {
    const normalizedUrl = target.startsWith("http") ? target : `https://${target}`;
    const urlObj = new URL(normalizedUrl);
    if (!BROWSER_HOST_ALLOWLIST.has(urlObj.hostname)) {
      return json(res, 400, { error: `Host not allowed: ${urlObj.hostname}` });
    }
    const response = await fetch(urlObj.href, {
      headers: { "user-agent": "Mozilla/5.0", accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8" },
    });
    if (!response.ok) return json(res, 502, { error: `Fetch failed: ${response.status}` });
    const html = await response.text();
    const title = extractTagText(html, "title") || urlObj.hostname;
    const description = extractMeta(html, "description") || extractMeta(html, "og:description") || "";
    json(res, 200, {
      type: "page", target,
      title, url: urlObj.href,
      summary: description || sections?.[0]?.text || `Reader preview for ${urlObj.hostname}.`,
      quote: null, history: null,
      sections: buildReaderSections(html),
      links: extractLinks(html, urlObj.href),
      searchResults: null,
    });
  } catch (e) {
    json(res, 502, { error: e.message });
  }
};
