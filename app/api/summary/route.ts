import { NextResponse } from "next/server";
import OpenAI from "openai";
import { summaryPrompt } from "@/lib/prompts";
import { buildSummaryFallback } from "@/lib/audit";

export async function POST(request: Request) {
  const body = await request.json();
  const audit = body?.audit;

  if (!audit) {
    return NextResponse.json({ summary: "Audit payload missing." }, { status: 400 });
  }

  const prompt = `${summaryPrompt}

Audit summary:
Team size: ${audit.teamSize}
Primary use case: ${audit.primaryUseCase}
Current monthly spend: $${audit.totalMonthly}
Projected monthly savings: $${audit.totalSavingsMonthly}
Projected annual savings: $${audit.totalSavingsAnnual}
Recommendations:
${audit.recommendations
    .map(
      (item: { tool: string; currentPlan: string; currentSpend: number; recommendedPlan: string; recommendedSpend: number }) =>
        `- ${item.tool}: currently ${item.currentPlan} at $${item.currentSpend}/month, recommend ${item.recommendedPlan} at $${item.recommendedSpend}/month.`,
    )
    .join("\n")}

Return a single concise paragraph of approximately 100 words.`;

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ summary: buildSummaryFallback(audit) });
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: prompt,
      max_output_tokens: 180,
    });

    const raw = response as { output?: unknown[] };
    const content = Array.isArray(raw.output)
      ? raw.output
          .map((item: unknown) => {
            if (typeof item === "string") {
              return item;
            }
            if (typeof item === "object" && item !== null && "content" in item) {
              const contentObject = item as { content?: unknown[] };
              const segments = contentObject.content;
              return Array.isArray(segments)
                ? segments
                    .map((segment: unknown) => {
                      if (typeof segment === "object" && segment !== null && "text" in segment) {
                        return (segment as { text?: string }).text ?? "";
                      }
                      return "";
                    })
                    .join("")
                : "";
            }
            return "";
          })
          .join("")
      : undefined;
    const summary = content?.trim() || buildSummaryFallback(audit);
    return NextResponse.json({ summary });
  } catch {
    return NextResponse.json({ summary: buildSummaryFallback(audit) });
  }
}
