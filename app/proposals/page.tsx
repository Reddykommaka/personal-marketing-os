import { Sidebar } from "@/components/layout/sidebar";
import { ProposalList } from "@/components/proposals/proposal-list";
import { getProposals } from "@/lib/data/proposals";
import { getLeads } from "@/lib/data/leads";

export default async function ProposalsPage() {
  const [proposals, leads] = await Promise.all([
    getProposals(),
    getLeads(),
  ]);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <header className="border-b border-[var(--line)] px-4 py-4 md:px-7">
          <h1 className="text-lg font-semibold">Proposals</h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Create, manage and track client proposals.
          </p>
        </header>

        <div className="p-4 md:p-7">
          <ProposalList
            initialProposals={proposals}
            leads={leads}
          />
        </div>
      </main>
    </div>
  );
}
