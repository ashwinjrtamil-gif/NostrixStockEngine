(() => {
  const storageKey = "nostrix-theme";

  const THEMES = ["midnight", "aurora", "graphite", "emerald", "sunset", "ocean", "slate", "crimson", "royal", "forest", "cyber"];

  function initTheme(defaultTheme = "midnight") {
    const theme = localStorage.getItem(storageKey) || defaultTheme;
    document.body.dataset.theme = theme;
    return theme;
  }

  function setTheme(theme) {
    const next = theme || "midnight";
    document.body.dataset.theme = next;
    localStorage.setItem(storageKey, next);
    document.querySelectorAll("[data-theme-btn]").forEach((btn) => {
      btn.textContent = next.charAt(0).toUpperCase() + next.slice(1);
    });
  }

  function bindThemeSwitcher(rootSelector = "[data-theme-switcher]") {
    const root = document.querySelector(rootSelector);
    if (!root) return;
    const activeTheme = document.body.dataset.theme || initTheme();
    root.querySelectorAll("[data-theme]").forEach((button) => {
      button.classList.toggle("active", button.dataset.theme === activeTheme);
      button.addEventListener("click", () => {
        setTheme(button.dataset.theme);
        root.querySelectorAll("[data-theme]").forEach((item) => {
          item.classList.toggle("active", item.dataset.theme === button.dataset.theme);
        });
      });
    });
  }

  function bindThemeCycle(btnSelector = "[data-theme-btn]") {
    document.querySelectorAll(btnSelector).forEach((btn) => {
      btn.addEventListener("click", () => {
        const current = document.body.dataset.theme || "midnight";
        const idx = THEMES.indexOf(current);
        const next = THEMES[(idx + 1) % THEMES.length];
        setTheme(next);
      });
      const current = document.body.dataset.theme || "midnight";
      btn.textContent = current.charAt(0).toUpperCase() + current.slice(1);
    });
  }

  function highlightNav() {
    const path = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll("[data-nav-link]").forEach((link) => {
      const href = link.getAttribute("href") || "";
      const target = href.split("/").pop();
      link.classList.toggle("active", target === path);
    });
  }

  function registerSW() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }

  window.NostrixShell = {
    initTheme,
    setTheme,
    bindThemeSwitcher,
    bindThemeCycle,
    highlightNav,
    registerSW,
  };
})();
