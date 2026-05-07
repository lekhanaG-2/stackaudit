import { nanoid } from "nanoid";
import { type AuditFormSchema, getPlan, getToolPricing } from "@/lib/pricing";
import type { AuditResult, AuditToolInput, AuditToolResult } from "@/types/audit";
import type { ToolId } from "@/types/pricing";

function planSuggestionForTeam(toolId: ToolId, seats: number, currentPlanId: string) {
  const pricing = getToolPricing(toolId);
  if (!pricing) return null;
  const currentPlan = pricing.plans.find((plan) => plan.id === currentPlanId);
  if (!currentPlan?.perSeat || currentPlan.tier <= 1 || seats > 2) return null;

  const candidate = [...pricing.plans]
    .filter((plan) => plan.perSeat && plan.tier < currentPlan.tier)
    .sort((a, b) => b.tier - a.tier)[0];

  if (!candidate) return null;
  return {
    plan: candidate,
    monthly: candidate.monthlyCost * seats,
  };
}

function detectTeamOverpaying(tool: AuditToolInput, teamSize: number): AuditToolResult | null {
  const pricing = getToolPricing(tool.tool);
  const plan = getPlan(tool.tool, tool.plan);
  if (!pricing || !plan) return null;

  // Check if this is an enterprise/team plan but team is small
  const isEnterprisePlan = plan.tier >= 3 || plan.name.toLowerCase().includes('enterprise') || plan.name.toLowerCase().includes('team');
  const isSmallTeam = teamSize <= 5;
  const hasHighPerSeatCost = plan.perSeat && plan.monthlyCost >= 30;

  if (isEnterprisePlan && isSmallTeam && hasHighPerSeatCost) {
    // Find cheaper individual plan
    const individualPlan = pricing.plans
      .filter(p => p.perSeat && p.tier === 1)
      .sort((a, b) => a.monthlyCost - b.monthlyCost)[0];

    if (individualPlan && individualPlan.monthlyCost * tool.seats < plan.monthlyCost * tool.seats) {
      const savings = (plan.monthlyCost - individualPlan.monthlyCost) * tool.seats;
      return {
        id: nanoid(),
        tool: tool.tool,
        currentPlan: tool.plan,
        currentSpend: tool.monthlySpend,
        seats: tool.seats,
        recommendedPlan: individualPlan.name,
        recommendedSpend: individualPlan.monthlyCost * tool.seats,
        savings,
        explanation: `Your ${pricing.name} plan is designed for larger teams. With only ${teamSize} team members, individual plans provide the same features at significantly lower cost.`,
        action: `Switch to ${individualPlan.name} for ${(savings/tool.monthlySpend*100).toFixed(0)}% savings.`,
      };
    }
  }

  return null;
}

function detectInactiveSeats(tool: AuditToolInput, teamSize: number): AuditToolResult | null {
  if (!tool.seats || tool.seats <= teamSize) return null;

  const pricing = getToolPricing(tool.tool);
  const plan = getPlan(tool.tool, tool.plan);
  if (!pricing || !plan?.perSeat) return null;

  const unusedSeats = tool.seats - teamSize;
  const savings = plan.monthlyCost * unusedSeats;

  if (savings >= 50) { // Only flag if meaningful savings
    return {
      id: nanoid(),
      tool: tool.tool,
      currentPlan: tool.plan,
      currentSpend: tool.monthlySpend,
      seats: tool.seats,
      recommendedPlan: `${teamSize} seats`,
      recommendedSpend: tool.monthlySpend - savings,
      savings,
      explanation: `You have ${unusedSeats} unused seat${unusedSeats === 1 ? '' : 's'} in your ${pricing.name} plan. Reducing to match your active team size will cut unnecessary costs.`,
      action: `Remove ${unusedSeats} unused seat${unusedSeats === 1 ? '' : 's'} to save $${savings}/month.`,
    };
  }

  return null;
}

