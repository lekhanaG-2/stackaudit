import { NextResponse } from "next/server";
import { Resend } from "resend";
import { supabaseAdmin } from "@/lib/supabase";
import { isRateLimited } from "@/lib/rate-limit";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function POST(request: Request) {
  const body = await request.json();
  const audit = body?.audit;
  const lead = body?.lead;
  const honeypot = body?.honeypot;
  const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown";

  if (!supabaseAdmin) {
    return NextResponse.json({ message: "Supabase not configured." }, { status: 500 });
  }

  if (honeypot) {
    return NextResponse.json({ message: "Spam detected." }, { status: 400 });
  }
  if (isRateLimited(ip)) {
    return NextResponse.json({ message: "Too many requests." }, { status: 429 });
  }
  if (!audit) {
    return NextResponse.json({ message: "Audit payload missing." }, { status: 400 });
  }

  const publicId = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
  const payload = {
    teamSize: audit.teamSize,
    primaryUseCase: audit.primaryUseCase,
    totalMonthly: audit.totalMonthly,
    totalAnnual: audit.totalAnnual,
    totalSavingsMonthly: audit.totalSavingsMonthly,
    totalSavingsAnnual: audit.totalSavingsAnnual,
    recommendations: audit.recommendations.map((recommendation: {
      tool: string;
      currentPlan: string;
      currentSpend: number;
      recommendedPlan: string;
      recommendedSpend: number;
      savings: number;
      explanation: string;
      action: string;
    }) => ({
      tool: recommendation.tool,
      currentPlan: recommendation.currentPlan,
      currentSpend: recommendation.currentSpend,
      recommendedPlan: recommendation.recommendedPlan,
      recommendedSpend: recommendation.recommendedSpend,
      savings: recommendation.savings,
      explanation: recommendation.explanation,
      action: recommendation.action,
    })),
  };

  const { error: auditError } = await supabaseAdmin.from("audits").insert([
    {
      public_id: publicId,
      payload,
      total_monthly: audit.totalMonthly,
      total_annual: audit.totalAnnual,
      total_savings_monthly: audit.totalSavingsMonthly,
      total_savings_annual: audit.totalSavingsAnnual,
      team_size: audit.teamSize,
      primary_use_case: audit.primaryUseCase,
      summary: audit.aiSummary || null,
    },
  ]);

  if (auditError) {
    return NextResponse.json({ message: auditError.message }, { status: 500 });
  }

  if (lead?.email) {
    const { error: leadError } = await supabaseAdmin.from("leads").insert([
      {
        audit_public_id: publicId,
        email: lead.email,
        company: lead.company,
        role: lead.role,
        team_size: lead.teamSize,
      },
    ]);

    if (leadError) {
      return NextResponse.json({ message: leadError.message }, { status: 500 });
    }

    if (resend) {
      try {
        await resend.emails.send({
          from: "no-reply@credex.ai",
          to: lead.email,
          subject: "Your Credex AI Spend Audit",
          html: `<div style="font-family:system-ui, sans-serif; color:#f8fafc; background:#020617; padding:24px; border-radius:20px;"><h1 style="font-size:20px; margin-bottom:12px;">Your Credex AI Spend Audit</h1><p style="margin:0 0 16px; color:#cbd5e1;">Thanks for saving your audit. Your report shows a projected monthly savings of ${Math.round(audit.totalSavingsMonthly)} USD and annual savings of ${Math.round(audit.totalSavingsAnnual)} USD.</p><p style="margin:0 0 16px; color:#cbd5e1;">We may reach out if your stack qualifies for AI infrastructure credits or a plan optimization review.</p><a style="display:inline-block;padding:12px 18px;background:#2563eb;color:white;border-radius:14px;text-decoration:none;" href="${process.env.NEXT_PUBLIC_APP_URL ?? "https://credex.ai"}/audit/${publicId}">View your report</a></div>`,
        });
      } catch {
        // Ignore email send failures. The audit is still stored.
      }
    }
  }

  return NextResponse.json({ auditId: publicId });
}
