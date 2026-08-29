import { createClient } from "@/lib/supabase/server";
import { createActivity } from "@/lib/data/activities";
import type { Database } from "@/lib/supabase/database.types";

type ClientInsert =
  Database["public"]["Tables"]["clients"]["Insert"];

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

export async function getLeadClient(leadId: string) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("lead_id", leadId)
    .eq("owner_id", user.id)
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load client: ${error.message}`);
  }

  return data;
}

export async function convertLeadToClient(leadId: string) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: lead, error: leadError } = await supabase
    .from("leads")
    .select("id, name, company_name, email, phone, company_id")
    .eq("id", leadId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (leadError) {
    throw new Error(`Failed to verify lead: ${leadError.message}`);
  }

  if (!lead) {
    throw new Error("Lead not found.");
  }

  const { data: existing, error: existingError } = await supabase
    .from("clients")
    .select("*")
    .eq("lead_id", lead.id)
    .eq("owner_id", user.id)
    .limit(1)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Failed to check existing client: ${existingError.message}`,
    );
  }

  if (existing) {
    return {
      client: existing,
      created: false,
    };
  }

  const insert: ClientInsert = {
    owner_id: user.id,
    lead_id: lead.id,
    company_id: lead.company_id,
    name: lead.company_name || lead.name,
    email: lead.email,
    phone: lead.phone,
    status: "ACTIVE",
    notes: null,
  };

  const { data: client, error: clientError } = await supabase
    .from("clients")
    .insert(insert)
    .select()
    .single();

  if (clientError) {
    throw new Error(`Failed to create client: ${clientError.message}`);
  }

  const { error: leadUpdateError } = await supabase
    .from("leads")
    .update({
      status: "WON",
    })
    .eq("id", lead.id)
    .eq("owner_id", user.id);

  if (leadUpdateError) {
    throw new Error(
      `Client created, but lead status update failed: ${leadUpdateError.message}`,
    );
  }

  const { error: requirementsError } = await supabase
    .from("requirements")
    .update({
      client_id: client.id,
    })
    .eq("lead_id", lead.id)
    .eq("owner_id", user.id);

  if (requirementsError) {
    throw new Error(
      `Client created, but requirements linking failed: ${requirementsError.message}`,
    );
  }

  await createActivity({
    lead_id: lead.id,
    opportunity_id: null,
    type: "CLIENT_CREATED",
    title: "Lead converted to client",
    description: `${client.name} was converted into an active client.`,
    metadata: {
      client_id: client.id,
    },
  });

  return {
    client,
    created: true,
  };
}

type ClientUpdate =
  Database["public"]["Tables"]["clients"]["Update"];

export async function getClients() {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load clients: ${error.message}`);
  }

  return data;
}

export async function getClientStats() {
  const clients = await getClients();

  return {
    total: clients.length,
    active: clients.filter((client) => client.status === "ACTIVE").length,
    inactive: clients.filter((client) => client.status === "INACTIVE").length,
    archived: clients.filter((client) => client.status === "ARCHIVED").length,
  };
}

export async function getClientById(id: string) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load client: ${error.message}`);
  }

  return data;
}

export async function updateClient(
  clientId: string,
  input: Pick<ClientUpdate, "name" | "email" | "phone" | "status" | "notes">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: existing, error: existingError } = await supabase
    .from("clients")
    .select("*")
    .eq("id", clientId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Failed to load client: ${existingError.message}`,
    );
  }

  if (!existing) {
    throw new Error("Client not found.");
  }

  const { data: client, error } = await supabase
    .from("clients")
    .update({
      ...input,
      name: input.name?.trim() || existing.name,
      email: input.email?.trim() || null,
      phone: input.phone?.trim() || null,
      notes: input.notes?.trim() || null,
    })
    .eq("id", clientId)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update client: ${error.message}`);
  }

  await createActivity({
    lead_id: client.lead_id,
    opportunity_id: null,
    type: "CLIENT_UPDATED",
    title: "Client updated",
    description: `${client.name} client information was updated.`,
    metadata: {
      client_id: client.id,
      changes: input,
    },
  });

  return client;
}
