import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Sidebar } from "@/components/layout/sidebar";
import { LeadIntelligence } from "@/components/leads/lead-intelligence";
import { LeadOutreach } from "@/components/leads/lead-outreach";
import { LeadFollowup } from "@/components/leads/lead-followup";
import { LeadResponse } from "@/components/leads/lead-response";
import { LeadOpportunity } from "@/components/leads/lead-opportunity";
import { LeadRequirements } from "@/components/leads/lead-requirements";
import { LeadActivityTimeline } from "@/components/leads/lead-activity-timeline";
import { getLeadById } from "@/lib/data/leads";
import { getLeadIntelligence } from "@/lib/data/lead-intelligence";
import { getLeadOutreach } from "@/lib/data/lead-outreach";
import { getLeadFollowup } from "@/lib/data/lead-followups";
import { getLeadActivities } from "@/lib/data/activities";
import { getLeadOpportunities } from "@/lib/data/opportunities";
import { getLeadRequirements } from "@/lib/data/requirements";

type LeadDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function LeadDetailPage({
  params,
}: LeadDetailPageProps) {
  const { id } = await params;

  const lead = await getLeadById(id);

  if (!lead) {
    notFound();
  }

  const [
    intelligence,
    outreachDrafts,
    followup,
    activities,
    opportunities,
    requirements,
  ] = await Promise.all([
    getLeadIntelligence(id),
    getLeadOutreach(id),
    getLeadFollowup(id),
    getLeadActivities(id),
    getLeadOpportunities(id),
    getLeadRequirements(id),
  ]);

  const recommendedChannel =
    outreachDrafts.find(
      (draft) =>
        draft.message_type === "INITIAL_OUTREACH" &&
        draft.channel !== "FOLLOW_UP",
    )?.channel ?? null;

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <header className="flex min-h-16 items-center border-b border-[var(--line)] px-4 py-3 md:px-7">
          <div className="min-w-0">
            <Link
              href="/leads"
              className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Leads
            </Link>

            <h1 className="mt-2 truncate text-base font-semibold md:text-lg">
              {lead.company_name || lead.name}
            </h1>

            <p className="text-xs text-[var(--muted)]">
              Lead Intelligence
            </p>
          </div>
        </header>

        <div className="space-y-6 p-4 md:p-7">
          <section className="rounded-2xl border border-[var(--line)] p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">
                  {lead.name}
                </h2>

                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--muted)]">
                  {lead.company_name ? <span>{lead.company_name}</span> : null}
                  {lead.industry ? <span>{lead.industry}</span> : null}
                  {lead.location ? <span>{lead.location}</span> : null}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-full border border-[var(--line)] px-3 py-1.5">
                  {lead.status}
                </span>

                <span className="rounded-full border border-[var(--line)] px-3 py-1.5">
                  {lead.priority}
                </span>

                <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-violet-300">
                  {lead.opportunity_temperature}
                </span>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg bg-black/5 p-3 dark:bg-white/5">
                <div className="text-xs text-[var(--muted)]">Email</div>
                <div className="mt-1 truncate text-sm">
                  {lead.email || "—"}
                </div>
              </div>

              <div className="rounded-lg bg-black/5 p-3 dark:bg-white/5">
                <div className="text-xs text-[var(--muted)]">Phone</div>
                <div className="mt-1 text-sm">
                  {lead.phone || "—"}
                </div>
              </div>

              <div className="rounded-lg bg-black/5 p-3 dark:bg-white/5">
                <div className="text-xs text-[var(--muted)]">Website</div>
                <div className="mt-1 truncate text-sm">
                  {lead.website || "—"}
                </div>
              </div>

              <div className="rounded-lg bg-black/5 p-3 dark:bg-white/5">
                <div className="text-xs text-[var(--muted)]">Lead Score</div>
                <div className="mt-1 text-sm font-semibold">
                  {lead.lead_score}
                </div>
              </div>
            </div>
          </section>

          <LeadIntelligence
            lead={lead}
            intelligence={intelligence}
          />

          <LeadOutreach
            lead={lead}
            initialDrafts={outreachDrafts}
            recommendedChannel={recommendedChannel}
          />

          <LeadResponse leadId={id} />

          <LeadOpportunity
            leadId={id}
            initialOpportunities={opportunities}
          />

          <LeadRequirements
            leadId={id}
            initialRequirements={requirements}
          />

          <LeadFollowup followup={followup} />

          <LeadActivityTimeline activities={activities} />
        </div>
      </main>
    </div>
  );
}
