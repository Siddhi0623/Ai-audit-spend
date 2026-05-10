import { ToolEntry, ToolAuditResult, Recommendation, AuditResult, ToolName } from '@/types';
import { PRICING, getToolDisplayName } from './pricing-data';
import { nanoid } from 'nanoid';

// ─── Core audit logic ───────────────────────────────────────────────────────

function auditCursor(entry: ToolEntry): Recommendation {
  const { plan, monthlySpend, seats, teamSize } = entry;
  const pricing = PRICING['cursor'].plans;

  // Business plan at small team size → downgrade to Pro
  if (plan === 'business' && teamSize <= 5) {
    const suggestedSpend = pricing.pro.monthlyPerSeat * seats;
    return {
      type: 'downgrade',
      title: 'Downgrade to Cursor Pro',
      description: `Business plan adds admin controls and enforced Privacy Mode, but a team of ${teamSize} gets minimal value from these. Pro covers everything you need at half the price.`,
      action: `Switch all ${seats} seats from Business ($40/seat) to Pro ($20/seat)`,
      sourceUrl: 'https://www.cursor.com/pricing',
      suggestedPlan: 'pro',
      suggestedSpend,
    };
  }

  // Paying Business but could use GitHub Copilot for basic coding
  if (plan === 'business' && entry.useCase === 'coding' && seats >= 10) {
    const copilotSpend = 19 * seats; // GitHub Copilot Business
    if (copilotSpend < monthlySpend * 0.6) {
      return {
        type: 'switch',
        title: 'Consider GitHub Copilot Business',
        description: `For pure coding assistance at scale, GitHub Copilot Business ($19/seat) offers competitive features at less than half your current cost and integrates natively into VS Code, JetBrains, and Neovim.`,
        action: `Migrate ${seats} seats to GitHub Copilot Business`,
        sourceUrl: 'https://github.com/features/copilot/plans',
        suggestedTool: 'github-copilot',
        suggestedSpend: copilotSpend,
      };
    }
  }

  // Overpaying — Pro but paying more than list price (e.g. old contract)
  const expectedProSpend = pricing.pro.monthlyPerSeat * seats;
  if (plan === 'pro' && monthlySpend > expectedProSpend * 1.1) {
    return {
      type: 'optimize',
      title: 'Check for billing discrepancy',
      description: `You're paying $${monthlySpend}/month for ${seats} seats but Pro should be $${expectedProSpend}/month. Switch to annual billing for ~20% off ($${Math.round(16 * seats)}/month).`,
      action: 'Switch to annual billing or audit your seat count',
      sourceUrl: 'https://www.cursor.com/pricing',
      suggestedSpend: Math.round(16 * seats),
    };
  }

  // Annual billing upsell for Pro
  if (plan === 'pro') {
    const annualEquiv = Math.round((pricing.pro.annualPerSeat ?? 20) * seats);
    if (monthlySpend > annualEquiv) {
      return {
        type: 'optimize',
        title: 'Switch to annual billing — save 20%',
        description: `Annual billing drops Cursor Pro to ~$16/seat/month, saving you $${monthlySpend - annualEquiv}/month vs monthly billing.`,
        action: 'Switch to annual plan in Cursor billing dashboard',
        sourceUrl: 'https://www.cursor.com/pricing',
        suggestedSpend: annualEquiv,
      };
    }
  }

  // Already optimal
  return {
    type: 'efficient',
    title: 'Spend looks reasonable',
    description: `Your Cursor ${plan} setup appears correctly sized for your team. No immediate savings opportunity identified.`,
    action: 'No action needed',
    sourceUrl: 'https://www.cursor.com/pricing',
    suggestedSpend: monthlySpend,
  };
}

