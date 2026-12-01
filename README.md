<div align="center">

<img src="client/src/app/logo.svg" width="72" alt="Kavach shield logo" />

# Kavach Fin-Copilot

**See the cash cliff 90 days out — and find the way around it.**

A deterministic cash-flow command center for Indian MSMEs: forecast, stress-test, rescue, and stay on the right side of Section 43B(h).

<br />

[![React](https://img.shields.io/badge/React-19-16332d?style=for-the-badge&logo=react&logoColor=2ebd85)](https://react.dev/)
[![Node](https://img.shields.io/badge/Node-20%20%7C%2022%20LTS-16332d?style=for-the-badge&logo=node.js&logoColor=2ebd85)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-16332d?style=for-the-badge&logo=mongodb&logoColor=2ebd85)](https://www.mongodb.com/)
[![Vite](https://img.shields.io/badge/Vite-7-16332d?style=for-the-badge&logo=vite&logoColor=2ebd85)](https://vitejs.dev/)
[![Tests](https://img.shields.io/badge/tests-326%20passing-2ebd85?style=for-the-badge&logo=vitest&logoColor=white)](#-tested-like-it-handles-money)

[**Quick start**](#-quick-start) &nbsp;·&nbsp; [**Tour**](#-a-quick-tour) &nbsp;·&nbsp; [**Features**](#-whats-inside) &nbsp;·&nbsp; [**Architecture**](#-architecture) &nbsp;·&nbsp; [**API**](#-reference)

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/hero-dark.jpg" />
  <img src="docs/assets/readme/hero-light.jpg" alt="Kavach Cash Outlook: risk banner, four cash metrics and a 90-day closing cash forecast that dips below zero" width="100%" />
</picture>

<sub>Synthetic demo workspace. The hero follows your GitHub theme — switch to dark mode to see the other half.</sub>

</div>

<br />

## ◆ Why Kavach

India's MSMEs pay suppliers and wages in 7–15 days but wait 60–120 days to be paid. Ledgers like Tally record what already happened; nobody tells the owner **which Tuesday the cash runs out**, **which order is safe to accept**, or **which mix of levers fixes the gap for the least money**.

<table>
<tr>
<td align="center" width="33%"><h3>6.3 crore</h3><sub>MSMEs — 30%+ of GDP, 40% of exports</sub></td>
<td align="center" width="33%"><h3>₹12.8 lakh crore</h3><sub>locked in delayed B2B receivables</sub></td>
<td align="center" width="33%"><h3>45 days</h3><sub>before Section 43B(h) disallows the buyer's deduction</sub></td>
</tr>
</table>

Kavach turns an owner's invoices, bills and bank balance into a day-by-day 90-day forecast, then answers the next question for them — with arithmetic you can audit, not guesses.

<br />

## ◆ What's inside

<table>
<tr>
<td width="50%" valign="top">

#### 📈 90-day cash roll-forward
Every rupee as integer paise. Reserve-aware "safe to spend", first negative day, next reserve breach, and the payments that cause them.

</td>
<td width="50%" valign="top">

#### 🛟 Pareto rescue planner
Searches combinations of early collections, supplier extensions and spend holds, then plots cost against cash recovered. Viewing a plan never touches real records.

</td>
</tr>
<tr>
<td valign="top">

#### 🎲 Monte Carlo & Shock Lab
1,000 Box-Muller paths of buyer payment timing → deficit probability and 95% Liquidity Value-at-Risk. Deterministic 7/15/30-day delay shocks alongside.

</td>
<td valign="top">

#### ⚖️ Section 43B(h) radar
Tracks the 15- and 45-day MSMED windows, quantifies tax disallowance and 3× RBI-rate penal interest, and drafts the demand notice.

</td>
</tr>
<tr>
<td valign="top">

#### 🧾 New order analyzer
Models a purchase order against existing commitments and returns the **minimum customer advance** that keeps cash above zero through fulfilment.

</td>
<td valign="top">

#### 💬 Fin-RAG copilot + Telegram
Ask in plain language, in the app or from Telegram — text or voice notes. Grounded in the workspace ledger, with a deterministic fallback when no LLM key is set.

</td>
</tr>
<tr>
<td valign="top">

#### 📥 India-ready ingestion
CSV, XLSX, JSON and Tally XML. Indian date formats, Tally/Vyapar/Zoho header mapping, row-level review, formula-injection sanitising, bank statement matching.

</td>
<td valign="top">

#### ⚡ Automation
Morning cash brief, supervised WhatsApp order/promise capture via n8n, Razorpay payment links with signature-verified webhooks, Tally sync review queue.

</td>
</tr>
<tr>
<td valign="top">

#### 🔎 Feature search
Press <kbd>/</kbd> or <kbd>Ctrl</kbd> <kbd>K</kbd> anywhere. Type "telegram" or "monte carlo" and Kavach takes you there and shows just that card.

</td>
<td valign="top">

#### 🔐 Built to hold financial data
Session cookies, HMAC CSRF, Owner/Accountant roles, strict per-business isolation, recovery codes, audit log, data export and DPDP account erasure.

</td>
</tr>
</table>

<p align="center"><sub>Fully localised in <b>English</b>, <b>हिंदी</b> and <b>ಕನ್ನಡ</b> · light and dark themes · works down to phone width</sub></p>

<br />

## ◆ A quick tour

<img src="docs/assets/readme/search.jpg" alt="Search field open in the navigation bar with 'monte' typed and the Monte Carlo risk engine as the top result" width="100%" />
<p align="center"><sub><b>Search from anywhere.</b> Results are grouped by page and match related words — "bot" finds Telegram, "msme" finds 43B(h).</sub></p>

<br />

<table>
<tr>
<td width="50%"><img src="docs/assets/readme/monte-carlo.jpg" alt="Monte Carlo engine showing 100% deficit probability, 95% L-VaR of minus 6.82 lakh rupees and P10/P50/P90 cash corridors" /></td>
<td width="50%"><img src="docs/assets/readme/rescue.jpg" alt="Rescue Planner with current lowest cash, first negative day, 1,023 combinations evaluated and a Pareto frontier chart" /></td>
</tr>
<tr>
<td align="center"><sub><b>Monte Carlo.</b> P10 / P50 / P90 cash corridors and Liquidity VaR across 1,000 runs.</sub></td>
<td align="center"><sub><b>Rescue Planner.</b> 1,023 combinations scored; only non-dominated plans survive.</sub></td>
</tr>
</table>

<br />

<table>
<tr>
<td width="33%"><img src="docs/assets/readme/mobile-dashboard.jpg" alt="Cash Outlook on a phone" /></td>
<td width="33%"><img src="docs/assets/readme/mobile-search.jpg" alt="Search open on a phone with Telegram connect as the result" /></td>
<td width="33%"><img src="docs/assets/readme/mobile-telegram.jpg" alt="Telegram connect card shown on its own after searching on a phone" /></td>
</tr>
<tr>
<td align="center" colspan="3"><sub><b>On a phone.</b> Same app, same data — down to 400px.</sub></td>
</tr>
</table>

<br />

## ◆ Quick start

**Try it in one command.** No MongoDB needed — the demo runs on a throwaway in-memory database and forgets everything on exit.

```bash
npm --prefix server install && npm --prefix client install
npm run demo
```

Open **http://localhost:5000**, create an account (8+ character password), then pick **Try our demo** from the business menu to load a sample Indian manufacturer that is about to run out of cash.

<details>
<summary><b>Local development with a real database</b></summary>

<br />

Requires Node.js 20 or 22 LTS and MongoDB (local `mongod` or Atlas).

```bash
git clone https://github.com/raunakraj-01/Fin-Copilot.git
cd Fin-Copilot

npm --prefix server install
npm --prefix client install
cp server/.env.example server/.env      # then set MONGODB_URI

npm run db:check                         # verify the connection
npm run seed:realworld                   # optional realistic data
```

```bash
npm run dev                    # terminal 1 · API on :5000, auto-reload
npm --prefix client run dev    # terminal 2 · Vite on :5173
```

Minimum `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/cashflow_copilot
CLIENT_ORIGIN=http://localhost:5173
ALLOWED_ORIGINS=http://localhost:5173
NODE_ENV=development
```

Everything else — `GEMINI_*`, `OPENAI_*`, `TELEGRAM_*`, `RAZORPAY_*`, `MORNING_BRIEF_*`, `RATE_LIMIT_*` — is optional and documented in [`server/.env.example`](server/.env.example).

</details>

<details>
<summary><b>Docker</b></summary>

<br />

```bash
cp .env.production.example .env.production   # set SESSION_SECRET and any keys
docker compose --env-file .env.production up -d --build
```

App on `http://localhost:5000` · liveness `/api/healthz` · readiness `/api/readyz`

</details>

<details>
<summary><b>A five-minute demo script</b></summary>

<br />

1. **Dashboard** — the risk banner names the day cash goes negative and the payment that causes it.
2. Press <kbd>/</kbd>, type **monte**, press <kbd>Enter</kbd> — run 1,000 simulated futures.
3. **Rescue Planner** → *Find rescue options* — compare plans on the Pareto frontier; your records stay unchanged.
4. **Buyer search** — model an ₹8,00,000 order with ₹5,00,000 of raw material and read the minimum safe advance.
5. **RAG Assistant** — ask *"when do I run out of cash?"*, or link Telegram from **Setup → Connections & security** and ask from your phone.

</details>

<br />

## ◆ Architecture

```mermaid
flowchart LR
    subgraph Client["React 19 · Vite"]
        UI["Dashboard · Rescue · Shock Lab · Orders<br/>Copilot · Operations · Setup · Action Center"]
    end

    subgraph API["Express gateway"]
        Guard["Sessions · CSRF · rate limits<br/>Owner / Accountant RBAC<br/>per-business scoping"]
    end

    subgraph Engines["Deterministic engines"]
        F["90-day forecast<br/>integer paise"]
        R["Pareto rescue<br/>no-mutation plans"]
        M["Monte Carlo<br/>& delay shock"]
        S["Section 43B(h)<br/>auditor"]
    end

    subgraph Channels["Intelligence & channels"]
        AI["Gemini Fin-RAG<br/>+ offline fallback"]
        TG["Telegram<br/>text & voice"]
        IO["Tally sync · bank matching<br/>WhatsApp · Razorpay"]
    end

    DB[("MongoDB 7")]

    Client -- "HTTPS · cookies · CSRF" --> API
    API --> Engines
    API --> Channels
    Engines --> DB
    Channels --> DB
```

Every financial answer starts in a deterministic engine. Language models only choose how to explain numbers the engines already produced — they never invent them.

<br />

## ◆ Tested like it handles money

```bash
npm test                                                   # full suite
npm --prefix server test -- tests/finance-api.test.js      # one file
npm run build                                              # production bundle
```

**58 test files · 326 tests**, run against isolated in-memory MongoDB instances. The invariants they guard:

| Guarantee | What it means |
| :-- | :-- |
| **Integer paise** | Money is never a float. 90 days of roll-forward, zero rounding drift. |
| **Hypotheticals stay hypothetical** | Rescue plans, order models and shock tests leave real records untouched. |
| **Tenants never touch** | Cross-business reads and writes, and Accountant-only overreach, fail closed. |
| **Hostile input is inert** | Spreadsheet formula injection (CWE-1236) is neutralised on import; uploads are checked by magic bytes. |

<br />

## ◆ Built with

<p>
<img src="https://img.shields.io/badge/React_19-16332d?style=flat-square&logo=react&logoColor=2ebd85" alt="React 19" />
<img src="https://img.shields.io/badge/Vite_7-16332d?style=flat-square&logo=vite&logoColor=2ebd85" alt="Vite 7" />
<img src="https://img.shields.io/badge/Recharts_3-16332d?style=flat-square" alt="Recharts 3" />
<img src="https://img.shields.io/badge/Express_4-16332d?style=flat-square&logo=express&logoColor=2ebd85" alt="Express 4" />
<img src="https://img.shields.io/badge/Mongoose_8-16332d?style=flat-square&logo=mongoose&logoColor=2ebd85" alt="Mongoose 8" />
<img src="https://img.shields.io/badge/Zod_4-16332d?style=flat-square&logo=zod&logoColor=2ebd85" alt="Zod 4" />
<img src="https://img.shields.io/badge/Gemini-16332d?style=flat-square&logo=googlegemini&logoColor=2ebd85" alt="Google Gemini" />
<img src="https://img.shields.io/badge/Telegram_Bot_API-16332d?style=flat-square&logo=telegram&logoColor=2ebd85" alt="Telegram Bot API" />
<img src="https://img.shields.io/badge/Razorpay-16332d?style=flat-square&logo=razorpay&logoColor=2ebd85" alt="Razorpay" />
<img src="https://img.shields.io/badge/Vitest_4-16332d?style=flat-square&logo=vitest&logoColor=2ebd85" alt="Vitest 4" />
<img src="https://img.shields.io/badge/Testing_Library-16332d?style=flat-square&logo=testinglibrary&logoColor=2ebd85" alt="React Testing Library" />
<img src="https://img.shields.io/badge/Docker-16332d?style=flat-square&logo=docker&logoColor=2ebd85" alt="Docker" />
</p>

<br />

## ◆ Deploy

| Target | How |
| :-- | :-- |
| **Render** | [`render.yaml`](render.yaml) builds the [`Dockerfile`](Dockerfile), health-checked on `/api/healthz`. Set `NODE_ENV`, `PORT`, `MONGODB_URI` and any optional keys. |
| **Vercel** | [`vercel.json`](vercel.json) + [`api/index.js`](api/index.js) serve `/api/*` serverless beside the static `client/dist`. |
| **Anywhere with Docker** | [`DEPLOYMENT.md`](DEPLOYMENT.md) covers Compose, AWS ECS Fargate, Cloud Run, Caddy TLS and SRE probes. |

<br />

## ◆ Reference

All money is **integer paise** (`₹1.00 = 100`), all dates `YYYY-MM-DD`. Workspace routes require a signed-in member and a CSRF header.

<details>
<summary><b>API endpoints</b></summary>

<br />

**Health & auth**

| Method | Endpoint | Purpose |
| :-- | :-- | :-- |
| `GET` | `/api/health` · `/api/healthz` · `/api/readyz` | Service status, liveness, readiness |
| `POST` | `/api/auth/register` · `/login` · `/logout` | Session authentication |
| `POST` | `/api/auth/recovery-codes` · `/recover` | One-time recovery codes |
| `DELETE` | `/api/auth/account` | DPDP account erasure |

**Workspaces & engines**

| Method | Endpoint | Purpose |
| :-- | :-- | :-- |
| `POST` | `/api/workspaces/demo` | Provision a demo workspace |
| `GET` `POST` | `/api/workspaces` | List or create businesses |
| `PATCH` `DELETE` | `/api/workspaces/:id` | Update or erase (Owner) |
| `POST` | `/api/workspaces/:id/imports/inspect` | Parse CSV / XLSX / JSON / XML |
| `POST` | `/api/workspaces/:id/imports/:batchId/commit` | Idempotent import commit |
| `GET` | `/api/workspaces/:id/forecast` | 90-day forecast (`?horizonDays=`) |
| `POST` | `/api/workspaces/:id/shock/analyze` | Delay stress test |
| `POST` | `/api/workspaces/:id/rescue/analyze` | Pareto rescue plans |
| `POST` | `/api/workspaces/:id/orders/analyze` | Order advance requirement |

**AI, channels & trust**

| Method | Endpoint | Purpose |
| :-- | :-- | :-- |
| `POST` | `/api/workspaces/:id/copilot/chat` | Fin-RAG copilot |
| `GET` `POST` | `/api/workspaces/:id/telegram/status` · `/link-code` · `/unlink` | Telegram linking |
| `POST` | `/api/webhooks/telegram` | Telegram updates (text + voice) |
| `POST` `GET` | `/api/workspaces/:id/sync/*` | Tally sync & review queue |
| `POST` | `/api/workspaces/:id/bank/*` | Bank matching |
| `GET` | `/api/workspaces/:id/trust/audit` · `/export` | Audit log & data export |
| `POST` | `/api/capture-automation/messages` | Supervised WhatsApp captures |
| `POST` | `/api/webhooks/razorpay` | Verified payment confirmation |

</details>

<details>
<summary><b>Project layout</b></summary>

<br />

```text
Fin-Copilot/
├── client/src/
│   ├── app/            App shell, routing, navigation
│   ├── pages/          Outlook · RescuePlanner · CashShockLab · OrderAnalyzer
│   │                   Copilot · Operations · ActionCenter · SetupImport
│   ├── components/     Engines, desks, PillNav, FeatureSearch, PageSections
│   ├── search/         Feature search index and result isolation
│   ├── i18n/           English · Hindi · Kannada
│   └── services/       API and session clients
├── server/
│   ├── src/
│   │   ├── routes/ controllers/ middleware/ validators/
│   │   ├── models/     Mongoose schemas
│   │   └── services/   finance/forecast.js and every engine built on it
│   ├── scripts/        demo runner, seeders, DB checks
│   └── tests/          Vitest · Supertest · Testing Library
├── fixtures/           Synthetic CSVs
├── docs/               Specs, API contract, auth, backup & restore
├── api/                Vercel entrypoint
└── Dockerfile · docker-compose.yml · render.yaml · vercel.json
```

</details>

<details>
<summary><b>Contributing</b></summary>

<br />

Read [`AGENTS.md`](AGENTS.md) first — it covers formatting, test naming, the integer-paise and `YYYY-MM-DD` rules, and the security boundaries every financial API must keep. Forecast maths lives only in `server/src/services/finance/forecast.js`; rescue and order engines reuse it.

</details>

<br />

---

<div align="center">

<img src="client/src/app/logo.svg" width="28" alt="" />

<sub><b>Kavach</b> — <i>kavach</i> (कवच) means armour.<br />Built for the suppliers who keep India's factories running.</sub>

<br /><br />

<sub>No standalone licence file is distributed yet — ask the repository owner before redistributing.</sub>

</div>
