'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { AuditResult, ToolAuditResult } from '@/types';
import { getToolDisplayName } from '@/lib/pricing-data';
import { formatCurrency } from '@/lib/utils';

const RECOMMENDATION_COLORS: Record<string, string> = {
  downgrade: 'bg-amber-50 border-amber-200 dark:bg-amber-950 dark:border-amber-800',
  switch: 'bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800',
  credits: 'bg-purple-50 border-purple-200 dark:bg-purple-950 dark:border-purple-800',
  optimize: 'bg-orange-50 border-orange-200 dark:bg-orange-950 dark:border-orange-800',
  rightsize: 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950 dark:border-yellow-800',
  efficient: 'bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800',
};

const RECOMMENDATION_LABELS: Record<string, { label: string; color: string }> = {
  downgrade: { label: 'Downgrade', color: 'text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-900' },
  switch: { label: 'Switch Tool', color: 'text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900' },
  credits: { label: 'Use Credits', color: 'text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900' },
  optimize: { label: 'Optimize', color: 'text-orange-700 dark:text-orange-300 bg-orange-100 dark:bg-orange-900' },
  rightsize: { label: 'Right-size', color: 'text-yellow-700 dark:text-yellow-300 bg-yellow-100 dark:bg-yellow-900' },
  efficient: { label: 'Efficient ✓', color: 'text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-900' },
};

function getSessionAudit(id: string): AuditResult | null {
  if (typeof window === 'undefined') return null;
  try {
    const cached = sessionStorage.getItem(`audit-result-${id}`);
    if (cached) return JSON.parse(cached) as AuditResult;
  } catch { /* ignore */ }
  return null;
}

