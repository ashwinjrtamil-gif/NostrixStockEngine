(() => {
  const core = window.NostrixMarketCore;
  const live = window.NostrixLiveMarket;
  const shell = window.NostrixShell;

  const WORLD_VIEWBOX = { x: 0, y: 0, width: 1200, height: 620 };

  const state = {
    query: "",
    data: null,
    selectedRegionId: null,
    viewBox: { ...WORLD_VIEWBOX },
    theme: shell.initTheme("midnight"),
  };

  const el = {
    worldSearch: document.getElementById("worldSearch"),
    worldTheme: document.getElementById("worldTheme"),
    worldZoomIn: document.getElementById("worldZoomIn"),
    worldZoomOut: document.getElementById("worldZoomOut"),
    worldReset: document.getElementById("worldReset"),
    worldMap: document.getElementById("worldMap"),
    worldFocusTitle: document.getElementById("worldFocusTitle"),
    worldFocusMetrics: document.getElementById("worldFocusMetrics"),
    worldRegionSummary: document.getElementById("worldRegionSummary"),
    worldEventList: document.getElementById("worldEventList"),
    worldExposureList: document.getElementById("worldExposureList"),
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function metric(label, value) {
    return `
      <div class="metric">
        <span>${escapeHtml(label)}</span>
        <strong>${value}</strong>
      </div>
    `;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function worldAspect() {
    return WORLD_VIEWBOX.width / WORLD_VIEWBOX.height;
  }

  function project(lon, lat) {
    const x = ((lon + 180) / 360) * WORLD_VIEWBOX.width;
    const y = ((90 - lat) / 180) * WORLD_VIEWBOX.height;
    return { x, y };
  }

  function setViewBox(nextViewBox) {
    const ratio = worldAspect();
    const width = clamp(nextViewBox.width, 180, WORLD_VIEWBOX.width);
    const height = width / ratio;
    const x = clamp(nextViewBox.x, WORLD_VIEWBOX.x, WORLD_VIEWBOX.width - width);
    const y = clamp(nextViewBox.y, WORLD_VIEWBOX.y, WORLD_VIEWBOX.height - height);
    state.viewBox = { x, y, width, height };
  }

  function resetMap(keepSelection = false) {
    state.viewBox = { ...WORLD_VIEWBOX };
    if (!keepSelection) state.selectedRegionId = null;
  }

  function zoomToRegion(region, scale = 0.28) {
    if (!region) {
      resetMap(false);
      return;
    }
    state.selectedRegionId = region.id;
    const width = Math.max(220, WORLD_VIEWBOX.width * scale);
    const height = width / worldAspect();
    const center = project(region.lon, region.lat);
    setViewBox({
      x: center.x - width / 2,
      y: center.y - height / 2,
      width,
      height,
    });
  }

  function zoomBy(factor) {
    const centerX = state.viewBox.x + state.viewBox.width / 2;
    const centerY = state.viewBox.y + state.viewBox.height / 2;
    const width = state.viewBox.width * factor;
    const height = width / worldAspect();
    setViewBox({
      x: centerX - width / 2,
      y: centerY - height / 2,
      width,
      height,
    });
  }

  function growthTone(growth) {
    if (growth === null || growth === undefined) return "neutral";
    if (growth >= 4) return "positive";
    if (growth < 0) return "negative";
    return "neutral";
  }

  function severityTone(risk) {
    if (risk >= 85) return "negative";
    if (risk >= 65) return "neutral";
    return "positive";
  }

  function matched(region) {
    const q = state.query.toLowerCase();
    if (!q) return true;
    const ticker = core.getInstrument(state.query.toUpperCase());
    const sector = ticker && ticker.symbol === state.query.toUpperCase() ? ticker.sector : null;
    const combined = [
      region.name,
      region.conflict,
      region.trade,
      region.routeLabel,
      ...(region.sectors || []),
      ...(region.routes || []),
    ]
      .join(" ")
      .toLowerCase();
    if (combined.includes(q)) return true;
    if (sector && (region.sectors || []).includes(sector)) return true;
    return false;
  }

  function sectorTickers(sectors) {
    return core.equities
      .filter((item) => sectors.includes(item.sector))
      .slice(0, 10)
      .map((item) => item.symbol);
  }

  function getSelectedRegion() {
    if (!state.selectedRegionId) return null;
    return (state.data?.regions || []).find((region) => region.id === state.selectedRegionId) || null;
  }

  function renderWorldMap() {
    const svg = el.worldMap;
    const regions = (state.data?.regions || []).filter(matched);
    const routes = state.data?.routes || [];
    const events = state.data?.events || [];
    const activeRegion = getSelectedRegion();
    const regionMap = new Map((state.data?.regions || []).map((region) => [region.id, region]));

    svg.setAttribute("viewBox", `${state.viewBox.x.toFixed(1)} ${state.viewBox.y.toFixed(1)} ${state.viewBox.width.toFixed(1)} ${state.viewBox.height.toFixed(1)}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("aria-label", activeRegion ? `World risk map focused on ${activeRegion.name}` : "World risk map overview");

    const graticules = [];
    for (let lon = -180; lon <= 180; lon += 30) {
      const x = ((lon + 180) / 360) * WORLD_VIEWBOX.width;
      graticules.push(`<line x1="${x}" y1="0" x2="${x}" y2="${WORLD_VIEWBOX.height}" stroke="rgba(199,214,255,0.08)" />`);
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      const y = ((90 - lat) / 180) * WORLD_VIEWBOX.height;
      graticules.push(`<line x1="0" y1="${y}" x2="${WORLD_VIEWBOX.width}" y2="${y}" stroke="rgba(199,214,255,0.08)" />`);
    }

    const landmasses = [
      "M 74 146 C 96 122, 122 110, 154 118 C 176 124, 188 141, 196 162 C 204 185, 210 198, 229 206 C 244 212, 244 231, 229 241 C 215 250, 209 268, 195 282 C 184 294, 167 295, 151 286 C 137 279, 124 272, 112 270 C 96 267, 84 258, 74 242 C 61 220, 52 193, 56 173 C 60 160, 66 153, 74 146 Z",
      "M 171 287 C 189 290, 201 303, 206 322 C 211 341, 207 358, 195 377 C 185 393, 182 414, 176 432 C 170 451, 156 466, 143 464 C 130 462, 126 444, 129 426 C 133 402, 135 384, 134 362 C 133 338, 138 321, 150 307 C 156 299, 162 291, 171 287 Z",
      "M 360 124 C 392 104, 448 100, 511 112 C 560 121, 616 118, 673 108 C 719 100, 777 101, 827 120 C 871 136, 899 162, 908 187 C 916 214, 894 230, 869 227 C 842 224, 821 236, 791 244 C 756 254, 723 250, 702 234 C 683 220, 660 221, 631 233 C 604 245, 575 259, 543 258 C 505 256, 472 242, 448 227 C 427 214, 404 206, 380 205 C 353 204, 322 190, 313 169 C 304 149, 320 135, 360 124 Z",
      "M 516 238 C 543 240, 563 254, 579 276 C 592 295, 596 319, 590 344 C 584 371, 566 390, 545 392 C 523 394, 506 380, 497 355 C 486 328, 482 305, 488 282 C 493 261, 502 243, 516 238 Z",
      "M 938 349 C 958 345, 979 350, 997 364 C 1016 379, 1027 398, 1028 418 C 1029 438, 1018 453, 997 457 C 972 462, 949 454, 936 437 C 923 420, 919 401, 923 381 C 926 367, 931 354, 938 349 Z",
      "M 18 580 C 130 566, 260 559, 392 560 C 548 562, 710 566, 866 568 C 1006 569, 1100 574, 1184 581 L 1184 620 L 18 620 Z",
    ];

    const routePaths = routes
      .map((route) => {
        const from = regionMap.get(route.from);
        const to = regionMap.get(route.to);
        if (!from || !to) return "";
        const start = project(from.lon, from.lat);
        const end = project(to.lon, to.lat);
        const midX = (start.x + end.x) / 2;
        const midY = (start.y + end.y) / 2 - 60;
        return `
          <path
            d="M ${start.x.toFixed(1)} ${start.y.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}"
            fill="none"
            stroke="rgba(110,168,255,0.34)"
            stroke-width="${route.risk > 85 ? 4 : 2.5}"
            stroke-dasharray="${route.risk > 80 ? "10 8" : "0"}"
          />
        `;
      })
      .join("");

    const eventMarkers = events
      .filter((event) => matched(regionMap.get(event.zone) || {}))
      .map((event) => {
        const region = regionMap.get(event.zone);
        if (!region) return "";
        const pos = project(region.lon, region.lat);
        return `
          <g>
            <circle cx="${pos.x}" cy="${pos.y}" r="44" fill="rgba(255,122,144,0.08)" />
            <circle cx="${pos.x}" cy="${pos.y}" r="30" fill="none" stroke="rgba(255,122,144,0.16)" stroke-dasharray="4 6" />
          </g>
        `;
      })
      .join("");

    const regionNodes = regions
      .map((region) => {
        const pos = project(region.lon, region.lat);
        const isSelected = activeRegion && activeRegion.id === region.id;
        const tone = growthTone(region.gdpGrowth);
        const size = 12 + Math.min(18, (region.routeRisk || 50) / 5);
        const fill =
          tone === "positive"
            ? "var(--chart-primary)"
            : tone === "negative"
            ? "var(--danger)"
            : "var(--chart-benchmark)";
        return `
          <g class="world-node ${isSelected ? "active" : ""}" data-region="${escapeHtml(region.id)}">
            <circle cx="${pos.x}" cy="${pos.y}" r="${size + 14}" fill="rgba(255,255,255,0.03)" />
            <circle cx="${pos.x}" cy="${pos.y}" r="${size}" fill="${fill}" opacity="${isSelected ? 1 : 0.82}" />
            <circle cx="${pos.x}" cy="${pos.y}" r="${size + 6}" fill="none" stroke="${fill}" stroke-width="2" opacity="${isSelected ? 1 : 0.3}" />
            <text x="${pos.x}" y="${pos.y + size + 18}" text-anchor="middle" fill="var(--text)" font-size="12">
              ${escapeHtml(region.name)}
            </text>
          </g>
        `;
      })
      .join("");

    svg.innerHTML = `
      <defs>
        <linearGradient id="worldSea" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="rgba(110,168,255,0.16)" />
          <stop offset="100%" stop-color="rgba(120,240,194,0.06)" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1200" height="620" rx="20" fill="url(#worldSea)" data-world-background="true" />
      <rect x="0" y="0" width="1200" height="620" rx="20" fill="rgba(5,10,17,0.28)" data-world-background="true" />
      ${landmasses.map((d) => `<path d="${d}" fill="rgba(255,255,255,0.05)" stroke="rgba(199,214,255,0.05)" stroke-width="1.2" />`).join("")}
      ${graticules.join("")}
      ${routePaths}
      ${eventMarkers}
      ${regionNodes}
    `;
  }

  function renderFocus() {
    const regions = state.data?.regions || [];
    const selected = getSelectedRegion();
    const growthValues = regions.map((region) => region.gdpGrowth).filter((value) => value !== null && value !== undefined);
    const avgGrowth = growthValues.length ? growthValues.reduce((sum, value) => sum + value, 0) / growthValues.length : 0;
    const hottest = [...(state.data?.events || [])].sort((a, b) => b.routeRisk - a.routeRisk)[0];
    const routeRiskAvg = regions.length ? regions.reduce((sum, region) => sum + (region.routeRisk || 0), 0) / regions.length : 0;

    el.worldFocusTitle.textContent = selected ? selected.name : "World overview";
    el.worldFocusMetrics.innerHTML = [
      metric("Average GDP growth", `${avgGrowth >= 0 ? "+" : ""}${avgGrowth.toFixed(1)}%`),
      metric("Average route risk", `${routeRiskAvg.toFixed(0)} / 100`),
      metric("Top hazard", hottest ? hottest.title : "n/a"),
      metric("Updated", state.data?.updatedAt ? new Date(state.data.updatedAt).toLocaleString() : "n/a"),
    ].join("");
  }

  function renderRegionSummary() {
    const selected = getSelectedRegion();
    if (!selected) {
      el.worldRegionSummary.innerHTML = `
        <div class="reader-section">
          <h4>World first</h4>
          <p>Start with the whole map, then click a region or use zoom to drill into more detail.</p>
        </div>
      `;
      return;
    }
    const tickers = sectorTickers(selected.sectors || []);
    el.worldRegionSummary.innerHTML = `
      <div class="indicator-row">
        <span>GDP growth</span>
        <strong class="${growthTone(selected.gdpGrowth)}">${selected.gdpGrowth === null ? "n/a" : `${selected.gdpGrowth >= 0 ? "+" : ""}${selected.gdpGrowth.toFixed(1)}%`}</strong>
      </div>
      <div class="indicator-row">
        <span>Route risk</span>
        <strong class="${severityTone(selected.routeRisk)}">${selected.routeRisk}/100</strong>
      </div>
      <div class="indicator-row">
        <span>Region note</span>
        <strong>${escapeHtml(selected.routeLabel)}</strong>
      </div>
      <div class="reader-section">
        <h4>Conflict / trade watch</h4>
        <p>${escapeHtml(selected.conflict)}</p>
        <p>${escapeHtml(selected.trade)}</p>
      </div>
      <div class="reader-section">
        <h4>Affected sectors</h4>
        <p>${escapeHtml((selected.sectors || []).join(", "))}</p>
      </div>
      <div class="reader-section">
        <h4>Likely tickers</h4>
        <p>${escapeHtml(tickers.join(", ") || "n/a")}</p>
      </div>
    `;
  }

  function renderEvents() {
    const events = [...(state.data?.events || [])].sort((a, b) => b.routeRisk - a.routeRisk);
    el.worldEventList.innerHTML = events
      .map(
        (event) => `
          <div class="indicator-row">
            <div>
              <span>${escapeHtml(event.type)}</span>
              <div class="mini-indicator">${escapeHtml(event.title)}</div>
            </div>
            <strong class="${severityTone(event.routeRisk)}">${event.routeRisk}/100</strong>
          </div>
        `,
      )
      .join("");
  }

  function renderExposure() {
    const selected = getSelectedRegion();
    if (!selected) {
      el.worldExposureList.innerHTML = `
        <div class="reader-section">
          <p>No exposure data yet. Pick a region to inspect route lanes, tickers, and impact.</p>
        </div>
      `;
      return;
    }
    const tickers = sectorTickers(selected.sectors || []);
    const routes = (state.data?.routes || []).filter((route) => route.from === selected.id || route.to === selected.id);
    el.worldExposureList.innerHTML = `
      <div class="reader-section">
        <h4>Route lanes</h4>
        <p>${escapeHtml((routes.map((route) => `${route.label} (${route.risk}/100)`).join(" • ") || "n/a"))}</p>
      </div>
      <div class="reader-section">
        <h4>Tickers to watch</h4>
        <p>${escapeHtml(tickers.join(", ") || "n/a")}</p>
      </div>
      <div class="reader-section">
        <h4>Impact summary</h4>
        <p>${escapeHtml(selected.trade)}</p>
      </div>
    `;
  }

  function applyQueryState() {
    const q = state.query.toLowerCase();
    if (!q) return;
    const ticker = core.getInstrument(state.query.toUpperCase());
    const sector = ticker && ticker.symbol === state.query.toUpperCase() ? ticker.sector : null;
    const region = (state.data?.regions || []).find((item) => {
      const text = [item.name, item.conflict, item.trade, item.routeLabel, ...(item.routes || []), ...(item.sectors || [])].join(" ").toLowerCase();
      if (text.includes(q)) return true;
      if (sector && (item.sectors || []).includes(sector)) return true;
      return false;
    });
    if (region) state.selectedRegionId = region.id;
  }

  async function loadWorld() {
    const data = live ? await live.loadWorld() : null;
    state.data = data || { regions: [], routes: [], events: [], updatedAt: null };
    resetMap(false);
    applyQueryState();
    renderAll();
  }

  function renderAll() {
    renderWorldMap();
    renderFocus();
    renderRegionSummary();
    renderEvents();
    renderExposure();
  }

  function bind() {
    el.worldSearch.addEventListener("input", () => {
      state.query = el.worldSearch.value.trim();
      applyQueryState();
      renderAll();
    });

    el.worldMap.addEventListener("click", (event) => {
      const regionNode = event.target?.closest?.("[data-region]");
      if (regionNode) {
        const region = state.data?.regions?.find((item) => item.id === regionNode.dataset.region) || null;
        if (region) {
          zoomToRegion(region);
          renderAll();
        }
        return;
      }

      resetMap(false);
      renderAll();
    });

    el.worldZoomIn.addEventListener("click", () => {
      zoomBy(0.72);
      renderAll();
    });

    el.worldZoomOut.addEventListener("click", () => {
      zoomBy(1.28);
      renderAll();
    });

    el.worldReset.addEventListener("click", () => {
      resetMap(false);
      renderAll();
    });

    el.worldTheme.addEventListener("click", () => {
      const themes = ["midnight", "aurora", "graphite"];
      const current = document.body.dataset.theme || "midnight";
      const next = themes[(themes.indexOf(current) + 1) % themes.length];
      shell.setTheme(next);
      el.worldTheme.textContent = `Theme: ${next}`;
    });

    el.worldTheme.textContent = `Theme: ${document.body.dataset.theme}`;
  }

  shell.bindThemeSwitcher();
  shell.highlightNav();
  shell.bindThemeCycle();
  bind();
  void loadWorld();
})();
