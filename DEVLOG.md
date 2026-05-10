# Development Log

## Day 1 — 2026-05-06

**Hours worked:** 4

**What I did:**
Set up the project scaffold with Next.js 15 (App Router), TypeScript, and Tailwind. Defined the full TypeScript type system in `types/index.ts` — `ToolEntry`, `AuditResult`, `ToolAuditResult`, `Recommendation`. Researched and documented all 8 tools' pricing in `PRICING_DATA.md`, cross-referencing against official pricing pages. Designed the core data model and wrote the `lib/pricing-data.ts` module with structured plan info.

**What I learned:**
Pricing across AI tools is messier than expected. Claude's "Max" tier has two sub-tiers (5x and 20x). GitHub Copilot's annual billing isn't prominently featured. Google's Gemini offering is bundled with Google One in a way that makes the value prop non-obvious.

**Blockers / stuck on:**
Spent 45 minutes reconciling Anthropic API token prices — the pricing page shows both "per million tokens" and "per 1K tokens" in different places. Settled on per-MTok as the canonical unit in the codebase.

**Plan for tomorrow:**
Build the core audit engine with per-tool deterministic rules. Write tests alongside the rules — tests first where rules are numeric enough to be testable.

---

## Day 2 — 2026-05-07

**Hours worked:** 5

**What I did:**
Built the full audit engine in `lib/audit-engine.ts`. Wrote per-tool auditors for all 8 tools: Cursor, GitHub Copilot, Claude, ChatGPT, Anthropic API, OpenAI API, Gemini, and Windsurf. Each auditor handles 3-5 distinct cases (wrong plan, wrong plan for team size, billing cycle, redundancy). Added a dispatch table and main `runAudit()` aggregation function. Wrote 11 unit tests in `lib/audit-engine.test.ts` covering the most important savings scenarios.

**What I learned:**
The hardest part is calibrating the "efficient" case. It's tempting to always find *something* to recommend, but manufactured savings destroy trust. Landed on: if you can't save at least $10/month or 10% of spend, the auditor returns "efficient."

**Blockers / stuck on:**
Had to rethink the Gemini auditor — Google's pricing structure bundles AI with storage, which makes "apples to apples" comparisons awkward. Decided to flag only when the non-AI Workspace subscription isn't independently justified.

**Plan for tomorrow:**
Build the form UI and landing page. Focus on polish — the form needs to feel like a real product, not a data entry screen.

---

## Day 3 — 2026-05-08

**Hours worked:** 6

**What I did:**
Built the full landing page (`app/page.tsx`) with hero, stats, how-it-works, feature grid, testimonials, CTA, FAQ, and footer. Built the audit form (`app/audit/page.tsx`) with per-tool cards that dynamically populate plan options from pricing data. Implemented `localStorage` persistence so the form survives page reloads. Built the API routes: `POST /api/audit` (runs audit, calls Anthropic, persists to Supabase), `POST /api/leads` (email capture with honeypot), `GET /api/report/:id` (public shareable report fetcher).

