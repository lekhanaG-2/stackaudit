import { z } from "zod";
import { PRIMARY_USE_CASE_OPTIONS, TOOL_IDS, type PrimaryUseCase, type ToolId, type ToolPricing } from "@/types/pricing";

export const toolPricing: readonly ToolPricing[] = [
  {
    id: "cursor",
    name: "Cursor",
    category: "assistant",
    problem: "Developer AI assistance for code exploration and completions.",
    useCases: ["coding", "research", "mixed"],
    plans: [
      { id: "free", name: "Free", monthlyCost: 0, perSeat: false, tier: 0, description: "Basic access for individual developers." },
      { id: "pro", name: "Pro", monthlyCost: 15, perSeat: true, tier: 1, description: "Personal plan for active developers." },
      { id: "team", name: "Team", monthlyCost: 24, perSeat: true, tier: 2, description: "Shared team access for multiple engineers." },
    ],
  },
  {
    id: "github-copilot",
    name: "GitHub Copilot",
    category: "assistant",
    problem: "AI pair programming in VS Code and cloud editors.",
    useCases: ["coding", "mixed"],
    plans: [
      { id: "individual", name: "Individual", monthlyCost: 10, perSeat: true, tier: 1, description: "Standard per-person license for one developer." },
      { id: "business", name: "Business", monthlyCost: 19, perSeat: true, tier: 2, description: "Team license with admin controls." },
      { id: "enterprise", name: "Enterprise", monthlyCost: 30, perSeat: true, tier: 3, description: "Bulk licensing and advanced security." },
    ],
  },
  {
    id: "claude",
    name: "Claude",
    category: "assistant",
    problem: "Anthropic assistant for review, summarization, and writing workflows.",
    useCases: ["writing", "research", "mixed"],
    plans: [
      { id: "plus", name: "Claude+", monthlyCost: 20, perSeat: true, tier: 1, description: "Single-user plan for professional text work." },
      { id: "team", name: "Team", monthlyCost: 40, perSeat: true, tier: 2, description: "Team access with collaboration tools." },
      { id: "enterprise", name: "Enterprise", monthlyCost: 70, perSeat: true, tier: 3, description: "Higher limits and business controls." },
    ],
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    category: "assistant",
    problem: "OpenAI conversational AI for research, chat, and content generation.",
    useCases: ["writing", "research", "mixed"],
    plans: [
      { id: "plus", name: "Plus", monthlyCost: 20, perSeat: true, tier: 1, description: "Personal access to ChatGPT with faster answers." },
      { id: "team", name: "Team", monthlyCost: 30, perSeat: true, tier: 2, description: "Team access with shared controls." },
      { id: "enterprise", name: "Enterprise", monthlyCost: 75, perSeat: true, tier: 3, description: "Secure, large-scale deployment for organizations." },
    ],
  },
  {
    id: "openai-api",
    name: "OpenAI API",
    category: "api",
    problem: "Token-based API usage for custom applications and embeddings.",
    useCases: ["analytics", "research", "mixed"],
    plans: [
      { id: "payg", name: "Pay-as-you-go", monthlyCost: 0, perSeat: false, tier: 0, description: "Usage-based API pricing with no monthly minimum." },
      { id: "developer", name: "Developer", monthlyCost: 20, perSeat: false, tier: 1, description: "Light-use API access and simple billing." },
      { id: "scale", name: "Scale", monthlyCost: 100, perSeat: false, tier: 2, description: "Higher-volume API access with lower unit costs." },
    ],
  },
  {
    id: "anthropic-api",
    name: "Anthropic API",
    category: "api",
    problem: "Anthropic token API for chat and assistive product workflows.",
    useCases: ["analytics", "research", "mixed"],
    plans: [
      { id: "payg", name: "Pay-as-you-go", monthlyCost: 0, perSeat: false, tier: 0, description: "Usage-based pricing for API calls." },
      { id: "team", name: "Team", monthlyCost: 90, perSeat: false, tier: 1, description: "Committed spend for consistent API volume." },
      { id: "enterprise", name: "Enterprise", monthlyCost: 280, perSeat: false, tier: 2, description: "Custom pricing for high-volume products." },
    ],
  },
  {
    id: "gemini",
    name: "Gemini",
    category: "assistant",
    problem: "Google Gemini for creative writing, analysis, and knowledge search.",
    useCases: ["writing", "research", "mixed"],
    plans: [
      { id: "one", name: "Gemini One", monthlyCost: 20, perSeat: true, tier: 1, description: "Personal access to Gemini's advanced models." },
      { id: "team", name: "Team", monthlyCost: 45, perSeat: true, tier: 2, description: "Team-level collaboration and management." },
      { id: "enterprise", name: "Enterprise", monthlyCost: 90, perSeat: true, tier: 3, description: "Secure, enterprise-grade deployment." },
    ],
  },
  {
    id: "windsurf",
    name: "Windsurf / v0",
    category: "platform",
    problem: "Tooling for prompt orchestration, automation, and model workflows.",
    useCases: ["analytics", "research", "mixed"],
    plans: [
      { id: "starter", name: "Starter", monthlyCost: 16, perSeat: false, tier: 1, description: "Low-cost access for single projects." },
      { id: "pro", name: "Pro", monthlyCost: 30, perSeat: false, tier: 2, description: "Advanced workflow and developer features." },
      { id: "business", name: "Business", monthlyCost: 60, perSeat: false, tier: 3, description: "Higher throughput and team support." },
    ],
  },
];

export const formToolOptions = toolPricing.map((tool) => ({
  value: tool.id,
  label: tool.name,
}));

export const useCaseOptions = PRIMARY_USE_CASE_OPTIONS.map((value) => ({
  value,
  label:
    value === "coding"
      ? "Coding"
      : value === "writing"
      ? "Writing"
      : value === "research"
      ? "Research"
      : value === "analytics"
      ? "Analytics"
      : "Mixed usage",
}));

export const defaultAuditFormValues = {
  teamSize: 3,
  primaryUseCase: "mixed" as PrimaryUseCase,
  tools: [
    { tool: "gitHub-copilot" as ToolId, plan: "business", monthlySpend: 38, seats: 3 },
  ],
};

export const auditFormSchema = z.object({
  teamSize: z.number().min(1, "Team size must be at least 1"),
  primaryUseCase: z.enum(PRIMARY_USE_CASE_OPTIONS),
  tools: z
    .array(
      z.object({
        tool: z.enum(TOOL_IDS),
        plan: z.string().min(1, "Pick a plan"),
        monthlySpend: z.number().min(0, "Enter monthly spend"),
        seats: z.number().int().min(1, "Enter seat count"),
      }),
    )
    .min(1, "Add at least one AI tool"),
});

export type AuditFormSchema = z.infer<typeof auditFormSchema>;

export function getToolPricing(toolId: ToolId) {
  return toolPricing.find((tool) => tool.id === toolId);
}

export function getPlan(toolId: ToolId, planId: string) {
  return getToolPricing(toolId)?.plans.find((plan) => plan.id === planId);
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}