function detectApiCreditOpportunity(tool: AuditToolInput): AuditToolResult | null {
  const pricing = getToolPricing(tool.tool);
  if (!pricing || pricing.category !== 'api') return null;

  let discountRate = 0;
  let explanation = '';
  let action = '';

  if (tool.tool === "openai-api" && tool.monthlySpend >= 500) {
    discountRate = 0.12; // 12% typical discount
    explanation = "High OpenAI API spend qualifies for volume discounts and Credex infrastructure credits. Enterprise agreements often include reserved capacity at reduced rates.";
    action = "Contact Credex for custom OpenAI enterprise pricing and credit programs.";
  } else if (tool.tool === "anthropic-api" && tool.monthlySpend >= 500) {
    discountRate = 0.10; // 10% typical discount
    explanation = "Anthropic API spending at enterprise scale unlocks committed use discounts and reserved model access through Credex partnerships.";
    action = "Pursue committed spend agreements and infrastructure credits with Credex.";
  } else if (tool.tool === "gemini" && tool.monthlySpend >= 300) {
    discountRate = 0.08; // 8% typical discount
    explanation = "Google Cloud Gemini API usage at this volume qualifies for enterprise discounts and committed use contracts.";
    action = "Explore Google Cloud committed use discounts and Credex credit opportunities.";
  }

  if (discountRate > 0) {
    const savings = Math.round(tool.monthlySpend * discountRate);
    return {
      id: nanoid(),
      tool: tool.tool,
      currentPlan: "Pay-as-you-go",
      currentSpend: tool.monthlySpend,
      seats: 1,
      recommendedPlan: "Enterprise Agreement",
      recommendedSpend: tool.monthlySpend - savings,
      savings,
      explanation,
      action,
    };
  }

  return null;
}

function buildToolResult(tool: AuditToolInput, teamSize: number): AuditToolResult {
  const pricing = getToolPricing(tool.tool);
  const plan = getPlan(tool.tool, tool.plan);
  const currentSpend = tool.monthlySpend;
  const seats = tool.seats || 1;
  let recommendedPlan = plan;
  let recommendedSpend = currentSpend;
  let explanation = "This tool is a good fit for your current usage profile.";
  let nextAction = "No change needed.";

  if (plan) {
    const planBase = plan.perSeat ? plan.monthlyCost * seats : plan.monthlyCost;

    if (planBase > 0 && currentSpend > planBase * 1.15) {
      recommendedSpend = planBase;
      explanation = `Your current spend on ${pricing?.name} is above the expected subscription cost for the selected plan. Confirm whether overages or premium enterprise billing are in play.`;
      nextAction = "Align spending with your committed plan or review plan usage.";
    }

    const teamRecommendation = planSuggestionForTeam(tool.tool, seats, tool.plan);
    if (teamRecommendation) {
      recommendedPlan = teamRecommendation.plan;
      recommendedSpend = teamRecommendation.monthly;
      explanation = `Your ${pricing?.name} plan is designed for larger teams. With ${seats} seat${seats === 1 ? "" : "s"}, a lower tier keeps the same core experience at a smaller cost.`;
      nextAction = `Consider moving to ${teamRecommendation.plan.name}.`;
    }

    // Enhanced API credit detection
    if (pricing?.category === 'api') {
      const apiCredit = detectApiCreditOpportunity(tool);
      if (apiCredit) {
        recommendedSpend = apiCredit.recommendedSpend;
        explanation = apiCredit.explanation;
        nextAction = apiCredit.action;
      }
    }
  }

  const savings = Math.max(0, currentSpend - recommendedSpend);

  return {
    id: nanoid(),
    tool: tool.tool,
    currentPlan: tool.plan,
    currentSpend,
    seats,
    recommendedPlan: recommendedPlan?.name ?? tool.plan,
    recommendedSpend,
    savings,
    explanation,
    action: nextAction,
  };
}

function createOverlapRecommendation(tools: AuditToolInput[]) {
  const assistantTools = tools.filter((tool) => {
    const pricing = getToolPricing(tool.tool);
    return pricing?.category === "assistant";
  });

  if (assistantTools.length < 2) return null;
  const totalAssistantSpend = assistantTools.reduce((sum, tool) => sum + tool.monthlySpend, 0);
  if (totalAssistantSpend < 120) return null;

  // More sophisticated overlap detection
  const overlapPatterns = [
    { tools: ["cursor", "github-copilot"], savings: 0.35, reason: "Both provide AI code completion" },
    { tools: ["cursor", "claude"], savings: 0.30, reason: "Both offer AI chat and coding assistance" },
    { tools: ["github-copilot", "claude"], savings: 0.25, reason: "Both provide AI coding assistance" },
    { tools: ["cursor", "github-copilot", "claude"], savings: 0.45, reason: "Three overlapping AI assistants" },
  ];

  const toolIds = assistantTools.map(t => t.tool).sort();
  const pattern = overlapPatterns.find(p =>
    p.tools.every(tool => toolIds.includes(tool as ToolId))
  );

  const savingsRate = pattern?.savings || 0.25;
  const candidate = assistantTools.reduce((worst, tool) =>
    tool.monthlySpend > worst.monthlySpend ? tool : worst,
  assistantTools[0]);

  return {
    id: nanoid(),
    tool: "assistant-overlap",
    currentPlan: "Mixed assistant stack",
    currentSpend: totalAssistantSpend,
    seats: assistantTools.reduce((sum, tool) => sum + tool.seats, 0),
    recommendedPlan: `Consolidate toward ${getToolPricing(candidate.tool)?.name}`,
    recommendedSpend: Math.round(totalAssistantSpend * (1 - savingsRate)),
    savings: Math.round(totalAssistantSpend * savingsRate),
    explanation: pattern?.reason
      ? `Multiple AI assistants overlap in functionality (${pattern.reason}). Consolidating can preserve productivity while eliminating redundant subscriptions.`
      : `Multiple assistant products overlap in your workflow. Consolidating onto the most cost-effective assistant can preserve productivity and cut redundant subscription spend.`,
    action: "Consolidate or eliminate one overlapping assistant plan.",
  };
}

