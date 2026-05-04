# Pricing Data

All pricing rules in the audit engine are sourced from official vendor pricing pages. This document tracks each price point, its source URL, and the date it was last verified.

---

## Cursor

| Plan | Price | Billing |
|------|-------|---------|
| Hobby | $0 | — |
| Pro | $20/seat/month | Monthly; $16/seat/month billed annually |
| Business | $40/seat/month | Monthly; $32/seat/month billed annually |

- **Source:** https://www.cursor.com/pricing
- **Verified:** 2026-05-01

**Notes:** Business plan adds admin dashboard, Privacy Mode enforcement, and centralized billing. For teams ≤5 seats these features rarely justify the 2x cost premium.

---

## GitHub Copilot

| Plan | Price | Billing |
|------|-------|---------|
| Individual | $10/seat/month | Monthly; $100/year ($8.33/month) billed annually |
| Business | $19/seat/month | Monthly only |
| Enterprise | $39/seat/month | Monthly only |

- **Source:** https://github.com/features/copilot/plans
- **Verified:** 2026-05-01

**Notes:** Individual plan includes code completions and chat. Business adds org-level policy controls, audit logs, and IP indemnity. Enterprise adds codebase personalization (Copilot Knowledge Bases) and GitHub.com chat.

---

## Claude (Anthropic — UI product)

| Plan | Price | Notes |
|------|-------|-------|
| Free | $0 | Claude 3.5 Haiku, limited daily usage |
| Pro | $20/seat/month | $18 billed annually; 5x usage vs Free |
| Max (5x) | $100/seat/month | 5x Pro usage limits |
| Max (20x) | $200/seat/month | 20x Pro usage limits |
| Team | $30/seat/month | Min 5 seats; admin console |
| Enterprise | Custom (~$60+/seat) | SSO, SAML, audit logs, custom data retention |

- **Source:** https://www.anthropic.com/pricing
- **Verified:** 2026-05-01

**Notes:** Max plans are designed for users who regularly hit Pro rate limits. Most teams on Pro never hit limits. Team plan requires 5-seat minimum ($150/month floor).

---

## ChatGPT (OpenAI — UI product)

| Plan | Price | Notes |
|------|-------|-------|
| Free | $0 | GPT-4o mini, limited GPT-4o |
| Plus | $20/seat/month | GPT-4o, o1, o3-mini, DALL-E 3 |
| Pro | $200/seat/month | Unlimited GPT-4o, o1 Pro mode |
| Team | $30/seat/month | Min 2 seats; shared workspace |
| Enterprise | Custom (~$60+/seat) | SSO, custom data retention |

- **Source:** https://openai.com/chatgpt/pricing/
- **Verified:** 2026-05-01

**Notes:** ChatGPT Pro ($200/seat) is designed for researchers needing extended compute on o1. Extremely rare that business use cases justify this over Plus.

---

## Anthropic API

| Model | Input (per MTok) | Output (per MTok) |
|-------|------------------|--------------------|
| Claude 3.5 Haiku | $0.80 | $4.00 |
| Claude 3.5 Sonnet | $3.00 | $15.00 |
| Claude 3 Opus | $15.00 | $75.00 |
| Claude 3 Haiku | $0.25 | $1.25 |

Prompt caching reduces input token costs by 90% on cache hits (cache write: 1.25x input rate).

- **Source:** https://www.anthropic.com/pricing#api
- **Prompt Caching Docs:** https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching
- **Verified:** 2026-05-01

**Notes:** Volume discounts available at $50K+ monthly spend through Anthropic's sales team.

---

## OpenAI API

| Model | Input (per MTok) | Output (per MTok) |
|-------|------------------|--------------------|
| GPT-4o | $2.50 | $10.00 |
| GPT-4o mini | $0.15 | $0.60 |
| o3-mini | $1.10 | $4.40 |
| o1 | $15.00 | $60.00 |
| GPT-4 Turbo | $10.00 | $30.00 |

- **Source:** https://openai.com/api/pricing/
- **Verified:** 2026-05-01

**Notes:** GPT-4o mini is 17x cheaper than GPT-4o on input tokens and handles the majority of business tasks (classification, extraction, summarization, simple generation) at comparable quality.

---

## Google Gemini

| Plan | Price | Notes |
|------|-------|-------|
| Free (gemini.google.com) | $0 | Gemini 1.5 Pro, limited |
| Google One AI Premium | $19.99/seat/month | Gemini Advanced, 2TB Drive |
| Google Workspace Business + AI | $30/seat/month | Gemini in all Workspace apps |

- **Source:** https://one.google.com/about/ai-premium/ and https://workspace.google.com/pricing/
- **Verified:** 2026-05-01

**Notes:** Google One AI Premium is among the best-priced frontier AI plans. Only worth upgrading to Workspace if team already uses Gmail/Docs/Sheets heavily.

---

## Windsurf (Codeium)

| Plan | Price | Notes |
|------|-------|-------|
| Free | $0 | Basic Cascade, limited credits |
| Pro | $15/seat/month | $12/seat/month billed annually |
| Teams | $35/seat/month | Min 3 seats; admin console |

- **Source:** https://codeium.com/pricing
- **Verified:** 2026-05-01

**Notes:** Windsurf Pro is 25% cheaper than Cursor Pro for similar AI coding capability. Annual billing saves an additional 20%.

---

## Update Policy

Pricing is verified manually against official vendor pages on the first of each month. Any pricing discrepancy found should be reported to the maintainers. The audit engine conservatively uses confirmed prices — it never assumes discounts that aren't publicly documented.
