import { Sidebar } from "@/components/layout/sidebar";
import { OutreachWorkspace } from "@/components/outreach/outreach-workspace";
import {
  getOutreachLeads,
  getOutreachMessages,
} from "@/lib/data/outreach";

export default async function OutreachPage() {
  const [messages, leads] = await Promise.all([
    getOutreachMessages(),
    getOutreachLeads(),
  ]);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <header className="border-b border-[var(--line)] px-4 py-4 md:px-7">
          <h1 className="text-lg font-semibold">Outreach</h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Manage personalized email and WhatsApp outreach from one workspace.
          </p>
        </header>

        <div className="p-4 md:p-7">
          <OutreachWorkspace
            initialMessages={messages}
            leads={leads.map((lead) => ({
              id: lead.id,
              name: lead.name,
              company_name: lead.company_name,
              email: lead.email,
              phone: lead.phone,
            }))}
          />
        </div>
      </main>
    </div>
  );
}
