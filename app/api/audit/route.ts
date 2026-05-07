import { NextRequest, NextResponse } from 'next/server';
import { runAudit } from '@/lib/audit-engine';
import { ToolEntry } from '@/types';
import { getSupabaseAdmin } from '@/lib/supabase';
import { generateAuditSummary } from '@/lib/anthropic';

// Simple in-memory rate limiting (per IP, resets on cold start)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const window = 60_000; // 1 minute
  const max = 10;

  const entry = rateLimitMap.get(ip);
  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + window });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count++;
  return true;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';

  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
  }

  let body: { tools: ToolEntry[]; email?: string; company?: string; role?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { tools, email, company, role } = body;

  if (!Array.isArray(tools) || tools.length === 0) {
    return NextResponse.json({ error: 'At least one tool required' }, { status: 400 });
  }

  if (tools.length > 20) {
    return NextResponse.json({ error: 'Maximum 20 tools per audit' }, { status: 400 });
  }

  // Run deterministic audit
  const audit = runAudit(tools, { email, company, role });

  // Generate AI summary (graceful fallback)
  let aiSummary: string | undefined;
  try {
    if (process.env.ANTHROPIC_API_KEY) {
      aiSummary = await generateAuditSummary(audit);
      audit.aiSummary = aiSummary;
    }
  } catch (err) {
    console.error('AI summary generation failed:', err);
    // Non-fatal — continue without summary
  }

  // Persist to Supabase
  try {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      const supabase = getSupabaseAdmin();
      await supabase.from('audits').insert({
        id: audit.id,
        created_at: audit.createdAt,
        tool_results: audit.toolResults,
        total_monthly_spend: audit.totalMonthlySpend,
        total_monthly_savings: audit.totalMonthlySavings,
        total_annual_savings: audit.totalAnnualSavings,
        ai_summary: audit.aiSummary,
        email: email ?? null,
        company: company ?? null,
        role: role ?? null,
      });
    }
  } catch (err) {
    console.error('DB persist failed:', err);
    // Non-fatal — we still return results even if DB write fails
  }

  // Store in session for client retrieval
  return NextResponse.json({ id: audit.id, audit }, { status: 200 });
}
