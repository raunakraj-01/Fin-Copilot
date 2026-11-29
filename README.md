# Kavach Fin-Copilot (CashFlow Copilot)

[![Node.js Version](https://img.shields.io/badge/Node.js-20%2B%20%7C%2022%20LTS-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React Version](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB%207.0-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Vite](https://img.shields.io/badge/Bundler-Vite%207-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tests](https://img.shields.io/badge/Tests-55%20Files%20%7C%20295%20Passing-success?logo=vitest&logoColor=white)](https://vitest.dev/)

> **Autonomous 90-Day Liquidity Defense, Combinatorial Rescue Optimizer, Statutory Section 43B(h) Risk Radar & Voice-Enabled Telegram Fin-RAG for Indian MSMEs.**

---

## Table of Contents

- [Overview & The Problem](#overview--the-problem)
- [System Architecture](#system-architecture)
- [Core Capabilities](#core-capabilities)
  - [1. Deterministic 90-Day Cash Roll-Forward](#1-deterministic-90-day-cash-roll-forward)
  - [2. Combinatorial Pareto Rescue Optimizer](#2-combinatorial-pareto-rescue-optimizer)
  - [3. Section 43B(h) Statutory Risk Radar](#3-section-43bh-statutory-risk-radar)
  - [4. Stochastic Monte Carlo Risk Simulator & Shock Lab](#4-stochastic-monte-carlo-risk-simulator--shock-lab)
  - [5. New Order Analyzer, Procurement & Capital Health](#5-new-order-analyzer-procurement--capital-health)
  - [6. Privacy-Preserving Fin-RAG & Telegram Voice/Text Copilot](#6-privacy-preserving-fin-rag--telegram-voicetext-copilot)
  - [7. Smart Ledger Ingestion & Bank Reconciliation](#7-smart-ledger-ingestion--bank-reconciliation)
  - [8. Morning Briefs, WhatsApp Automation & Razorpay Links](#8-morning-briefs-whatsapp-automation--razorpay-links)
  - [9. Enterprise Security, Multi-Tenant Isolation & DPDP Trust Center](#9-enterprise-security-multi-tenant-isolation--dpdp-trust-center)
  - [10. Luxury Kavach Design System & Localization](#10-luxury-kavach-design-system--localization)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Local Development Setup](#local-development-setup)
  - [One-Click Isolated Demo](#one-click-isolated-demo)
  - [Docker Containerized Run](#docker-containerized-run)
- [Deployment](#deployment)
- [Guided Demo Scenario](#guided-demo-scenario)
- [API Reference](#api-reference)
- [Verification & Quality Assurance](#verification--quality-assurance)
- [Directory Structure](#directory-structure)
- [Repository Notes](#repository-notes)

---

## Overview & The Problem

India's **6.3 Crore MSMEs** generate **30%+ of national GDP**, **45% of manufacturing output**, and **40% of exports**. Despite healthy unit economics, Tier-2/3 suppliers face chronic structural liquidity asymmetry:

- **Working Capital Mismatch:** Suppliers pay raw material vendors and payroll within 7–15 days, while enterprise OEMs enforce 60- to 120-day credit cycles. Over **₹12.8 Lakh Crore** sits locked in delayed B2B receivables.
- **Section 43B(h) Statutory Compliance:** Under the MSMED Act & Finance Act (effective AY 2024–25), buyer delays beyond **45 days** (with written agreement) or **15 days** (without written agreement) trigger **corporate tax disallowance** and compound penal interest at **3× the RBI bank rate**.
- **The Blindspot:** Traditional accounting ledgers (Tally, Zoho Books, spreadsheets) record historical vouchers—they do not forecast upcoming cash cliffs, evaluate order advance safety before acceptance, or rank mathematically optimal rescue options.

**Kavach Fin-Copilot** closes this gap with a deterministic, audit-grade cash command center tailored for Indian MSME founders and accountants.

---

## System Architecture

```mermaid
flowchart TD
    subgraph Client["React 19 SPA (Client)"]
        UI["Kavach UI • PillNav • Dark/Light • EN / HI / KN"]
        Pages["Views: Cash Outlook • Buyer Search / Orders • Rescue Planner\nShock Lab • RAG Assistant • Operations • Setup & Trust Center"]
    end

    subgraph Gateway["Express API Gateway (Server)"]
        Auth["Session Cookies, HMAC-SHA256 CSRF & Auth Rate Limiting\nOwner / Accountant RBAC"]
        MultiTenant["Strict Business Workspace Scoping & Telemetry Audit"]
        Sanitizer["Smart CSV/XLSX/JSON/XML Parser & CWE-1236 Sanitizer"]
    end

    subgraph CoreEngines["Deterministic Domain Engines"]
        ForecastEngine["90-Day Cash Roll-Forward\nInteger Paise Arithmetic (ℤ_paise)"]
        RescueOptimizer["Combinatorial Pareto Optimizer\nHypothetical Plan Isolation"]
        Auditor43B["Section 43B(h) Statutory Auditor\nTax Impact & 3× RBI Penal Interest"]
        MonteCarlo["Monte Carlo & Delay Stress Engine\n1,000 Box-Muller Paths • 95% L-VaR"]
    end

    subgraph AIAndSync["Intelligence & Channel Integrations"]
        FinRAG["Gemini Fin-RAG + Deterministic Offline Fallback"]
        Telegram["Multi-Tenant Telegram Copilot\nQR Link • Webhook • Voice Note Queries"]
        TallyBank["Tally Prime XML Review Queue & Bank Matching Desk"]
        Automation["Morning Cash Brief • n8n WhatsApp Captures • Razorpay Webhooks"]
    end

    subgraph DataStore["Persistence Layer"]
        MongoDB[("MongoDB 7.0 Multi-Tenant Store\n(Users, Workspaces, Items, Batches, Plans, Links)")]
    end

    Client -->|HTTPS / Cookies / CSRF| Gateway
    Gateway --> CoreEngines
    Gateway --> AIAndSync
    CoreEngines --> DataStore
    AIAndSync --> DataStore
```

---

## Core Capabilities

### 1. Deterministic 90-Day Cash Roll-Forward
- **Integer Paise Representation ($\mathbb{Z}_{\text{paise}}$):** All ledger and forecast arithmetic uses exact integer paise (`₹1.00 = 100 paise`) to prevent floating-point rounding drift.
- **Reserve-Aware Headroom:** Tracks opening cash balance against a configurable emergency cash reserve, highlighting real spendable headroom across dates (`YYYY-MM-DD`).
- **Expected vs. Due Date Modeling:** Distinguishes contractual due dates from realistic owner-expected settlement dates.

### 2. Combinatorial Pareto Rescue Optimizer
- **Shortfall Resolution:** Evaluates combinations of early-collection discounts, supplier payment extensions (`0–90` days), discretionary spend holds, and credit levers when projected cash breaches the reserve floor.
- **2D Pareto Frontier:** Plots cost vs. liquidity recovered so founders can compare non-dominated rescue packages cleanly.
- **Zero-Mutation Isolation:** Inspecting or saving a hypothetical rescue plan leaves underlying ledger items and cash records untouched.

### 3. Section 43B(h) Statutory Risk Radar
- **MSMED Horizon Tracking:** Monitors 15-day (no written contract) and 45-day (written contract) statutory payment windows.
- **Statutory Penalty Quantification:** Computes buyer tax disallowance exposure and compound monthly penal interest (`3×` RBI bank rate).
- **Demand Notice Readiness:** Surfaces buyer-level compliance risk and generates formal notice content from live overdue bills.

### 4. Stochastic Monte Carlo Risk Simulator & Shock Lab
- **Deterministic Delay Shock:** Stress-tests `7`, `15`, and `30`-day receivables delays to pinpoint deficit onset dates and root drivers.
- **1,000-Path Monte Carlo Engine:** Uses Box-Muller Gaussian sampling to model collection timing uncertainty and report **95% Liquidity Value-at-Risk (L-VaR)**.
- **Rescue Plan Robustness Check:** Validates whether selected rescue plans hold up under delayed buyer collections.

### 5. New Order Analyzer, Procurement & Capital Health
- **Pre-Acceptance Order Simulation:** Evaluates incoming purchase orders against existing working capital commitments before committing raw-material spend.
- **Safe Minimum Advance Calculator:** Calculates the exact upfront advance percentage required from the customer to avoid a negative cash dip during fulfillment.
- **Procurement & Capital Health:** Plans phased supplier procurement schedules alongside buyer reliability scoring.

### 6. Privacy-Preserving Fin-RAG & Telegram Voice/Text Copilot
- **In-App Cash Copilot (`Copilot.jsx`):** Natural-language financial Q&A powered by Google Gemini (`@google/genai`) or OpenAI-compatible configuration, grounded strictly in the active workspace's ledger, recurring rules, forecast, and offers. Automatically falls back to a deterministic rule-based Fin-RAG engine when no external LLM key is configured or on timeout.
- **Multi-Tenant Telegram Copilot (Text + Voice Notes):**
  - Self-serve connection in **Setup & Import** via **PC QR Code** (`t.me/<bot>?start=...`) or deep link, with live connection polling (`/api/telegram/status`, `/api/telegram/link-code`, `/api/telegram/unlink`).
  - Supports **production HTTPS webhooks** (`/api/webhooks/telegram` secured by HMAC-derived `X-Telegram-Bot-Api-Secret-Token`) as well as opt-in local polling (`TELEGRAM_MULTI_TENANT_POLLING=1`).
  - **Voice Note Support:** MSME founders can send voice messages in Telegram (`audio/ogg`, `opus`, `mpeg`, `mp4`, `m4a`, `wav`, `webm`; capped at 2 MB / 120 seconds) and receive grounded financial answers directly in chat.

### 7. Smart Ledger Ingestion & Bank Reconciliation
- **Multi-Format Imports:** Inspects, validates, and idempotently commits **CSV, XLSX, JSON, and Tally XML** files via `/api/workspaces/:workspaceId/imports/*`.
- **India-Ready Spreadsheet Flexibility:**
  - Automatically parses Indian dates (`DD-MM-YYYY`, `DD/MM/YYYY`, `YYYY-MM-DD`, Excel serial dates).
  - Auto-maps common Tally / Vyapar / Zoho / Excel header variations (`Party`, `Vendor`, `Bill No`, `Pending Amount`, `Due Date`, etc.).
  - Supports optional defaulting of missing expected dates to due dates alongside row-level review and inline overrides.
  - Enforces **CWE-1236 formula injection sanitization** and strict UTF-8 / magic-byte upload checks.
- **Tally Prime Sync & Bank Matching:** PowerShell Tally Prime XML sync pushes voucher diffs to an owner review queue (`Operations.jsx`), while Bank Matching reconciles statement credits/debits with partial settlement support and duplicate guards.

### 8. Morning Briefs, WhatsApp Automation & Razorpay Links
- **Scheduled Morning Cash Brief:** Configurable daily IST dispatch (`MORNING_BRIEF_ALLOW_SEND`, `MORNING_BRIEF_SCHEDULE=07:00`, `MORNING_BRIEF_WEBHOOK_URL`) summarizing opening cash, near-term deficit risk, and top actions.
- **Supervised WhatsApp Captures & Follow-Ups:** Stages incoming WhatsApp `ORDER|...` and `PROMISE|...` drafts from n8n workflows using per-business automation credentials (no blind auto-posting).
- **Razorpay Payment Links:** Generates payment links for overdue invoices and reconciles paid events idempotently via signature-verified `/api/webhooks/razorpay`.

### 9. Enterprise Security, Multi-Tenant Isolation & DPDP Trust Center
- **Authentication & RBAC:** Scrypt/salted password hashing (8–128 characters), opaque HTTP-only session cookies, HMAC-SHA256 CSRF validation, strict **Owner / Accountant** role checks, and configurable sliding/exponential auth rate limiting.
- **Trust Center (`TrustCenter.jsx` in Setup & Import):** Provides owner self-service for password updates, one-time emergency **recovery codes**, append-only workspace **audit logs** (`/trust/audit`), full workspace JSON **data export** (`/trust/export`), and **DPDP-compliant workspace & user account erasure**.

### 10. Luxury Kavach Design System & Localization
- **Interface:** Floating `PillNav` workspace switcher/header bar, light/dark mode support, and modular CSS components.
- **Multilingual UI:** Built-in client localization (`client/src/i18n/index.js`) supporting **English**, **Hindi (हिंदी)**, and **Kannada (ಕನ್ನಡ)**.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19 (`^19.2.0`), Vite 7 (`^7.1.9`), Recharts (`^3.2.1`), Custom CSS |
| **Backend** | Node.js 20+ / 22 LTS, Express 4.21, Mongoose 8.19, Zod 4, Multer 2.5, PapaParse 5.7, `read-excel-file` |
| **Database** | MongoDB 7.0 (Atlas / Local `mongod` / `mongodb-memory-server` for tests & ephemeral demo) |
| **AI & Voice** | Google Gemini (`@google/genai`), Optional OpenAI-compatible model config, Deterministic Offline Fin-RAG |
| **Integrations** | Telegram Bot API (Webhook + Voice Notes), Tally Prime XML Agent, n8n / WhatsApp Cloud, Razorpay Webhooks |
| **Testing** | Vitest 4.1, Supertest 7.1, React Testing Library 16.3, jsdom 29 |

---

## Getting Started

### Prerequisites

- **Node.js:** `v20.x` or `v22.x` LTS
- **npm:** `v10.x` or higher
- **MongoDB:** Local MongoDB (`mongodb://127.0.0.1:27017/cashflow_copilot`) or MongoDB Atlas URI (not required for `npm run demo` or `npm test`, which run in-memory MongoDB)

---

### Local Development Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/raunakraj-01/Fin-Copilot.git
   cd Fin-Copilot
   ```

2. **Install server and client dependencies:**
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```

3. **Configure environment variables:**
   ```bash
   cp server/.env.example server/.env
   ```
   Key core settings in `server/.env` (see [`server/.env.example`](server/.env.example) for all optional flags including `GEMINI_*`, `TELEGRAM_*`, `RAZORPAY_*`, `MORNING_BRIEF_*`, and `RATE_LIMIT_*`):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/cashflow_copilot
   CLIENT_ORIGIN=http://localhost:5173
   ALLOWED_ORIGINS=http://localhost:5173
   NODE_ENV=development
   ```

4. **Verify database connectivity & optionally seed realistic data:**
   ```bash
   npm run db:check
   npm run seed:realworld
   ```

5. **Run development servers (two terminals):**
   ```bash
   # Terminal 1: Express API on port 5000 (auto-reload via --watch)
   npm run dev

   # Terminal 2: Vite React app on port 5173
   npm --prefix client run dev
   ```
   Open `http://localhost:5173` in your browser.

---

### One-Click Isolated Demo

Launch a self-contained ephemeral demo backed by `mongodb-memory-server` (no local MongoDB setup needed; changes reset on exit):

```bash
npm run demo
```

1. Open `http://localhost:5000`.
2. Either click **Try demo** / **Use seeded demo workspace** on the auth screen, or register a new account (passwords must be `8–128` characters) and explore the pre-loaded Indian MSME manufacturing dataset.

---

### Docker Containerized Run

Build and start the production container alongside MongoDB 7.0 via [`docker-compose.yml`](docker-compose.yml):

```bash
cp .env.production.example .env.production
# Update SESSION_SECRET and any integration keys in .env.production
docker compose --env-file .env.production up -d --build
```

- Application URL: `http://localhost:5000`
- Liveness check: `http://localhost:5000/api/healthz`
- Readiness check: `http://localhost:5000/api/readyz`

---

## Deployment

Production blueprints are included in the repository:

- **Enterprise Runbook:** See [`DEPLOYMENT.md`](DEPLOYMENT.md) for Docker Compose, AWS ECS Fargate, Google Cloud Run, Caddy TLS reverse proxy setup, and SRE health probes.
- **Render:** [`render.yaml`](render.yaml) builds from [`Dockerfile`](Dockerfile) with health checks on `/api/healthz`. Set `NODE_ENV=production`, `PORT=5000`, `MONGODB_URI`, and optional keys such as `GEMINI_API_KEY` and `TELEGRAM_BOT_TOKEN` in Render environment settings.
- **Vercel:** [`vercel.json`](vercel.json) + [`api/index.js`](api/index.js) provide serverless `/api/*` routing alongside the built static client (`client/dist`).

---

## Guided Demo Scenario

Reproduce the flagship MSME liquidity crunch workflow:

1. Open `http://localhost:5173` (or `http://localhost:5000` in `npm run demo`).
2. Create an account or launch the **Try demo** Indian MSME workspace (or create a workspace with `asOfDate: 2026-11-01`, `₹2,00,000` opening cash, `₹0` reserve, and import [`fixtures/receivables.csv`](fixtures/receivables.csv) and [`fixtures/payables.csv`](fixtures/payables.csv)).
3. **Dashboard (Cash Outlook):** Inspect the 90-day trajectory showing the projected shortfall onset and daily movement breakdown.
4. **Rescue Planner:** Click **Find rescue options** to compute candidate packages on the Pareto cost-vs-cash frontier and verify zero ledger mutation.
5. **Buyer Search (New Order Analyzer):** Model an incoming order (e.g., `₹8,00,000` order value with `₹5,00,000` raw material cost) to compute the safe minimum customer advance %.
6. **RAG Assistant / Telegram:** Ask live questions in the Copilot tab—or scan the QR code in **Setup → Telegram Connect** to query balances and send voice notes from Telegram.

---

## API Reference

All monetary fields are encoded as **integer paise** (`₹1.00 = 100 paise`) and dates as `YYYY-MM-DD`. Workspace routes enforce authenticated session membership and CSRF headers.

### Health & Auth
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Basic service health & demo mode status |
| `GET` | `/api/healthz` | Container liveness probe |
| `GET` | `/api/readyz` | Readiness probe (DB state, uptime, heap usage) |
| `POST` | `/api/auth/register` / `/login` / `/logout` | Session authentication (`8–128` char password) |
| `POST` | `/api/auth/recovery-codes` / `/recover` | Generate & redeem single-use recovery codes |
| `DELETE` | `/api/auth/account` | Permanent DPDP user account erasure |

### Workspaces, Imports & Core Finance
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/workspaces/demo` | Provision an isolated demo workspace |
| `GET/POST` | `/api/workspaces` | List or create business workspaces |
| `PATCH/DELETE` | `/api/workspaces/:workspaceId` | Update settings or erase workspace (Owner) |
| `POST` | `/api/workspaces/:workspaceId/imports/inspect` | Parse & normalize CSV/XLSX/JSON/XML uploads |
| `POST` | `/api/workspaces/:workspaceId/imports/:batchId/commit` | Idempotently commit inspected import batch |
| `GET` | `/api/workspaces/:workspaceId/forecast` | Compute deterministic cash forecast (`?horizonDays=90`) |
| `POST` | `/api/workspaces/:workspaceId/shock/analyze` | Stress-test receivable delays & liquidity risk |
| `POST` | `/api/workspaces/:workspaceId/rescue/analyze` | Generate Pareto-optimal rescue plans |
| `POST` | `/api/workspaces/:workspaceId/orders/analyze` | Evaluate prospective order advance requirements |

### AI, Telegram, Operations & Trust
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/workspaces/:workspaceId/copilot/chat` | Query Gemini / deterministic Fin-RAG copilot |
| `GET/POST` | `/api/workspaces/:workspaceId/telegram/status` · `/link-code` · `/unlink` | Self-serve QR / deep-link Telegram workspace binding |
| `POST` | `/api/webhooks/telegram` | Telegram Bot webhook (text + voice note updates) |
| `GET` | `/api/workspaces/:workspaceId/trust/audit` · `/export` | Owner audit log & full JSON workspace export |
| `POST/GET` | `/api/workspaces/:workspaceId/sync/*` | Tally Prime XML sync & owner change-review queue |
| `POST` | `/api/workspaces/:workspaceId/bank/*` | Bank statement matching & partial settlement |
| `POST` | `/api/capture-automation/messages` | Ingest supervised WhatsApp captures (`n8n`) |
| `POST` | `/api/webhooks/razorpay` | Signature-verified Razorpay payment confirmation |

---

## Verification & Quality Assurance

The automated Vitest suite runs across **55 test files (295 passing tests)** covering financial invariants, CWE-1236 sanitization, auth/multi-tenant isolation, Telegram text & voice flows, flexible Indian CSV/XLSX imports, and React UI behavior using isolated in-memory MongoDB instances:

```bash
# Run the complete server + UI test suite
npm test

# Run a focused test file
npm --prefix server test -- tests/finance-api.test.js

# Verify client production bundle build
npm run build
```

Verified guarantees include:
- **Integer Paise Invariance:** Zero floating-point drift across 90-day roll-forward balances.
- **Hypothetical Plan Isolation:** Order modeling, shock tests, and rescue plans leave actual ledger items untouched.
- **Tenant & Role Boundaries:** Cross-workspace reads/mutations and unauthorized Accountant actions fail closed at the middleware/service layer.

---

## Directory Structure

```text
Fin-Copilot/
├── api/                         # Vercel serverless Express entrypoint
├── client/                      # React 19 + Vite frontend SPA
│   ├── public/                  # Brand assets, SW/manifest, Tally agent, templates, workflows
│   └── src/
│       ├── app/                 # Root App shell, routing, navigation & logo
│       ├── components/          # Reusable UI (TrustCenter, TelegramConnect, PillNav, modals)
│       ├── i18n/                # EN / HI / KN translations
│       ├── pages/               # Outlook, OrderAnalyzer, RescuePlanner, CashShockLab, Copilot, Operations, SetupImport
│       ├── services/            # Frontend API/session clients
│       └── utils/               # Formatting & client QR SVG helpers
├── server/                      # Express API, MongoDB models & domain engines
│   ├── scripts/                 # DB check, demo runner, real-world seed, integration checks
│   ├── src/
│   │   ├── config/              # Environment, DB, and runtime configuration
│   │   ├── controllers/         # HTTP request handlers
│   │   ├── middleware/          # Session auth, CSRF, rate limiting, RBAC, uploads
│   │   ├── models/              # Mongoose schemas (BusinessWorkspace, LedgerItem, TelegramLink, etc.)
│   │   ├── routes/              # REST API & webhook routes
│   │   ├── services/            # Finance, Rescue, Orders, Imports, AI/Telegram Fin-RAG, Tally, Bank
│   │   └── validators/          # Zod input schemas
│   └── tests/                   # Vitest + Supertest + RTL suite (55 files, 295 tests)
├── docs/                        # Architecture specs, API contract, auth, backup/restore, acceptance docs
├── fixtures/                    # Synthetic CSV & multi-tenant demo datasets
├── AGENTS.md                    # Repository engineering & testing guidelines
├── DEPLOYMENT.md                # Docker, ECS, Cloud Run & SSL deployment runbook
├── Dockerfile                   # Multi-stage production container build
├── docker-compose.yml           # App + MongoDB 7.0 local/staging orchestration
├── render.yaml                  # Render Docker web service configuration
├── vercel.json                  # Vercel build & /api/* rewrite configuration
├── design.md                    # Kavach visual & UI design guidelines
└── package.json                 # Monorepo root scripts
```

---

## Repository Notes

- **Contributing & Code Conventions:** See [`AGENTS.md`](AGENTS.md) for formatting, testing rules, integer-paise money rules, and security boundaries.
- **Licensing:** No standalone `LICENSE` file is currently distributed in the repository root; consult the repository owner before redistributing.