export function calculateAuditResult(formData: AuditFormSchema) {
  const toolResults = formData.tools.map(tool => buildToolResult(tool, formData.teamSize));

  // Add specialized detection results
  const specializedResults: AuditToolResult[] = [];

  // Check for team overpaying
  formData.tools.forEach(tool => {
    const teamOverpay = detectTeamOverpaying(tool, formData.teamSize);
    if (teamOverpay) specializedResults.push(teamOverpay);
  });

  // Check for inactive seats
  formData.tools.forEach(tool => {
    const inactiveSeats = detectInactiveSeats(tool, formData.teamSize);
    if (inactiveSeats) specializedResults.push(inactiveSeats);
  });

  // Check for API credit opportunities (if not already detected in buildToolResult)
  formData.tools.forEach(tool => {
    const apiCredit = detectApiCreditOpportunity(tool);
    if (apiCredit && !toolResults.some(tr => tr.tool === tool.tool && tr.savings > 0)) {
      specializedResults.push(apiCredit);
    }
  });

  const overlap = createOverlapRecommendation(formData.tools);
  const recommendations = [...toolResults, ...specializedResults];
  if (overlap) recommendations.push(overlap);

  // Remove duplicates (same tool with different recommendations)
  const uniqueRecommendations = recommendations.filter((rec, index, arr) =>
    arr.findIndex(r => r.tool === rec.tool) === index
  );

  const totalMonthly = formData.tools.reduce((sum, tool) => sum + tool.monthlySpend, 0);
  const totalSavingsMonthly = uniqueRecommendations.reduce((sum, rec) => sum + rec.savings, 0);
  const totalAnnual = totalMonthly * 12;
  const totalSavingsAnnual = totalSavingsMonthly * 12;

  const message = totalSavingsMonthly >= 500
    ? `Major savings opportunity: ${new Intl.NumberFormat("en-US", {style:"currency",currency:"USD", maximumFractionDigits:0}).format(totalSavingsMonthly)} per month through plan optimization and consolidation.`
    : totalSavingsMonthly >= 100
    ? `Clear optimization path: ${new Intl.NumberFormat("en-US", {style:"currency",currency:"USD", maximumFractionDigits:0}).format(totalSavingsMonthly)} monthly savings through targeted changes.`
    : totalSavingsMonthly > 0
    ? "Your current spend is lean, but tactical changes can still reduce costs."
    : "Your AI stack is already well positioned for your current team size.";

  return {
    id: `audit-${nanoid(8)}`,
    teamSize: formData.teamSize,
    primaryUseCase: formData.primaryUseCase,
    totalMonthly,
    totalAnnual,
    totalSavingsMonthly,
    totalSavingsAnnual,
    recommendations: uniqueRecommendations,
    message,
  } as AuditResult;
}

export function buildSummaryFallback(result: AuditResult) {
  const opportunity = result.totalSavingsMonthly >= 100
    ? `We found a clear path to reduce your AI spend by ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(result.totalSavingsMonthly)} per month.`
    : "Your current AI spending is already close to market-efficient for the tools and team size you provided.";
  return `This audit highlights the strongest savings opportunities in your stack. ${opportunity} The top recommendations focus on matching plan tiers to the right team size, reducing redundant assistant subscriptions, and pursuing Credex credits for high-volume API usage.`;
}

export function auditResultWithPromptInput(result: AuditResult) {
  return {
    ...result,
    promptPayload: {
      teamSize: result.teamSize,
      primaryUseCase: result.primaryUseCase,
      totalMonthly: result.totalMonthly,
      totalAnnual: result.totalAnnual,
      totalSavingsMonthly: result.totalSavingsMonthly,
      totalSavingsAnnual: result.totalSavingsAnnual,
      recommendations: result.recommendations.map((item) => ({
        tool: item.tool,
        currentPlan: item.currentPlan,
        currentSpend: item.currentSpend,
        recommendedPlan: item.recommendedPlan,
        recommendedSpend: item.recommendedSpend,
        savings: item.savings,
        explanation: item.explanation,
      })),
    },
  };
}
