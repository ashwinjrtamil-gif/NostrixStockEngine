# Nostrix Stock Engine

This repo now contains a standalone dashboard prototype for:

- top movers
- ticker search and drill-down
- price and volume charts
- full-screen candlestick charting
- multi-asset comparison
- 10-year chart history
- supplier / buyer dependency graphs
- government agency interest
- private market activity
- markets universe pages for equities, currencies, and commodities
- paper trading simulation
- in-app financial browser
- command-line financial terminal

## Run

Run the local server so the live market API is available:

```bash
node server.js
```

For a double-clickable Mac launcher, use:

- `Nostrix.command`
- `Nostrix.app`

Then open:

- `http://127.0.0.1:4173/`
- `http://127.0.0.1:4173/chart.html`
- `http://127.0.0.1:4173/markets.html`
- `http://127.0.0.1:4173/screener.html`
- `http://127.0.0.1:4173/paper.html`

Pages:

- `index.html` - dashboard home
- `chart.html` - full-screen chart workspace
- `markets.html` - asset universe explorer
- `screener.html` - dynamic screener and analysis workspace
- `browser.html` - reader-style financial browser
- `terminal.html` - command-driven terminal
- `paper.html` - simulated trading account

## Notes

- The server prefers Yahoo Finance live chart and search endpoints, then falls back to Stooq when needed.
- The chart and paper-trading pages use the live proxy for prices and history.
- The home dashboard uses live prices for the selected ticker, watchlist, top movers, and benchmark comparisons when the server is running.
- Manual overrides are available through the terminal with `setprice SYMBOL PRICE` and `clearprice SYMBOL`.
- The old world-map route now redirects to the screener workspace.
- News, relationship graphs, and private-market signals are still modeled until live feeds are wired in.
- The app is structured so market data, news, and graph feeds can be swapped to other live APIs later without changing the layout.
