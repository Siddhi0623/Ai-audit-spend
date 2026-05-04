# Architecture

## System Diagram

```mermaid
graph TD
    User["User Browser"] -->|"Enter tool spend"| Form["Audit Form\n/audit"]
    Form -->|"POST /api/audit"| AuditAPI["Audit API Route\n(Next.js Server)"]
    AuditAPI -->|"runAudit()"| Engine["Audit Engine\nlib/audit-engine.ts"]
    Engine -->|"Deterministic rules"| Results["AuditResult"]
    Results -->|"generateAuditSummary()"| Anthropic["Anthropic API\nClaude claude-opus-4-7"]
    Results --> DB["Supabase PostgreSQL\naudits table"]
    AuditAPI -->|"{ id, audit }"| Form
    Form -->|"sessionStorage cache + redirect"| Report["Report Page\n/report/:id"]
    Report -->|"Read from sessionStorage"| Report
    Report -->|"GET /api/report/:id (fallback)"| ReportAPI["Report API Route"]
    ReportAPI -->|"SELECT * FROM audits"| DB
    User -->|"Email opt-in"| LeadAPI["Lead Capture API\nPOST /api/leads"]
    LeadAPI --> DB
```

## Data Flow

### Audit creation flow

1. User fills the multi-tool form at `/audit`
2. Form state is persisted to `localStorage` on every change (survives page refresh)
3. On submit, `POST /api/audit` is called with `{ tools: ToolEntry[] }`
4. Server runs `runAudit()` — **fully deterministic, no AI involved in the math**
5. Server calls `generateAuditSummary()` — Anthropic API, ~100 word prose summary
6. Result is persisted to Supabase `audits` table
7. API returns `{ id, audit }` — full result object in the response
8. Client caches result in `sessionStorage` keyed by ID
9. Client redirects to `/report/:id`

### Report viewing flow

1. `/report/:id` loads and checks `sessionStorage` for a cached result
2. If found: renders immediately, no network round trip
3. If not found (e.g. shared link): `GET /api/report/:id` fetches from Supabase
4. Report is **publicly accessible** by ID — shareable with no auth required
5. Private fields (email) are stripped from the public API response

### Lead capture flow

1. After seeing results, user can optionally submit their email
2. `POST /api/leads` with honeypot field (anti-spam)
3. Upserted to `leads` table; linked to audit via `audit_id`
4. Audit record updated with email for future transactional email

## Stack Reasoning

| Layer | Choice | Reason |
|-------|--------|--------|
| Framework | Next.js 15 (App Router) | Server components, API routes, built-in Vercel deployment, TypeScript first-class |
| Styling | Tailwind CSS | Fastest path to polished, responsive UI without a design system overhead |
| Database | Supabase (PostgreSQL) | Managed Postgres, built-in RLS, real-time potential, generous free tier |
| AI | Anthropic Claude claude-opus-4-7 | Best prose quality for financial summaries; natural fit for an Anthropic audit tool |
| Hosting | Vercel | Zero-config Next.js deployment, edge network, preview URLs per branch |
| Auth | None (by design) | Audits are public by URL; no user accounts reduces friction and attack surface |

## Key Design Decisions

### 1. Audit logic is 100% deterministic
The audit engine never calls an LLM to decide if someone is overpaying. All rules are explicit code in `lib/audit-engine.ts`, with cited pricing sources in `PRICING_DATA.md`. This makes the recommendations auditable, reproducible, and trustworthy. The LLM is used only for the prose summary — cosmetic, not decisional.

### 2. No auth required
Audits are identified by a random 10-character nanoid. The chance of guessing a valid ID is negligible (62^10 ≈ 8.4 × 10^17 combinations). This lets users share reports freely without login friction.

### 3. Graceful degradation
- If Anthropic API is unavailable: audit runs fine, summary is omitted
- If Supabase is unavailable: audit result is returned from API and cached client-side; shareable URL won't work until DB is healthy
- If JavaScript fails: no functionality (this is a Next.js client app — considered acceptable for the MVP)

### 4. Rate limiting
A simple in-memory rate limiter (10 requests/minute per IP) protects the `/api/audit` endpoint from abuse. For production scale, this should be replaced with Redis or an edge-layer solution (Vercel rate limiting, Upstash).

## Scalability Discussion

**Current architecture scales to ~10,000 audits/month** with no changes.

At higher volume:
- **Rate limiting**: Replace in-memory map with Upstash Redis + Vercel KV
- **AI summary**: Move to async background job (queue) to avoid blocking the API response
- **Supabase**: Upgrade to Pro plan for higher connection limits and PITR
- **Read scaling**: Supabase read replicas or a CDN cache layer for popular shared reports
- **Pricing data**: Move from hardcoded TypeScript to a database table, enabling non-developer updates via admin UI

The audit engine itself is stateless and CPU-bound — it scales horizontally with no shared state.
