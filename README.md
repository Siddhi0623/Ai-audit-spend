# AI Spend Audit

> Free AI tool spend audit for startups. Find out in 3 minutes if you're overpaying for Cursor, Claude, ChatGPT, GitHub Copilot, Gemini, Windsurf, and more.

**Live URL:** https://ai-spend-audit.vercel.app *(deploy to get your URL)*

---

## What it does

The app helps startup teams identify over-spending on AI subscriptions by auditing:
- Whether they're on the correct plan tier for their team size
- Whether cheaper alternatives exist for their specific use case
- Whether API users are taking advantage of credits/caching discounts
- Whether annual billing would save 15–20% over monthly

Results include a per-tool breakdown with savings estimates, an AI-generated prose summary, and a shareable public URL teams can paste into a board update or Slack channel.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) + TypeScript |
| Styling | Tailwind CSS v4 |
| Database | Supabase (PostgreSQL + Row Level Security) |
| AI | Anthropic API (Claude claude-opus-4-7) |
| Hosting | Vercel |

---

## Setup Instructions

### 1. Clone the repo

```bash
git clone https://github.com/your-username/ai-spend-audit.git
cd ai-spend-audit
npm install
```

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your credentials:

```env
ANTHROPIC_API_KEY=sk-ant-...
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Set up Supabase

1. Create a project at https://app.supabase.com
2. Go to SQL Editor and run the contents of `supabase/schema.sql`
3. Copy your project URL and API keys from Project Settings → API

### 4. Run locally

```bash
npm run dev
```

Open http://localhost:3000

**Note:** The app works without Supabase or Anthropic configured — audit runs and results display, but persistence and AI summary are skipped.

---

## Deployment (Vercel)

```bash
npm i -g vercel
vercel

# Set environment variables in Vercel dashboard or:
vercel env add ANTHROPIC_API_KEY
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add NEXT_PUBLIC_APP_URL
```

---

## Running Tests

```bash
npm test          # Run audit engine unit tests (11 tests)
npm run typecheck # TypeScript type check
npm run lint      # ESLint
npm run build     # Production build
```

---

## 5 Key Architecture Decisions

### 1. Deterministic audit logic — no LLM for recommendations
All savings recommendations are pure TypeScript rules in `lib/audit-engine.ts` with cited pricing sources. The LLM (Claude) is used only for the 100-word prose summary — never for the actual math. This makes recommendations reproducible, testable, and trustworthy. Users can verify every number.

**Tradeoff:** Requires manual maintenance when pricing changes. Mitigated by `PRICING_DATA.md` with source URLs and verification dates, and a monthly update policy.

### 2. No authentication required
Audits are identified by a random 10-character nanoid (62^10 ≈ 8×10^17 combinations). Reports are public by design — shareable with zero friction. Private fields (email) are stripped from the public API response.

**Tradeoff:** No way to edit an audit after submission. Users must create a new audit. Acceptable for the MVP.

### 3. Graceful degradation
Missing Anthropic key → audit runs, summary omitted. Missing Supabase → audit runs, results returned in API response and cached in `sessionStorage`. The form's `localStorage` persistence means no user data is lost on page refresh.

**Tradeoff:** `sessionStorage` is tab-scoped — opening the report in a new tab before the cache is set requires a database round trip. Mitigated by caching immediately on API response.

### 4. In-memory rate limiting
The `/api/audit` route has a 10 req/min per-IP rate limit using a simple `Map`. Fast and zero-dependency.

**Tradeoff:** Resets on cold start; doesn't share state across serverless instances. A production deployment should use Redis (Upstash + Vercel KV) for distributed rate limiting. Documented as a known limitation.

### 5. Client-side result caching via sessionStorage
After a fresh audit, the full result is stored in `sessionStorage`. The report page reads from cache first — zero latency for the user who just ran the audit. Falls back to the DB API for shared links.

**Tradeoff:** sessionStorage is tab-scoped and ephemeral. Users who close the tab and return via a bookmarked URL hit the API. Acceptable because reports are persisted in Supabase.

---

## Required Files

| File | Purpose |
|------|---------|
| [README.md](README.md) | This file |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System diagram, data flow, stack reasoning |
| [DEVLOG.md](DEVLOG.md) | Day-by-day development journal |
| [REFLECTION.md](REFLECTION.md) | 5 reflection questions answered |
| [TESTS.md](TESTS.md) | Test documentation and how to run |
| [PRICING_DATA.md](PRICING_DATA.md) | Pricing sources with URLs and verification dates |
| [PROMPTS.md](PROMPTS.md) | AI prompts, reasoning, failed attempts |
| [GTM.md](GTM.md) | Go-to-market strategy |
| [ECONOMICS.md](ECONOMICS.md) | Unit economics and path to $1M ARR |
| [USER_INTERVIEWS.md](USER_INTERVIEWS.md) | 3 user interviews with design changes |
| [LANDING_COPY.md](LANDING_COPY.md) | All landing page copy |
| [METRICS.md](METRICS.md) | North star, input metrics, instrumentation |
| [supabase/schema.sql](supabase/schema.sql) | Database schema and RLS policies |
| [.github/workflows/ci.yml](.github/workflows/ci.yml) | CI pipeline |

---

## License

MIT
