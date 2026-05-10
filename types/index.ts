export type ToolName =
  | 'cursor'
  | 'github-copilot'
  | 'claude'
  | 'chatgpt'
  | 'anthropic-api'
  | 'openai-api'
  | 'gemini'
  | 'windsurf';

export type UseCase = 'coding' | 'writing' | 'research' | 'mixed' | 'data';

export interface ToolEntry {
  tool: ToolName;
  plan: string;
  monthlySpend: number;
  seats: number;
  teamSize: number;
  useCase: UseCase;
}

export interface AuditFormData {
  tools: ToolEntry[];
  email?: string;
  company?: string;
  role?: string;
}

export interface Recommendation {
  type: 'downgrade' | 'switch' | 'credits' | 'rightsize' | 'optimize' | 'efficient';
  title: string;
  description: string;
  action: string;
  sourceUrl: string;
  suggestedPlan?: string;
  suggestedTool?: ToolName;
  suggestedSpend: number;
}

export interface ToolAuditResult {
  tool: ToolName;
  currentPlan: string;
  currentSpend: number;
  seats: number;
  teamSize: number;
  useCase: UseCase;
  recommendation: Recommendation;
  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;
}

export interface AuditResult {
  id: string;
  createdAt: string;
  toolResults: ToolAuditResult[];
  totalMonthlySpend: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  aiSummary?: string;
  email?: string;
  company?: string;
  role?: string;
}
