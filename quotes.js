const { fetchMarketQuote, json, getQueryParams } = require("./_utils");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  const query = getQueryParams(req);
  const symbols = String(query.symbols || "")
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .slice(0, 30);
  const quotes = await Promise.all(
    symbols.map(async (symbol) => {
      try { return await fetchMarketQuote(symbol); }
      catch (e) { return { symbol, error: e.message }; }
    }),
  );
  json(res, 200, { quotes });
};
