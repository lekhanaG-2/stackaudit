"use client";

import { useEffect, useMemo, useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Plus, Trash2, Loader2, Copy, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  auditFormSchema,
  formatCurrency,
  formToolOptions,
  getToolPricing,
  useCaseOptions,
} from "@/lib/pricing";
import { buildSummaryFallback, calculateAuditResult } from "@/lib/audit";
import type { AuditResult } from "@/types/audit";
import type { AuditFormSchema } from "@/lib/pricing";
import AuditResultsDisplay from "./AuditResultsDisplay";

const STORAGE_KEY = "stackaudit-audit-form-v1";

export default function AuditWorkspace() {
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [aiSummary, setAiSummary] = useState<string>("");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditLink, setAuditLink] = useState<string>("");
  const [saveMessage, setSaveMessage] = useState<string>("");
  const [saveError, setSaveError] = useState<string>("");
  const [auditSuccess, setAuditSuccess] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadCompany, setLeadCompany] = useState("");
  const [leadRole, setLeadRole] = useState("");
  const [leadTeam, setLeadTeam] = useState("");

  const form = useForm<AuditFormSchema>({
    resolver: zodResolver(auditFormSchema),
    defaultValues: {
      teamSize: 3,
      primaryUseCase: "mixed",
      tools: [
        {
          tool: "github-copilot",
          plan: "business",
          monthlySpend: 38,
          seats: 3,
        },
      ],
    },
  });

  const { control, handleSubmit, setValue, reset, formState } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "tools" });
  const watchTools = useWatch({ control, name: "tools" });
  const watchedValues = useWatch({ control });
  const watchTeamSize = useWatch({ control, name: "teamSize" });
  const watchPrimaryUseCase = useWatch({ control, name: "primaryUseCase" });

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as AuditFormSchema;
        reset(parsed);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, [reset]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(watchedValues));
  }, [watchedValues]);

  const totalSpend = useMemo(
    () => watchTools.reduce((sum, tool) => sum + Number(tool.monthlySpend || 0), 0),
    [watchTools],
  );

  const onSubmit = async (data: AuditFormSchema) => {
    setAuditLoading(true);
    setAuditSuccess(false);
    try {
      const result = calculateAuditResult(data);
      setAuditResult(result);
      setAiSummary("");
      setAuditLink("");
      setSaveMessage("");
      setSaveError("");

      try {
        setSummaryLoading(true);
        const response = await fetch("/api/summary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ audit: result }),
        });
        const body = await response.json();
        setAiSummary(body.summary ?? buildSummaryFallback(result));
      } catch {
        setAiSummary(buildSummaryFallback(result));
      } finally {
        setSummaryLoading(false);
      }

      setAuditSuccess(true);
      setTimeout(() => setAuditSuccess(false), 3000);
    } finally {
      setAuditLoading(false);
    }
  };

  const handleSaveReport = async () => {
    if (!auditResult) return;
    setSaveLoading(true);
    setSaveMessage("");
    setSaveError("");

    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audit: auditResult,
          lead: {
            email: leadEmail,
            company: leadCompany,
            role: leadRole,
            teamSize: leadTeam ? Number(leadTeam) : undefined,
          },
          honeypot,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setSaveError(result.message || "Unable to save the report.");
        return;
      }
      setAuditLink(`${window.location.origin}/audit/${result.auditId}`);
      setSaveMessage("Report saved. Shareable audit URL created.");
    } catch {
      setSaveError("Failed to save the report. Try again later.");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleCopyLink = async () => {
    if (!auditLink) return;
    try {
      await navigator.clipboard.writeText(auditLink);
      setLinkCopied(true);
      setSaveMessage("Link copied to clipboard!");
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setSaveError("Failed to copy link.");
    }
  };

  const addTool = () => {
    append({
      tool: "cursor",
      plan: "pro",
      monthlySpend: 15,
      seats: 1,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-6 pb-20 pt-10 sm:px-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(380px,1fr)]">
        <section className="space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-200 shadow-sm">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              Audit your AI spend with a real savings engine.
            </div>
            <div className="space-y-3">
              <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Stop overspending on AI tools.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-zinc-300">
                StackAudit audits AI subscriptions and API usage to uncover unnecessary spend, recommend smarter plans, and identify credits for your startup budget.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Card className="border-white/10 bg-white/5">
                <CardHeader>
                  <CardTitle>Total tools</CardTitle>
                  <CardDescription>Choose the products you use today.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mt-4 text-3xl font-semibold text-white">8+</div>
                </CardContent>
              </Card>
              <Card className="border-white/10 bg-white/5">
                <CardHeader>
                  <CardTitle>Designed for teams</CardTitle>
                  <CardDescription>Founders, engineering managers, and AI operators.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mt-4 text-3xl font-semibold text-white">Flexible</div>
                </CardContent>
              </Card>
            </div>
          </div>
          <Card className="border-white/10 bg-white/5 p-8">
            <CardHeader>
              <CardTitle>Audit preview</CardTitle>
              <CardDescription>
                Enter your current AI tools and get a clean view of monthly savings opportunities.
              </CardDescription>
            </CardHeader>
            <CardContent className="mt-6 space-y-5">
              <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-950/80 to-slate-900/90 p-6 shadow-xl shadow-black/20">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">Savings snapshot</p>
                    <p className="mt-3 text-3xl font-semibold text-white">{formatCurrency(totalSpend)} / month</p>
                  </div>
                  <div className="rounded-3xl bg-white/5 px-4 py-2 text-sm text-zinc-200 shadow-inner shadow-black/10">
                    Strong audit signal
                  </div>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase text-zinc-400">Team size</p>
                    <p className="mt-2 text-xl font-semibold text-white">{watchTeamSize}</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase text-zinc-400">Primary use case</p>
                    <p className="mt-2 text-xl font-semibold text-white">{watchPrimaryUseCase}</p>
                  </div>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Button onClick={handleSubmit(onSubmit)} disabled={auditLoading} className="w-full gap-2">
                  {auditLoading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      Audit my AI spend
                      <ArrowRight size={18} />
                    </>
                  )}
                </Button>
                <Button variant="secondary" onClick={addTool} className="w-full gap-2">
                  Add another tool
                  <Plus size={18} />
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="space-y-6">
          <Card className="border-white/10 bg-white/5 p-6">
            <CardHeader>
              <CardTitle>Monthly AI budget audit</CardTitle>
              <CardDescription>
                Use the form to capture current subscriptions and plan details for your AI stack.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="teamSize">Team size</Label>
                  <Input
                    id="teamSize"
                    type="number"
                    min={1}
                    {...form.register("teamSize", { valueAsNumber: true })}
                  />
                  {formState.errors.teamSize && (
                    <p className="mt-2 text-sm text-orange-300">{formState.errors.teamSize.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="primaryUseCase">Primary use case</Label>
                  <Select id="primaryUseCase" {...form.register("primaryUseCase")}> 
                    {useCaseOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <Separator />
              <div className="space-y-4">
                {fields.map((field, index) => {
                  const selectedTool = watchTools[index]?.tool ?? field.tool;
                  const pricing = getToolPricing(selectedTool);
                  return (
                    <Card key={field.id} className="rounded-[2rem] border-white/10 bg-white/5 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <Label htmlFor={`tools.${index}.tool`}>AI tool</Label>
                          <Select
                            id={`tools.${index}.tool`}
                            value={selectedTool}
                            onChange={(event) => {
                              const nextTool = event.target.value as typeof selectedTool;
                              setValue(`tools.${index}.tool`, nextTool);
                              const firstPlan = getToolPricing(nextTool)?.plans[0]?.id;
                              if (firstPlan) {
                                setValue(`tools.${index}.plan`, firstPlan);
                              }
                            }}
                          >
                            {formToolOptions.map((toolOption) => (
                              <option key={toolOption.value} value={toolOption.value}>
                                {toolOption.label}
                              </option>
                            ))}
                          </Select>
                        </div>
                        <Button variant="ghost" size="sm" className="h-11 p-0" onClick={() => remove(index)}>
                          <Trash2 size={18} />
                        </Button>
                      </div>

                      <div className="mt-4 grid gap-4 sm:grid-cols-3">
                        <div>
                          <Label htmlFor={`tools.${index}.plan`}>Plan</Label>
                          <Select id={`tools.${index}.plan`} {...form.register(`tools.${index}.plan`)}>
                            {pricing?.plans.map((plan) => (
                              <option key={plan.id} value={plan.id}>
                                {plan.name}
                              </option>
                            ))}
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor={`tools.${index}.monthlySpend`}>Monthly spend</Label>
                          <Input
                            id={`tools.${index}.monthlySpend`}
                            type="number"
                            min={0}
                            step={1}
                            {...form.register(`tools.${index}.monthlySpend`, { valueAsNumber: true })}
                          />
                        </div>
                        <div>
                          <Label htmlFor={`tools.${index}.seats`}>Seats</Label>
                          <Input
                            id={`tools.${index}.seats`}
                            type="number"
                            min={1}
                            step={1}
                            {...form.register(`tools.${index}.seats`, { valueAsNumber: true })}
                          />
                        </div>
                      </div>
                      {formState.errors.tools?.[index] && (
                        <p className="mt-3 text-sm text-orange-300">
                          {formState.errors.tools[index]?.monthlySpend?.message || formState.errors.tools[index]?.seats?.message || formState.errors.tools[index]?.plan?.message}
                        </p>
                      )}
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </section>
      </div>

      {auditSuccess ? (
        <div className="mt-6 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4">
          <p className="text-sm text-emerald-300">✅ Audit completed successfully! Review your personalized recommendations below.</p>
        </div>
      ) : null}

      {auditLoading ? (
        <section className="mt-10 space-y-6">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <Card className="border-white/10 bg-white/5 p-8">
              <CardHeader>
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-96" />
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 sm:grid-cols-3">
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="mt-3 h-8 w-24" />
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="mt-3 h-8 w-24" />
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="mt-3 h-8 w-24" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-white/10 bg-slate-950/80 p-6">
              <CardHeader>
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-64" />
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <Skeleton className="h-5 w-5 rounded-full" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            {[1, 2].map((i) => (
              <Card key={i} className="border-white/10 bg-white/5 p-6">
                <CardHeader>
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-64" />
                </CardHeader>
                <CardContent className="space-y-3 pt-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-3xl bg-white/5 p-4">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="mt-2 h-4 w-24" />
                      <Skeleton className="mt-2 h-4 w-20" />
                    </div>
                    <div className="rounded-3xl bg-white/5 p-4">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="mt-2 h-4 w-24" />
                      <Skeleton className="mt-2 h-4 w-20" />
                    </div>
                  </div>
                  <div className="rounded-3xl bg-slate-950/70 p-4">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="mt-1 h-6 w-24" />
                    <Skeleton className="mt-2 h-4 w-48" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ) : auditResult ? (
        <section className="mt-10 space-y-6">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <Card className="border-white/10 bg-white/5 p-8">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Badge variant="success">Results</Badge>
                  <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Audit summary</p>
                </div>
                <CardTitle>{auditResult.message}</CardTitle>
                <CardDescription>
                  Total monthly and annual outcomes are based on your submitted spend and our deterministic pricing analysis.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 pt-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="text-sm text-zinc-400">Current monthly spend</p>
                  <p className="mt-3 text-3xl font-semibold text-white">{formatCurrency(auditResult.totalMonthly)}</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="text-sm text-zinc-400">Projected monthly savings</p>
                  <p className="mt-3 text-3xl font-semibold text-white">{formatCurrency(auditResult.totalSavingsMonthly)}</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="text-sm text-zinc-400">Projected annual savings</p>
                  <p className="mt-3 text-3xl font-semibold text-white">{formatCurrency(auditResult.totalSavingsAnnual)}</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="text-sm text-zinc-400">AI credits signal</p>
                  <p className="mt-3 text-2xl font-semibold text-white">
                    {auditResult.totalSavingsMonthly > 500 ? "High" : "Moderate"}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-white/10 bg-slate-950/80 p-6">
              <CardHeader>
                <CardTitle>Personalized summary</CardTitle>
                <CardDescription>
                  Generated by AI or a local fallback so you always get a readable recommendation narrative.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {summaryLoading ? (
                  <div className="flex items-center gap-3 text-sm text-zinc-300">
                    <Loader2 className="h-5 w-5 animate-spin" /> Generating summary
                  </div>
                ) : (
                  <p className="text-sm leading-7 text-zinc-300">{aiSummary}</p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {auditResult.recommendations.map((recommendation) => (
              <Card key={recommendation.id} className="border-white/10 bg-white/5 p-6">
                <CardHeader>
                  <CardTitle>{recommendation.tool === "assistant-overlap" ? "Consolidation opportunity" : recommendation.tool}</CardTitle>
                  <CardDescription>{recommendation.explanation}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 pt-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-3xl bg-white/5 p-4 text-sm text-zinc-300">
                      <p className="font-semibold text-white">Current</p>
                      <p>{recommendation.currentPlan}</p>
                      <p>{formatCurrency(recommendation.currentSpend)}/month</p>
                    </div>
                    <div className="rounded-3xl bg-white/5 p-4 text-sm text-zinc-300">
                      <p className="font-semibold text-white">Recommended</p>
                      <p>{recommendation.recommendedPlan}</p>
                      <p>{formatCurrency(recommendation.recommendedSpend)}/month</p>
                    </div>
                  </div>
                  <div className="rounded-3xl bg-slate-950/70 p-4 text-sm text-zinc-200">
                    <p className="font-semibold">Estimated savings</p>
                    <p className="mt-1 text-xl font-semibold text-emerald-300">{formatCurrency(recommendation.savings)}</p>
                    <p className="mt-2 text-zinc-400">{recommendation.action}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-white/10 bg-white/5 p-6">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Badge variant={auditResult.totalSavingsMonthly > 500 ? "success" : "muted"}>
                  Save more
                </Badge>
                <div>
                  <CardTitle>Save or share this audit</CardTitle>
                  <CardDescription>
                    Optional email capture and public URL creation for the report.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5 pt-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="leadEmail">Work email</Label>
                  <Input
                    id="leadEmail"
                    type="email"
                    value={leadEmail}
                    onChange={(event) => setLeadEmail(event.target.value)}
                    placeholder="you@company.com"
                  />
                </div>
                <div>
                  <Label htmlFor="leadCompany">Company</Label>
                  <Input
                    id="leadCompany"
                    value={leadCompany}
                    onChange={(event) => setLeadCompany(event.target.value)}
                    placeholder="Company name"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="leadRole">Role</Label>
                  <Input
                    id="leadRole"
                    value={leadRole}
                    onChange={(event) => setLeadRole(event.target.value)}
                    placeholder="Engineering lead"
                  />
                </div>
                <div>
                  <Label htmlFor="leadTeam">Team size</Label>
                  <Input
                    id="leadTeam"
                    type="number"
                    min={1}
                    value={leadTeam}
                    onChange={(event) => setLeadTeam(event.target.value)}
                    placeholder="12"
                  />
                </div>
              </div>
              <div className="sr-only">
                <Label htmlFor="honeypot">Leave this field blank</Label>
                <Input
                  id="honeypot"
                  value={honeypot}
                  onChange={(event) => setHoneypot(event.target.value)}
                  placeholder="Your website"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Button onClick={handleSaveReport} disabled={saveLoading} className="w-full gap-2">
                  {saveLoading ? "Saving report..." : "Save and create public URL"}
                  {saveLoading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
                </Button>
                <Button variant="secondary" disabled={!auditLink} onClick={handleCopyLink} className="w-full gap-2">
                  {linkCopied ? <Check size={16} /> : <Copy size={16} />}
                  {linkCopied ? "Copied!" : "Copy share link"}
                </Button>
              </div>
              {saveMessage ? (
                <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4">
                  <p className="text-sm text-emerald-300">{saveMessage}</p>
                </div>
              ) : null}
              {saveError ? (
                <div className="rounded-lg border border-orange-500/20 bg-orange-500/10 p-4">
                  <p className="text-sm text-orange-300">{saveError}</p>
                </div>
              ) : null}
              {auditLink ? (
                <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 text-sm text-zinc-200">
                  <p className="font-semibold text-white">Shareable audit URL</p>
                  <p className="mt-2 break-all text-zinc-300">{auditLink}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </section>
      ) : null}
    </div>
  );
}
