# Reflection

## 1. Hardest Bug (150–400 words)

The hardest bug wasn't a crash — it was a silent correctness problem in the audit engine's Cursor Business recommendation.

The auditor compares team size against seat count to determine if a team is on the wrong plan. My initial logic flagged *any* Business plan user with fewer than 10 people as a candidate for downgrade to Pro. The bug: it didn't check whether the monthly spend was consistent with the seat count. A team paying $400/month for 10 Business seats ($40/seat) is fine — they're exactly at list price. But the logic was also flagging teams paying $200/month for 10 seats, implying they were somehow getting a discount or paying incorrectly.

The fix required explicitly separating the "wrong plan for team size" check from the "overpaying vs. list price" check. The team-size check fires when a small team is on Business and their use case doesn't justify the admin features. The billing-discrepancy check fires when the actual spend deviates from expected list price by more than 10% (which either means old contract pricing or a seat count mismatch).

What made it hard: the test cases all passed individually, but an integration test with a realistic set of inputs exposed the edge case. I had a 5-person team on Business paying $200/month — which is exactly list price — and the auditor was recommending a downgrade that would only save $100/month, while simultaneously flagging a billing discrepancy. The two recommendations contradicted each other because they were written independently without checking for mutual exclusivity.

The lesson: audit rules that interact need explicit priority ordering, not just independent if-checks. I refactored to return early from each check and established a clear priority: billing discrepancy > wrong plan for team size > cost vs. alternative tool > annual billing > efficient.

---

## 2. A Decision I Reversed (150–400 words)

My original design had the audit results generated entirely by an LLM. The user would submit their tool list, and Claude would analyze the spend and generate recommendations in prose form.

I reversed this decision on Day 2 after thinking carefully about trust.

The problem with LLM-generated audit logic: it's a black box. If a user receives a recommendation to switch from Cursor Business to Copilot and the math is off by $50, they have no way to verify it. The LLM might hallucinate a pricing figure it saw in training data that's now outdated. It might be inconsistent — two identical inputs might produce slightly different recommendations. And there's no audit trail: I can't cite a pricing source for a recommendation that emerged from token prediction.

For a tool that asks people to make financial decisions — changing vendor contracts, switching team-wide tooling — these properties are fatal. Trust requires reproducibility, transparency, and citable sources.

So I reversed: the audit engine became 100% deterministic TypeScript code, with every pricing figure cited in `PRICING_DATA.md` with a verification date and source URL. The LLM's role shrank to generating a prose summary of recommendations that were already decided. This is the right division of labor: use deterministic logic for decisions, use LLMs for communication.

The second benefit of this reversal was testability. I can write unit tests for every audit rule — tests that would be impossible if the output were non-deterministic. The 11 tests in `lib/audit-engine.test.ts` catch regressions when pricing data changes.

---

## 3. What I'd Build in Week 2 (150–400 words)

**Priority 1: Real-time pricing update pipeline**

The biggest risk to the app's accuracy is stale pricing data. Right now, pricing is hardcoded in TypeScript and updated manually. Week 2 would be a scraping pipeline that checks each vendor's pricing page weekly and flags discrepancies for human review. The pipeline would write to a Supabase `pricing_rules` table, and the audit engine would read from that table at runtime instead of the hardcoded `PRICING_DATA.ts` file.

**Priority 2: Dynamic Open Graph images for shared reports**

Right now, shared report URLs have a generic OG image. In Week 2, I'd use Vercel's `@vercel/og` library to generate a dynamic OG image per report — showing the total savings figure, number of tools audited, and a "via AI Spend Audit" logo. A $680/month savings card is highly shareable on LinkedIn and Twitter; the current generic image doesn't capture that.

**Priority 3: Team comparison view**

A natural follow-on product for B2B: two people from the same company submit audits and can merge them into a single team view. This requires a simple "join code" flow (no full auth needed) and a merged aggregation view. The value prop is obvious — a CTO and a VP Eng might each have audited their own tools without knowing about overlap.

**Priority 4: Email drip sequence**

Right now, lead capture fires a single transactional email. Week 2 would be a 3-email drip over 2 weeks: (1) the report PDF immediately, (2) a "pricing update" email if any of their tools changed plans in the intervening period, (3) a check-in with updated recommendations if new tools were added to the audit engine. This turns a one-time tool into a recurring value touchpoint.

---

## 4. How AI Helped — and Where It Failed (150–400 words)

**Where AI helped:**

AI was genuinely useful for three things in this project.

First, drafting the prose content — landing page copy, FAQ answers, testimonial approximations, and documentation text. Writing at this volume without AI assistance would have been significantly slower. The AI understood the tone I was going for (finance-literate, honest, direct) and generally hit it on first or second draft.

Second, the AI summary generation in the product itself. The audit results are numbers and short recommendation texts. Wrapping them in a personalized 100-word narrative that addresses the specific team's situation is exactly where an LLM adds value — synthesizing structured data into readable prose.

Third, debugging obscure TypeScript errors. Next.js 15 changed the `params` type to `Promise<{ id: string }>` with async unwrapping, which broke the report API route in a non-obvious way. AI was faster at explaining the breaking change than hunting through the changelog.

**Where AI failed or needed significant correction:**

The audit logic. Every time I tried to use AI to help design the recommendation rules, the output was generic and shallow. "If the team is small, consider a cheaper plan" — not useful. Real audit logic requires understanding the specific feature differences between plan tiers, the actual team dynamics that make those features valuable, and the pricing arithmetic for multiple seat counts. AI doesn't have the judgment to calibrate when a 10-person team "might" benefit from Enterprise vs. when they definitely don't.

I also had to completely rewrite the initial AI-drafted Supabase RLS policies. The AI generated policies that looked correct syntactically but had a logical flaw: they allowed any authenticated user to update any audit record. The correct policy restricts updates to the service role only. Security policies require careful human review regardless of how they were generated.

---

## 5. Self-Rating (150–400 words)

**Score: 8/10**

I'm satisfied with the audit engine quality — the rules are specific, cited, and defensible. The differentiation between "your setup is efficient" and manufactured savings is something most versions of this product get wrong, and I got it right. The UI is clean and production-ready, not student-project quality.

The documentation is thorough. ARCHITECTURE.md has a real Mermaid diagram and genuine reasoning behind every stack decision. ECONOMICS.md has spreadsheet-level math. GTM.md has specific channel tactics rather than "do SEO." These files are often treated as box-checking exercises; I tried to make them useful documents.

Where I'd deduct 2 points: the mobile experience on the form page is functional but not exceptional. The tool cards stack vertically on mobile, which works, but a native mobile user would benefit from a card-swipe pattern rather than a long scroll. I'd also have liked to implement the dynamic OG image generation — the static `/og-image.png` placeholder is a gap.

The other deduction is on the email drip sequence. The lead capture stores the email but there's no actual email sending wired up (would require a Resend API key and template). I documented the gap rather than faking the functionality, but a complete submission would have the transactional email working end-to-end.

If I had an eighth day, I'd address both gaps — mobile form polish and live email integration — before calling it production-ready.
