from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.enum.section import WD_SECTION_START
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.oxml.shared import OxmlElement as SharedOxmlElement
from docx.oxml.ns import nsmap


OUT = "Nostrix_Stock_Engine_Platform_Strategy.docx"


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def set_cell_margins(cell, top=80, start=120, bottom=80, end=120):
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    tcMar = tcPr.first_child_found_in("w:tcMar")
    if tcMar is None:
        tcMar = OxmlElement("w:tcMar")
        tcPr.append(tcMar)
    for m, v in [("top", top), ("start", start), ("bottom", bottom), ("end", end)]:
        node = tcMar.find(qn(f"w:{m}"))
        if node is None:
            node = OxmlElement(f"w:{m}")
            tcMar.append(node)
        node.set(qn("w:w"), str(v))
        node.set(qn("w:type"), "dxa")


def set_repeat_table_header(row):
    trPr = row._tr.get_or_add_trPr()
    tblHeader = OxmlElement("w:tblHeader")
    tblHeader.set(qn("w:val"), "true")
    trPr.append(tblHeader)


def set_row_cant_split(row):
    trPr = row._tr.get_or_add_trPr()
    cantSplit = OxmlElement("w:cantSplit")
    trPr.append(cantSplit)


def set_font(run, name="Calibri", size=11, color="000000", bold=False, italic=False):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:ascii"), name)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), name)
    run.font.size = Pt(size)
    run.font.color.rgb = RGBColor.from_string(color)
    run.bold = bold
    run.italic = italic


def style_paragraph(paragraph, before=0, after=8, line=1.333, align=WD_ALIGN_PARAGRAPH.JUSTIFY):
    pf = paragraph.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    pf.line_spacing_rule = WD_LINE_SPACING.MULTIPLE
    pf.line_spacing = line
    paragraph.alignment = align


