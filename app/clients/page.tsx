import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, CheckCircle2, Users } from "lucide-react";
import { Sidebar } from "@/components/layout/sidebar";
import { getClientStats, getClients } from "@/lib/data/clients";

function statusClass(status: string) {
  switch (status) {
    case "ACTIVE":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    case "INACTIVE":
      return "border-amber-500/30 bg-amber-500/10 text-amber-300";
    case "ARCHIVED":
      return "border-red-500/30 bg-red-500/10 text-red-300";
    default:
      return "border-[var(--line)] text-[var(--muted)]";
  }
}

export default async function ClientsPage() {
  const [clients, stats] = await Promise.all([
    getClients(),
    getClientStats(),
  ]);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <header className="flex min-h-16 items-center border-b border-[var(--line)] px-4 py-3 md:px-7">
          <div>
            <h1 className="text-lg font-semibold">Clients</h1>
            <p className="text-xs text-[var(--muted)]">
              Manage active client relationships and delivery.
            </p>
          </div>
        </header>

        <div className="space-y-6 p-4 md:p-7">
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[var(--line)] p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                <Users className="h-4 w-4" />
                Total Clients
              </div>
              <div className="mt-2 text-2xl font-semibold">
                {stats.total}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Active
              </div>
              <div className="mt-2 text-2xl font-semibold">
                {stats.active}
              </div>
            </div>

            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
              <div className="text-xs text-[var(--muted)]">Inactive</div>
              <div className="mt-2 text-2xl font-semibold">
                {stats.inactive}
              </div>
            </div>

            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
              <div className="text-xs text-[var(--muted)]">Archived</div>
              <div className="mt-2 text-2xl font-semibold">
                {stats.archived}
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[var(--line)]">
            <div className="border-b border-[var(--line)] p-5">
              <div className="flex items-center gap-2">
                <BriefcaseBusiness className="h-4 w-4 text-violet-400" />
                <h2 className="font-medium">Client Workspace</h2>
              </div>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Clients converted from your sales pipeline.
              </p>
            </div>

            {clients.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-medium">No clients yet</p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Win an opportunity and convert the lead to create your first
                  client.
                </p>
                <Link
                  href="/leads"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500"
                >
                  View Leads
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[var(--line)]">
                {clients.map((client) => (
                  <Link
                    key={client.id}
                    href={`/clients/${client.id}`}
                    className="flex flex-col gap-3 p-5 transition hover:bg-black/5 dark:hover:bg-white/5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">
                        {client.name}
                      </div>

                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
                        {client.email ? <span>{client.email}</span> : null}
                        {client.phone ? <span>{client.phone}</span> : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${statusClass(
                          client.status,
                        )}`}
                      >
                        {client.status}
                      </span>

                      <ArrowRight className="h-4 w-4 text-[var(--muted)]" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
