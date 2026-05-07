import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, TrendingUp } from "lucide-react";
import { HowItWorks, FAQ } from "@/components/audit/ProductSections";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: TrendingUp,
    title: "Better plan recommendations",
    description: "Understand if your team is overpaying on team licenses or enterprise subscriptions.",
  },
  {
    icon: Sparkles,
    title: "AI infrastructure credits",
    description: "See when high API spending makes you a strong candidate for Credex credit programs.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent, deterministic analysis",
    description: "We use vendor pricing and team signals, not opaque forecasts or fuzzy AI estimates.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:py-24">
        <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center">
          <section className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-100 shadow-sm">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              Launching a startup discipline for AI spend.
            </div>
            <div className="space-y-5">
              <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">
                Stop overspending on AI tools.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-zinc-400">
                StackAudit audits your subscriptions and API usage to uncover redundant spend, smarter plan choices, and AI infrastructure credit opportunities.
              </p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Link href="/audit" className="w-full sm:w-auto">
                <Button className="w-full justify-center gap-2">
                  Audit my AI spend
                  <ArrowRight size={18} />
                </Button>
              </Link>
              <Button variant="secondary" className="w-full justify-center gap-2">
                Learn how it works
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm text-zinc-400">Trusted by</p>
                <p className="mt-3 text-2xl font-semibold text-white">150+</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm text-zinc-400">Estimated impact</p>
                <p className="mt-3 text-2xl font-semibold text-white">$12k+</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm text-zinc-400">Public reports</p>
                <p className="mt-3 text-2xl font-semibold text-white">Generated</p>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <Card className="border-white/10 bg-slate-950/95 p-8 shadow-2xl shadow-black/20">
              <CardHeader>
                <Badge variant="success">Audit preview</Badge>
                <CardTitle>Real spend insights in one view</CardTitle>
                <CardDescription>Enter your current AI tools and see where your monthly subscription budget can improve.</CardDescription>
              </CardHeader>
              <CardContent className="mt-6 grid gap-4">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="text-sm text-zinc-400">Current monthly spend</p>
                  <p className="mt-3 text-3xl font-semibold text-white">$1,280</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="text-sm text-zinc-400">Top recommendation</p>
                  <p className="mt-3 text-lg font-semibold text-white">Move lower-use team seats to a cheaper plan.</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="text-sm text-zinc-400">Credit signal</p>
                  <p className="mt-3 text-lg font-semibold text-white">High API spend may qualify for StackAudit credits.</p>
                </div>
              </CardContent>
            </Card>
            <div className="grid gap-4">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Card key={feature.title} className="border-white/10 bg-white/5 p-5">
                    <div className="flex items-start gap-4">
                      <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-emerald-300">
                        <Icon size={20} />
                      </div>
                      <div>
                        <CardTitle className="text-base">{feature.title}</CardTitle>
                        <CardDescription>{feature.description}</CardDescription>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        </div>

        {/* How It Works Section */}
        <HowItWorks />

        {/* FAQ Section */}
        <FAQ />
      </div>
    </main>
  );
}
