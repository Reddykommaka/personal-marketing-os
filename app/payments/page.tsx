import { Sidebar } from "@/components/layout/sidebar";
import { PaymentList } from "@/components/payments/payment-list";
import { getPayments } from "@/lib/data/payments";
import { getClients } from "@/lib/data/clients";
import { getClientProjects } from "@/lib/data/projects";

export default async function PaymentsPage() {
  const [payments, clients] = await Promise.all([
    getPayments(),
    getClients(),
  ]);

  const projectResults = await Promise.all(
    clients.map((client) => getClientProjects(client.id)),
  );

  const projects = projectResults.flat();

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <header className="border-b border-[var(--line)] px-4 py-4 md:px-7">
          <h1 className="text-lg font-semibold">Payments</h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Track revenue collected from clients and projects.
          </p>
        </header>

        <div className="p-4 md:p-7">
          <PaymentList
            initialPayments={payments}
            clients={clients.map((client) => ({
              id: client.id,
              name: client.name,
            }))}
            projects={projects.map((project) => ({
              id: project.id,
              name: project.name,
              client_id: project.client_id,
            }))}
          />
        </div>
      </main>
    </div>
  );
}
