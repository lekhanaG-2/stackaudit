export type PricingPlan = {
  id: string;
  name: string;
  perSeat?: boolean;
  monthlyCost: number;
  tier: number;
  description: string;
};

export type ToolPricing = {
  id: ToolId;
  name: string;
  category: "assistant" | "api" | "platform";
  problem: string;
  plans: PricingPlan[];
  useCases: string[];
};

export const PRIMARY_USE_CASE_OPTIONS = [
  "coding",
  "writing",
  "research",
  "analytics",
  "mixed",
] as const;

export type PrimaryUseCase = (typeof PRIMARY_USE_CASE_OPTIONS)[number];

export const TOOL_IDS = [
  "cursor",
  "github-copilot",
  "claude",
  "chatgpt",
  "openai-api",
  "anthropic-api",
  "gemini",
  "windsurf",
] as const;

export type ToolId = (typeof TOOL_IDS)[number];