function auditGitHubCopilot(entry: ToolEntry): Recommendation {
  const { plan, monthlySpend, seats, teamSize } = entry;
  const pricing = PRICING['github-copilot'].plans;

  // Enterprise for small teams
  if (plan === 'enterprise' && teamSize <= 20) {
    const suggestedSpend = pricing.business.monthlyPerSeat * seats;
    return {
      type: 'downgrade',
      title: 'Downgrade to Copilot Business',
      description: `Enterprise adds codebase personalization and GitHub.com chat, which are high value for large orgs but rarely used by smaller teams. Business covers code completions, audit logs, and IP indemnity at $19/seat.`,
      action: `Move ${seats} seats from Enterprise ($39) to Business ($19/seat)`,
      sourceUrl: 'https://github.com/features/copilot/plans',
      suggestedPlan: 'business',
      suggestedSpend,
    };
  }

  // Business for very small teams — individual plan might suffice
  if (plan === 'business' && teamSize <= 3) {
    const indivSpend = pricing.individual.monthlyPerSeat * seats;
    return {
      type: 'downgrade',
      title: 'Individual plan sufficient for micro-team',
      description: `With only ${teamSize} people, GitHub Copilot Individual ($10/seat) gives the same code completions and chat as Business. You only lose org-level policy controls — not worth $9/seat extra at this size.`,
      action: `Switch ${seats} seats to Individual plan`,
      sourceUrl: 'https://github.com/features/copilot/plans',
      suggestedPlan: 'individual',
      suggestedSpend: indivSpend,
    };
  }

  // Annual billing
  if (plan === 'individual') {
    const annualEquiv = Math.round(8.33 * seats);
    if (monthlySpend > annualEquiv + 5) {
      return {
        type: 'optimize',
        title: 'Save 17% with annual billing',
        description: `Annual billing drops Copilot Individual to $100/year ($8.33/month) per seat — saving $${monthlySpend - annualEquiv}/month vs month-to-month.`,
        action: 'Switch to annual billing in GitHub account settings',
        sourceUrl: 'https://github.com/features/copilot/plans',
        suggestedSpend: annualEquiv,
      };
    }
  }

  return {
    type: 'efficient',
    title: 'Spend looks reasonable',
    description: `Your GitHub Copilot ${plan} setup is appropriately sized. No immediate savings opportunity.`,
    action: 'No action needed',
    sourceUrl: 'https://github.com/features/copilot/plans',
    suggestedSpend: monthlySpend,
  };
}

function auditClaude(entry: ToolEntry): Recommendation {
  const { plan, monthlySpend, seats, teamSize } = entry;
  const pricing = PRICING['claude'].plans;

  // Max plan — very expensive for most users
  if (plan === 'max' || plan === 'max20x') {
    const limit = plan === 'max20x' ? 200 : 100;
    const suggestedSpend = pricing.pro.monthlyPerSeat * seats;
    return {
      type: 'downgrade',
      title: 'Max plan is rarely necessary',
      description: `Claude Max costs $${limit}/seat/month and is designed for users who hit Pro limits daily. If your team isn't regularly seeing rate-limit messages on Pro, you're overpaying by ${Math.round((1 - suggestedSpend / monthlySpend) * 100)}%.`,
      action: 'Downgrade to Pro ($20/seat) — upgrade back only if limits become a real blocker',
      sourceUrl: 'https://www.anthropic.com/pricing',
      suggestedPlan: 'pro',
      suggestedSpend,
    };
  }

  // Enterprise for small teams
  if (plan === 'enterprise' && teamSize <= 10) {
    const suggestedSpend = pricing.team.monthlyPerSeat * Math.max(seats, 5);
    return {
      type: 'downgrade',
      title: 'Switch to Claude Team plan',
      description: `Enterprise is designed for 100+ seat compliance-heavy orgs. Team plan ($30/seat, min 5) gives you admin console, higher limits, and priority support at a fraction of Enterprise cost.`,
      action: `Migrate to Claude Team plan`,
      sourceUrl: 'https://www.anthropic.com/pricing',
      suggestedPlan: 'team',
      suggestedSpend,
    };
  }

  // Team plan with very few seats when Pro would work
  if (plan === 'team' && seats < 5) {
    const suggestedSpend = pricing.pro.monthlyPerSeat * seats;
    return {
      type: 'downgrade',
      title: 'Pro is cheaper than Team at low seat count',
      description: `Team plan has a 5-seat minimum ($150/month minimum). With ${seats} users, individual Pro accounts ($${suggestedSpend}/month) may cost less if you don't need the admin console.`,
      action: 'Switch to individual Pro accounts if admin features aren\'t critical',
      sourceUrl: 'https://www.anthropic.com/pricing',
      suggestedPlan: 'pro',
      suggestedSpend,
    };
  }

  return {
    type: 'efficient',
    title: 'Spend looks reasonable',
    description: `Your Claude ${plan} setup appears well-matched to your team size and usage patterns.`,
    action: 'No action needed',
    sourceUrl: 'https://www.anthropic.com/pricing',
    suggestedSpend: monthlySpend,
  };
}

