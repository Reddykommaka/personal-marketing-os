import { createClient } from "@/lib/supabase/server";
import { createActivity } from "@/lib/data/activities";
import type { Database } from "@/lib/supabase/database.types";

type PaymentInsert =
  Database["public"]["Tables"]["payments"]["Insert"];

type PaymentUpdate =
  Database["public"]["Tables"]["payments"]["Update"];

async function getAuthenticatedUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in.");
  }

  return { supabase, user };
}

async function verifyClient(
  supabase: Awaited<ReturnType<typeof createClient>>,
  clientId: string,
  ownerId: string,
) {
  const { data: client, error } = await supabase
    .from("clients")
    .select("id, name")
    .eq("id", clientId)
    .eq("owner_id", ownerId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to verify client: ${error.message}`);
  }

  if (!client) {
    throw new Error("Client not found.");
  }

  return client;
}

async function verifyProject(
  supabase: Awaited<ReturnType<typeof createClient>>,
  projectId: string,
  clientId: string | null,
  ownerId: string,
) {
  const { data: project, error } = await supabase
    .from("projects")
    .select("id, name, client_id")
    .eq("id", projectId)
    .eq("owner_id", ownerId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to verify project: ${error.message}`);
  }

  if (!project) {
    throw new Error("Project not found.");
  }

  if (clientId && project.client_id !== clientId) {
    throw new Error("Project does not belong to the selected client.");
  }

  return project;
}

export async function getPayments() {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("payments")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load payments: ${error.message}`);
  }

  return data;
}

export async function getPaymentById(paymentId: string) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("payments")
    .select("*")
    .eq("id", paymentId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load payment: ${error.message}`);
  }

  return data;
}

export async function createPayment(
  input: Omit<PaymentInsert, "owner_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  if (input.amount <= 0) {
    throw new Error("Payment amount must be greater than zero.");
  }

  let client = null;

  if (input.client_id) {
    client = await verifyClient(
      supabase,
      input.client_id,
      user.id,
    );
  }

  if (input.project_id) {
    await verifyProject(
      supabase,
      input.project_id,
      input.client_id ?? null,
      user.id,
    );
  }

  const { data: payment, error } = await supabase
    .from("payments")
    .insert({
      ...input,
      owner_id: user.id,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create payment: ${error.message}`);
  }

  await createActivity({
    lead_id: null,
    opportunity_id: null,
    type: "PAYMENT_CREATED",
    title: "Payment recorded",
    description: client
      ? `₹${Number(payment.amount).toLocaleString("en-IN")} payment recorded for ${client.name}.`
      : `₹${Number(payment.amount).toLocaleString("en-IN")} payment recorded.`,
    metadata: {
      payment_id: payment.id,
      client_id: payment.client_id,
      project_id: payment.project_id,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
    },
  });

  return payment;
}

export async function updatePayment(
  paymentId: string,
  input: Omit<PaymentUpdate, "owner_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: existing, error: existingError } = await supabase
    .from("payments")
    .select("*")
    .eq("id", paymentId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Failed to load payment: ${existingError.message}`,
    );
  }

  if (!existing) {
    throw new Error("Payment not found.");
  }

  if (input.amount !== undefined && input.amount <= 0) {
    throw new Error("Payment amount must be greater than zero.");
  }

  const nextClientId =
    input.client_id !== undefined
      ? input.client_id
      : existing.client_id;

  const nextProjectId =
    input.project_id !== undefined
      ? input.project_id
      : existing.project_id;

  let client = null;

  if (nextClientId) {
    client = await verifyClient(
      supabase,
      nextClientId,
      user.id,
    );
  }

  if (nextProjectId) {
    await verifyProject(
      supabase,
      nextProjectId,
      nextClientId ?? null,
      user.id,
    );
  }

  const { data: payment, error } = await supabase
    .from("payments")
    .update(input)
    .eq("id", paymentId)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update payment: ${error.message}`);
  }

  await createActivity({
    lead_id: null,
    opportunity_id: null,
    type: "PAYMENT_UPDATED",
    title: "Payment updated",
    description: `${client?.name ?? "Payment"} record was updated.`,
    metadata: {
      payment_id: payment.id,
      client_id: payment.client_id,
      project_id: payment.project_id,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      previous_status: existing.status,
    },
  });

  return payment;
}

export async function getPaymentStats() {
  const payments = await getPayments();

  const total = payments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0,
  );

  const completed = payments
    .filter((payment) => payment.status.toUpperCase() === "COMPLETED")
    .reduce((sum, payment) => sum + Number(payment.amount), 0);

  const pending = payments
    .filter((payment) => payment.status.toUpperCase() === "PENDING")
    .reduce((sum, payment) => sum + Number(payment.amount), 0);

  const failed = payments
    .filter((payment) => payment.status.toUpperCase() === "FAILED")
    .reduce((sum, payment) => sum + Number(payment.amount), 0);

  return {
    count: payments.length,
    total,
    completed,
    pending,
    failed,
  };
}
