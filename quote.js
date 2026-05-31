const { fetchMarketQuote, json, getQueryParams } = require("./_utils");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  const query = getQueryParams(req);
  const symbol = String(query.symbol || "").trim().toUpperCase();
  if (!symbol) return json(res, 400, { error: "symbol is required" });
  try {
    const quote = await fetchMarketQuote(symbol);
    json(res, 200, quote);
  } catch (e) {
    json(res, 502, { symbol, error: e.message });
  }
};
