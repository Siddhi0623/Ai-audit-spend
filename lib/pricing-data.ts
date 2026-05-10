// Verified pricing data - see PRICING_DATA.md for sources and verification dates

export interface PlanInfo {
  name: string;
  monthlyPerSeat: number;
  annualPerSeat?: number; // monthly equivalent when billed annually
  minSeats?: number;
  maxSeats?: number;
  features: string[];
  sourceUrl: string;
  notes?: string;
}

export interface ToolPricing {
  displayName: string;
  plans: Record<string, PlanInfo>;
  cheapestPlan: string;
}

export const PRICING: Record<string, ToolPricing> = {
  cursor: {
    displayName: 'Cursor',
    cheapestPlan: 'hobby',
    plans: {
      hobby: {
        name: 'Hobby',
        monthlyPerSeat: 0,
        features: ['2000 completions/month', 'Limited Claude/GPT-4 usage'],
        sourceUrl: 'https://www.cursor.com/pricing',
      },
      pro: {
        name: 'Pro',
        monthlyPerSeat: 20,
        annualPerSeat: 16,
        features: ['Unlimited completions', 'Claude 3.5 Sonnet, GPT-4o', '500 fast premium requests/month'],
        sourceUrl: 'https://www.cursor.com/pricing',
      },
      business: {
        name: 'Business',
        monthlyPerSeat: 40,
        annualPerSeat: 32,
        minSeats: 1,
        features: ['Everything in Pro', 'Centralized billing', 'Admin dashboard', 'Privacy mode enforced'],
        sourceUrl: 'https://www.cursor.com/pricing',
      },
    },
  },
  'github-copilot': {
    displayName: 'GitHub Copilot',
    cheapestPlan: 'individual',
    plans: {
      individual: {
        name: 'Individual',
        monthlyPerSeat: 10,
        annualPerSeat: 8.33,
        features: ['Code completions', 'Chat in IDE', 'CLI assistance'],
        sourceUrl: 'https://github.com/features/copilot/plans',
      },
      business: {
        name: 'Business',
        monthlyPerSeat: 19,
        features: ['Everything Individual', 'Organization policy management', 'Audit logs', 'IP indemnity'],
        sourceUrl: 'https://github.com/features/copilot/plans',
      },
      enterprise: {
        name: 'Enterprise',
        monthlyPerSeat: 39,
        features: ['Everything Business', 'Personalization to codebase', 'GitHub.com chat', 'Knowledge bases'],
        sourceUrl: 'https://github.com/features/copilot/plans',
      },
    },
  },
  claude: {
    displayName: 'Claude (Anthropic)',
    cheapestPlan: 'free',
    plans: {
      free: {
        name: 'Free',
        monthlyPerSeat: 0,
        features: ['Claude 3.5 Haiku', 'Limited daily usage'],
        sourceUrl: 'https://www.anthropic.com/pricing',
      },
      pro: {
        name: 'Pro',
        monthlyPerSeat: 20,
        annualPerSeat: 18,
        features: ['Claude 3.5 Sonnet & Opus', '5x more usage', 'Projects', 'Priority access'],
        sourceUrl: 'https://www.anthropic.com/pricing',
      },
      max: {
        name: 'Max (5x)',
        monthlyPerSeat: 100,
        features: ['Claude 3.5 Sonnet & Opus', '5x Pro usage limits', 'Extended thinking'],
        sourceUrl: 'https://www.anthropic.com/pricing',
        notes: 'Max 5x plan — only justified for very heavy usage',
      },
      max20x: {
        name: 'Max (20x)',
        monthlyPerSeat: 200,
        features: ['Claude 3.5 Sonnet & Opus', '20x Pro usage limits', 'Extended thinking'],
        sourceUrl: 'https://www.anthropic.com/pricing',
        notes: 'Max 20x plan — for the highest-volume individual users',
      },
      team: {
        name: 'Team',
        monthlyPerSeat: 30,
        minSeats: 5,
        features: ['Everything Pro', 'Admin console', 'Higher usage limits', 'Priority support'],
        sourceUrl: 'https://www.anthropic.com/pricing',
      },
      enterprise: {
        name: 'Enterprise',
        monthlyPerSeat: 60, // estimated — custom pricing, $60 is a common floor
        features: ['Custom limits', 'SSO', 'SAML', 'Audit logs', 'Custom data retention'],
        sourceUrl: 'https://www.anthropic.com/pricing',
        notes: 'Custom pricing — estimate based on typical enterprise contracts',
      },
    },
  },
  chatgpt: {
    displayName: 'ChatGPT (OpenAI)',
    cheapestPlan: 'free',
    plans: {
      free: {
        name: 'Free',
        monthlyPerSeat: 0,
        features: ['GPT-4o mini', 'Limited GPT-4o access', 'Basic tools'],
        sourceUrl: 'https://openai.com/chatgpt/pricing/',
      },
      plus: {
        name: 'Plus',
        monthlyPerSeat: 20,
        features: ['GPT-4o', 'o1, o3-mini', 'DALL-E 3', 'Advanced data analysis', '5x more messages'],
        sourceUrl: 'https://openai.com/chatgpt/pricing/',
      },
      pro: {
        name: 'Pro',
        monthlyPerSeat: 200,
        features: ['Unlimited GPT-4o, o1 access', 'o1 pro mode', 'Advanced voice', 'Highest limits'],
        sourceUrl: 'https://openai.com/chatgpt/pricing/',
        notes: 'Overkill for most — only for extreme power users',
      },
      team: {
        name: 'Team',
        monthlyPerSeat: 30,
        minSeats: 2,
        features: ['Everything Plus', 'Shared workspace', 'Admin console', 'Data excluded from training'],
        sourceUrl: 'https://openai.com/chatgpt/pricing/',
      },
      enterprise: {
        name: 'Enterprise',
        monthlyPerSeat: 60,
        features: ['Unlimited GPT-4o', 'SSO', 'Advanced security', 'Custom admin controls'],
        sourceUrl: 'https://openai.com/chatgpt/pricing/',
        notes: 'Custom pricing — estimate based on published reports',
      },
    },
  },
  'anthropic-api': {
    displayName: 'Anthropic API',
    cheapestPlan: 'payg',
    plans: {
      payg: {
        name: 'Pay-as-you-go',
        monthlyPerSeat: 0, // variable
        features: ['Claude 3.5 Haiku: $0.80/$4 per MTok', 'Claude 3.5 Sonnet: $3/$15 per MTok', 'Claude 3 Opus: $15/$75 per MTok'],
        sourceUrl: 'https://www.anthropic.com/pricing#api',
        notes: 'Input/output token pricing — use prompt caching to cut costs up to 90%',
      },
      credits: {
        name: 'Prepaid Credits',
        monthlyPerSeat: 0,
        features: ['Same token rates', 'Committed spend discounts', 'No expiry on unused credits'],
        sourceUrl: 'https://www.anthropic.com/pricing#api',
        notes: 'Volume discounts available at $50K+ monthly spend',
      },
    },
  },
  'openai-api': {
    displayName: 'OpenAI API',
    cheapestPlan: 'payg',
    plans: {
      payg: {
        name: 'Pay-as-you-go',
        monthlyPerSeat: 0,
        features: ['GPT-4o: $2.50/$10 per MTok', 'GPT-4o mini: $0.15/$0.60 per MTok', 'o3-mini: $1.10/$4.40 per MTok'],
        sourceUrl: 'https://openai.com/api/pricing/',
        notes: 'Use GPT-4o mini for tasks that don\'t need full GPT-4o — 17x cheaper',
      },
      credits: {
        name: 'Prepaid Credits',
        monthlyPerSeat: 0,
        features: ['Same API rates', 'Usage tier access (higher rate limits)', 'No expiry'],
        sourceUrl: 'https://openai.com/api/pricing/',
      },
    },
  },
  gemini: {
    displayName: 'Google Gemini',
    cheapestPlan: 'free',
    plans: {
      free: {
        name: 'Free (gemini.google.com)',
        monthlyPerSeat: 0,
        features: ['Gemini 1.5 Pro', 'Limited usage', 'Google Workspace integration'],
        sourceUrl: 'https://one.google.com/about/ai-premium/',
      },
      advanced: {
        name: 'Google One AI Premium',
        monthlyPerSeat: 19.99,
        features: ['Gemini Advanced', '2TB Google Drive', 'Gemini in Gmail/Docs/Sheets'],
        sourceUrl: 'https://one.google.com/about/ai-premium/',
      },
      workspace: {
        name: 'Workspace Business + AI',
        monthlyPerSeat: 30,
        features: ['Gemini in all Workspace apps', 'NotebookLM Plus', 'Admin controls'],
        sourceUrl: 'https://workspace.google.com/pricing/',
        notes: 'Only worth it if you already pay for Workspace',
      },
    },
  },
  windsurf: {
    displayName: 'Windsurf (Codeium)',
    cheapestPlan: 'free',
    plans: {
      free: {
        name: 'Free',
        monthlyPerSeat: 0,
        features: ['Basic Cascade flows', 'Code completions', 'Limited credits'],
        sourceUrl: 'https://codeium.com/pricing',
      },
      pro: {
        name: 'Pro',
        monthlyPerSeat: 15,
        annualPerSeat: 12,
        features: ['Unlimited flows', 'Claude 3.5, GPT-4o', '500 premium credits/month'],
        sourceUrl: 'https://codeium.com/pricing',
      },
      teams: {
        name: 'Teams',
        monthlyPerSeat: 35,
        minSeats: 3,
        features: ['Everything Pro', 'Team admin', 'Shared context', 'Priority support'],
        sourceUrl: 'https://codeium.com/pricing',
      },
    },
  },
};

export function getPlanInfo(tool: string, plan: string): PlanInfo | undefined {
  return PRICING[tool]?.plans[plan];
}

export function getCheapestPlan(tool: string): PlanInfo | undefined {
  const toolPricing = PRICING[tool];
  if (!toolPricing) return undefined;
  return toolPricing.plans[toolPricing.cheapestPlan];
}

export function getToolDisplayName(tool: string): string {
  return PRICING[tool]?.displayName ?? tool;
}
