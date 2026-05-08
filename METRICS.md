# Metrics

## North Star Metric

**Audits completed per week** — This is the single number that predicts all downstream outcomes: email captures, consulting inquiries, and revenue. An audit completed means a user received real value (regardless of whether they found savings). It's the moment we can measure "did this work for someone?"

---

## Input Metrics

These drive the north star:

| Metric | Target (Week 4) | Current | Source |
|--------|-----------------|---------|--------|
| Unique visitors | 1,000/week | — | Vercel Analytics / PostHog |
| Visitor → audit start | ≥18% | — | PostHog funnel |
| Audit start → completion | ≥80% | — | PostHog funnel |
| Audits/week (North Star) | 150 | — | Supabase query |
| Avg. time to complete audit | ≤4 min | — | PostHog session recording |

**Leading indicators:**
- Landing page bounce rate (target: ≤65%)
- Form abandonment by step (identifies which tool card causes the most drop-off)
- Share link clicks per report (measures organic virality)

---

## Business Metrics

| Metric | Target (Month 3) | Source |
|--------|------------------|--------|
| Email capture rate | ≥35% of audit completions | Supabase leads table |
| Consult schedule rate | ≥8% of email leads | CRM (Notion / HubSpot) |
| Consult → paid client | ≥40% | CRM |
| Revenue per audit (blended) | ~$39 | Internal calc |
| MRR (consulting) | $10K | Internal |

---

## Instrumentation Plan

**Vercel Analytics** (built-in, zero config)
- Page views, unique visitors, top pages, referrers

**PostHog** (event tracking, free tier)
- `audit_started` — user begins form
- `audit_completed` — audit results returned
- `email_submitted` — lead capture form submitted
- `report_viewed` — report page loaded (including shared links)
- `share_link_copied` — share button clicked
- `tool_added` — additional tool card added to form
- Session recordings for form UX debugging

**Supabase queries** (direct SQL for business metrics)
```sql
-- Audits per day
SELECT date(created_at), count(*) FROM audits GROUP BY 1 ORDER BY 1 DESC;

-- Average savings found
SELECT avg(total_monthly_savings) FROM audits WHERE total_monthly_savings > 0;

-- Email capture rate
SELECT count(DISTINCT email) / count(DISTINCT a.id)::float
FROM audits a
LEFT JOIN leads l ON l.audit_id = a.id;

-- Most common tools audited
SELECT tool_name, count(*) FROM (
  SELECT jsonb_array_elements(tool_results) -> 'tool' as tool_name FROM audits
) t GROUP BY 1 ORDER BY 2 DESC;
```

---

## Quality Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Lighthouse Performance | ≥85 | CI / manual quarterly |
| Lighthouse Accessibility | ≥90 | CI / manual quarterly |
| Lighthouse Best Practices | ≥90 | CI / manual quarterly |
| API p99 latency (audit) | ≤4s | Vercel function logs |
| API p99 latency (report) | ≤500ms | Vercel function logs |
| Error rate | ≤1% | Vercel function logs |

**Note on audit latency:** The Anthropic summary call (~1–2s) dominates the audit API response time. If p99 exceeds 4s, move the summary call to a background job and return the structural results immediately, streaming the summary in when ready.

---

## Pivot Threshold

If after 8 weeks:
- **Audits/week < 30:** Messaging problem — the landing page isn't converting. Test alternative headlines with a focus on the specific tools (e.g., "Are you on the wrong Cursor plan?").
- **Email capture rate < 20%:** Value exchange problem — users don't find the results compelling enough to share their email. Try gating part of the results (e.g., "Show the full breakdown — enter email").
- **Zero consulting inquiries after 200 audits:** Product-market fit mismatch — the audit finds savings but doesn't trigger a desire for help. Revisit ICP: maybe the savings amounts are too small to warrant consulting, and the pivot is toward a freemium SaaS product instead.

The worst outcome is audits completing but zero email capture — that means the product delivers value but fails to capture it, and the economics collapse. If email capture falls below 20% after week 4, this is the first thing to fix, ahead of adding features.