function auditChatGPT(entry: ToolEntry): Recommendation {
  const { plan, monthlySpend, seats, teamSize } = entry;
  const pricing = PRICING['chatgpt'].plans;

  // Pro plan ($200/seat) — almost always overkill
  if (plan === 'pro') {
    const suggestedSpend = pricing.plus.monthlyPerSeat * seats;
    return {
      type: 'downgrade',
      title: 'ChatGPT Pro is almost never worth $200/month',
      description: `ChatGPT Pro is designed for researchers needing o1 Pro mode with extended compute. For business use cases — writing, research, data analysis — Plus ($20/seat) delivers 90% of the value at 10% of the cost.`,
      action: 'Downgrade to ChatGPT Plus immediately',
      sourceUrl: 'https://openai.com/chatgpt/pricing/',
      suggestedPlan: 'plus',
      suggestedSpend,
    };
  }

  // Enterprise for small team
  if (plan === 'enterprise' && teamSize <= 15) {
    const suggestedSpend = pricing.team.monthlyPerSeat * seats;
    return {
      type: 'downgrade',
      title: 'Downgrade to ChatGPT Team',
      description: `ChatGPT Enterprise is priced for large enterprises needing SSO, custom data retention, and dedicated support. Team plan ($30/seat) gives shared workspace, admin controls, and data-excluded-from-training at half the cost.`,
      action: `Move to ChatGPT Team plan`,
      sourceUrl: 'https://openai.com/chatgpt/pricing/',
      suggestedPlan: 'team',
      suggestedSpend,
    };
  }

  // Team but very small team — Plus might work
  if (plan === 'team' && teamSize <= 3) {
    const suggestedSpend = pricing.plus.monthlyPerSeat * seats;
    return {
      type: 'downgrade',
      title: 'Individual Plus accounts may be cheaper',
      description: `Team plan requires 2+ seats at $30/seat. For ${seats} people, individual Plus ($20/seat) saves $${monthlySpend - suggestedSpend}/month — unless shared workspace is actively used.`,
      action: 'Switch to individual ChatGPT Plus accounts',
      sourceUrl: 'https://openai.com/chatgpt/pricing/',
      suggestedPlan: 'plus',
      suggestedSpend,
    };
  }

  // Plus but low usage — consider alternatives for writing
  if (plan === 'plus' && (entry.useCase === 'writing' || entry.useCase === 'research')) {
    return {
      type: 'efficient',
      title: 'Good fit for writing/research use case',
      description: `ChatGPT Plus ($20/seat) is well-priced for writing and research workflows. Claude Pro is a strong alternative if you prefer longer context windows and document analysis.`,
      action: 'No action needed — optionally evaluate Claude Pro as alternative',
      sourceUrl: 'https://openai.com/chatgpt/pricing/',
      suggestedSpend: monthlySpend,
    };
  }

  return {
    type: 'efficient',
    title: 'Spend looks reasonable',
    description: `Your ChatGPT ${plan} plan is well-matched to your usage.`,
    action: 'No action needed',
    sourceUrl: 'https://openai.com/chatgpt/pricing/',
    suggestedSpend: monthlySpend,
  };
}

function auditAnthropicAPI(entry: ToolEntry): Recommendation {
  const { plan, monthlySpend } = entry;

  // High API spend without prompt caching
  if (plan === 'payg' && monthlySpend > 200) {
    const estimatedSavings = Math.round(monthlySpend * 0.45); // prompt caching saves up to 90% on cached tokens
    return {
      type: 'credits',
      title: 'Enable prompt caching — save up to 90% on repeated context',
      description: `At $${monthlySpend}/month on the API, enabling Anthropic's prompt caching (cache_control: ephemeral) can cut costs by 40–90% on requests that reuse system prompts or large documents. This is the single highest-ROI optimization available.`,
      action: 'Add cache_control: { type: "ephemeral" } to static portions of your prompts',
      sourceUrl: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching',
      suggestedSpend: monthlySpend - estimatedSavings,
    };
  }

  // Low API spend — already efficient
  if (monthlySpend < 50) {
    return {
      type: 'efficient',
      title: 'API spend is well controlled',
      description: `At $${monthlySpend}/month, your Anthropic API usage is lean. Make sure you're using Claude 3.5 Haiku for non-reasoning tasks — it's 5x cheaper than Sonnet and fast enough for most use cases.`,
      action: 'Audit model selection: use Haiku for classification, extraction, summarization',
      sourceUrl: 'https://www.anthropic.com/pricing#api',
      suggestedSpend: monthlySpend,
    };
  }

  // Medium spend — model right-sizing
  return {
    type: 'optimize',
    title: 'Audit model selection for cost savings',
    description: `At $${monthlySpend}/month, ensure you're using the right model per task: Haiku for fast/cheap tasks ($0.80/$4 per MTok), Sonnet for complex tasks ($3/$15 per MTok), Opus only when strictly necessary ($15/$75 per MTok). Also enable prompt caching for repeated system prompts.`,
    action: 'Profile your API calls by model and implement prompt caching',
    sourceUrl: 'https://www.anthropic.com/pricing#api',
    suggestedSpend: Math.round(monthlySpend * 0.65),
  };
}

