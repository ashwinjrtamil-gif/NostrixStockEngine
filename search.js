const { fetchYahooSearchData, json, getQueryParams } = require("./_utils");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  const query = getQueryParams(req);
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
      quoteType: item.quoteType, marketState: item.marketState, score: item.score,
    })),
    news: (data?.news || []).slice(0, 8).map((item) => ({
      title: item.title, publisher: item.publisher, link: item.link,
      providerPublishTime: item.providerPublishTime, type: item.type,
    })),
  });
};
