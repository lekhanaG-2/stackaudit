import { type PrimaryUseCase, type ToolId } from "@/types/pricing";

export type AuditToolInput = {
  tool: ToolId;
  plan: string;
  monthlySpend: number;
  seats: number;
};

export type AuditToolResult = {
  id: string;
  tool: string;
  currentPlan: string;
  currentSpend: number;
  seats: number;
  recommendedPlan: string;
  recommendedSpend: number;
  savings: number;
  explanation: string;
  action: string;
};

export type AuditRecommendation = AuditToolResult;

export type AuditResult = {
  id: string;
  teamSize: number;
  primaryUseCase: PrimaryUseCase;
  totalMonthly: number;
  totalAnnual: number;
  totalSavingsMonthly: number;
  totalSavingsAnnual: number;
  recommendations: AuditRecommendation[];
  message: string;
};
