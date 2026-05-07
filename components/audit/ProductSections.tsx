"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 md:py-32 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">How StackAudit Works</h2>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
            Three simple steps to uncover your AI spending optimization opportunities and infrastructure credit signals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="relative">
            <div className="flex items-start gap-6">
              <div className="flex-shrink-0">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white text-xl font-bold">
                  1
                </div>
              </div>
              <div className="flex-1 pt-1">
                <h3 className="text-xl font-semibold mb-3">Add Your AI Tools</h3>
                <p className="text-zinc-400">
                  Enter the AI products your team uses (Copilot, ChatGPT, Claude, etc.), your current plan tier, team size, and monthly spend.
                </p>
                <div className="mt-4 rounded-lg bg-white/5 border border-white/10 p-4">
                  <p className="text-sm text-zinc-300">
                    We support 8+ tools including GitHub Copilot, OpenAI API, Anthropic API, and more.
                  </p>
                </div>
              </div>
            </div>
            {/* Connector line */}
            <div className="hidden md:block absolute top-12 left-6 w-1 h-32 bg-gradient-to-b from-blue-500/50 to-transparent" style={{ transform: "translateX(calc(100% + 1.5rem))" }} />
          </div>

          {/* Step 2 */}
          <div className="relative md:mt-12">
            <div className="flex items-start gap-6">
              <div className="flex-shrink-0">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-purple-700 text-white text-xl font-bold">
                  2
                </div>
              </div>
              <div className="flex-1 pt-1">
                <h3 className="text-xl font-semibold mb-3">Get Instant Analysis</h3>
                <p className="text-zinc-400">
                  Our deterministic audit engine analyzes your spending against official vendor pricing, team size dynamics, and infrastructure patterns.
                </p>
                <div className="mt-4 rounded-lg bg-white/5 border border-white/10 p-4">
                  <p className="text-sm text-zinc-300">
                    No guessing. Powered by transparent logic and financial rigor.
                  </p>
                </div>
              </div>
            </div>
            <div className="hidden md:block absolute top-12 left-6 w-1 h-32 bg-gradient-to-b from-purple-500/50 to-transparent" style={{ transform: "translateX(calc(100% + 1.5rem))" }} />
          </div>

          {/* Step 3 */}
          <div className="relative md:mt-24">
            <div className="flex items-start gap-6">
              <div className="flex-shrink-0">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-green-700 text-white text-xl font-bold">
                  3
                </div>
              </div>
              <div className="flex-1 pt-1">
                <h3 className="text-xl font-semibold mb-3">Optimize & Share</h3>
                <p className="text-zinc-400">
                  Review personalized recommendations, identify StackAudit credit opportunities, and optionally save or share your audit report with your team.
                </p>
                <div className="mt-4 rounded-lg bg-white/5 border border-white/10 p-4">
                  <p className="text-sm text-zinc-300">
                    Reports are private by default. Share only what you want.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface FAQItem {
  question: string;
  answer: string;
}

export function FAQ() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const faqs: FAQItem[] = [
    {
      question: "How accurate are the recommendations?",
      answer:
        "Our recommendations are based on official vendor pricing pages, published plan details, and deterministic business logic. We do not use fuzzy AI estimates. All calculations are transparent, defensible, and updated regularly when vendors change pricing.",
    },
    {
      question: "Do you store my audit data?",
      answer:
        "Yes, optionally. When you choose to save your audit and create a public report, we store it securely in our database. Reports are private by default and only become public when you explicitly generate a shareable link. You can view our Privacy Policy for complete details.",
    },
    {
      question: "How often is pricing data updated?",
      answer:
        "We monitor official vendor pricing pages continuously and update our pricing data monthly or whenever vendors announce changes. You can verify pricing sources directly from links in each recommendation.",
    },
    {
      question: "Can this analyze API spend and credits?",
      answer:
        "Yes. Our audit engine specifically identifies high API spend patterns (OpenAI, Anthropic, etc.) and flags them as strong signals for StackAudit credit programs and volume-based discounts. This is one of the most important features of the audit.",
    },
    {
      question: "What is 'subscription overlap' and why does it matter?",
      answer:
        "Subscription overlap occurs when teams pay for multiple tools that solve the same problem (e.g., both GitHub Copilot and a standalone Claude subscription). Our audit identifies these patterns and recommends plan consolidation to reduce waste.",
    },
    {
      question: "How do team size and seat utilization affect recommendations?",
      answer:
        "Team size is critical. Many AI tools offer per-seat pricing tiers. If your team is small, enterprise plans may be overkill. Our engine recommends downgrading to tiers that match your actual seat count and usage patterns.",
    },
  ];

  return (
    <section id="faq" className="py-20 md:py-32 relative">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Frequently Asked Questions</h2>
          <p className="text-lg text-zinc-400">
            Everything you need to know about StackAudit and how we calculate recommendations.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="border border-white/10 rounded-xl overflow-hidden hover:border-white/20 transition-colors"
            >
              <button
                onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
                className="w-full px-6 py-4 flex items-center justify-between bg-white/5 hover:bg-white/10 transition-colors text-left"
              >
                <h3 className="text-lg font-semibold text-white">{faq.question}</h3>
                <ChevronDown
                  size={20}
                  className={`flex-shrink-0 text-zinc-400 transition-transform ${
                    expandedIndex === index ? "rotate-180" : ""
                  }`}
                />
              </button>
              {expandedIndex === index && (
                <div className="px-6 py-4 bg-white/2 border-t border-white/5">
                  <p className="text-zinc-300 leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