export default function ReportPage() {
  const params = useParams();
  const id = params.id as string;

  const [audit, setAudit] = useState<AuditResult | null>(() => getSessionAudit(id));
  const [loading, setLoading] = useState<boolean>(() => getSessionAudit(id) === null);
  const [error, setError] = useState<string | null>(null);
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  // Lead form state
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [leadLoading, setLeadLoading] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);

  useEffect(() => {
    // If already loaded from sessionStorage, skip API fetch
    if (audit) return;

    // Fetch from API (shared link — no session cache)
    fetch(`/api/report/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error('Report not found');
        return r.json();
      })
      .then((data) => {
        const result: AuditResult = {
          id: data.id,
          createdAt: data.created_at,
          toolResults: data.tool_results,
          totalMonthlySpend: data.total_monthly_spend,
          totalMonthlySavings: data.total_monthly_savings,
          totalAnnualSavings: data.total_annual_savings,
          aiSummary: data.ai_summary,
          email: data.email,
          company: data.company,
          role: data.role,
        };
        setAudit(result);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]); // audit intentionally excluded — only fetch once per id

  // Store audit result from API response
  useEffect(() => {
    const fromAudit = sessionStorage.getItem(`audit-result-${id}`);
    if (!fromAudit && audit) {
      sessionStorage.setItem(`audit-result-${id}`, JSON.stringify(audit));
    }
  }, [audit, id]);

  async function submitLead(e: React.FormEvent) {
    e.preventDefault();
    setLeadLoading(true);
    setLeadError(null);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ auditId: id, email, company, role, honeypot }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed');
      }
      setLeadSubmitted(true);
    } catch (err) {
      setLeadError(err instanceof Error ? err.message : 'Failed to submit');
    } finally {
      setLeadLoading(false);
    }
  }

  function copyShareUrl() {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-zinc-600 dark:text-zinc-400">Loading your audit results...</p>
        </div>
      </div>
    );
  }

  if (error || !audit) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-center max-w-md px-4">
          <div className="text-4xl mb-4">😕</div>
          <h1 className="text-2xl font-bold mb-2">Report not found</h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-6">{error ?? 'This report may have expired or the link is invalid.'}</p>
          <Link href="/audit" className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors">
            Start a new audit
          </Link>
        </div>
      </div>
    );
  }

  const isEfficientAudit = audit.totalMonthlySavings < 50;
  const bigSavings = audit.totalMonthlySavings > 500;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Nav */}
      <nav className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
              A
            </div>
            <span className="font-semibold text-zinc-900 dark:text-zinc-50">AI Spend Audit</span>
          </Link>
          <div className="flex items-center gap-3">
            <button
              onClick={copyShareUrl}
              className="flex items-center gap-2 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 px-3 py-1.5 rounded-lg text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              {copied ? '✓ Copied!' : '🔗 Share'}
            </button>
            <Link href="/audit" className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
              New Audit
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {/* Hero savings card */}
        <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-8 sm:p-10 text-white mb-8 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 70% 50%, white 0%, transparent 60%)' }} />
          <div className="relative">
            <div className="text-indigo-200 text-sm font-medium mb-2">
              Audit for {audit.toolResults.length} tool{audit.toolResults.length !== 1 ? 's' : ''} · {formatCurrency(audit.totalMonthlySpend)}/month total
            </div>

            {isEfficientAudit ? (
              <>
                <h1 className="text-3xl sm:text-4xl font-bold mb-2">Your setup looks efficient ✓</h1>
                <p className="text-indigo-100 text-lg">
                  We found less than {formatCurrency(50)} in monthly savings — your team is running a tight AI stack.
                </p>
              </>
            ) : (
              <>
                <h1 className="text-3xl sm:text-4xl font-bold mb-2">
                  You could save {formatCurrency(audit.totalMonthlySavings)}/month
                </h1>
                <p className="text-indigo-100 text-xl font-semibold">
                  That&apos;s {formatCurrency(audit.totalAnnualSavings)} per year — without sacrificing capability.
                </p>
              </>
            )}

            <div className="grid grid-cols-3 gap-4 mt-8">
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold">{formatCurrency(audit.totalMonthlySpend)}</div>
                <div className="text-indigo-200 text-xs mt-1">Monthly spend</div>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-green-300">{formatCurrency(audit.totalMonthlySavings)}</div>
                <div className="text-indigo-200 text-xs mt-1">Monthly savings</div>
              </div>
              <div className="bg-white/10 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-green-300">{formatCurrency(audit.totalAnnualSavings)}</div>
                <div className="text-indigo-200 text-xs mt-1">Annual savings</div>
              </div>
            </div>
          </div>
        </div>

        {/* Credex upsell for large savings */}
        {bigSavings && (
          <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-2xl p-6 mb-8 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div>
              <h3 className="font-bold text-lg text-amber-900 dark:text-amber-100 mb-1">
                💰 Over $500/month in savings identified
              </h3>
              <p className="text-amber-800 dark:text-amber-200 text-sm">
                Teams at this spend level often benefit from a 30-minute strategy call to prioritize changes and avoid disruption. Book a free consultation with a Credex advisor.
              </p>
            </div>
            <a
              href="https://credex.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Book Free Call →
            </a>
          </div>
        )}

        {/* AI Summary */}
        {audit.aiSummary && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 mb-8">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">✨</span>
              <h2 className="font-semibold">AI-Powered Audit Summary</h2>
              <span className="text-xs bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-full ml-auto">
                Generated by Claude
              </span>
            </div>
            <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">{audit.aiSummary}</p>
          </div>
        )}

        {/* Tool breakdown */}
        <h2 className="text-xl font-bold mb-4">Per-tool breakdown</h2>
        <div className="space-y-4 mb-10">
          {audit.toolResults.map((result, i) => (
            <ToolResultCard key={i} result={result} />
          ))}
        </div>

        {/* Lead capture / CTA */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 mb-8">
          {leadSubmitted ? (
            <div className="text-center">
              <div className="text-4xl mb-3">🎉</div>
              <h3 className="text-xl font-bold mb-2">You&apos;re all set!</h3>
              <p className="text-zinc-600 dark:text-zinc-400">
                We&apos;ll send your audit report to <strong>{email}</strong>. If your savings are large, a Credex advisor may reach out to help you execute.
              </p>
            </div>
          ) : (
            <>
              <h3 className="text-xl font-bold mb-2">
                {isEfficientAudit ? 'Get notified when pricing changes' : 'Get your full report by email'}
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-sm mb-6">
                {isEfficientAudit
                  ? 'AI tool pricing changes frequently. Drop your email and we\'ll alert you when a savings opportunity appears.'
                  : 'We\'ll email you a PDF version of this report, plus a prioritized action list. No spam — one email.'}
              </p>

              <form onSubmit={submitLead} className="space-y-4">
                {/* Honeypot (hidden) */}
                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  aria-hidden="true"
                  style={{ position: 'absolute', left: '-9999px' }}
                />

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full border border-zinc-300 dark:border-zinc-700 rounded-lg px-3 py-2.5 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      Company (optional)
                    </label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Acme Corp"
                      className="w-full border border-zinc-300 dark:border-zinc-700 rounded-lg px-3 py-2.5 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    Your role (optional)
                  </label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="CTO, VP Engineering, Founder..."
                    className="w-full border border-zinc-300 dark:border-zinc-700 rounded-lg px-3 py-2.5 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>

                {leadError && (
                  <p className="text-red-600 dark:text-red-400 text-sm">{leadError}</p>
                )}

                <button
                  type="submit"
                  disabled={leadLoading}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-lg font-medium transition-colors text-sm"
                >
                  {leadLoading ? 'Sending...' : 'Send my report →'}
                </button>
              </form>
            </>
          )}
        </div>

        {/* Share */}
        <div className="text-center">
          <p className="text-zinc-500 text-sm mb-3">Share this report with your team</p>
          <button
            onClick={copyShareUrl}
            className="inline-flex items-center gap-2 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 px-5 py-2.5 rounded-xl text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            🔗 {copied ? 'Link copied!' : 'Copy share link'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ToolResultCard({ result }: { result: ToolAuditResult }) {
  const cardColor = RECOMMENDATION_COLORS[result.recommendation.type] ?? RECOMMENDATION_COLORS.efficient;
  const badge = RECOMMENDATION_LABELS[result.recommendation.type] ?? RECOMMENDATION_LABELS.efficient;
  const hasSavings = result.monthlySavings > 0;

  return (
    <div className={`border rounded-2xl p-6 ${cardColor}`}>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-lg">{getToolDisplayName(result.tool)}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.color}`}>
              {badge.label}
            </span>
          </div>
          <div className="text-sm text-zinc-600 dark:text-zinc-400">
            {result.currentPlan} plan · {result.seats} seat{result.seats !== 1 ? 's' : ''} · {result.useCase}
          </div>
        </div>

        {hasSavings && (
          <div className="text-right flex-shrink-0">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {formatCurrency(result.monthlySavings)}/mo
            </div>
            <div className="text-sm text-zinc-500">saved ({result.savingsPercent}%)</div>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div>
          <div className="text-sm font-semibold mb-1">{result.recommendation.title}</div>
          <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            {result.recommendation.description}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-black/5 dark:border-white/5">
          <div className="flex-1">
            <div className="text-xs text-zinc-500 mb-1">Action</div>
            <div className="text-sm font-medium">{result.recommendation.action}</div>
          </div>

          <div className="flex flex-col sm:items-end gap-1 text-sm">
            <div className="text-zinc-500">
              Current: <strong>{formatCurrency(result.currentSpend)}/mo</strong>
            </div>
            {hasSavings && (
              <div className="text-zinc-500">
                Suggested: <strong className="text-green-600 dark:text-green-400">
                  {formatCurrency(result.recommendation.suggestedSpend)}/mo
                </strong>
              </div>
            )}
            <a
              href={result.recommendation.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 dark:text-indigo-400 hover:underline text-xs"
            >
              Verify pricing →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
