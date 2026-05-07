"use client";

import { useState, useEffect } from "react";
import type { AuditResult } from "@/types/audit";

interface SavingsMetricProps {
  label: string;
  value: number;
  suffix?: string;
  highlight?: boolean;
  badge?: string;
  badgeColor?: string;
}

function SavingsMetric({
  label,
  value,
  suffix = "",
  highlight = false,
  badge,
  badgeColor = "bg-blue-500/20 text-blue-300",
}: SavingsMetricProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (value === 0) {
      setDisplayValue(0);
      return;
    }

    let start = 0;
    const duration = 800;
    const increment = value / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value]);

  const isPositive = value > 0;
  const colorClass = isPositive ? "text-green-400" : "text-zinc-300";

  return (
    <div className={`rounded-3xl border transition-all ${highlight ? "border-blue-400/30 bg-blue-500/10" : "border-white/10 bg-white/5"} p-6 hover:bg-white/10`}>
      <p className="text-xs uppercase tracking-wide text-zinc-400 mb-2">{label}</p>
      <div className="flex items-baseline gap-3">
        <p className={`text-4xl font-bold ${colorClass}`}>
          {displayValue > 0 ? "$" : ""}{displayValue.toLocaleString()}
        </p>
        <p className="text-lg text-zinc-500">{suffix}</p>
      </div>
      {badge && (
        <div className={`mt-3 inline-block px-3 py-1 rounded-full text-xs font-medium ${badgeColor}`}>
          {badge}
        </div>
      )}
    </div>
  );
}

interface AuditResultsDisplayProps {
  result: AuditResult;
  aiSummary: string;
  summaryLoading: boolean;
}

export default function AuditResultsDisplay({
  result,
  aiSummary,
  summaryLoading,
}: AuditResultsDisplayProps) {
  const hasSavings = result.totalSavingsMonthly > 0;
  const optimizationLevel =
    result.totalSavingsMonthly > 200
      ? "Strong optimization opportunity"
      : result.totalSavingsMonthly > 50
        ? "Moderate savings signal"
        : "Already optimized";

  const optimizationBadgeColor =
    result.totalSavingsMonthly > 200
      ? "bg-green-500/20 text-green-300"
      : result.totalSavingsMonthly > 50
        ? "bg-amber-500/20 text-amber-300"
        : "bg-blue-500/20 text-blue-300";

  return (
    <div className="space-y-12">
      {/* Main Results Header */}
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${optimizationBadgeColor}`}>
              {optimizationLevel}
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold leading-tight">
            {hasSavings ? `Save $${result.totalSavingsMonthly.toLocaleString()}/month` : "Your AI stack is well positioned"}
          </h2>
          <p className="text-lg text-zinc-400">
            {hasSavings
              ? "Based on your spending profile, here are the strongest optimization opportunities."
              : "Total monthly and annual outcomes are based on your submitted spend and our deterministic pricing analysis."}
          </p>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <SavingsMetric
            label="Current monthly spend"
            value={Math.round(result.totalMonthly)}
            suffix="USD"
            highlight={false}
          />
          <SavingsMetric
            label="Projected monthly savings"
            value={Math.round(result.totalSavingsMonthly)}
            suffix="USD"
            highlight={true}
            badge={hasSavings ? "Savings identified" : "Optimized"}
            badgeColor={hasSavings ? "bg-green-500/20 text-green-300" : "bg-blue-500/20 text-blue-300"}
          />
          <SavingsMetric
            label="Projected annual savings"
            value={Math.round(result.totalSavingsMonthly * 12)}
            suffix="USD"
            highlight={true}
            badge={hasSavings ? "Yearly impact" : "Baseline"}
            badgeColor={hasSavings ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-500/20 text-zinc-300"}
          />
          <SavingsMetric
            label="Optimization score"
            value={Math.min(100, Math.round((result.totalSavingsMonthly / result.totalMonthly) * 300))}
            suffix="/"
            highlight={false}
            badge={result.totalSavingsMonthly > 0 ? "Actionable" : "Review"}
            badgeColor={result.totalSavingsMonthly > 0 ? "bg-blue-500/20 text-blue-300" : "bg-zinc-500/20 text-zinc-300"}
          />
        </div>
      </div>

      {/* Personalized Summary */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white text-lg">
            ✨
          </div>
          <h3 className="text-2xl font-bold">Personalized Summary</h3>
          <span className="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-300 font-medium">
            AI-Generated
          </span>
        </div>
        <p className="text-sm text-zinc-400">
          Consulting-grade analysis of your AI spending patterns and infrastructure optimization opportunities.
        </p>

        <div className="relative rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-transparent p-6 md:p-8">
          {summaryLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="flex gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse animation-delay-200" />
                <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse animation-delay-400" />
              </div>
              <span className="ml-4 text-sm text-zinc-400">Generating personalized insights...</span>
            </div>
          ) : (
            <p className="text-base leading-relaxed text-zinc-200">{aiSummary}</p>
          )}
        </div>
      </div>
    </div>
  );
}
