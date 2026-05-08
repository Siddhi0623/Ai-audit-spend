# Prompts

## AI Summary Generation

**File:** `lib/anthropic.ts`  
**Model:** `claude-opus-4-7`  
**Max tokens:** 300  
**When triggered:** After the deterministic audit runs, before the API response is returned.

### Final Prompt

```
You are a financial advisor specializing in SaaS and AI tool spend optimization.
Write a concise, personalized 100-word audit summary for a team spending $${audit.totalMonthlySpend}/month on AI tools.

Their audit results:
${toolLines}

Total potential savings: $${audit.totalMonthlySavings}/month ($${audit.totalAnnualSavings}/year)

Write in second person ("your team", "you're"). Be specific, finance-literate, and honest.
If savings are minimal, say so. If savings are large, quantify the business impact.
Do NOT use bullet points — write in flowing prose. Keep it under 120 words.
```

Where `toolLines` is formatted as:
```
- Cursor (business): Downgrade to Cursor Pro — saves $200/month
- Claude (max): Max plan is rarely necessary — saves $80/month
```

### Why this prompt

**"financial advisor specializing in SaaS"** — Sets the persona to be finance-literate rather than a generic AI assistant. Without this, the summary tends toward vague praise ("great job spending on AI!") rather than actionable business framing.

**"Write in second person"** — Makes the summary feel personal and addressed to the reader, not a generic report. "Your team could save..." reads differently than "The team could save..." even though the information is identical.

**"Be specific, finance-literate, and honest. If savings are minimal, say so."** — Critical instruction. Without the "honest" and "minimal" guidance, Claude tends to frame all audits as dramatically impactful. This guards against the summary overstating what the audit found.

**"Do NOT use bullet points — write in flowing prose"** — The rest of the report already has structured bullets and cards. The summary should feel like a human paragraph, not a duplicate of the structured data below it.

**"Keep it under 120 words"** — Without a hard limit, the model tends toward 200+ words. The UI has a fixed-height summary card and 100–120 words fills it naturally.

---

### Failed Attempt 1

```
Summarize this AI tool audit in 100 words:
Tools: {tools}
Savings: ${savings}/month
```

**Why it failed:** Too minimal. Output was generic boilerplate like "Based on the audit, your team has several opportunities to reduce AI spend." No specificity, no financial framing, no personality.

---

### Failed Attempt 2

```
You are an AI spend optimization expert. Given the following audit results, write a personalized 
summary for the customer. Make it sound excited about the savings they found. Include specific 
dollar amounts. Write 150-200 words.
```

**Why it failed:** "Sound excited" produced overly salesy output that didn't match the honest, finance-literate tone of the rest of the product. Also, "150-200 words" was too long for the UI card — it overflowed on mobile. Reduced to 100-120 words and removed the "excited" direction.

---

### Failed Attempt 3 (System vs. User message split)

Tried splitting the persona into a system message and the audit data into the user message:

```
System: You are a financial advisor specializing in AI tool spend for startups.
User: Audit these tools: ... Total savings: ...
```

**Why it failed:** The system message approach worked fine technically, but the prose was consistently more formal and detached. Keeping everything in a single user message produced more natural, personalized output. May be a quirk of the model or the short output length.

---

## System Context Note

The audit summary is the only LLM call in the product. All other logic (recommendations, savings calculations, plan comparisons) is deterministic TypeScript in `lib/audit-engine.ts`. This is intentional — see REFLECTION.md §4 for the reasoning.
