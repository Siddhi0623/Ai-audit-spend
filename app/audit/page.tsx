'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ToolEntry, UseCase } from '@/types';
import type { ToolName } from '@/types';
import { PRICING } from '@/lib/pricing-data';

const TOOL_OPTIONS: { value: ToolName; label: string }[] = [
  { value: 'cursor', label: 'Cursor' },
  { value: 'github-copilot', label: 'GitHub Copilot' },
  { value: 'claude', label: 'Claude (Anthropic)' },
  { value: 'chatgpt', label: 'ChatGPT (OpenAI)' },
  { value: 'anthropic-api', label: 'Anthropic API' },
  { value: 'openai-api', label: 'OpenAI API' },
  { value: 'gemini', label: 'Google Gemini' },
  { value: 'windsurf', label: 'Windsurf' },
];

const USE_CASES: { value: UseCase; label: string }[] = [
  { value: 'coding', label: 'Coding / Development' },
  { value: 'writing', label: 'Writing / Content' },
  { value: 'research', label: 'Research / Analysis' },
  { value: 'data', label: 'Data / Analytics' },
  { value: 'mixed', label: 'Mixed / Multiple' },
];

const EMPTY_TOOL: ToolEntry = {
  tool: 'cursor',
  plan: 'pro',
  monthlySpend: 0,
  seats: 1,
  teamSize: 1,
  useCase: 'coding',
};

const STORAGE_KEY = 'ai-audit-form-v1';

export default function AuditPage() {
  const router = useRouter();
  const [tools, setTools] = useState<ToolEntry[]>(() => {
    if (typeof window === 'undefined') return [{ ...EMPTY_TOOL }];
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch { /* ignore */ }
    return [{ ...EMPTY_TOOL }];
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tools));
  }, [tools]);

  function updateTool(idx: number, field: keyof ToolEntry, value: string | number) {
    setTools((prev) =>
      prev.map((t, i) => {
        if (i !== idx) return t;
        const updated = { ...t, [field]: value };
        // Reset plan when tool changes
        if (field === 'tool') {
          const toolPricing = PRICING[value as string];
          updated.plan = toolPricing ? Object.keys(toolPricing.plans)[0] : 'pro';
        }
        return updated;
      })
    );
  }

  function addTool() {
    setTools((prev) => [...prev, { ...EMPTY_TOOL, tool: 'github-copilot' }]);
  }

  function removeTool(idx: number) {
    setTools((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tools }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Audit failed');
      }

      const { id, audit } = await res.json();
      // Cache result for immediate display on report page
      sessionStorage.setItem(`audit-result-${id}`, JSON.stringify(audit));
      localStorage.removeItem(STORAGE_KEY);
      router.push(`/report/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setIsSubmitting(false);
    }
  }

  const totalSpend = tools.reduce((sum, t) => sum + (t.monthlySpend || 0), 0);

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
          {totalSpend > 0 && (
            <div className="text-sm text-zinc-600 dark:text-zinc-400">
              Total: <strong className="text-zinc-900 dark:text-zinc-50">${totalSpend.toLocaleString()}/month</strong>
            </div>
          )}
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">Audit your AI tool spend</h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-lg">
            Add each AI tool your team pays for. We&apos;ll analyze your setup and find savings opportunities.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 mb-8">
            {tools.map((tool, idx) => (
              <ToolCard
                key={idx}
                idx={idx}
                tool={tool}
                onUpdate={(field, value) => updateTool(idx, field, value)}
                onRemove={tools.length > 1 ? () => removeTool(idx) : undefined}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={addTool}
            className="w-full py-3 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl text-zinc-600 dark:text-zinc-400 hover:border-indigo-400 hover:text-indigo-600 transition-colors font-medium mb-8"
          >
            + Add another tool
          </button>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 text-sm">
              {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="text-sm text-zinc-500">
              {tools.length} tool{tools.length !== 1 ? 's' : ''} · ${totalSpend.toLocaleString()}/month total
            </div>
            <button
              type="submit"
              disabled={isSubmitting || tools.length === 0}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-semibold transition-colors flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Analyzing...
                </>
              ) : (
                'Run My Audit →'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ToolCard({
  idx,
  tool,
  onUpdate,
  onRemove,
}: {
  idx: number;
  tool: ToolEntry;
  onUpdate: (field: keyof ToolEntry, value: string | number) => void;
  onRemove?: () => void;
}) {
  const toolPricing = PRICING[tool.tool];
  const plans = toolPricing ? Object.entries(toolPricing.plans) : [];

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-5">
        <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Tool {idx + 1}
        </span>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-zinc-400 hover:text-red-500 transition-colors text-sm"
            aria-label="Remove tool"
          >
            Remove
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Tool */}
        <div className="sm:col-span-2 lg:col-span-1">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
            AI Tool
          </label>
          <select
            value={tool.tool}
            onChange={(e) => onUpdate('tool', e.target.value)}
            className="w-full border border-zinc-300 dark:border-zinc-700 rounded-lg px-3 py-2.5 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          >
            {TOOL_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* Plan */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
            Current Plan
          </label>
          <select
            value={tool.plan}
            onChange={(e) => onUpdate('plan', e.target.value)}
            className="w-full border border-zinc-300 dark:border-zinc-700 rounded-lg px-3 py-2.5 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          >
            {plans.map(([key, plan]) => (
              <option key={key} value={key}>{plan.name}</option>
            ))}
            {plans.length === 0 && <option value="custom">Custom / Unknown</option>}
          </select>
        </div>

        {/* Monthly Spend */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
            Monthly Spend ($)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">$</span>
            <input
              type="number"
              min={0}
              step={1}
              value={tool.monthlySpend || ''}
              onChange={(e) => onUpdate('monthlySpend', parseFloat(e.target.value) || 0)}
              placeholder="0"
              className="w-full border border-zinc-300 dark:border-zinc-700 rounded-lg pl-7 pr-3 py-2.5 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>
        </div>

        {/* Seats */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
            Paid Seats
          </label>
          <input
            type="number"
            min={1}
            step={1}
            value={tool.seats || ''}
            onChange={(e) => onUpdate('seats', parseInt(e.target.value, 10) || 1)}
            className="w-full border border-zinc-300 dark:border-zinc-700 rounded-lg px-3 py-2.5 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          />
        </div>

        {/* Team size */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
            Team Size (total)
          </label>
          <input
            type="number"
            min={1}
            step={1}
            value={tool.teamSize || ''}
            onChange={(e) => onUpdate('teamSize', parseInt(e.target.value, 10) || 1)}
            className="w-full border border-zinc-300 dark:border-zinc-700 rounded-lg px-3 py-2.5 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          />
        </div>

        {/* Use case */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
            Primary Use Case
          </label>
          <select
            value={tool.useCase}
            onChange={(e) => onUpdate('useCase', e.target.value)}
            className="w-full border border-zinc-300 dark:border-zinc-700 rounded-lg px-3 py-2.5 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          >
            {USE_CASES.map((u) => (
              <option key={u.value} value={u.value}>{u.label}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
