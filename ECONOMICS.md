# Economics

## Unit Economics

### Lead Value Estimation

**Average audit savings found:** $340/month ($4,080/year)

**Conversion funnel:**
```
Visitor → Audit completed:            18%
Audit completed → Email submitted:    35%
Email submitted → Consult scheduled:   8%
Consult scheduled → Paid client:      40%
```

**Average consulting engagement:** $3,500 (one-time optimization project)

**Expected value per audit completed:**
```
0.35 × 0.08 × 0.40 × $3,500 = $39.20 per audit completed
```

**Expected value per email captured:**
```
0.08 × 0.40 × $3,500 = $112 per email lead
```

**Expected value per visitor:**
```
0.18 × $39.20 = $7.06 per visitor
```

This means a $500 Twitter ad campaign that generates 100 visitors breaks even at $7.06/visitor — only needs 71 visitors to be profitable, making paid acquisition viable even at low scale.

---

## Customer Acquisition Cost (CAC) by Channel

| Channel | Cost | Visitors | Audits | Emails | Revenue | CAC |
|---------|------|----------|--------|--------|---------|-----|
| Organic Twitter | $0 | 800 | 144 | 50 | $5,600 | $0 |
| HN Show HN | $0 | 2,000 | 360 | 126 | $14,112 | $0 |
| Newsletter sponsorship | $350 | 500 | 90 | 31 | $3,472 | $101 |
| LinkedIn outbound | $200 (time) | 200 | 36 | 13 | $1,456 | $137 |
| SEO (month 3+) | $500/mo | 1,500 | 270 | 94 | $10,528 | $47 |

**Payback period:** Immediate for organic channels (no spend). ~30 days for paid channels (consulting projects close within 2 weeks).

---

## Conversion Funnel Detail

```
1,000 visitors
├─ 180 start an audit (18%)
│   ├─ 144 complete the audit (80% completion rate)
│   │   ├─ 50 submit email (35%)
│   │   │   ├─ 4 schedule consult (8%)
│   │   │   │   └─ 1.6 become paid clients (40%)
│   │   │   │       └─ $5,600 revenue
│   │   └─ 94 no email (65%)
│   └─ 36 abandon mid-form (20%)
└─ 820 bounce
```

**Where to optimize:**
1. **Visitor → audit start (18%):** Landing page headline/CTA testing. A/B test "Start Free Audit" vs. "See how much you're overpaying." Target: 25%.
2. **Audit complete → email (35%):** Show teaser savings *before* the email gate. Target: 45%.
3. **Email → consult (8%):** Better email copy, social proof from audit stats. Target: 12%.

---

## Path to $1M ARR

**Revenue model:** Two streams

**Stream 1: Consulting** — One-time optimization projects for teams with large savings identified.
- Average deal: $3,500
- Deals needed for $1M: 286

**Stream 2: Recurring** — Monthly retainer for AI stack management (pricing monitoring, quarterly re-audit, new tool evaluations).
- Average MRR per client: $1,500/month
- Clients needed for $1M ARR: 56

**Realistic 12-month model:**

| Month | Audits | Email Leads | Consulting | Retainers | MRR |
|-------|--------|-------------|------------|-----------|-----|
| 1 | 150 | 53 | 1 ($3.5K) | 0 | $0 |
| 2 | 300 | 105 | 2 ($7K) | 0 | $0 |
| 3 | 600 | 210 | 4 ($14K) | 1 | $1.5K |
| 4 | 900 | 315 | 6 ($21K) | 2 | $3K |
| 6 | 1,800 | 630 | 10 ($35K) | 5 | $7.5K |
| 9 | 3,600 | 1,260 | 15 ($52.5K) | 10 | $15K |
| 12 | 6,000 | 2,100 | 20 ($70K) | 20 | $30K |

**Month 12 ARR projection:**
- Consulting (annualized): $70K × 12 ≈ if sustained = $840K run rate
- Retainer MRR: $30K × 12 = $360K ARR
- **Combined:** ~$500K–750K ARR by end of year 1

**To reach $1M ARR:** Either (a) grow monthly audits to ~10,000 by month 15, or (b) introduce a SaaS tier ($50–150/month) for automated quarterly re-audits and pricing alert emails, targeting the email leads who didn't convert to consulting.

---

## Cost Structure

| Item | Monthly Cost |
|------|-------------|
| Vercel Pro | $20 |
| Supabase Pro | $25 |
| Anthropic API (summaries) | ~$2–10 |
| Domain | $1 |
| **Total** | **~$50–60/month** |

At 10,000 audits/month (Anthropic API: ~0.5K tokens/audit × $3/MTok = $0.0015/audit → $15/month), the infrastructure cost is negligible relative to any consulting revenue. The business scales with essentially zero marginal cost up to ~100K audits/month.
