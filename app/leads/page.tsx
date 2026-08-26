import Link from "next/link";
import { getLeadSources, getLeads } from "@/lib/data/leads";
import { LeadsWorkspace } from "@/components/leads/leads-workspace";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sidebar } from "@/components/layout/sidebar";

export default async function LeadsPage() {
  const [leads, sources] = await Promise.all([getLeads(), getLeadSources()]);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <header className="flex h-16 items-center border-b border-[var(--line)] px-4 md:px-7">
          <div>
            <h1 className="text-base font-semibold md:text-lg">Leads</h1>
            <p className="text-xs text-[var(--muted)]">
              Manage and qualify your prospects.
            </p>
          </div>
        </header>

        <div className="space-y-5 p-4 md:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                Lead Workspace
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {leads.length} total leads
              </p>
            </div>

            <LeadsWorkspace leads={leads} sources={sources} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All Leads</CardTitle>
            </CardHeader>

            <CardContent>
              {leads.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[var(--line)] p-10 text-center">
                  <p className="text-sm font-medium">No leads yet</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Leads added to Supabase will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {leads.map((lead) => (
                    <Link
                      key={lead.id}
                      href={`/leads/${lead.id}`}
                      className="grid gap-3 rounded-lg border border-[var(--line)] p-4 transition hover:border-violet-500/40 hover:bg-black/5 dark:hover:bg-white/5 md:grid-cols-[1.4fr_1fr_0.8fr_0.7fr_0.7fr]"
                    >
                      <div>
                        <div className="font-medium">{lead.name}</div>
                        <div className="text-xs text-[var(--muted)]">
                          {lead.company_name ?? "No company"}
                        </div>
                      </div>

                      <div className="text-sm">
                        <div>{lead.email ?? "—"}</div>
                        <div className="text-xs text-[var(--muted)]">
                          {lead.phone ?? "No phone"}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs text-[var(--muted)]">
                          Status
                        </div>
                        <div className="text-sm font-medium">
                          {lead.status}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs text-[var(--muted)]">
                          Priority
                        </div>
                        <div className="text-sm font-medium">
                          {lead.priority}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs text-[var(--muted)]">
                          Score
                        </div>
                        <div className="text-sm font-semibold">
                          {lead.lead_score}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
