import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/pricing";

export async function generateMetadata({ params }: { params: { id: string } }) {
  if (!supabaseAdmin) {
    return {
      title: "Audit not found | StackAudit",
      description: "Database connection not available.",
    };
  }

  const { data, error } = await supabaseAdmin
    .from("audits")
    .select("summary,total_savings_monthly")
    .eq("public_id", params.id)
    .single();

  if (error || !data) {
    return {
      title: "Audit not found | StackAudit",
      description: "The shared audit could not be located.",
    };
  }

  return {
    title: `AI Spend Audit • ${formatCurrency(data.total_savings_monthly)} savings`,
    description: data.summary ?? "A clean public audit of AI spending and optimization recommendations.",
    openGraph: {
      title: `StackAudit AI Spend Audit`,
      description: data.summary ?? "A clean public audit of AI spending and optimization recommendations.",
      type: "website",
    },
    twitter: {
      title: `StackAudit AI Spend Audit`,
      description: data.summary ?? "A clean public audit of AI spending and optimization recommendations.",
    },
  };
}

export default async function SharedAuditPage({ params }: { params: { id: string } }) {
  if (!supabaseAdmin) {
    notFound();
  }

  const { data: audit, error } = await supabaseAdmin
    .from("audits")
    .select("payload, total_monthly, total_savings_monthly, total_savings_annual, team_size, primary_use_case, summary")
    .eq("public_id", params.id)
    .single();

  if (!supabaseAdmin || error || !audit) {
    notFound();
  }

  const payload = audit.payload as {
    teamSize: number;
    primaryUseCase: string;
    totalMonthly: number;
    totalAnnual: number;
    totalSavingsMonthly: number;
    totalSavingsAnnual: number;
    recommendations: Array<{
      tool: string;
      currentPlan: string;
      currentSpend: number;
      recommendedPlan: string;
      recommendedSpend: number;
      savings: number;
      explanation: string;
      action: string;
    }>;
  };

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-slate-950/95 via-slate-900/90 to-slate-950/95 p-8 shadow-2xl shadow-black/40">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>Shared audit</Badge>
              <p className="text-sm text-zinc-400">StackAudit AI spend optimization</p>
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-white">AI spend audit snapshot</h1>
            <p className="max-w-3xl text-lg leading-8 text-zinc-300">
              This public report includes the core savings highlights and recommendations without exposing email or company details.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <Card className="border-white/10 bg-white/5 p-6">
              <CardHeader>
                <CardTitle>Current spend</CardTitle>
                <CardDescription>{formatCurrency(payload.totalMonthly)} / month</CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-white/10 bg-white/5 p-6">
              <CardHeader>
                <CardTitle>Monthly savings</CardTitle>
                <CardDescription>{formatCurrency(payload.totalSavingsMonthly)}</CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-white/10 bg-white/5 p-6">
              <CardHeader>
                <CardTitle>Annual savings</CardTitle>
                <CardDescription>{formatCurrency(payload.totalSavingsAnnual)}</CardDescription>
              </CardHeader>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="border-white/10 bg-white/5 p-6">
              <CardHeader>
                <CardTitle>Team profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-zinc-400">Team size</p>
                <p className="text-lg font-semibold text-white">{payload.teamSize}</p>
                <p className="text-sm text-zinc-400">Primary use case</p>
                <p className="text-lg font-semibold text-white capitalize">{payload.primaryUseCase}</p>
              </CardContent>
            </Card>
            <Card className="border-white/10 bg-white/5 p-6">
              <CardHeader>
                <CardTitle>StackAudit recommendation</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-zinc-300">
                  If your audit is driving more than $500 in monthly savings, Credex can help you secure AI infrastructure credits and evaluate plan consolidation.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid gap-6">
          {payload.recommendations.map((item, index) => (
            <Card key={`${item.tool}-${index}`} className="border-white/10 bg-white/5 p-6">
              <CardHeader>
                <CardTitle>{item.tool}</CardTitle>
                <CardDescription>{item.explanation}</CardDescription>
              </CardHeader>
              <CardContent className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-950/80 p-4 text-sm text-zinc-300">
                  <p className="font-semibold text-white">Current</p>
                  <p className="mt-2">{item.currentPlan}</p>
                  <p className="mt-1">{formatCurrency(item.currentSpend)} / month</p>
                </div>
                <div className="rounded-3xl bg-slate-950/80 p-4 text-sm text-zinc-300">
                  <p className="font-semibold text-white">Recommended</p>
                  <p className="mt-2">{item.recommendedPlan}</p>
                  <p className="mt-1">{formatCurrency(item.recommendedSpend)} / month</p>
                </div>
              </CardContent>
              <div className="mt-4 rounded-3xl bg-white/5 p-4 text-sm text-zinc-200">
                <p>{item.action}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}
