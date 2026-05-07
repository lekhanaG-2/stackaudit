import { describe, expect, test } from "vitest";
import { calculateAuditResult, buildSummaryFallback } from "@/lib/audit";

describe("Audit engine", () => {
  test("recommends a lower tier plan for a small team on Copilot Business", () => {
    const result = calculateAuditResult({
      teamSize: 2,
      primaryUseCase: "coding",
      tools: [
        { tool: "github-copilot", plan: "business", monthlySpend: 38, seats: 2 },
      ],
    });

    expect(result.totalSavingsMonthly).toBeGreaterThan(0);
    expect(result.recommendations[0].recommendedPlan).toBe("Individual");
  });

  test("reports no major savings for already efficient spending", () => {
    const result = calculateAuditResult({
      teamSize: 1,
      primaryUseCase: "writing",
      tools: [
        { tool: "chatgpt", plan: "plus", monthlySpend: 20, seats: 1 },
      ],
    });

    expect(result.totalSavingsMonthly).toBe(0);
    expect(result.message).toContain("well positioned");
  });

  test("flags high OpenAI API spend for credit savings potential", () => {
    const result = calculateAuditResult({
      teamSize: 5,
      primaryUseCase: "analytics",
      tools: [
        { tool: "openai-api", plan: "payg", monthlySpend: 850, seats: 1 },
      ],
    });

    expect(result.totalSavingsMonthly).toBeGreaterThan(0);
    expect(result.recommendations[0].explanation).toContain("Credex infrastructure credits");
  });

  test("identifies overlapping assistant subscriptions", () => {
    const result = calculateAuditResult({
      teamSize: 4,
      primaryUseCase: "mixed",
      tools: [
        { tool: "chatgpt", plan: "team", monthlySpend: 120, seats: 4 },
        { tool: "claude", plan: "team", monthlySpend: 120, seats: 4 },
      ],
    });

    expect(result.recommendations.some((item) => item.tool === "assistant-overlap")).toBe(true);
  });

  test("generates a fallback summary without external API access", () => {
    const summary = buildSummaryFallback({
      id: "audit-test",
      teamSize: 3,
      primaryUseCase: "research",
      totalMonthly: 220,
      totalAnnual: 2640,
      totalSavingsMonthly: 25,
      totalSavingsAnnual: 300,
      recommendations: [
        {
          id: "rec-1",
          tool: "chatgpt",
          currentPlan: "Plus",
          currentSpend: 20,
          seats: 1,
          recommendedPlan: "Plus",
          recommendedSpend: 20,
          savings: 0,
          explanation: "Stable spending.",
          action: "No changes recommended.",
        },
      ],
      message: "Your AI stack is already well positioned for your current team size.",
    });

    expect(summary).toContain("This audit highlights");
  });
});
