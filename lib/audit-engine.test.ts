// Audit engine unit tests — run with: npx tsx lib/audit-engine.test.ts

import { auditTool, runAudit } from './audit-engine';
import { ToolEntry } from '@/types';

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (e) {
    console.error(`  ✗ ${name}`);
    console.error(`    ${(e as Error).message}`);
    failed++;
  }
}

function expect(val: unknown) {
  return {
    toBe(expected: unknown) {
      if (val !== expected) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(val)}`);
    },
    toBeGreaterThan(n: number) {
      if (typeof val !== 'number' || val <= n) throw new Error(`Expected ${val} > ${n}`);
    },
    toBeLessThanOrEqual(n: number) {
      if (typeof val !== 'number' || val > n) throw new Error(`Expected ${val} <= ${n}`);
    },
    toEqual(expected: unknown) {
      if (JSON.stringify(val) !== JSON.stringify(expected))
        throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(val)}`);
    },
    toContain(substr: string) {
      if (typeof val !== 'string' || !val.includes(substr))
        throw new Error(`Expected string to contain "${substr}", got "${val}"`);
    },
  };
}

// ─── Test 1: Cursor Business small team → downgrade ────────────────────────
console.log('\nCursor audit tests:');
test('Cursor Business on small team recommends downgrade to Pro', () => {
  const entry: ToolEntry = { tool: 'cursor', plan: 'business', monthlySpend: 200, seats: 5, teamSize: 4, useCase: 'coding' };
  const result = auditTool(entry);
  expect(result.recommendation.type).toBe('downgrade');
  expect(result.monthlySavings).toBeGreaterThan(0);
});

test('Cursor Pro on annual billing shows efficient', () => {
  // Annual billing = $16/seat/month; 5 seats = $80/month → no further savings available
  const entry: ToolEntry = { tool: 'cursor', plan: 'pro', monthlySpend: 80, seats: 5, teamSize: 5, useCase: 'coding' };
  const result = auditTool(entry);
  expect(result.recommendation.type).toBe('efficient');
  expect(result.monthlySavings).toBe(0);
});

// ─── Test 2: Claude Max → downgrade ────────────────────────────────────────
console.log('\nClaude audit tests:');
test('Claude Max plan recommends downgrade to Pro', () => {
  const entry: ToolEntry = { tool: 'claude', plan: 'max', monthlySpend: 100, seats: 1, teamSize: 1, useCase: 'mixed' };
  const result = auditTool(entry);
  expect(result.recommendation.type).toBe('downgrade');
  expect(result.monthlySavings).toBeGreaterThan(0);
  expect(result.monthlySavings).toBe(80); // 100 - 20
});

test('Claude Pro is efficient', () => {
  const entry: ToolEntry = { tool: 'claude', plan: 'pro', monthlySpend: 20, seats: 1, teamSize: 1, useCase: 'writing' };
  const result = auditTool(entry);
  expect(result.monthlySavings).toBe(0);
});

// ─── Test 3: ChatGPT Pro → massive savings ─────────────────────────────────
console.log('\nChatGPT audit tests:');
test('ChatGPT Pro recommends downgrade to Plus', () => {
  const entry: ToolEntry = { tool: 'chatgpt', plan: 'pro', monthlySpend: 200, seats: 1, teamSize: 1, useCase: 'writing' };
  const result = auditTool(entry);
  expect(result.recommendation.type).toBe('downgrade');
  expect(result.monthlySavings).toBe(180); // 200 - 20
});

test('ChatGPT Enterprise on small team → downgrade to Team', () => {
  const entry: ToolEntry = { tool: 'chatgpt', plan: 'enterprise', monthlySpend: 600, seats: 10, teamSize: 10, useCase: 'mixed' };
  const result = auditTool(entry);
  expect(result.recommendation.type).toBe('downgrade');
  expect(result.monthlySavings).toBeGreaterThan(0);
});

// ─── Test 4: OpenAI API high spend → optimization ──────────────────────────
console.log('\nAPI audit tests:');
test('OpenAI API high spend → suggests model right-sizing', () => {
  const entry: ToolEntry = { tool: 'openai-api', plan: 'payg', monthlySpend: 600, seats: 1, teamSize: 5, useCase: 'data' };
  const result = auditTool(entry);
  expect(result.recommendation.type).toBe('credits');
  expect(result.monthlySavings).toBeGreaterThan(0);
});

test('Anthropic API high spend → prompt caching recommendation', () => {
  const entry: ToolEntry = { tool: 'anthropic-api', plan: 'payg', monthlySpend: 500, seats: 1, teamSize: 5, useCase: 'data' };
  const result = auditTool(entry);
  expect(result.recommendation.type).toBe('credits');
  expect(result.recommendation.action).toContain('cache_control');
});

// ─── Test 5: runAudit aggregates correctly ─────────────────────────────────
console.log('\nrunAudit aggregation tests:');
test('runAudit sums monthly spend correctly', () => {
  const tools: ToolEntry[] = [
    { tool: 'cursor', plan: 'pro', monthlySpend: 100, seats: 5, teamSize: 5, useCase: 'coding' },
    { tool: 'chatgpt', plan: 'plus', monthlySpend: 40, seats: 2, teamSize: 5, useCase: 'writing' },
  ];
  const result = runAudit(tools);
  expect(result.totalMonthlySpend).toBe(140);
});

test('runAudit total annual savings = monthly * 12', () => {
  const tools: ToolEntry[] = [
    { tool: 'claude', plan: 'max', monthlySpend: 100, seats: 1, teamSize: 1, useCase: 'mixed' },
  ];
  const result = runAudit(tools);
  expect(result.totalAnnualSavings).toBe(result.totalMonthlySavings * 12);
});

test('runAudit generates unique IDs', () => {
  const tools: ToolEntry[] = [
    { tool: 'cursor', plan: 'pro', monthlySpend: 20, seats: 1, teamSize: 1, useCase: 'coding' },
  ];
  const r1 = runAudit(tools);
  const r2 = runAudit(tools);
  if (r1.id === r2.id) throw new Error('IDs should be unique');
});

// ─── Summary ─────────────────────────────────────────────────────────────────
console.log(`\n${passed + failed} tests: ${passed} passed, ${failed} failed\n`);
if (failed > 0) process.exit(1);
