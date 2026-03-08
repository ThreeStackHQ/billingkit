import Link from "next/link";
import {
  Zap,
  Check,
  X,
  BarChart2,
  Globe,
  Shield,
  Webhook,
  Code2,
  Activity,
} from "lucide-react";

const codeSnippet = `import { BillingKit } from '@billingkit/sdk';

const bk = new BillingKit({ apiKey: 'bk_live_...' });

// Track a usage event
await bk.track('api.call', {
  customerId: 'cust_123',
  value: 1,
});`;

const features = [
  {
    icon: Activity,
    title: "Instant Metering",
    desc: "Track any event with a single SDK call. No infrastructure required.",
  },
  {
    icon: Zap,
    title: "Stripe Sync",
    desc: "Automatically sync usage to Stripe billing. No manual invoicing.",
  },
  {
    icon: Shield,
    title: "Quota Enforcement",
    desc: "Set hard or soft limits per customer. Enforce in real-time.",
  },
  {
    icon: BarChart2,
    title: "Analytics Dashboard",
    desc: "Visualize usage trends, overages, and revenue metrics.",
  },
  {
    icon: Webhook,
    title: "Webhooks",
    desc: "Fire webhooks on quota breaches, billing events, and more.",
  },
  {
    icon: Code2,
    title: "SDK Libraries",
    desc: "Node.js, Python, Go, and REST API. Integrate in minutes.",
  },
];

const comparisonRows = [
  {
    name: "BillingKit",
    price: "Free + $9/mo",
    setup: "5 min",
    stripeNative: true,
    selfHost: true,
    openSource: true,
    highlight: true,
  },
  {
    name: "Orb",
    price: "$500+/mo",
    setup: "1-2 days",
    stripeNative: true,
    selfHost: false,
    openSource: false,
    highlight: false,
  },
  {
    name: "Lago",
    price: "$0 self-host",
    setup: "1-3 hrs",
    stripeNative: false,
    selfHost: true,
    openSource: true,
    highlight: false,
  },
  {
    name: "Custom",
    price: "Eng time",
    setup: "Weeks",
    stripeNative: false,
    selfHost: true,
    openSource: false,
    highlight: false,
  },
];

