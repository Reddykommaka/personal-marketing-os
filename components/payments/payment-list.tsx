"use client";

import { useState, useTransition } from "react";
import {
  CheckCircle2,
  CreditCard,
  Plus,
  Clock3,
  XCircle,
} from "lucide-react";

import { createPaymentAction } from "@/app/payments/payment-actions";
import type { Database } from "@/lib/supabase/database.types";

type Payment = Database["public"]["Tables"]["payments"]["Row"];

type Client = {
  id: string;
  name: string;
};

type Project = {
  id: string;
  name: string;
  client_id: string | null;
};

type PaymentListProps = {
  initialPayments: Payment[];
  clients: Client[];
  projects: Project[];
};

const statuses = ["PENDING", "COMPLETED", "FAILED", "REFUNDED"] as const;

function statusClass(status: string) {
  switch (status.toUpperCase()) {
    case "COMPLETED":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    case "PENDING":
      return "border-amber-500/30 bg-amber-500/10 text-amber-300";
    case "FAILED":
      return "border-red-500/30 bg-red-500/10 text-red-300";
    case "REFUNDED":
      return "border-blue-500/30 bg-blue-500/10 text-blue-300";
    default:
      return "border-[var(--line)] text-[var(--muted)]";
  }
}

function StatusIcon({ status }: { status: string }) {
  switch (status.toUpperCase()) {
    case "COMPLETED":
      return <CheckCircle2 className="h-3.5 w-3.5" />;
    case "FAILED":
      return <XCircle className="h-3.5 w-3.5" />;
    default:
      return <Clock3 className="h-3.5 w-3.5" />;
  }
}

export function PaymentList({
  initialPayments,
  clients,
  projects,
}: PaymentListProps) {
  const [payments, setPayments] = useState(initialPayments);
  const [showCreate, setShowCreate] = useState(false);

  const [clientId, setClientId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [status, setStatus] =
    useState<(typeof statuses)[number]>("COMPLETED");
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const availableProjects = clientId
    ? projects.filter((project) => project.client_id === clientId)
    : projects;

  function create() {
    setError("");
    setMessage("");

    const numericAmount = Number(amount);

    if (!clientId) {
      setError("Select a client.");
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Enter a valid payment amount.");
      return;
    }

    startTransition(async () => {
      try {
        const payment = await createPaymentAction({
          client_id: clientId,
          project_id: projectId || null,
          amount: numericAmount,
          currency,
          status,
          payment_date: paymentDate || null,
          reference: reference.trim() || null,
          notes: notes.trim() || null,
        });

        setPayments((current) => [payment, ...current]);
        setClientId("");
        setProjectId("");
        setAmount("");
        setCurrency("INR");
        setStatus("COMPLETED");
        setPaymentDate(new Date().toISOString().slice(0, 10));
        setReference("");
        setNotes("");
        setShowCreate(false);
        setMessage("Payment recorded.");
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to record payment.",
        );
      }
    });
  }

  const completedTotal = payments
    .filter((payment) => payment.status.toUpperCase() === "COMPLETED")
    .reduce((sum, payment) => sum + Number(payment.amount), 0);

  const pendingTotal = payments
    .filter((payment) => payment.status.toUpperCase() === "PENDING")
    .reduce((sum, payment) => sum + Number(payment.amount), 0);

  return (
    <section className="rounded-xl border border-[var(--line)]">
      <div className="border-b border-[var(--line)] p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-emerald-400" />
              <h2 className="font-medium">Payments</h2>
            </div>

            <p className="mt-1 text-sm text-[var(--muted)]">
              Track client payments and project revenue.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowCreate((value) => !value);
              setError("");
              setMessage("");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Record Payment
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-[var(--line)] p-3">
            <div className="text-xs text-[var(--muted)]">Payments</div>
            <div className="mt-1 text-xl font-semibold">
              {payments.length}
            </div>
          </div>

          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
            <div className="text-xs text-[var(--muted)]">Completed</div>
            <div className="mt-1 text-xl font-semibold">
              ₹{completedTotal.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
            <div className="text-xs text-[var(--muted)]">Pending</div>
            <div className="mt-1 text-xl font-semibold">
              ₹{pendingTotal.toLocaleString("en-IN")}
            </div>
          </div>
        </div>
      </div>

      {error ? (
        <div className="mx-5 mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      ) : null}

      {message ? (
        <div className="mx-5 mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          {message}
        </div>
      ) : null}

      {showCreate ? (
        <div className="m-5 rounded-xl border border-[var(--line)] p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Client
              </label>
              <select
                value={clientId}
                onChange={(event) => {
                  setClientId(event.target.value);
                  setProjectId("");
                }}
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              >
                <option value="">Select client</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Project
              </label>
              <select
                value={projectId}
                onChange={(event) => setProjectId(event.target.value)}
                disabled={isPending || !clientId}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              >
                <option value="">
                  {clientId ? "No project / general payment" : "Select client first"}
                </option>

                {availableProjects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Amount
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                disabled={isPending}
                placeholder="25000"
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Currency
              </label>
              <select
                value={currency}
                onChange={(event) => setCurrency(event.target.value)}
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              >
                <option value="INR">INR — ₹</option>
                <option value="USD">USD — $</option>
                <option value="EUR">EUR — €</option>
                <option value="GBP">GBP — £</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Status
              </label>
              <select
                value={status}
                onChange={(event) =>
                  setStatus(
                    event.target.value as (typeof statuses)[number],
                  )
                }
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              >
                {statuses.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Payment date
              </label>
              <input
                type="date"
                value={paymentDate}
                onChange={(event) => setPaymentDate(event.target.value)}
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Reference
              </label>
              <input
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                disabled={isPending}
                placeholder="INV-2026-001"
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Notes
              </label>
              <input
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                disabled={isPending}
                placeholder="Advance payment"
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={create}
              disabled={isPending}
              className="rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-60"
            >
              {isPending ? "Recording..." : "Record Payment"}
            </button>
          </div>
        </div>
      ) : null}

      {payments.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-sm font-medium">No payments yet</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Record the first client payment above.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[var(--line)]">
          {payments.map((payment) => {
            const client = clients.find(
              (item) => item.id === payment.client_id,
            );

            const project = projects.find(
              (item) => item.id === payment.project_id,
            );

            return (
              <div
                key={payment.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold">
                    ₹{Number(payment.amount).toLocaleString("en-IN")}{" "}
                    <span className="text-xs font-normal text-[var(--muted)]">
                      {payment.currency}
                    </span>
                  </div>

                  <div className="mt-1 text-xs text-[var(--muted)]">
                    {client?.name ?? "Unknown client"}
                    {project ? ` · ${project.name}` : ""}
                  </div>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-[var(--muted)]">
                    {payment.payment_date ? (
                      <span>
                        {new Date(payment.payment_date).toLocaleDateString(
                          "en-IN",
                        )}
                      </span>
                    ) : null}

                    {payment.reference ? (
                      <span>Ref: {payment.reference}</span>
                    ) : null}
                  </div>
                </div>

                <span
                  className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium ${statusClass(
                    payment.status,
                  )}`}
                >
                  <StatusIcon status={payment.status} />
                  {payment.status}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
