# Tests

## How to Run

```bash
npm test
```

This runs the audit engine test suite using `tsx` (TypeScript executor). No test framework required — the tests are written as a self-contained script with a minimal `test()` + `expect()` harness.

**Individual test file:**
```bash
npx tsx lib/audit-engine.test.ts
```

**Type checking (catches type-level bugs):**
```bash
npm run typecheck
```

**Linting:**
```bash
npm run lint
```

---

## Test Suite: Audit Engine (`lib/audit-engine.test.ts`)

### Test 1 — Cursor Business on small team recommends downgrade to Pro
**What it covers:** The core downgrade logic. A Cursor Business user with ≤5 team members should be recommended to switch to Pro. Verifies that `recommendation.type === 'downgrade'` and `monthlySavings > 0`.

**Why it matters:** This is the most common over-spending pattern for small dev teams. Getting it wrong (missing the recommendation or recommending a downgrade that increases cost) would undermine trust in the tool.

---

### Test 2 — Cursor Pro with correct spend shows efficient
**What it covers:** The "no action needed" path. 5 seats at $20/seat = $100/month. Verifies `recommendation.type === 'efficient'` and `monthlySavings === 0`.

**Why it matters:** False positive recommendations are as damaging as missed ones. This test ensures the auditor doesn't flag correct setups.

---

### Test 3 — Claude Max plan recommends downgrade to Pro
**What it covers:** The Claude Max → Pro downgrade. $100/month Max → $20/month Pro = $80 savings. Verifies exact savings calculation.

**Why it matters:** Claude Max ($100–200/seat) is a significant over-spend for most users. This is a high-value recommendation and the math must be exact.

---

### Test 4 — Claude Pro is efficient
**What it covers:** Single Claude Pro seat at $20/month shows no savings opportunity.

**Why it matters:** Complements Test 3 by ensuring the auditor only fires for Max, not for correctly-priced Pro accounts.

---

### Test 5 — ChatGPT Pro recommends downgrade to Plus
**What it covers:** ChatGPT Pro ($200) → Plus ($20) = $180 savings. Verifies `recommendation.type === 'downgrade'` and exact savings.

**Why it matters:** ChatGPT Pro is the most egregious over-spend case — a 10x premium over Plus for marginal extra access. This recommendation has the highest average savings of any rule in the engine.

---

### Test 6 — ChatGPT Enterprise on small team → downgrade to Team
**What it covers:** 10-seat Enterprise team that could use Team plan instead. Verifies savings are > 0.

**Why it matters:** Enterprise AI plans often get purchased at a company level without team-size scrutiny. This rule catches the pattern.

---

### Test 7 — OpenAI API high spend → suggests model right-sizing
**What it covers:** $600/month OpenAI API spend triggers the `credits` recommendation type with savings identified.

**Why it matters:** API-level over-spend is the highest dollar-value category. Routing 70% of traffic to gpt-4o-mini can cut bills by 45%+.

---

### Test 8 — Anthropic API high spend → prompt caching recommendation
**What it covers:** $500/month Anthropic API spend triggers a caching recommendation. Verifies the action text contains "cache_control".

**Why it matters:** Prompt caching is the single highest-ROI optimization for Anthropic API users and is under-documented. The recommendation text should be specific enough to be actionable.

---

### Test 9 — runAudit sums monthly spend correctly
**What it covers:** Integration test: 2 tools with $100 and $40 spend → `totalMonthlySpend === 140`.

**Why it matters:** The hero section savings card math must be correct. An off-by-one in aggregation would show wrong numbers in the most prominent UI element.

---

### Test 10 — runAudit total annual savings = monthly × 12
**What it covers:** Invariant check: annual savings is always 12× monthly savings.

**Why it matters:** This is a fundamental business metric. Users quote the annual number to their CFO — it must be accurate.

---

### Test 11 — runAudit generates unique IDs
**What it covers:** Two separate `runAudit()` calls on identical inputs produce different `id` values.

**Why it matters:** IDs are used as shareable report URLs. Collision would cause one report to overwrite another in the database.

---

## Type Coverage

The TypeScript compiler (`npm run typecheck`) provides additional coverage:

- All `ToolName` values are validated at compile time via union type
- All `UseCase` values are validated at compile time
- `AuditResult`, `ToolAuditResult`, and `Recommendation` interfaces enforce shape correctness across the API, engine, and UI layers
- API route params types match the Next.js 15 async params signature

---

## Planned Future Tests

With more time, the following would be added:

- E2E test (Playwright): full user journey from form → audit → report
- API route tests: mock Supabase/Anthropic and test error handling paths
- Rate limiting test: verify the 10 req/min limit fires correctly
- Honeypot test: verify the lead capture rejects filled honeypot fields
- 6 additional audit engine rules (Windsurf Teams, GitHub Copilot annual, Gemini Workspace, etc.)