function auditOpenAIAPI(entry: ToolEntry): Recommendation {
  const { plan, monthlySpend } = entry;

  // High spend — model optimization and credits
  if (monthlySpend > 500) {
    const suggestedSpend = Math.round(monthlySpend * 0.55);
    return {
      type: 'credits',
      title: 'Switch to GPT-4o mini + prepaid credits',
      description: `GPT-4o mini is 17x cheaper than GPT-4o ($0.15/$0.60 vs $2.50/$10 per MTok) and handles the majority of business tasks. Routing 70%+ of traffic to mini could cut your bill from $${monthlySpend} to ~$${suggestedSpend}/month. Prepaid credits also unlock higher rate limits.`,
      action: 'Profile requests by complexity, route low-stakes tasks to gpt-4o-mini',
      sourceUrl: 'https://openai.com/api/pricing/',
      suggestedSpend,
    };
  }

  if (monthlySpend > 100) {
    return {
      type: 'optimize',
      title: 'Right-size model selection',
      description: `Evaluate whether all your API calls need GPT-4o. For classification, extraction, and simple generation, GPT-4o mini is 17x cheaper with comparable quality. Also consider Anthropic Claude 3.5 Haiku as an alternative at similar price points.`,
      action: 'Implement model routing based on task complexity',
      sourceUrl: 'https://openai.com/api/pricing/',
      suggestedSpend: Math.round(monthlySpend * 0.6),
    };
  }

  return {
    type: 'efficient',
    title: 'API spend is reasonable',
    description: `$${monthlySpend}/month is lean for OpenAI API usage. Make sure you're using gpt-4o-mini for simple tasks — it's 17x cheaper than gpt-4o.`,
    action: 'No action needed',
    sourceUrl: 'https://openai.com/api/pricing/',
    suggestedSpend: monthlySpend,
  };
}

function auditGemini(entry: ToolEntry): Recommendation {
  const { plan, monthlySpend, seats, teamSize } = entry;
  const pricing = PRICING['gemini'].plans;

  // Workspace + AI for non-Workspace users
  if (plan === 'workspace' && monthlySpend > 200) {
    const advancedSpend = pricing.advanced.monthlyPerSeat * seats;
    return {
      type: 'downgrade',
      title: 'Gemini Advanced is cheaper if Workspace isn\'t core',
      description: `Google One AI Premium ($19.99/seat) includes Gemini Advanced without the full Workspace bundle. If your team doesn't rely on Workspace for email/docs, you're overpaying for Workspace features you don't use.`,
      action: 'Evaluate if Workspace is independently justified; if not, switch to Google One AI Premium',
      sourceUrl: 'https://one.google.com/about/ai-premium/',
      suggestedPlan: 'advanced',
      suggestedSpend: advancedSpend,
    };
  }

  // Advanced plan when ChatGPT Plus or Claude Pro would be better for non-Google workflows
  if (plan === 'advanced' && entry.useCase !== 'mixed') {
    return {
      type: 'efficient',
      title: 'Good value if you use Google Workspace',
      description: `At $19.99/seat, Gemini Advanced is among the best-priced frontier AI subscriptions — especially if you use Gmail, Docs, and Sheets. No savings opportunity identified.`,
      action: 'No action needed',
      sourceUrl: 'https://one.google.com/about/ai-premium/',
      suggestedSpend: monthlySpend,
    };
  }

  return {
    type: 'efficient',
    title: 'Spend looks reasonable',
    description: `Gemini ${plan} is well-priced for your setup.`,
    action: 'No action needed',
    sourceUrl: 'https://one.google.com/about/ai-premium/',
    suggestedSpend: monthlySpend,
  };
}

