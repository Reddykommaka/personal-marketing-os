import { Sidebar } from "@/components/layout/sidebar";
import { AutomationWorkspace } from "@/components/automations/automation-workspace";
import { getWorkflows } from "@/lib/data/workflows";

export default async function AutomationsPage() {
  const workflows = await getWorkflows();

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <header className="border-b border-[var(--line)] px-4 py-4 md:px-7">
          <h1 className="text-lg font-semibold">Automations</h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Automate repetitive marketing and business workflows.
          </p>
        </header>

        <div className="p-4 md:p-7">
          <AutomationWorkspace
            initialWorkflows={workflows}
          />
        </div>
      </main>
    </div>
  );
}
