const { json, getQueryParams } = require("./_utils");

const CACHE = new Map();

async function fetchWorldBankGrowth(countryCodes) {
  const codes = [...new Set(countryCodes.map((c) => String(c || "").trim().toUpperCase()).filter(Boolean))];
  if (!codes.length) return new Map();
  const url = `https://api.worldbank.org/v2/country/${codes.join(";")}/indicator/NY.GDP.MKTP.KD.ZG?format=json&per_page=2000`;
  const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0", accept: "application/json,text/plain,*/*" } });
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
      latest.set(country, { country, countryName: row?.country?.value || country, year, growth: Number(value) });
    }
  }
  return latest;
}

const WORLD_REGION_SPECS = [
  { id: "north-america", name: "North America", countries: ["US", "CA", "MX"], lon: -102, lat: 41, fallbackGrowth: 2.1, routeRisk: 58, routeLabel: "Panama / Pacific logistics", conflict: "Tariff resets, reshoring, and election-cycle policy shifts", trade: "Semis, autos, industrial supply chains", sectors: ["Technology", "Industrials", "Financials", "Consumer"], routes: ["Panama Canal", "Pacific lanes"] },
  { id: "europe", name: "Europe", countries: ["GB", "DE", "FR", "IT", "ES", "NL", "PL"], lon: 12, lat: 52, fallbackGrowth: 1.0, routeRisk: 69, routeLabel: "Black Sea / Baltic / energy routes", conflict: "Ukraine spillover, sanctions, and energy resilience", trade: "Energy, autos, capital goods, defense", sectors: ["Energy", "Industrials", "Financials", "Consumer", "Materials"], routes: ["Black Sea", "Baltic", "North Sea"] },
  { id: "east-asia", name: "East Asia", countries: ["CN", "JP", "KR", "TW", "SG"], lon: 118, lat: 31, fallbackGrowth: 3.7, routeRisk: 84, routeLabel: "Taiwan Strait / South China Sea", conflict: "Chip supply concentration and trade controls", trade: "Semiconductors, electronics, shipping", sectors: ["Technology", "Communication", "Industrials", "Consumer"], routes: ["Taiwan Strait", "South China Sea", "Malacca"] },
  { id: "south-asia", name: "South Asia", countries: ["IN", "PK", "BD"], lon: 78, lat: 22, fallbackGrowth: 5.3, routeRisk: 63, routeLabel: "Indian Ocean trade corridor", conflict: "Inflation sensitivity and commodity import exposure", trade: "Energy, shipping, software, textiles", sectors: ["Technology", "Energy", "Consumer", "Industrials"], routes: ["Arabian Sea", "Indian Ocean"] },
  { id: "middle-east", name: "Middle East", countries: ["SA", "AE", "IL", "EG"], lon: 43, lat: 25, fallbackGrowth: 3.2, routeRisk: 92, routeLabel: "Red Sea / Hormuz", conflict: "War premium, shipping reroutes, oil sensitivity", trade: "Energy, defense, logistics, fertilizer", sectors: ["Energy", "Industrials", "Financials", "Materials"], routes: ["Red Sea", "Strait of Hormuz", "Suez Canal"] },
  { id: "russia-europe", name: "Russia / Eastern Europe", countries: ["RU", "UA", "RO", "CZ"], lon: 38, lat: 52, fallbackGrowth: 1.2, routeRisk: 88, routeLabel: "Black Sea / pipeline / grain routes", conflict: "War, sanctions, and commodity supply shocks", trade: "Grains, energy, fertilizer, metals", sectors: ["Energy", "Materials", "Industrials", "Consumer"], routes: ["Black Sea", "Pipeline corridors"] },
  { id: "latin-america", name: "Latin America", countries: ["BR", "MX", "AR", "CL", "CO"], lon: -63, lat: -14, fallbackGrowth: 2.3, routeRisk: 52, routeLabel: "Panama / Atlantic trade lanes", conflict: "Commodity cycles and fiscal volatility", trade: "Agriculture, mining, energy, consumer", sectors: ["Materials", "Energy", "Consumer", "Financials"], routes: ["Panama Canal", "Atlantic lanes"] },
  { id: "africa", name: "Africa", countries: ["ZA", "NG", "EG", "KE"], lon: 22, lat: 4, fallbackGrowth: 3.1, routeRisk: 61, routeLabel: "Suez / Gulf / mineral corridor", conflict: "Route fragility, project finance, and commodity supply", trade: "Metals, energy, food, logistics", sectors: ["Materials", "Energy", "Industrials", "Financials"], routes: ["Suez Canal", "Red Sea", "Indian Ocean"] },
];

const WORLD_EVENT_SPECS = [
  { id: "ukraine", zone: "russia-europe", title: "Ukraine war and Black Sea spillover", type: "War zone", risk: 88, impact: "Energy, grains, industrial inputs, European defense", affectedSectors: ["Energy", "Materials", "Industrials", "Financials"] },
  { id: "red-sea", zone: "middle-east", title: "Red Sea shipping disruption", type: "Route risk", risk: 94, impact: "Consumer imports, industrial components, energy freight", affectedSectors: ["Consumer", "Industrials", "Energy", "Materials"] },
  { id: "taiwan-strait", zone: "east-asia", title: "Taiwan Strait semiconductor exposure", type: "War risk", risk: 96, impact: "Semiconductors, phones, cloud hardware, autos", affectedSectors: ["Technology", "Communication", "Consumer", "Industrials"] },
  { id: "us-china-trade", zone: "east-asia", title: "US-China trade controls and export limits", type: "Trade dispute", risk: 82, impact: "AI hardware, semis, industrial tooling, rare earths", affectedSectors: ["Technology", "Industrials", "Materials", "Consumer"] },
  { id: "hormuz", zone: "middle-east", title: "Strait of Hormuz energy risk", type: "Route risk", risk: 90, impact: "Oil, shipping, chemicals, inflation-sensitive stocks", affectedSectors: ["Energy", "Materials", "Financials", "Consumer"] },
  { id: "panama", zone: "north-america", title: "Panama Canal congestion and drought risk", type: "Route risk", risk: 67, impact: "Retail, autos, freight, agriculture exports", affectedSectors: ["Consumer", "Industrials", "Materials"] },
];

function weightedAverage(values) {
  const f = values.filter((v) => Number.isFinite(v));
  return f.length ? f.reduce((s, v) => s + v, 0) / f.length : null;
}

function regionFromGrowth(region, growthMap) {
  const countryRows = region.countries.map((code) => growthMap.get(code)).filter(Boolean).sort((a, b) => b.year - a.year);
  const growth = weightedAverage(countryRows.map((r) => r.growth)) ?? region.fallbackGrowth ?? null;
  const latestYear = countryRows.length ? Math.max(...countryRows.map((r) => r.year)) : null;
  const tone = growth === null ? "neutral" : growth >= 3 ? "positive" : growth <= 0 ? "negative" : "neutral";
  return { ...region, gdpGrowth: growth === null ? null : Number(growth.toFixed(1)), latestYear, tone, countryRows };
}

async function buildWorldMapData() {
  const cacheKey = "world:data";
  const cached = CACHE.get(cacheKey);
  const now = Date.now();
  if (cached && now - cached.at < 6 * 60 * 60 * 1000) return cached.data;
  let growthMap = new Map();
  try { growthMap = await fetchWorldBankGrowth(WORLD_REGION_SPECS.flatMap((r) => r.countries)); } catch { growthMap = new Map(); }
  const regions = WORLD_REGION_SPECS.map((r) => regionFromGrowth(r, growthMap));
  const events = WORLD_EVENT_SPECS.map((e) => { const z = regions.find((r) => r.id === e.zone); return { ...e, zoneName: z ? z.name : e.zone, routeRisk: z ? z.routeRisk : e.risk }; });
  const routes = [
    { id: "suez", label: "Asia to Europe via Suez", from: "east-asia", to: "europe", risk: 92, sectors: ["Consumer", "Industrials", "Energy", "Materials"], description: "Anything moving from Asian factories to Europe is exposed to rerouting and insurance spikes." },
    { id: "panama", label: "Asia to North America via Panama", from: "east-asia", to: "north-america", risk: 67, sectors: ["Consumer", "Industrials", "Materials"], description: "Retail inventory, autos, and agriculture shipments feel the congestion first." },
    { id: "black-sea", label: "Black Sea grain and energy corridor", from: "russia-europe", to: "middle-east", risk: 84, sectors: ["Energy", "Materials", "Consumer"], description: "Grains, fertilizer, and energy freight flow through a volatile corridor." },
    { id: "malacca", label: "Malacca and South China Sea shipping lane", from: "east-asia", to: "south-asia", risk: 78, sectors: ["Technology", "Consumer", "Industrials"], description: "Electronics, semis, and consumer goods routes depend on this lane staying open." },
  ];
  const data = { updatedAt: new Date().toISOString(), regions, routes, events, summary: { hotZones: events.sort((a, b) => b.routeRisk - a.routeRisk).slice(0, 3).map((e) => e.title), latestYears: regions.map((r) => r.latestYear).filter(Boolean) } };
  CACHE.set(cacheKey, { at: now, data });
  return data;
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  try { const data = await buildWorldMapData(); json(res, 200, data); }
  catch (e) { json(res, 500, { error: e.message }); }
};
