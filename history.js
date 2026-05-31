const { RANGES, sliceByRange, compressRows, fetchMarketHistory, json, getQueryParams } = require("./_utils");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  const query = getQueryParams(req);
  const symbol = String(query.symbol || "").trim().toUpperCase();
  const range = String(query.range || "10Y").toUpperCase();
  if (!symbol) return json(res, 400, { error: "symbol is required" });
  try {
    const history = await fetchMarketHistory(symbol, range);
    let rows = sliceByRange(history.rows, range);
    if (range === "10Y") rows = rows.slice(-RANGES["10Y"]);
    if (range === "FULL") rows = history.rows;
    rows = compressRows(rows, range === "10Y" ? 420 : range === "5Y" ? 360 : range === "3Y" ? 280 : 180);
    json(res, 200, {
      symbol, assetClass: history.assetClass,
      source: history.yahooSymbol ? "yahoo" : "stooq",
      yahooSymbol: history.yahooSymbol || null,
      stooqSymbol: history.stooqSymbol || null,
      candles: rows, range,
    });
  } catch (e) {
    json(res, 502, { symbol, error: e.message });
  }
};