function auditWindsurf(entry: ToolEntry): Recommendation {
  const { plan, monthlySpend, seats, teamSize } = entry;
  const pricing = PRICING['windsurf'].plans;

  // Teams for small groups
  if (plan === 'teams' && teamSize <= 5) {
    const proSpend = pricing.pro.monthlyPerSeat * seats;
    return {
      type: 'downgrade',
      title: 'Individual Pro accounts may be cheaper',
      description: `Windsurf Teams ($35/seat) adds admin and shared context. For ${teamSize} people, individual Pro accounts at $15/seat saves $${monthlySpend - proSpend}/month — worth it unless you actively use team collaboration features.`,
      action: 'Switch to individual Windsurf Pro subscriptions',
      sourceUrl: 'https://codeium.com/pricing',
      suggestedPlan: 'pro',
      suggestedSpend: proSpend,
    };
  }

  // Windsurf vs Cursor comparison for Pro users
  if (plan === 'pro' && entry.useCase === 'coding') {
    return {
      type: 'efficient',
      title: 'Windsurf Pro is competitively priced',
      description: `At $15/seat/month, Windsurf Pro is 25% cheaper than Cursor Pro ($20/seat) for similar AI-assisted coding. You're already on a good deal. Annual billing drops it to $12/seat.`,
      action: 'Consider annual billing to save another 20%',
      sourceUrl: 'https://codeium.com/pricing',
      suggestedSpend: Math.round(12 * seats),
    };
  }

  return {
    type: 'efficient',
    title: 'Spend looks reasonable',
    description: `Your Windsurf ${plan} setup is appropriately sized.`,
    action: 'No action needed',
    sourceUrl: 'https://codeium.com/pricing',
    suggestedSpend: monthlySpend,
  };
}

// ─── Dispatch table ──────────────────────────────────────────────────────────

const AUDITORS: Record<string, (entry: ToolEntry) => Recommendation> = {
  cursor: auditCursor,
  'github-copilot': auditGitHubCopilot,
  claude: auditClaude,
  chatgpt: auditChatGPT,
  'anthropic-api': auditAnthropicAPI,
  'openai-api': auditOpenAIAPI,
  gemini: auditGemini,
  windsurf: auditWindsurf,
};

// ─── Main export ─────────────────────────────────────────────────────────────

export function auditTool(entry: ToolEntry): ToolAuditResult {
  const auditor = AUDITORS[entry.tool];
  const recommendation = auditor
    ? auditor(entry)
    : {
        type: 'efficient' as const,
        title: 'No audit rule available',
        description: `We don't have specific audit logic for this tool yet.`,
        action: 'Review pricing manually',
        sourceUrl: '#',
        suggestedSpend: entry.monthlySpend,
      };

  const monthlySavings = Math.max(0, entry.monthlySpend - recommendation.suggestedSpend);
  const annualSavings = monthlySavings * 12;
  const savingsPercent =
    entry.monthlySpend > 0 ? Math.round((monthlySavings / entry.monthlySpend) * 100) : 0;

  return {
    tool: entry.tool,
    currentPlan: entry.plan,
    currentSpend: entry.monthlySpend,
    seats: entry.seats,
    teamSize: entry.teamSize,
    useCase: entry.useCase,
    recommendation,
    monthlySavings,
    annualSavings,
    savingsPercent,
  };
}

export function runAudit(
  tools: ToolEntry[],
  meta?: { email?: string; company?: string; role?: string }
): AuditResult {
  const toolResults = tools.map(auditTool);
  const totalMonthlySpend = tools.reduce((sum, t) => sum + t.monthlySpend, 0);
  const totalMonthlySavings = toolResults.reduce((sum, r) => sum + r.monthlySavings, 0);

  return {
    id: nanoid(10),
    createdAt: new Date().toISOString(),
    toolResults,
    totalMonthlySpend,
    totalMonthlySavings,
    totalAnnualSavings: totalMonthlySavings * 12,
    email: meta?.email,
    company: meta?.company,
    role: meta?.role,
  };
}
