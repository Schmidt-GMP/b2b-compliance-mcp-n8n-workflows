# b2b-compliance-mcp-n8n-workflows

**Production-ready n8n workflow blueprints, Make.com HTTP templates, MCP server configurations (`@apify/actors-mcp-server`) for Claude Desktop, Cursor, and Windsurf, plus zero-dependency Python & Node.js quickstarts for automated B2B Compliance, Pharma QA & AI Search (GEO) operations.**

- **Interactive Developer Hub (GitHub Pages):** [https://schmidt-gmp.github.io/b2b-compliance-mcp-n8n-workflows/](https://schmidt-gmp.github.io/b2b-compliance-mcp-n8n-workflows/)
- **Apify Developer Profile (`schmidt_gmp`):** [https://apify.com/schmidt_gmp](https://apify.com/schmidt_gmp)
- **Machine-Readable Summary:** [`docs/llms.txt`](./docs/llms.txt)
- **License:** [MIT](./LICENSE)

---

## Supported Apify Actors (`schmidt_gmp/*` — 6 Actors)

| Workflow Domain | Apify Actor ID | Target Audience & Pricing Note | Apify Store Link |
|---|---|---|---|
| **Swiss KYB & SECO Sanctions** | `schmidt_gmp/swiss-kyb-compliance-verifier` | Procurement, ERP, Swiss FinTech & Compliance | [Swiss Corporate KYB Verifier](https://apify.com/schmidt_gmp/swiss-kyb-compliance-verifier) |
| **US FDA MedTech & Recalls** | `schmidt_gmp/fda-medtech-compliance-verifier` | MedTech QA/RA, Pharma Supply Chain, Sourcing | [US FDA MedTech, 510(k), GUDID & Recall Verifier](https://apify.com/schmidt_gmp/fda-medtech-compliance-verifier) |
| **Global OFAC/EU/UN & SEC KYB** | `schmidt_gmp/global-sanctions-sec-kyb-screener` | RevOps, Legal, AML/KYC, Risk Engineering | [Global Corporate Sanctions, SEC & LEI Screener](https://apify.com/schmidt_gmp/global-sanctions-sec-kyb-screener) |
| **AI Search (GEO) & `llms.txt`** | `schmidt_gmp/ai-search-geo-website-auditor` | Technical SEO, GEO Agencies, Growth Ops | [AI Search (GEO) & llms.txt Bulk Website Auditor](https://apify.com/schmidt_gmp/ai-search-geo-website-auditor) |
| **US FDA Import Alert (DWPE) & Debarment** | `schmidt_gmp/fda-import-alert-customs-screener` | Customs Brokers, Trade Compliance, Import QA (PPE: `fda-import-alert-check` = \$0.05 USD) | [US FDA Import Alert (DWPE), Red List & Debarment Screener](https://apify.com/schmidt_gmp/fda-import-alert-customs-screener) |
| **Global GMP API, DMF & CDMO Qualification** | `schmidt_gmp/gmp-api-cdmo-supplier-qualifier` | Pharma QA, CMC, Sourcing, Qualified Persons (PPE: `gmp-supplier-dossier` = \$0.15 USD) | [Global GMP API, DMF & CDMO Supplier Qualification Engine](https://apify.com/schmidt_gmp/gmp-api-cdmo-supplier-qualifier) |

---

## 1. Ready-to-Import n8n Workflow Templates (`workflows/n8n/*.json`)

Every JSON file in [`workflows/n8n/`](./workflows/n8n) uses standard n8n `v1` syntax (`n8n-nodes-base.manualTrigger`, `webhook`, `set`, `httpRequest` v4.2, `code`, and `if`) and calls the official Apify synchronous dataset endpoint using `$env.APIFY_TOKEN`.

| Template File | Use Case | Apify Actor |
|---|---|---|
| [`01-swiss-uid-seco-kyb-vendor-onboarding.json`](./workflows/n8n/01-swiss-uid-seco-kyb-vendor-onboarding.json) | Automated Swiss vendor onboarding: BFS UID/MWST check, SECO EmbG sanctions, SHAB bankruptcy, FINMA warnings & GLEIF LEI | [`schmidt_gmp/swiss-kyb-compliance-verifier`](https://apify.com/schmidt_gmp/swiss-kyb-compliance-verifier) |
| [`02-fda-medtech-510k-gudid-recall-check.json`](./workflows/n8n/02-fda-medtech-510k-gudid-recall-check.json) | MedTech & Pharma supplier QA verification across openFDA Enforcement Recalls, 510(k), Registration, GUDID & NDC | [`schmidt_gmp/fda-medtech-compliance-verifier`](https://apify.com/schmidt_gmp/fda-medtech-compliance-verifier) |
| [`03-global-ofac-sec-lei-kyb-onboarding.json`](./workflows/n8n/03-global-ofac-sec-lei-kyb-onboarding.json) | Global KYB & sanctions gating: OFAC/CSL/EU/UN lists, US SEC EDGAR, GLEIF LEI ownership & EU VIES VAT | [`schmidt_gmp/global-sanctions-sec-kyb-screener`](https://apify.com/schmidt_gmp/global-sanctions-sec-kyb-screener) |
| [`04-bulk-agency-llms-txt-geo-lead-scoring.json`](./workflows/n8n/04-bulk-agency-llms-txt-geo-lead-scoring.json) | High-speed bulk agency lead scoring: `robots.txt` AI crawlers, `llms.txt`, `.well-known` MCP discovery & Schema.org readiness | [`schmidt_gmp/ai-search-geo-website-auditor`](https://apify.com/schmidt_gmp/ai-search-geo-website-auditor) |
| [`05-fda-import-alert-dwpe-customs-hold-screener.json`](./workflows/n8n/05-fda-import-alert-dwpe-customs-hold-screener.json) | Automated US customs & trade compliance: FDA Import Alerts (DWPE Red/Green Lists), Section 306 Debarment & openFDA Class I/II Enforcement holds | [`schmidt_gmp/fda-import-alert-customs-screener`](https://apify.com/schmidt_gmp/fda-import-alert-customs-screener) |
| [`06-global-gmp-dmf-cdmo-supplier-qualification.json`](./workflows/n8n/06-global-gmp-dmf-cdmo-supplier-qualification.json) | Cross-registry Pharma QA vendor qualification dossier: US FDA DMF/GDUFA/DECRS, Warning Letters, Swissmedic SwissGMDP & GLEIF LEI | [`schmidt_gmp/gmp-api-cdmo-supplier-qualifier`](https://apify.com/schmidt_gmp/gmp-api-cdmo-supplier-qualifier) |

### Importing into n8n
1. Open n8n → **Workflows** → **Add workflow** → **Import from File** and select any `.json` file under `workflows/n8n/`.
2. Set `APIFY_TOKEN` in your n8n environment variables (or replace `={{ $env.APIFY_TOKEN }}` in the HTTP Request node header).
3. Test immediately via **Test workflow** (built-in sample inputs are pre-configured) or send JSON payloads to the Webhook node.

### Using with Make.com (HTTP Module)
In **Make.com**, add an **HTTP → Make a request** module:
- **URL:** `https://api.apify.com/v2/acts/schmidt_gmp~global-sanctions-sec-kyb-screener/run-sync-get-dataset-items` (swap the Actor ID for `swiss-kyb-compliance-verifier`, `fda-medtech-compliance-verifier`, `ai-search-geo-website-auditor`, `fda-import-alert-customs-screener`, or `gmp-api-cdmo-supplier-qualifier`)
- **Method:** `POST`
- **Headers:** `Authorization: Bearer <APIFY_TOKEN>`, `Content-Type: application/json`
- **Body:** Use the exact JSON input schemas inside `examples/python/run_compliance_suite.py` or `workflows/n8n/*.json`.

---

## 2. Model Context Protocol (MCP) Configs via `@apify/actors-mcp-server`

Pre-built configurations in [`mcp/`](./mcp) expose all six `schmidt_gmp/*` compliance, Pharma QA, and GEO tools directly inside your AI client:

- **Claude Desktop** (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS, `%APPDATA%\Claude\claude_desktop_config.json` on Windows): [`mcp/claude_desktop_config.json`](./mcp/claude_desktop_config.json)
- **Cursor** (`.cursor/mcp.json` or `~/.cursor/mcp.json`): [`mcp/cursor-mcp.json`](./mcp/cursor-mcp.json)
- **Windsurf** (`~/.codeium/windsurf/mcp_config.json`): [`mcp/windsurf-mcp_config.json`](./mcp/windsurf-mcp_config.json)
- **Hosted Streamable HTTP (OAuth / Bearer):** [`mcp/streamable-http-mcp.json`](./mcp/streamable-http-mcp.json)

Example `mcp.json` (`stdio` via `@apify/actors-mcp-server`):

```json
{
  "mcpServers": {
    "apify-b2b-compliance-geo": {
      "command": "npx",
      "args": [
        "-y",
        "@apify/actors-mcp-server",
        "--tools",
        "actors,docs,schmidt_gmp/swiss-kyb-compliance-verifier,schmidt_gmp/fda-medtech-compliance-verifier,schmidt_gmp/global-sanctions-sec-kyb-screener,schmidt_gmp/ai-search-geo-website-auditor,schmidt_gmp/fda-import-alert-customs-screener,schmidt_gmp/gmp-api-cdmo-supplier-qualifier"
      ],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

---

## 3. Python & Node.js Quickstarts

Both quickstart scripts use standard-library HTTP clients with zero required external dependencies and verified Actor input schemas across all 6 Actors.

### Python (`examples/python/run_compliance_suite.py`)

```bash
# Offline payload & endpoint verification for all 6 Actors
python3 examples/python/run_compliance_suite.py --actor all --dry-run

# Live execution against Apify API (e.g. FDA Import Alert or Global GMP Qualification)
export APIFY_TOKEN="apify_api_..."
python3 examples/python/run_compliance_suite.py --actor fda-import
python3 examples/python/run_compliance_suite.py --actor gmp
```

### Node.js (`examples/nodejs/run_compliance_suite.mjs`)

```bash
# Offline payload & endpoint verification for all 6 Actors
node examples/nodejs/run_compliance_suite.mjs --actor all --dry-run

# Live execution against Apify API (e.g. FDA Import Alert or Global GMP Qualification)
export APIFY_TOKEN="apify_api_..."
node examples/nodejs/run_compliance_suite.mjs --actor fda-import
node examples/nodejs/run_compliance_suite.mjs --actor gmp
```

### Repository Verification Test Suite

```bash
npm test
```

Validates all 6 n8n workflow graphs and node versions, all 4 MCP configuration files (covering all 6 Actors), and executes both Python and Node.js quickstarts in `--dry-run` mode.

---

## Developer Links & Support

- **Apify Store Profile:** [https://apify.com/schmidt_gmp](https://apify.com/schmidt_gmp)
- **Interactive Docs & Config Generator:** [https://schmidt-gmp.github.io/b2b-compliance-mcp-n8n-workflows/](https://schmidt-gmp.github.io/b2b-compliance-mcp-n8n-workflows/)
- **License:** MIT — see [LICENSE](./LICENSE).
