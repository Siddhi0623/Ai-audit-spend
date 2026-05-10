import Anthropic from '@anthropic-ai/sdk';
import { AuditResult } from '@/types';
import { getToolDisplayName } from './pricing-data';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function generateAuditSummary(audit: AuditResult): Promise<string> {
  const toolLines = audit.toolResults
    .map((r) => {
      const savings = r.monthlySavings > 0 ? `saves $${r.monthlySavings}/month` : 'no savings found';
      return `- ${getToolDisplayName(r.tool)} (${r.currentPlan}): ${r.recommendation.title} — ${savings}`;
    })
    .join('\n');

  const prompt = `You are a financial advisor specializing in SaaS and AI tool spend optimization.
Write a concise, personalized 100-word audit summary for a team spending $${audit.totalMonthlySpend}/month on AI tools.

Their audit results:
${toolLines}

Total potential savings: $${audit.totalMonthlySavings}/month ($${audit.totalAnnualSavings}/year)

Write in second person ("your team", "you're"). Be specific, finance-literate, and honest.
If savings are minimal, say so. If savings are large, quantify the business impact.
Do NOT use bullet points — write in flowing prose. Keep it under 120 words.`;

  const response = await client.messages.create({
    model: 'claude-opus-4-7',
    max_tokens: 300,
    messages: [{ role: 'user', content: prompt }],
  });

  const content = response.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type');
  return content.text;
}