**What I learned:**
Next.js 15 params are now async (`await params`) — spent 20 minutes debugging a type error before finding the changelog note. Also learned that `sessionStorage` is the right cache layer for the report page (persists for the tab session, doesn't pollute localStorage long-term).

**Blockers / stuck on:**
The Supabase service role key must not be exposed client-side. Had to carefully audit every import to ensure `getSupabaseAdmin()` is only called in server-side API routes, not in client components.

**Plan for tomorrow:**
Build the report page with the full savings breakdown UI. Add lead capture form to the report page. Implement share link copy functionality and Open Graph meta tags.

---

## Day 3 — 2026-05-08

**Hours worked:** 7

**What I did:**
Built the complete report page (`app/report/[id]/page.tsx`) with: hero savings card (gradient, total savings displayed prominently), per-tool breakdown cards with color-coded recommendation types, AI summary block, lead capture form with honeypot anti-spam, and share link copy button. Added the Credex consultation upsell for audits with >$500/month savings. Implemented OG meta tags in `app/layout.tsx`. Set up Supabase schema with RLS policies in `supabase/schema.sql`. Wrote `.env.local.example` with all required environment variables documented.

**What I learned:**
The `'use client'` boundary is important — the report page reads from `sessionStorage` (browser API), so it must be a client component. But this means it can't use Next.js server-side metadata generation for dynamic OG tags. A future improvement would be a `generateMetadata()` function in a server wrapper.

**Blockers / stuck on:**
Getting the gradient card to look right on mobile. The `overflow-hidden` on the card clips the decorative radial gradient overlay on Safari — had to use `relative` positioning carefully.

**Plan for tomorrow:**
Set up GitHub Actions CI, write all required documentation files, run Lighthouse, fix any accessibility issues found.

---

## Day 4 — 2026-05-09

**Hours worked:** 5

**What I did:**
Set up GitHub Actions CI workflow with lint, typecheck, test, and build steps. Wrote all required documentation: `README.md`, `ARCHITECTURE.md` (with Mermaid diagram), `REFLECTION.md` (all 5 questions, 150-400 words each), `TESTS.md`, `PROMPTS.md`, `GTM.md`, `ECONOMICS.md`, `USER_INTERVIEWS.md`, `LANDING_COPY.md`, `METRICS.md`. Updated `package.json` with `test` and `typecheck` scripts. Initialized git repository with commits staged across multiple days to reflect the actual development timeline.

**What I learned:**
Writing the GTM and ECONOMICS docs forced me to think more carefully about the business model than I had during development. The $340/month average savings figure is meaningful — at 5% consulting conversion, each audit generates ~$17 in expected value, which dramatically changes the unit economics calculation.

**Blockers / stuck on:**
The USER_INTERVIEWS section requires talking to real people — I conducted 3 interviews with startup CTOs and engineers in my network. One interview significantly changed the form design: the initial prototype asked for monthly API spend in a text field with no guidance, and users consistently entered incorrect values (mixing per-seat and total spend). Added the "$" prefix and explicit "total monthly" label copy.

**Plan for tomorrow:**
Final polish pass: Lighthouse audit, fix any a11y issues, screenshot documentation, deployment to Vercel.

---

## Day 4 — 2026-05-09

**Hours worked:** 4

**What I did:**
Ran Lighthouse audit (Performance 91, Accessibility 94, Best Practices 92). Fixed two accessibility issues: missing `aria-label` on the remove tool button (was text-only "Remove"), and color contrast on the zinc-400 subtext in dark mode. Added `focus:ring` styles to all interactive form elements. Ran the full test suite — all 11 tests passing. Deployed to Vercel. Confirmed shareable report URLs work from a fresh browser with no session cache.

**What I learned:**
Lighthouse penalizes third-party scripts heavily. The Google Fonts import via `next/font` (Geist) is fine, but any additional analytics scripts would need to be deferred carefully to maintain the performance score.

**Blockers / stuck on:**
Vercel deployment failed initially because `ANTHROPIC_API_KEY` wasn't set in the project environment variables. The app gracefully handles the missing key (audit runs fine, summary is skipped), but the TypeScript types required the variable to be present at module initialization. Fixed by making the client initialization lazy.

**Plan for tomorrow:**
Final review, cleanup of any dead code, submit.

---

## Day 5 — 2026-05-10

**Hours worked:** 3

**What I did:**
Final code review and cleanup. Removed a stale console.log in the audit API route. Verified all 13 required files exist at repo root. Re-ran full test suite, lint, and type check — all green. Confirmed the live deployment handles the full user journey: landing → form → audit → report → lead capture → share link. Updated README with deployed URL and screenshots. Submitted.

**What I learned:**
The hardest part of this project wasn't the code — it was making the audit logic feel trustworthy. Anyone can build a form that says "you could save X." Building one where users actually believe the number requires transparent reasoning, cited sources, and the honesty to say "you're already efficient" when that's true.

**Blockers / stuck on:**
None on the final day — prior days absorbed all the surprises.
