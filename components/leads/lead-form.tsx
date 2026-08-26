"use client";

import { useState } from "react";
import type { Database, LeadPriority, OpportunityTemperature } from "@/lib/supabase/database.types";
import { calculateLeadScore, calculateOpportunityScore } from "@/lib/scoring/lead-score";
import { validateLeadInput } from "@/lib/scoring/lead-validation";

type LeadInsert = Database["public"]["Tables"]["leads"]["Insert"];

type LeadFormValues = {
  name: string;
  company_name: string;
  website: string;
  email: string;
  phone: string;
  location: string;
  industry: string;
  business_type: string;
  services_potentially_needed: string[];
  notes: string;
  priority: LeadPriority;
  opportunity_temperature: OpportunityTemperature;
  source_id: string;
};

const initialValues: LeadFormValues = {
  name: "",
  company_name: "",
  website: "",
  email: "",
  phone: "",
  location: "",
  industry: "",
  business_type: "",
  services_potentially_needed: [],
  notes: "",
  priority: "MEDIUM",
  opportunity_temperature: "NURTURE",
  source_id: "",
};

const serviceOptions = [
  "Website",
  "AI Automation",
  "Digital Marketing",
  "SEO",
  "Social Media",
  "Content",
  "AI Development",
  "App Development",
  "Branding",
  "Consulting",
];

type LeadSource = {
  id: string;
  name: string;
  description: string | null;
};

type LeadFormProps = {
  sources: LeadSource[];
  onSubmit: (input: Omit<LeadInsert, "owner_id">) => Promise<void>;
  onCancel?: () => void;
};

export function LeadForm({ sources, onSubmit, onCancel }: LeadFormProps) {
  const [values, setValues] = useState<LeadFormValues>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  function updateField<K extends keyof LeadFormValues>(
    field: K,
    value: LeadFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
    setSubmitError("");
  }

  function toggleService(service: string) {
    const selected = values.services_potentially_needed.includes(service);

    updateField(
      "services_potentially_needed",
      selected
        ? values.services_potentially_needed.filter((item) => item !== service)
        : [...values.services_potentially_needed, service],
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validateLeadInput(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      const scoringInput = {
        ...values,
        company_name: values.company_name || null,
        website: values.website || null,
        email: values.email || null,
        phone: values.phone || null,
        location: values.location || null,
        industry: values.industry || null,
        business_type: values.business_type || null,
        notes: values.notes || null,
        lead_source_available: false,
        engagement_signal: false,
        opportunity_signal: false,
      };

      await onSubmit({
        name: values.name.trim(),
        company_name: values.company_name.trim() || null,
        website: values.website.trim() || null,
        email: values.email.trim() || null,
        phone: values.phone.trim() || null,
        location: values.location.trim() || null,
        industry: values.industry.trim() || null,
        business_type: values.business_type.trim() || null,
        source_id: values.source_id || null,
        services_potentially_needed: values.services_potentially_needed,
        notes: values.notes.trim() || null,
        status: "NEW",
        priority: values.priority,
        lead_score: calculateLeadScore(scoringInput),
        opportunity_score: calculateOpportunityScore(scoringInput),
        opportunity_temperature: values.opportunity_temperature,
      });

      setValues(initialValues);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Failed to create lead.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none transition focus:border-violet-500";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {submitError ? (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {submitError}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1.5">
          <span className="text-xs font-medium">Name *</span>
          <input
            className={inputClass}
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            placeholder="John Smith"
          />
          {errors.name ? (
            <span className="text-xs text-red-400">{errors.name}</span>
          ) : null}
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-medium">Company</span>
          <input
            className={inputClass}
            value={values.company_name}
            onChange={(event) =>
              updateField("company_name", event.target.value)
            }
            placeholder="Acme Technologies"
          />
          {errors.company_name ? (
            <span className="text-xs text-red-400">
              {errors.company_name}
            </span>
          ) : null}
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-medium">Email</span>
          <input
            type="email"
            className={inputClass}
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            placeholder="john@example.com"
          />
          {errors.email ? (
            <span className="text-xs text-red-400">{errors.email}</span>
          ) : null}
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-medium">Phone</span>
          <input
            type="tel"
            className={inputClass}
            value={values.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            placeholder="+91 98765 43210"
          />
          {errors.phone ? (
            <span className="text-xs text-red-400">{errors.phone}</span>
          ) : null}
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-medium">Website</span>
          <input
            type="url"
            className={inputClass}
            value={values.website}
            onChange={(event) => updateField("website", event.target.value)}
            placeholder="example.com"
          />
          {errors.website ? (
            <span className="text-xs text-red-400">{errors.website}</span>
          ) : null}
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-medium">Location</span>
          <input
            className={inputClass}
            value={values.location}
            onChange={(event) => updateField("location", event.target.value)}
            placeholder="Hyderabad, India"
          />
          {errors.location ? (
            <span className="text-xs text-red-400">{errors.location}</span>
          ) : null}
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-medium">Industry</span>
          <input
            className={inputClass}
            value={values.industry}
            onChange={(event) => updateField("industry", event.target.value)}
            placeholder="Technology"
          />
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-medium">Business Type</span>
          <input
            className={inputClass}
            value={values.business_type}
            onChange={(event) =>
              updateField("business_type", event.target.value)
            }
            placeholder="SaaS"
          />
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-medium">Lead source</span>
        <select
          className={inputClass}
          value={values.source_id}
          onChange={(event) => updateField("source_id", event.target.value)}
        >
          <option value="">Select a source</option>
          {sources.map((source) => (
            <option key={source.id} value={source.id}>
              {source.name}
            </option>
          ))}
        </select>
      </label>

      <div className="space-y-2">
        <span className="text-xs font-medium">Services potentially needed</span>
        <div className="flex flex-wrap gap-2">
          {serviceOptions.map((service) => {
            const selected =
              values.services_potentially_needed.includes(service);

            return (
              <button
                key={service}
                type="button"
                onClick={() => toggleService(service)}
                className={`rounded-full border px-3 py-1.5 text-xs transition ${
                  selected
                    ? "border-violet-500 bg-violet-500/15 text-violet-300"
                    : "border-[var(--line)] text-[var(--muted)] hover:bg-black/5 dark:hover:bg-white/5"
                }`}
              >
                {service}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1.5">
          <span className="text-xs font-medium">Priority</span>
          <select
            className={inputClass}
            value={values.priority}
            onChange={(event) =>
              updateField("priority", event.target.value as LeadPriority)
            }
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-medium">Opportunity temperature</span>
          <select
            className={inputClass}
            value={values.opportunity_temperature}
            onChange={(event) =>
              updateField(
                "opportunity_temperature",
                event.target.value as OpportunityTemperature,
              )
            }
          >
            <option value="HOT">Hot</option>
            <option value="WARM">Warm</option>
            <option value="NURTURE">Nurture</option>
            <option value="LOW">Low</option>
          </select>
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-medium">Notes</span>
        <textarea
          className={`${inputClass} min-h-28 resize-y`}
          value={values.notes}
          onChange={(event) => updateField("notes", event.target.value)}
          placeholder="Add context about this prospect..."
        />
      </label>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-lg border border-[var(--line)] px-4 py-2.5 text-sm font-medium"
          >
            Cancel
          </button>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Creating..." : "Create Lead"}
        </button>
      </div>
    </form>
  );
}
