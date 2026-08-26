"use client";

import { useState, useTransition } from "react";
import {
  Activity,
  Bot,
  BriefcaseBusiness,
  CheckCircle2,
  Globe,
  Megaphone,
  Search,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { analyzeLeadAction } from "@/app/leads/analyze-actions";

type Intelligence = {
  analysis: {
    prospect_summary: string | null;
    business_problems: string[];
    opportunities: string[];
    recommended_services: string[];
    recommended_offer: string | null;
    recommended_outreach_angle: string | null;
    next_action: string | null;
    analyzed_at: string;
  } | null;
  score: {
    website_opportunity: number;
    seo_opportunity: number;
    marketing_opportunity: number;
    automation_opportunity: number;
    business_fit: number;
    potential_value: number;
    total_score: number | null;
    calculated_at: string;
  } | null;
};

type LeadForAnalysis = {
  id: string;
  owner_id: string;
  company_id: string | null;
  contact_id: string | null;
  source_id: string | null;
  name: string;
  company_name: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  industry: string | null;
  business_type: string | null;
  services_potentially_needed: string[];
  notes: string | null;
  status: string;
  priority: string;
  lead_score: number;
  opportunity_score: number;
  opportunity_temperature: string;
  created_at: string;
  last_contacted_at: string | null;
  next_followup_at: string | null;
  updated_at: string;
};

type LeadIntelligenceProps = {
  lead: LeadForAnalysis;
  intelligence: Intelligence;
};

function scoreLabel(score: number | null) {
  if (score === null) return "Not calculated";
  if (score >= 80) return "Excellent";
  if (score >= 65) return "Strong";
  if (score >= 45) return "Moderate";
  return "Low";
}

function scoreClass(score: number | null) {
  if (score === null) {
    return "text-[var(--muted)]";
  }

  if (score >= 80) {
    return "text-emerald-400";
  }

  if (score >= 65) {
    return "text-cyan-400";
  }

  if (score >= 45) {
    return "text-amber-400";
  }

  return "text-rose-400";
}

function ScoreCard({
  label,
  score,
  icon,
}: {
  label: string;
  score: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[var(--line)] p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-[var(--muted)]">{label}</span>
        <span className="text-[var(--muted)]">{icon}</span>
      </div>

      <div className={`mt-3 text-2xl font-semibold ${scoreClass(score)}`}>
        {score}
      </div>

      <div className="mt-1 text-xs text-[var(--muted)]">
        {scoreLabel(score)}
      </div>
    </div>
  );
}

export function LeadIntelligence({
  lead,
  intelligence: initialIntelligence,
}: LeadIntelligenceProps) {
  const [intelligence, setIntelligence] =
    useState(initialIntelligence);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function analyze() {
    setError("");

    startTransition(async () => {
      try {
        const result = await analyzeLeadAction(lead);

        setIntelligence({
          analysis: result.analysis,
          score: result.score,
        });
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to analyze lead.",
        );
      }
    });
  }

  const score = intelligence.score?.total_score ?? null;

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold">Lead Intelligence</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Qualification, opportunity mapping, and next-best action.
          </p>
        </div>

        <button
          type="button"
          onClick={analyze}
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" />
          {isPending ? "Analyzing..." : "Analyze Lead"}
        </button>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      {intelligence.score ? (
        <>
          <div className="rounded-2xl border border-[var(--line)] p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-violet-400" />
                  <span className="text-sm font-medium">
                    Intelligence Score
                  </span>
                </div>

                <div className={`mt-2 text-4xl font-bold ${scoreClass(score)}`}>
                  {score ?? "—"}
                </div>

                <div className="mt-1 text-sm text-[var(--muted)]">
                  {scoreLabel(score)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                <div className="rounded-lg bg-black/5 p-3 dark:bg-white/5">
                  <div className="text-xs text-[var(--muted)]">Lead</div>
                  <div className="mt-1 font-semibold">{lead.lead_score}</div>
                </div>

                <div className="rounded-lg bg-black/5 p-3 dark:bg-white/5">
                  <div className="text-xs text-[var(--muted)]">
                    Opportunity
                  </div>
                  <div className="mt-1 font-semibold">
                    {lead.opportunity_score}
                  </div>
                </div>

                <div className="rounded-lg bg-black/5 p-3 dark:bg-white/5">
                  <div className="text-xs text-[var(--muted)]">
                    Potential
                  </div>
                  <div className="mt-1 font-semibold">
                    {intelligence.score.potential_value}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <ScoreCard
              label="Website Opportunity"
              score={intelligence.score.website_opportunity}
              icon={<Globe className="h-4 w-4" />}
            />

            <ScoreCard
              label="SEO Opportunity"
              score={intelligence.score.seo_opportunity}
              icon={<Search className="h-4 w-4" />}
            />

            <ScoreCard
              label="Marketing Opportunity"
              score={intelligence.score.marketing_opportunity}
              icon={<Megaphone className="h-4 w-4" />}
            />

            <ScoreCard
              label="Automation Opportunity"
              score={intelligence.score.automation_opportunity}
              icon={<Bot className="h-4 w-4" />}
            />

            <ScoreCard
              label="Business Fit"
              score={intelligence.score.business_fit}
              icon={<BriefcaseBusiness className="h-4 w-4" />}
            />

            <ScoreCard
              label="Potential Value"
              score={intelligence.score.potential_value}
              icon={<Zap className="h-4 w-4" />}
            />
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-[var(--line)] p-8 text-center">
          <Activity className="mx-auto h-8 w-8 text-[var(--muted)]" />
          <p className="mt-3 text-sm font-medium">
            Intelligence has not been calculated yet.
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Analyze this lead to generate qualification and opportunity
            insights.
          </p>
        </div>
      )}

      {intelligence.analysis ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-[var(--line)] p-5 lg:col-span-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-400" />
              <h4 className="font-medium">Prospect Summary</h4>
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {intelligence.analysis.prospect_summary}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--line)] p-5">
            <h4 className="font-medium">Business Problems</h4>
            <ul className="mt-3 space-y-2">
              {intelligence.analysis.business_problems.map((item) => (
                <li
                  key={item}
                  className="flex gap-2 text-sm text-[var(--muted)]"
                >
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--line)] p-5">
            <h4 className="font-medium">Opportunities</h4>
            <ul className="mt-3 space-y-2">
              {intelligence.analysis.opportunities.map((item) => (
                <li
                  key={item}
                  className="flex gap-2 text-sm text-[var(--muted)]"
                >
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--line)] p-5">
            <h4 className="font-medium">Recommended Services</h4>
            <div className="mt-3 flex flex-wrap gap-2">
              {intelligence.analysis.recommended_services.map((service) => (
                <span
                  key={service}
                  className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-xs text-violet-300"
                >
                  {service}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--line)] p-5">
            <h4 className="font-medium">Recommended Offer</h4>
            <p className="mt-3 text-sm text-[var(--muted)]">
              {intelligence.analysis.recommended_offer}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--line)] p-5">
            <h4 className="font-medium">Outreach Angle</h4>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {intelligence.analysis.recommended_outreach_angle}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--line)] p-5">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <h4 className="font-medium">Next Best Action</h4>
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {intelligence.analysis.next_action}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