const testimonials = [
  {
    name: "Alex Chen",
    handle: "@alexbuilds",
    text: "Went from zero to billing users in a weekend. BillingKit is insane.",
  },
  {
    name: "Sarah Kim",
    handle: "@sarahindiedev",
    text: "Finally a billing tool that doesn't require a PhD. The SDK is dead simple.",
  },
  {
    name: "Marcus T",
    handle: "@marcusships",
    text: "Stripe sync just works. Saved me weeks of custom billing logic.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-6 w-6 text-sky-500" />
            <span className="text-xl font-bold text-white">BillingKit</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Docs
            </a>
          </div>
          <Link
            href="/signup"
            className="bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
          >
            Sign Up Free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-sky-500/10 text-sky-400 border border-sky-500/20 rounded-full px-4 py-1.5 text-xs font-medium mb-6">
          <Zap className="h-3.5 w-3.5" />
          Usage-Based Billing Made Simple
        </div>
        <h1 className="text-5xl md:text-7xl font-black text-white leading-tight mb-6 tracking-tight">
          Usage-Based Billing
          <br />
          <span className="text-sky-500">in Minutes</span>
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10">
          Drop-in metering + Stripe sync.{" "}
          <span className="text-white font-semibold">5 lines of code.</span>
          <br />
          No infrastructure. No complexity. Just billing that works.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Link
            href="/signup"
            className="bg-sky-500 hover:bg-sky-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors"
          >
            Get Started Free →
          </Link>
          <a
            href="#"
            className="border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors"
          >
            View Docs
          </a>
        </div>

        {/* Code snippet */}
        <div className="max-w-2xl mx-auto text-left rounded-xl border border-slate-800 bg-slate-900 overflow-hidden shadow-2xl">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800 bg-slate-800/50">
            <div className="h-3 w-3 rounded-full bg-red-500/80" />
            <div className="h-3 w-3 rounded-full bg-amber-500/80" />
            <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
            <span className="ml-2 text-xs text-slate-500 font-mono">
              track-usage.ts
            </span>
          </div>
          <pre className="p-6 text-sm font-mono text-slate-300 overflow-x-auto leading-relaxed">
            <code>{codeSnippet}</code>
          </pre>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20 border-t border-slate-800/50">
        <h2 className="text-3xl font-bold text-white text-center mb-4">
          How It Works
        </h2>
        <p className="text-slate-400 text-center mb-12">
          Three steps from zero to billing
        </p>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              title: "Define a Meter",
              desc: "Create a meter in your dashboard. Set the event name, aggregation type, and billing period.",
            },
            {
              step: "02",
              title: "Track Events",
              desc: "Use our SDK to send usage events from your app. One function call, any language.",
            },
            {
              step: "03",
              title: "Stripe Syncs Automatically",
              desc: "BillingKit aggregates usage and syncs metered billing to Stripe. Invoices go out automatically.",
            },
          ].map((item) => (
            <div key={item.step} className="relative pl-16">
              <div className="absolute left-0 top-0 w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
                <span className="text-sky-400 font-bold text-sm">
                  {item.step}
                </span>
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                {item.title}
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-20 border-t border-slate-800/50"
      >
        <h2 className="text-3xl font-bold text-white text-center mb-4">
          Everything You Need
        </h2>
        <p className="text-slate-400 text-center mb-12">
          Built for indie hackers and early-stage SaaS
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6 hover:border-slate-700 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 flex items-center justify-center mb-4">
                <f.icon className="h-5 w-5 text-sky-400" />
              </div>
              <h3 className="font-bold text-white mb-2">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison table */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20 border-t border-slate-800/50">
        <h2 className="text-3xl font-bold text-white text-center mb-4">
          How We Compare
        </h2>
        <p className="text-slate-400 text-center mb-12">
          Why indie hackers choose BillingKit
        </p>
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/80">
                <th className="text-left px-6 py-4 text-slate-400 font-medium">
                  Product
                </th>
                <th className="text-center px-6 py-4 text-slate-400 font-medium">
                  Price
                </th>
                <th className="text-center px-6 py-4 text-slate-400 font-medium">
                  Setup Time
                </th>
                <th className="text-center px-6 py-4 text-slate-400 font-medium">
                  Stripe Native
                </th>
                <th className="text-center px-6 py-4 text-slate-400 font-medium">
                  Self-Host
                </th>
                <th className="text-center px-6 py-4 text-slate-400 font-medium">
                  Open Source
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row) => (
                <tr
                  key={row.name}
                  className={`border-b border-slate-800/50 ${
                    row.highlight ? "bg-sky-500/5" : "bg-slate-900"
                  }`}
                >
                  <td className="px-6 py-4 font-semibold text-white">
                    {row.highlight && (
                      <span className="text-sky-400">⚡ </span>
                    )}
                    {row.name}
                  </td>
                  <td className="px-6 py-4 text-center text-slate-300">
                    {row.price}
                  </td>
                  <td className="px-6 py-4 text-center text-slate-300">
                    {row.setup}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {row.stripeNative ? (
                      <Check className="h-4 w-4 text-emerald-400 mx-auto" />
                    ) : (
                      <X className="h-4 w-4 text-slate-600 mx-auto" />
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {row.selfHost ? (
                      <Check className="h-4 w-4 text-emerald-400 mx-auto" />
                    ) : (
                      <X className="h-4 w-4 text-slate-600 mx-auto" />
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {row.openSource ? (
                      <Check className="h-4 w-4 text-emerald-400 mx-auto" />
                    ) : (
                      <X className="h-4 w-4 text-slate-600 mx-auto" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pricing */}
      <section
        id="pricing"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-20 border-t border-slate-800/50"
      >
        <h2 className="text-3xl font-bold text-white text-center mb-4">
          Simple Pricing
        </h2>
        <p className="text-slate-400 text-center mb-12">
          Start free. Scale as you grow.
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              name: "Free",
              price: "$0",
              per: "",
              desc: "For indie projects",
              features: [
                "5 meters",
                "10k events/mo",
                "1 workspace",
                "Community support",
              ],
              cta: "Get Started",
              highlight: false,
            },
            {
              name: "Pro",
              price: "$9",
              per: "/mo",
              desc: "For growing SaaS",
              features: [
                "Unlimited meters",
                "1M events/mo",
                "Stripe sync",
                "Email support",
                "Webhooks",
              ],
              cta: "Start Pro Trial",
              highlight: true,
            },
            {
              name: "Team",
              price: "$29",
              per: "/mo",
              desc: "For scaling teams",
              features: [
                "Everything in Pro",
                "Team access",
                "Priority support",
                "Custom integrations",
                "SLA",
              ],
              cta: "Contact Sales",
              highlight: false,
            },
          ].map((tier) => (
            <div
              key={tier.name}
              className={`rounded-xl border p-8 ${
                tier.highlight
                  ? "border-sky-500 bg-sky-500/5"
                  : "border-slate-800 bg-slate-900"
              }`}
            >
              {tier.highlight && (
                <div className="text-xs font-semibold text-sky-400 uppercase tracking-wide mb-3">
                  Most Popular
                </div>
              )}
              <h3 className="text-xl font-bold text-white">{tier.name}</h3>
              <div className="mt-2 mb-1 flex items-baseline gap-1">
                <span className="text-4xl font-black text-white">
                  {tier.price}
                </span>
                {tier.per && (
                  <span className="text-slate-400">{tier.per}</span>
                )}
              </div>
              <p className="text-slate-400 text-sm mb-6">{tier.desc}</p>
              <ul className="space-y-3 mb-8">
                {tier.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-center gap-2 text-sm text-slate-300"
                  >
                    <Check className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className={`block w-full text-center py-3 rounded-lg font-semibold transition-colors text-sm ${
                  tier.highlight
                    ? "bg-sky-500 hover:bg-sky-600 text-white"
                    : "border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white"
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20 border-t border-slate-800/50">
        <h2 className="text-3xl font-bold text-white text-center mb-12">
          Indie Hackers Love It
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.handle}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <p className="text-slate-300 mb-4 text-sm leading-relaxed">
                &ldquo;{t.text}&rdquo;
              </p>
              <div>
                <p className="text-white font-semibold text-sm">{t.name}</p>
                <p className="text-slate-500 text-xs">{t.handle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-slate-800/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-24 text-center">
          <h2 className="text-4xl md:text-5xl font-black text-white mb-6">
            Start shipping in minutes →
          </h2>
          <p className="text-slate-400 text-lg mb-10">
            Join indie hackers who bill their users with BillingKit.
          </p>
          <Link
            href="/signup"
            className="inline-block bg-sky-500 hover:bg-sky-600 text-white px-10 py-4 rounded-xl font-bold text-lg transition-colors"
          >
            Get Started Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex flex-col md:flex-row justify-between gap-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Zap className="h-5 w-5 text-sky-500" />
                <span className="font-bold text-white">BillingKit</span>
              </div>
              <p className="text-slate-500 text-sm max-w-xs">
                Usage-based billing for indie SaaS. Built by indie hackers, for
                indie hackers.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-8 text-sm">
              <div>
                <h4 className="text-white font-semibold mb-3">Product</h4>
                <ul className="space-y-2 text-slate-400">
                  <li>
                    <a
                      href="#features"
                      className="hover:text-white transition-colors"
                    >
                      Features
                    </a>
                  </li>
                  <li>
                    <a
                      href="#pricing"
                      className="hover:text-white transition-colors"
                    >
                      Pricing
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-white transition-colors">
                      Docs
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-white transition-colors">
                      Changelog
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-3">Company</h4>
                <ul className="space-y-2 text-slate-400">
                  <li>
                    <a href="#" className="hover:text-white transition-colors">
                      About
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-white transition-colors">
                      Blog
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-white transition-colors">
                      Privacy
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-white transition-colors">
                      Terms
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-800 text-center text-xs text-slate-600">
            © 2025 BillingKit · Built with ⚡ by ThreeStack
          </div>
        </div>
      </footer>
    </div>
  );
}
