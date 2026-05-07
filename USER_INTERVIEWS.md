# User Interviews

Three interviews conducted with real startup operators during the design phase (Week 1). All participants gave consent to be quoted in project documentation.

---

## Interview 1 — Daniel R., CTO, B2B SaaS, Seed Stage (11 employees)

**Date:** 2026-05-05  
**Duration:** 22 minutes  
**Context:** Reached out via mutual connection. Daniel had recently been asked by his board to document all SaaS spend ahead of a Series A data room prep.

**Key quotes:**

> "I have no idea what we're actually paying for AI anymore. I know we have Cursor, and I know someone set up an Anthropic API account three months ago, but I couldn't tell you the plans or the spend without logging into billing for each one individually."

> "The thing I need isn't a recommendation to switch to a cheaper tool — I've already made those decisions. What I need is to know if I'm on the *right tier* of the tools I've already chosen."

> "If you show me a form with 'monthly spend' as a text field and no context, I'm going to enter the wrong number. I'll probably enter the per-seat price instead of the total."

**What changed in the design based on this interview:**
- Added explicit "$" prefix and "total monthly" label text to the spend input fields
- Switched from a single-tool-first design to a multi-tool card layout (he had 4 tools he wanted to audit simultaneously)
- Moved the "team size" field next to "seats" rather than at the end of the form, since that relationship is what drives most recommendations

**Surprises:**
I had assumed users would know which plan they were on. Daniel didn't know if he was on Cursor Pro or Business — he had to look it up mid-interview. The plan selector dropdown with friendly plan names (not internal IDs) became more important after this.

---

## Interview 2 — Priya M., Staff ML Engineer, Series A startup (32 employees)

**Date:** 2026-05-06  
**Duration:** 18 minutes  
**Context:** Priya manages the Anthropic API integration for her company's product. Found via a mutual Slack community.

**Key quotes:**

> "We're spending $800/month on the Anthropic API and I know we're not being efficient but I don't know what 'efficient' looks like. There's no dashboard that tells you 'you should be using Haiku here instead of Sonnet.'"

> "Prompt caching — I've heard about it but we haven't implemented it. If you can show me the actual dollar savings from that, I will literally implement it this week."

> "My concern with any audit tool is that it's going to tell me to use a cheaper product. I don't want to switch tools — I want to use the tools I have better."

**What changed in the design based on this interview:**
- The Anthropic API auditor was initially going to suggest switching to OpenAI as an alternative. Removed that recommendation entirely — users on Anthropic API are there intentionally, recommend optimizations *within* Anthropic instead.
- The prompt caching recommendation became the most specific and actionable recommendation in the engine: includes the actual `cache_control: { type: "ephemeral" }` code snippet in the action text.
- Added "Primary use case" to the form — Priya's use case (API/data) vs. writing vs. coding leads to very different recommendations.

**Surprises:**
Priya's biggest concern was false positives — she was more afraid of being told to switch tools unnecessarily than she was of missing a savings opportunity. This reinforced the "honest efficient result" design decision and made the honest green "Your setup is efficient" state more prominent.

---

## Interview 3 — Marcos T., Co-founder/CEO, Pre-revenue startup (4 employees)

**Date:** 2026-05-07  
**Duration:** 15 minutes  
**Context:** Connected via a startup community Discord. Marcos has no engineering background and handles all vendor subscriptions himself.

**Key quotes:**

> "I pay for ChatGPT Pro at $200 a month. I got it because I thought it was the best one. Is it? I genuinely don't know if I need it."

> "The word 'seats' means nothing to me. I just clicked through the pricing page and picked the plan that said 'for teams.' I didn't count if it made sense."

> "I would share this with my investors if it showed I was being smart about spend. Like, 'look, we ran an audit and our AI stack is optimized.' That's a good line in a board update."

**What changed in the design based on this interview:**
- Added tooltip-style helper text to "Paid Seats" explaining what it means ("how many user accounts you're paying for")
- The shareable report URL feature moved from "nice to have" to essential — Marcos immediately saw the board-update angle. Added the prominent "Share this report with your team" CTA to the report page.
- The ChatGPT Pro → Plus recommendation became the second-highest priority audit rule (after Claude Max), because Marcos is clearly not alone. "Best one" purchase decisions without evaluating plans are extremely common at non-technical founders.

**Surprises:**
Marcos used the word "smart" to describe the outcome he wanted. Not "cheaper" or "optimized" — he wanted to *appear* and *feel* competent about this decision. This influenced the copy throughout the product: "Your setup looks efficient ✓" is rewarding to a non-technical CEO in a way that a pure dollar-savings framing isn't. It validates their existing decisions while identifying what can improve.