def add_title(doc, text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(18)
    p.paragraph_format.space_after = Pt(6)
    run = p.add_run(text)
    set_font(run, size=24, bold=True)
    return p


def add_subtitle(doc, text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(10)
    run = p.add_run(text)
    set_font(run, size=12, color="4F5B66")
    return p


def add_kicker(doc, text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(60)
    p.paragraph_format.space_after = Pt(6)
    run = p.add_run(text.upper())
    set_font(run, size=9, color="6B7280", bold=True)
    return p


def add_heading(doc, text, level=1):
    p = doc.add_paragraph()
    style = f"Heading {level}"
    p.style = style
    p.paragraph_format.space_before = Pt(18 if level == 1 else 12 if level == 2 else 8)
    p.paragraph_format.space_after = Pt(10 if level == 1 else 6 if level == 2 else 4)
    run = p.add_run(text)
    if level == 1:
        set_font(run, size=16, color="2E74B5", bold=True)
    elif level == 2:
        set_font(run, size=13, color="2E74B5", bold=True)
    else:
        set_font(run, size=12, color="1F4D78", bold=True)
    return p


def add_body(doc, text, bold_prefix=None):
    p = doc.add_paragraph()
    style_paragraph(p, before=0, after=8, line=1.333, align=WD_ALIGN_PARAGRAPH.JUSTIFY)
    if bold_prefix and text.startswith(bold_prefix):
        r1 = p.add_run(bold_prefix)
        set_font(r1, size=11, bold=True)
        r2 = p.add_run(text[len(bold_prefix):])
        set_font(r2, size=11)
    else:
        run = p.add_run(text)
        set_font(run, size=11)
    return p


def add_bullets(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.208
        run = p.add_run(item)
        set_font(run, size=11)


def add_numbered(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Number")
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.208
        run = p.add_run(item)
        set_font(run, size=11)


def add_callout(doc, title, body, fill="F4F6F9"):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    table.columns[0].width = Inches(6.5)
    cell = table.cell(0, 0)
    set_cell_shading(cell, fill)
    set_cell_margins(cell)
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(4)
    r1 = p.add_run(title + "\n")
    set_font(r1, size=11, bold=True)
    r2 = p.add_run(body)
    set_font(r2, size=11)
    return table


def set_table_geometry(table, widths, header_fill=None):
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    for row in table.rows:
        set_row_cant_split(row)
        for idx, width in enumerate(widths):
            row.cells[idx].width = Inches(width)
            set_cell_margins(row.cells[idx])
            row.cells[idx].vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            for p in row.cells[idx].paragraphs:
                p.paragraph_format.space_before = Pt(0)
                p.paragraph_format.space_after = Pt(2)
                p.paragraph_format.line_spacing = 1.08
    if header_fill:
        for cell in table.rows[0].cells:
            set_cell_shading(cell, header_fill)


def add_header_footer(section):
    header = section.header
    hp = header.paragraphs[0]
    hp.text = "Nostrix Stock Engine"
    hp.alignment = WD_ALIGN_PARAGRAPH.LEFT
    hp.paragraph_format.space_after = Pt(0)
    for r in hp.runs:
        set_font(r, size=9, color="6B7280")

    footer = section.footer
    fp = footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    fp.paragraph_format.space_before = Pt(0)
    fp.paragraph_format.space_after = Pt(0)
    run = fp.add_run("Page ")
    set_font(run, size=9, color="6B7280")
    fld = OxmlElement("w:fldSimple")
    fld.set(qn("w:instr"), "PAGE")
    r = OxmlElement("w:r")
    t = OxmlElement("w:t")
    t.text = "1"
    r.append(t)
    fld.append(r)
    fp._p.append(fld)


def set_page_number_field(paragraph):
    run = paragraph.add_run()
    fldChar1 = OxmlElement("w:fldChar")
    fldChar1.set(qn("w:fldCharType"), "begin")
    instrText = OxmlElement("w:instrText")
    instrText.set(qn("xml:space"), "preserve")
    instrText.text = " PAGE "
    fldChar2 = OxmlElement("w:fldChar")
    fldChar2.set(qn("w:fldCharType"), "separate")
    fldChar3 = OxmlElement("w:t")
    fldChar3.text = "1"
    fldChar4 = OxmlElement("w:fldChar")
    fldChar4.set(qn("w:fldCharType"), "end")
    run._r.append(fldChar1)
    run._r.append(instrText)
    run._r.append(fldChar2)
    run._r.append(fldChar3)
    run._r.append(fldChar4)


def add_key_value_table(doc, rows, widths=(1.55, 4.95), header_fill="F4F6F9"):
    table = doc.add_table(rows=1, cols=2)
    set_table_geometry(table, widths, header_fill=header_fill)
    hdr = table.rows[0].cells
    hdr[0].text = "Topic"
    hdr[1].text = "Decision / Guidance"
    for p in hdr[0].paragraphs + hdr[1].paragraphs:
        for r in p.runs:
            set_font(r, size=10.5, bold=True)
    for topic, guidance in rows:
        row = table.add_row().cells
        row[0].text = topic
        row[1].text = guidance
        for cell in row:
            for p in cell.paragraphs:
                for r in p.runs:
                    set_font(r, size=10.5)
    return table


def add_matrix_table(doc, headers, rows, widths, header_fill="F4F6F9", font_size=10):
    table = doc.add_table(rows=1, cols=len(headers))
    set_table_geometry(table, widths, header_fill=header_fill)
    for i, h in enumerate(headers):
        cell = table.rows[0].cells[i]
        cell.text = h
        for p in cell.paragraphs:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for r in p.runs:
                set_font(r, size=font_size, bold=True)
    for row_values in rows:
        row = table.add_row().cells
        for i, value in enumerate(row_values):
            row[i].text = value
            for p in row[i].paragraphs:
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT if i == 0 or i == len(row_values) - 1 else WD_ALIGN_PARAGRAPH.CENTER
                for r in p.runs:
                    set_font(r, size=font_size)
    return table


doc = Document()
section = doc.sections[0]
section.page_width = Inches(8.5)
section.page_height = Inches(11)
section.top_margin = Inches(1)
section.bottom_margin = Inches(1)
section.left_margin = Inches(1)
section.right_margin = Inches(1)
section.header_distance = Inches(0.492)
section.footer_distance = Inches(0.492)

styles = doc.styles
normal = styles["Normal"]
normal.font.name = "Calibri"
normal._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
normal.font.size = Pt(11)

for style_name, size, color, before, after in [
    ("Title", 24, "000000", 0, 10),
    ("Heading 1", 16, "2E74B5", 18, 10),
    ("Heading 2", 13, "2E74B5", 12, 6),
    ("Heading 3", 12, "1F4D78", 8, 4),
]:
    style = styles[style_name]
    style.font.name = "Calibri"
    style._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    style._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    style.font.size = Pt(size)
    style.font.color.rgb = RGBColor.from_string(color)
    style.paragraph_format.space_before = Pt(before)
    style.paragraph_format.space_after = Pt(after)

add_header_footer(section)

add_kicker(doc, "Platform Strategy and Deployment Plan")
add_title(doc, "Nostrix Stock Engine")
add_subtitle(doc, "A premium market intelligence system with indicators, long-term analysis, company dependency graphs, and a practical deployment path")

meta = doc.add_table(rows=2, cols=2)
set_table_geometry(meta, [3.25, 3.25], header_fill=None)
meta.alignment = WD_TABLE_ALIGNMENT.CENTER
meta.rows[0].cells[0].text = "Document purpose"
meta.rows[0].cells[1].text = "Define the next version of the product and how to ship it in the real world."
meta.rows[1].cells[0].text = "Primary outcome"
meta.rows[1].cells[1].text = "A deployable, multi-tenant intelligence platform for top companies and ticker research."
for row in meta.rows:
    for idx, cell in enumerate(row.cells):
        if idx == 0:
            set_cell_shading(cell, "E8EEF5")
        for p in cell.paragraphs:
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(2)
            for r in p.runs:
                set_font(r, size=10.5, bold=(idx == 0))

doc.add_paragraph("")

add_heading(doc, "1. Executive Summary", 1)
add_body(doc, "The current dashboard prototype is a good visual start, but it is only the first layer of what a true institutional-grade stock intelligence system should be. The next version should combine market data, news, fundamentals, ownership, government interest, and network relationships into one workflow so a user can start with a single ticker and end with a decision-ready view.")
add_body(doc, "The product should be designed for three user modes: fast scanning of the top 1,000 companies, deep ticker research, and long-term portfolio analysis. Fast scanning is about immediate movers, risk flags, and news deltas. Deep research is about comparing peers, understanding supply chains, and checking agency or regulatory interest. Long-term analysis is about multi-year trend strength, earnings durability, drawdowns, factor exposure, and how the company behaves across market regimes.")
add_callout(doc, "Core recommendation", "Build this as a web platform with a separate data ingestion layer, analytics service, search index, graph store, and API gateway. Do not try to keep everything inside one front-end bundle. The browser should be a presentation and interaction layer, while the intelligence comes from backend services and scheduled pipelines.")

add_heading(doc, "2. What the Bigger System Should Do", 1)
add_body(doc, "The product should answer five questions very quickly: what is moving today, why is it moving, what changed over time, which companies depend on this one, and which public agencies or regulators are paying attention. That means the system must combine price data, news, filings, graph relationships, and modeled signals.")
add_bullets(doc, [
    "Show a home page with the top movers, the most relevant stories, and the highest-risk or highest-opportunity names across the top 1,000 companies.",
    "Allow ticker search by symbol, company name, sector keyword, or event type such as earnings, litigation, or M&A.",
    "Render a company detail page with price charts, volume, indicators, peer comparison, news ranking, and supply-chain graph context.",
    "Provide a long-term analysis view with one-year, three-year, and five-year behavior, regime changes, seasonality, drawdown history, and relative strength.",
    "Surface government and agency interest through a dedicated compliance and policy layer."
])
add_body(doc, "The current application can become the front-end shell for this product. The missing piece is not the user interface alone. The missing piece is a robust data model and a deployment architecture that can survive real traffic, real market hours, and real data licensing constraints.")

add_heading(doc, "3. Product Modules", 1)
add_matrix_table(
    doc,
    ["Module", "What it shows", "Why it matters"],
    [
        ["Home dashboard", "Top movers, major headlines, sector pulse, private-market activity, and key watchlists.", "Gives a high-level market snapshot in under 30 seconds."],
        ["Ticker detail", "Live and historical charts, technical indicators, financial ratios, and news history.", "Turns a symbol search into decision support."],
        ["Dependency graph", "Suppliers, customers, strategic partners, and adjacent exposures.", "Reveals hidden second-order risk and opportunity."],
        ["Agency watch", "Regulatory bodies, policy sensitivity, filings, and enforcement-related signals.", "Highlights government attention before it becomes a headline."],
        ["Long-term analysis", "Multi-year trend strength, factor exposure, earnings durability, and drawdowns.", "Supports investment decisions that survive beyond one news cycle."]
    ],
    widths=[1.35, 2.95, 2.2],
)

add_heading(doc, "4. Indicator Library", 1)
add_body(doc, "A serious system needs more than line charts and candles. It should expose a layered indicator library so the user can understand short-term movement and long-term conviction separately. The interface should let the analyst toggle between technical indicators, fundamental indicators, event indicators, and cross-asset indicators.")
add_matrix_table(
    doc,
    ["Indicator group", "Examples", "Use case"],
    [
        ["Price trend", "20/50/200-day moving averages, trend slope, breakout distance.", "Separates momentum leaders from weak or sideways names."],
        ["Momentum", "RSI, MACD, stochastic oscillator, rate of change.", "Flags exhaustion, reversal risk, and acceleration."],
        ["Volatility", "ATR, Bollinger Bands, historical volatility, gap analysis.", "Explains how unstable a ticker is during market stress."],
        ["Volume and flow", "OBV, volume ratio, accumulation/distribution, unusual volume.", "Shows whether price action has real participation."],
        ["Relative strength", "Sector-relative and benchmark-relative performance.", "Finds winners inside weak sectors and losers inside strong sectors."],
        ["Fundamentals", "Revenue growth, margin trend, FCF yield, debt ratio, earnings surprise.", "Connects price action to business quality."],
        ["Sentiment", "News sentiment, article velocity, analyst revision tone.", "Highlights when attention is helping or hurting price."],
        ["Risk and regime", "Drawdown, beta, correlation clusters, factor exposure.", "Explains how the name behaves in different market environments."]
    ],
    widths=[1.35, 2.6, 2.55],
)
add_body(doc, "For long-term analysis, the interface should not stop at the last 30 or 90 days. It should let the user move across 1 month, 6 months, 1 year, 3 years, 5 years, and the full available history. Each range should redraw price, volume, moving averages, drawdowns, and event markers. The key insight is that the same ticker can look completely different depending on the time horizon.")

add_heading(doc, "5. Long-Term Analysis Design", 1)
add_body(doc, "Long-term analysis is where the platform becomes more than a news terminal. It should show whether a company is compounding value, merely trading on sentiment, or deteriorating slowly under the surface. The long-term view should include price history, earnings history, margin trend, revenue stability, capital allocation quality, and peer-relative behavior.")
add_bullets(doc, [
    "Rolling total return across 1, 3, and 5 years.",
    "Peak-to-trough drawdown and recovery time after major selloffs.",
    "Quarterly earnings surprise history and guidance revisions.",
    "Revenue and margin trend with annotations for acquisitions, product launches, or regulation.",
    "Correlation to index, sector ETF, rates, and broad risk-on/risk-off regimes."
])
add_body(doc, "The long-term panel should also include narrative interpretation. For example, a company can have strong price performance but weak earnings quality, or weak price performance but strong fundamental recovery. The analyst should not have to infer that from raw numbers alone. The system should explain the pattern in plain language and show the underlying evidence.")

add_heading(doc, "6. Data Model and Sources", 1)
add_body(doc, "The system needs a clean separation between source data and derived intelligence. Source data includes prices, volumes, fundamentals, news, filings, ownership, macro series, and company relationship records. Derived intelligence includes indicators, normalized sentiment, regime labels, risk scores, and dependency importance scores.")
add_key_value_table(doc, [
    ("Market data", "Open, high, low, close, adjusted close, volume, splits, dividends, and intraday snapshots."),
    ("News data", "Article metadata, source ranking, headline embedding, sentiment score, and event tags."),
    ("Fundamentals", "Quarterly and annual financial statements, ratios, guidance, and revisions."),
    ("Ownership and filings", "13F, insider activity, institutional concentration, and SEC filing events."),
    ("Graph data", "Suppliers, customers, partners, competitors, and agency sensitivity links."),
    ("Macro context", "Rates, inflation, employment, FX, commodities, and sector benchmarks.")
], widths=(1.45, 4.85))
add_body(doc, "For the graph model, every company should have inbound and outbound relationships. A supplier edge means the company depends on another company for critical inputs. A buyer edge means the company’s revenue is materially exposed to another company or customer segment. A regulatory edge means the company is affected by an agency, rulemaking body, or enforcement area. These edges should carry strength, direction, recency, and confidence scores.")

add_heading(doc, "7. System Architecture", 1)
add_body(doc, "The recommended architecture is a multi-service web platform with a clear separation of responsibilities. The front-end should render a fast dashboard, the API layer should serve authenticated requests, the ingestion layer should pull and normalize data, and the analytics layer should calculate indicators and graph intelligence on a schedule.")
add_matrix_table(
    doc,
    ["Layer", "Responsibilities", "Suggested implementation"],
    [
        ["Front-end", "Search, charts, tables, graphs, watchlists, and responsive interaction.", "Next.js or React with a charting library and graph visualizations."],
        ["API gateway", "Authentication, rate limits, caching, and query routing.", "Fast API service or Node backend behind a CDN and load balancer."],
        ["Ingestion", "Market feeds, news fetchers, filing parsers, entity resolution, and ETL.", "Scheduled workers, message queue, and durable object storage."],
        ["Analytics", "Indicator calculation, sentiment scoring, ranking, and alert generation.", "Batch jobs plus streaming recalculation for market hours."],
        ["Storage", "Time-series data, relational metadata, search index, and graph store.", "Postgres, object storage, search engine, and graph database."],
        ["Observability", "Logs, metrics, traces, job health, and data freshness.", "OpenTelemetry, dashboards, alerting, and runbooks."]
    ],
    widths=[1.2, 2.7, 2.6],
)
add_callout(doc, "Important architecture rule", "Do not calculate everything in the browser. The browser can render the results, but the stateful, expensive, and licensed operations should live behind backend services. That is what makes the product deployable, secure, and scalable.")

add_heading(doc, "8. Security, Compliance, and Access Control", 1)
add_body(doc, "A real-world deployment needs authentication, authorization, audit logs, and data licensing controls. Market data and news feeds often have strict redistribution rules. The platform must be built to respect those rules from day one. Different clients may need different entitlements, and some datasets may only be visible to certain roles.")
add_numbered(doc, [
    "Use single sign-on for enterprise users and strong password policy for smaller deployments.",
    "Separate public UI content from licensed data content with entitlement checks at the API layer.",
    "Log all administrative actions, data imports, and alert rule changes.",
    "Encrypt secrets, API keys, and customer data at rest and in transit.",
    "Keep an audit trail for model changes, source changes, and manual overrides."
])
add_body(doc, "If the product will be sold to finance teams, hedge funds, family offices, or corporate strategy teams, the platform should also support role-based access control, export restrictions, and watermarking for sensitive reports.")

add_heading(doc, "9. Deployment in the Actual World", 1)
add_body(doc, "The practical deployment path is a staged cloud rollout. Start with one environment, one public app, one backend API, and one ingestion pipeline. Then add a worker queue, caching, and search. Only after the base system is stable should you move to multi-region resilience or enterprise SSO.")
add_matrix_table(
    doc,
    ["Environment", "Purpose", "What must exist before launch"],
    [
        ["Local dev", "Feature development and debugging.", "Mock data, test auth, and seed scripts."],
        ["Staging", "Production-like verification.", "Same schema, same integrations, fake credentials, test alerts."],
        ["Production", "Real users and live feeds.", "Monitoring, backups, secrets management, and rollback plans."],
        ["DR / backup", "Recovery after outage or corruption.", "Database snapshots, object storage replication, and restore tests."]
    ],
    widths=[1.5, 2.3, 2.7],
)
add_heading(doc, "10. Recommended Real-World Stack", 1)
add_matrix_table(
    doc,
    ["Component", "Recommendation", "Why this choice works"],
    [
        ["Frontend", "React or Next.js", "Fast interaction, server rendering, and easy chart composition."],
        ["API", "Node.js or Python service", "Good fit for data orchestration and analytics endpoints."],
        ["Database", "PostgreSQL", "Reliable relational store for tickers, users, alerts, and metadata."],
        ["Search", "Elasticsearch or OpenSearch", "Ticker and news search need full-text relevance and filters."],
        ["Graph store", "Neo4j or graph layer on top of relational data", "Dependency visualization and traversal queries."],
        ["File/object store", "S3-compatible storage", "Raw feeds, snapshots, exports, and reports."],
        ["Jobs", "Queue-based worker system", "Reliable ingestion, recalculation, and scheduled tasks."],
        ["Hosting", "AWS, GCP, or Azure", "Managed security, observability, scaling, and global reach."]
    ],
    widths=[1.2, 2.3, 3.0],
)
add_body(doc, "If you want a faster launch, a small team can ship the first production version with one cloud provider, managed PostgreSQL, object storage, a queue, and serverless or containerized workers. That is enough to support the first few hundred or few thousand users without overengineering the platform.")

add_heading(doc, "11. Search, Ranking, and Alerts", 1)
add_body(doc, "The search layer should behave like an analyst’s command bar. A user may know a ticker, a company name, a sector, a theme, or an event type. Search should resolve all of those into a ranked result set that is tuned for finance use cases rather than generic web search.")
add_bullets(doc, [
    "Symbol search should match exact tickers first and then fall back to company names, aliases, and partial matches.",
    "Ranking should boost relevance when the query matches an active event such as earnings, guidance, litigation, M&A, or agency scrutiny.",
    "Saved watchlists should feed alert rules so the user can follow price changes, news volume, threshold moves, or unusual volume.",
    "Alerts should be delivered through email, push, Slack, or in-app notification depending on the deployment."
])
add_body(doc, "Alerting should be human-readable, not just machine-generated. Instead of sending only a raw threshold notice, the system should summarize what happened, why it is important, which related companies may be exposed, and whether the signal is likely to fade or persist.")

add_heading(doc, "12. Data Quality and Source Freshness", 1)
add_body(doc, "The biggest risk in a market intelligence product is not a missing chart. It is a stale or misleading signal. Every feed should be monitored for freshness, volume, parsing failures, and sudden schema drift. The platform should visibly tell users when data is live, delayed, partial, or degraded.")
add_matrix_table(
    doc,
    ["Quality check", "What to monitor", "Action if it fails"],
    [
        ["Freshness", "How recent the latest trade, article, or filing is.", "Show a freshness badge and suppress sensitive alerts."],
        ["Coverage", "Which top 1,000 companies have complete records.", "Backfill or mark the record incomplete."],
        ["Parsing", "Broken filings, malformed articles, missing symbols.", "Quarantine the feed and alert operators."],
        ["Consistency", "Price moves that conflict with splits, dividends, or corporate actions.", "Recalculate the affected window."],
        ["Confidence", "Relationship graph edges with low certainty.", "Lower the edge weight or hide it from default view."]
    ],
    widths=[1.3, 2.85, 2.35],
)
add_body(doc, "The user should never be forced to wonder whether a result is current. If a feed is delayed or a graph edge is inferred rather than verified, the system should label it clearly.")

add_heading(doc, "13. Team Roles and Ownership", 1)
add_body(doc, "A real deployment becomes much easier when responsibilities are explicit. Even a small team should think in terms of ownership rather than ad hoc work. The product needs a builder for UI, a builder for data pipelines, someone accountable for analytics quality, and someone watching reliability and release discipline.")
add_matrix_table(
    doc,
    ["Role", "Primary responsibility", "First milestone"],
    [
        ["Product / design", "Define workflow, information hierarchy, and interaction model.", "Approve the home page and ticker detail experience."],
        ["Frontend engineer", "Build dashboards, charts, search, and responsive layout.", "Ship the core search-to-detail path."],
        ["Data engineer", "Ingest market, news, filing, and relationship data.", "Produce clean normalized company records."],
        ["Analytics engineer", "Indicators, ranking, sentiment, and signal logic.", "Create reliable long-term analysis outputs."],
        ["DevOps / platform", "Deploy, monitor, scale, and secure the system.", "Get staging and production ready."],
        ["Domain analyst", "Validate signal quality and edge cases.", "Review ranking and graph interpretation."],
    ],
    widths=[1.25, 2.9, 2.35],
)
add_body(doc, "If the team is small, one person can own multiple roles at the start. The important thing is that the platform has clear ownership boundaries so bugs, stale data, and release regressions do not fall through cracks.")

add_heading(doc, "14. Economics, Cost Controls, and Scaling", 1)
add_body(doc, "A premium market system can become expensive if every request hits raw feeds or recomputes all indicators in real time. The cost model should use caching, scheduled recalculation, precomputed derivatives, and tiered access so the system scales with demand instead of exploding with it.")
add_bullets(doc, [
    "Cache common searches, charts, and company summaries.",
    "Precompute daily indicators after market close and refresh only the names that changed materially intraday.",
    "Store raw data once and derive many views from the same source of truth.",
    "Use tiered plans if some users require higher-frequency updates or premium data feeds.",
    "Track cost per active user, cost per ticker page view, and cost per ingestion job."
])
add_body(doc, "From an operating perspective, the cheapest system is the one that only recomputes what actually changed. News bursts, earnings days, and macro events will drive load spikes. That is when rate limiting, queues, and cache layers matter most.")

add_heading(doc, "15. Release Management and QA", 1)
add_body(doc, "Production launch should not be a leap of faith. The product needs a checklist for correctness, performance, and usability. Each release should verify charts, search, alerts, graphs, and access controls against a repeatable test set.")
add_numbered(doc, [
    "Test ticker search against known symbols, aliases, and misspellings.",
    "Validate that chart ranges render correctly and do not break on edge cases such as gaps or split adjustments.",
    "Confirm that the dependency graph renders the company, suppliers, buyers, and agencies with clear labels.",
    "Check that alerts are deduplicated and sent with the correct urgency level.",
    "Run load tests during market-like traffic to confirm the home page and ticker page stay responsive."
])
add_body(doc, "The release process should also include a rollback plan. If a feed fails, the app should degrade gracefully. If a deployment breaks the search endpoint, the previous version should be restorable in minutes rather than hours.")

add_heading(doc, "16. 90-Day Rollout Plan", 1)
add_bullets(doc, [
    "Days 1 to 15: finalize scope, data contracts, auth model, and the target company universe.",
    "Days 16 to 30: build ingestion for prices, news, and company metadata; create search and ticker detail endpoints.",
    "Days 31 to 45: add indicators, long-term chart ranges, and the first version of relationship graphs.",
    "Days 46 to 60: implement alerts, watchlists, and agency sensitivity scoring.",
    "Days 61 to 75: harden security, add caching, improve observability, and set up dashboards.",
    "Days 76 to 90: run staging validation, onboard pilot users, tune performance, and prepare production launch."
])
add_callout(doc, "Launch principle", "The first production release should feel complete for one workflow, not half-finished for ten workflows. If the fastest path is ticker search -> chart -> news -> graph -> conclusion, make that path excellent before expanding everything else.")

add_heading(doc, "17. Risks and Mitigations", 1)
add_matrix_table(
    doc,
    ["Risk", "Impact", "Mitigation"],
    [
        ["Bad or delayed data", "Wrong signals, stale charts, and user distrust.", "Track freshness, source health, and fallback feeds."],
        ["Licensing constraints", "Cannot redistribute or display certain feeds.", "Model entitlements and keep raw licensed data behind controls."],
        ["Performance issues", "Slow charts and poor user experience.", "Cache aggressively and precompute common indicators."],
        ["Graph noise", "Too many weak relationships can confuse users.", "Use confidence thresholds and expose explanations."],
        ["Overcomplex product", "Slow delivery and unclear value.", "Ship the core workflow first and expand by module."]
    ],
    widths=[1.4, 2.05, 3.05],
)
add_heading(doc, "18. What Success Looks Like", 1)
add_body(doc, "A successful release is one where a user can search any ticker, understand why it matters, see its recent and long-term behavior, inspect its supplier and buyer network, check agency exposure, and then save or share the result. The platform should reduce research time from hours to minutes while improving confidence in the conclusion.")
add_bullets(doc, [
    "Search latency stays low even during market hours.",
    "The home page loads with meaningful context instead of empty charts.",
    "News ranking matches what analysts would manually care about.",
    "Long-term analysis helps distinguish durable winners from temporary rallies.",
    "Graphs and agency signals reveal hidden risk before the user asks for them."
])
add_callout(doc, "Final recommendation", "Keep the current visual dashboard, but move the intelligence into a serious backend. That is how the product becomes scalable, credible, and actually deployable in the real world.")

doc.add_page_break()
add_heading(doc, "Appendix A. Practical Deployment Checklist", 1)
add_numbered(doc, [
    "Choose cloud provider and create separate dev, staging, and production accounts.",
    "Set up secrets management, logging, metrics, and error reporting.",
    "Provision PostgreSQL, object storage, queue, and search index.",
    "Build CI/CD for frontend, API, and workers.",
    "Create fallback data sources and a source-freshness monitor.",
    "Load test the top ticker workflow and chart endpoints.",
    "Run a pilot with a small set of trusted users before broad launch."
])

add_heading(doc, "Appendix B. Suggested MVP Scope", 1)
add_bullets(doc, [
    "Top movers home page.",
    "Ticker search and detail page.",
    "Price, volume, RSI, MACD, moving averages, and volatility indicators.",
    "One-year and five-year analysis modes.",
    "Supplier, buyer, and agency graph for a small initial company universe.",
    "News ranking and watchlists."
])

doc.save(OUT)
print(OUT)
