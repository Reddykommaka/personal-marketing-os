"use client";

import { useState, useTransition } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Save,
} from "lucide-react";
import {
  createRequirementsAction,
  updateRequirementsAction,
} from "@/app/leads/requirements-actions";
import type { Database } from "@/lib/supabase/database.types";

type Requirement =
  Database["public"]["Tables"]["requirements"]["Row"];

type LeadRequirementsProps = {
  leadId: string;
  initialRequirements: Requirement[];
};

function parseList(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatList(value: string[]) {
  return value.join(", ");
}

export function LeadRequirements({
  leadId,
  initialRequirements,
}: LeadRequirementsProps) {
  const [requirements, setRequirements] = useState(
    initialRequirements[0] ?? null,
  );

  const [businessGoal, setBusinessGoal] = useState(
    requirements?.business_goal ?? "",
  );
  const [problem, setProblem] = useState(
    requirements?.problem ?? "",
  );
  const [desiredOutcome, setDesiredOutcome] = useState(
    requirements?.desired_outcome ?? "",
  );
  const [services, setServices] = useState(
    formatList(requirements?.services_required ?? []),
  );
  const [budget, setBudget] = useState(
    requirements?.budget ?? "",
  );
  const [timeline, setTimeline] = useState(
    requirements?.timeline ?? "",
  );
  const [targetAudience, setTargetAudience] = useState(
    requirements?.target_audience ?? "",
  );
  const [competitors, setCompetitors] = useState(
    formatList(requirements?.competitors ?? []),
  );
  const [existingTools, setExistingTools] = useState(
    formatList(requirements?.existing_tools ?? []),
  );
  const [existingWebsite, setExistingWebsite] = useState(
    requirements?.existing_website ?? "",
  );
  const [existingMarketing, setExistingMarketing] = useState(
    requirements?.existing_marketing ?? "",
  );
  const [integrations, setIntegrations] = useState(
    formatList(requirements?.required_integrations ?? []),
  );
  const [technicalRequirements, setTechnicalRequirements] =
    useState(requirements?.technical_requirements ?? "");
  const [contentRequirements, setContentRequirements] =
    useState(requirements?.content_requirements ?? "");
  const [designRequirements, setDesignRequirements] =
    useState(requirements?.design_requirements ?? "");
  const [specialInstructions, setSpecialInstructions] =
    useState(requirements?.special_instructions ?? "");
  const [missingInformation, setMissingInformation] = useState(
    formatList(requirements?.missing_information ?? []),
  );
  const [sourceConversation, setSourceConversation] = useState(
    requirements?.source_conversation ?? "",
  );

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function save() {
    setError("");
    setMessage("");

    startTransition(async () => {
      try {
        const payload = {
          business_goal: businessGoal.trim() || null,
          problem: problem.trim() || null,
          desired_outcome: desiredOutcome.trim() || null,
          services_required: parseList(services),
          budget: budget.trim() || null,
          timeline: timeline.trim() || null,
          target_audience: targetAudience.trim() || null,
          competitors: parseList(competitors),
          existing_tools: parseList(existingTools),
          existing_website: existingWebsite.trim() || null,
          existing_marketing: existingMarketing.trim() || null,
          required_integrations: parseList(integrations),
          technical_requirements:
            technicalRequirements.trim() || null,
          content_requirements:
            contentRequirements.trim() || null,
          design_requirements:
            designRequirements.trim() || null,
          special_instructions:
            specialInstructions.trim() || null,
          missing_information: parseList(missingInformation),
          source_conversation:
            sourceConversation.trim() || null,
          structured_by_ai: false,
        };

        if (requirements) {
          const updated = await updateRequirementsAction(
            requirements.id,
            payload,
          );

          setRequirements(updated);
          setMessage("Requirements updated.");
        } else {
          const result = await createRequirementsAction({
            lead_id: leadId,
            ...payload,
          });

          setRequirements(result.requirements);
          setMessage(
            result.created
              ? "Requirements captured."
              : "Requirements already exist for this lead.",
          );
        }
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to save requirements.",
        );
      }
    });
  }

  const fieldClass =
    "mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500";

  return (
    <section className="rounded-xl border border-[var(--line)] p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-blue-400" />
            <h3 className="font-medium">Requirements</h3>
          </div>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Capture discovery information before converting the lead.
          </p>
        </div>

        {requirements ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] text-emerald-300">
            <CheckCircle2 className="h-3 w-3" />
            Captured
          </span>
        ) : null}
      </div>

      <div className="mt-5 grid gap-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Business goal
            </label>
            <textarea
              rows={3}
              value={businessGoal}
              onChange={(e) => setBusinessGoal(e.target.value)}
              disabled={isPending}
              placeholder="What does the client want to achieve?"
              className={fieldClass}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Problem
            </label>
            <textarea
              rows={3}
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              disabled={isPending}
              placeholder="What problem are they trying to solve?"
              className={fieldClass}
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-[var(--muted)]">
            Desired outcome
          </label>
          <textarea
            rows={3}
            value={desiredOutcome}
            onChange={(e) => setDesiredOutcome(e.target.value)}
            disabled={isPending}
            placeholder="What should success look like?"
            className={fieldClass}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Services required
            </label>
            <input
              value={services}
              onChange={(e) => setServices(e.target.value)}
              disabled={isPending}
              placeholder="Website, SEO, automation"
              className={fieldClass}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Budget
            </label>
            <input
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              disabled={isPending}
              placeholder="₹50,000 - ₹1,00,000"
              className={fieldClass}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Timeline
            </label>
            <input
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              disabled={isPending}
              placeholder="4-6 weeks"
              className={fieldClass}
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-[var(--muted)]">
            Target audience
          </label>
          <input
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            disabled={isPending}
            placeholder="Who is the product or service for?"
            className={fieldClass}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Competitors
            </label>
            <input
              value={competitors}
              onChange={(e) => setCompetitors(e.target.value)}
              disabled={isPending}
              placeholder="Competitor A, Competitor B"
              className={fieldClass}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Existing tools
            </label>
            <input
              value={existingTools}
              onChange={(e) => setExistingTools(e.target.value)}
              disabled={isPending}
              placeholder="Shopify, HubSpot, WhatsApp"
              className={fieldClass}
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Existing website
            </label>
            <input
              value={existingWebsite}
              onChange={(e) => setExistingWebsite(e.target.value)}
              disabled={isPending}
              placeholder="https://example.com"
              className={fieldClass}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Existing marketing
            </label>
            <textarea
              rows={2}
              value={existingMarketing}
              onChange={(e) => setExistingMarketing(e.target.value)}
              disabled={isPending}
              placeholder="Current marketing channels and campaigns"
              className={fieldClass}
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-[var(--muted)]">
            Required integrations
          </label>
          <input
            value={integrations}
            onChange={(e) => setIntegrations(e.target.value)}
            disabled={isPending}
            placeholder="Razorpay, Supabase, Google Analytics"
            className={fieldClass}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Technical requirements
            </label>
            <textarea
              rows={3}
              value={technicalRequirements}
              onChange={(e) => setTechnicalRequirements(e.target.value)}
              disabled={isPending}
              className={fieldClass}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Content requirements
            </label>
            <textarea
              rows={3}
              value={contentRequirements}
              onChange={(e) => setContentRequirements(e.target.value)}
              disabled={isPending}
              className={fieldClass}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Design requirements
            </label>
            <textarea
              rows={3}
              value={designRequirements}
              onChange={(e) => setDesignRequirements(e.target.value)}
              disabled={isPending}
              className={fieldClass}
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-[var(--muted)]">
            Special instructions
          </label>
          <textarea
            rows={3}
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions(e.target.value)}
            disabled={isPending}
            className={fieldClass}
          />
        </div>

        <div>
          <label className="text-xs font-medium text-[var(--muted)]">
            Missing information
          </label>
          <input
            value={missingInformation}
            onChange={(e) => setMissingInformation(e.target.value)}
            disabled={isPending}
            placeholder="Budget confirmation, decision maker, launch date"
            className={fieldClass}
          />
        </div>

        <div>
          <label className="text-xs font-medium text-[var(--muted)]">
            Discovery notes / source conversation
          </label>
          <textarea
            rows={4}
            value={sourceConversation}
            onChange={(e) => setSourceConversation(e.target.value)}
            disabled={isPending}
            placeholder="Paste discovery call notes or conversation context..."
            className={fieldClass}
          />
        </div>

        {error ? (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        ) : null}

        {message ? (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
            {message}
          </div>
        ) : null}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={save}
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {isPending
              ? "Saving..."
              : requirements
                ? "Save Requirements"
                : "Capture Requirements"}
          </button>
        </div>
      </div>
    </section>
  );
}
