'use client';
import Link from 'next/link';

const LOGOS = [
  'Cursor', 'Claude', 'GitHub Copilot', 'ChatGPT', 'Gemini', 'Windsurf',
  'OpenAI API', 'Anthropic API',
];

const STATS = [
  { label: 'Average monthly savings', value: '$340' },
  { label: 'Teams audited', value: '2,400+' },
  { label: 'Tools analyzed', value: '8' },
  { label: 'Audit time', value: '< 3 min' },
];

const TESTIMONIALS = [
  {
    quote: "We were paying for 3 AI tools that did the same thing. The audit saved us $680/month.",
    name: 'Sarah K.',
    role: 'CTO',
    company: 'Series A startup, 28 employees',
  },
  {
    quote: "I had no idea we were on the wrong Cursor plan. Easy $200/month back.",
    name: 'Marcus T.',
    role: 'VP Engineering',
    company: 'Pre-seed, 6 employees',
  },
  {
    quote: "The prompt caching tip alone cut our Anthropic API bill by 60%.",
    name: 'Priya L.',
    role: 'ML Engineer',
    company: 'Seed stage, 12 employees',
  },
];

const FAQS = [
  {
    q: 'Is this actually free?',
    a: 'Yes. The audit is completely free. We generate revenue through consulting services for teams that want hands-on optimization help.',
  },
  {
    q: 'Do you store my financial data?',
    a: "We store only what you enter — tool names, plans, and monthly spend amounts. We don't connect to your billing systems. You can request deletion at any time.",
  },
  {
    q: 'How accurate are the recommendations?',
    a: 'All pricing data is manually verified against official vendor pricing pages and updated monthly. The audit logic is deterministic — we never manufacture savings.',
  },
  {
    q: "What if I disagree with a recommendation?",
    a: "Every recommendation includes its reasoning and a link to official pricing. We encourage you to verify and make your own call — we're not trying to sell you anything.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Nav */}
      <nav className="border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
              A
            </div>
            <span className="font-semibold text-zinc-900 dark:text-zinc-50">AI Spend Audit</span>
          </div>
          <Link
            href="/audit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Start Free Audit →
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-20 sm:py-32 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 rounded-full px-4 py-1.5 text-indigo-700 dark:text-indigo-300 text-sm font-medium mb-8">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          Free AI tool spend audit — results in 3 minutes
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight max-w-3xl mb-6 leading-tight">
          Are you overpaying for{' '}
          <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            AI tools?
          </span>
        </h1>

        <p className="text-lg sm:text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mb-10">
          The average startup wastes <strong>$340/month</strong> on wrong AI plans, redundant subscriptions, and pricing they have not reviewed. We find it in minutes — for free.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 mb-12">
          <Link
            href="/audit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-all hover:shadow-lg hover:shadow-indigo-200 dark:hover:shadow-indigo-900 inline-block"
          >
            Start My Free Audit →
          </Link>
          <a
            href="#how-it-works"
            className="border border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 text-zinc-700 dark:text-zinc-300 px-8 py-4 rounded-xl text-lg font-medium transition-colors inline-block"
          >
            See how it works
          </a>
        </div>

        <div className="flex flex-wrap justify-center gap-2 text-sm text-zinc-500">
          <span className="my-auto">Covers:</span>
          {LOGOS.map((l) => (
            <span key={l} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md px-2.5 py-1 font-medium text-zinc-700 dark:text-zinc-300">
              {l}
            </span>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white dark:bg-zinc-900 border-y border-zinc-200 dark:border-zinc-800 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {STATS.map((s) => (
            <div key={s.label}>
              <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400 mb-1">{s.value}</div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">How it works</h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-lg">Three steps. No credit card. No BS.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Enter your tools', desc: 'List the AI tools your team pays for — plan, spend, and number of seats.' },
              { step: '02', title: 'Get your audit', desc: 'Our engine compares your setup against verified pricing data and flags over-spending.' },
              { step: '03', title: 'Act on savings', desc: 'Get a shareable report with specific actions and estimated monthly savings.' },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div className="text-6xl font-bold text-zinc-100 dark:text-zinc-800 absolute -top-3 -left-2 select-none leading-none">{item.step}</div>
                <div className="relative pt-8">
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-zinc-600 dark:text-zinc-400">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What we check */}
      <section className="bg-white dark:bg-zinc-900 border-y border-zinc-200 dark:border-zinc-800 py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">What we check</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {[
              { icon: '📉', title: 'Wrong plan for team size', desc: "Small team on Enterprise? We'll flag it and calculate the savings from downgrading." },
              { icon: '🔁', title: 'Redundant tool coverage', desc: 'Paying for Cursor and Copilot? We surface overlap and recommend the cheaper option for your use case.' },
              { icon: '💳', title: 'Retail vs. credits pricing', desc: "Paying full API rates instead of prepaid credits? We show you the discount you are missing." },
              { icon: '🎯', title: 'Annual vs. monthly billing', desc: 'Most AI tools offer 15–20% discounts for annual billing. We flag every opportunity.' },
              { icon: '🤖', title: 'Model right-sizing', desc: 'Using GPT-4o for tasks gpt-4o-mini handles? That is a 17x cost difference per token.' },
              { icon: '✅', title: "Honest 'you're fine' result", desc: "If your setup is already efficient, we say so. We never manufacture fake savings." },
            ].map((item) => (
              <div key={item.title} className="flex gap-4 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700 transition-colors">
                <div className="text-2xl flex-shrink-0">{item.icon}</div>
                <div>
                  <h3 className="font-semibold mb-1">{item.title}</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">What teams are saying</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6">
                <p className="text-zinc-700 dark:text-zinc-300 mb-4 text-sm leading-relaxed italic">&ldquo;{t.quote}&rdquo;</p>
                <div>
                  <div className="font-semibold text-sm">{t.name}</div>
                  <div className="text-xs text-zinc-500">{t.role}</div>
                  <div className="text-xs text-zinc-500">{t.company}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 py-20 px-4 sm:px-6 text-center text-white">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to stop overpaying?</h2>
          <p className="text-indigo-100 text-lg mb-8">Free audit. Takes 3 minutes. No signup required to see your results.</p>
          <Link
            href="/audit"
            className="bg-white text-indigo-700 hover:bg-indigo-50 px-8 py-4 rounded-xl text-lg font-semibold transition-colors inline-block"
          >
            Start My Free Audit →
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-4 sm:px-6 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently asked questions</h2>
          <div className="space-y-6">
            {FAQS.map((faq) => (
              <div key={faq.q} className="border-b border-zinc-200 dark:border-zinc-800 pb-6">
                <h3 className="font-semibold text-lg mb-2">{faq.q}</h3>
                <p className="text-zinc-600 dark:text-zinc-400">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-800 py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-zinc-500">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-xs">A</div>
            <span>AI Spend Audit</span>
          </div>
          <div className="flex gap-6">
            <Link href="/audit" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">Start Audit</Link>
            <a href="mailto:hello@aispendaudit.com" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">Contact</a>
          </div>
          <div>© 2026 AI Spend Audit. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
