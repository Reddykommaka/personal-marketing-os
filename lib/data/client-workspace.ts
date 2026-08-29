import { createClient } from "@/lib/supabase/server";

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

export async function getClientWorkspace(clientId: string) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: client, error: clientError } = await supabase
    .from("clients")
    .select("*")
    .eq("id", clientId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (clientError) {
    throw new Error(`Failed to load client: ${clientError.message}`);
  }

  if (!client) {
    return null;
  }

  const [
    requirementsResult,
    projectsResult,
    paymentsResult,
    activitiesResult,
  ] = await Promise.all([
    supabase
      .from("requirements")
      .select("*")
      .eq("client_id", client.id)
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("projects")
      .select("*")
      .eq("client_id", client.id)
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("payments")
      .select("*")
      .eq("client_id", client.id)
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false }),

    client.lead_id
      ? supabase
          .from("activities")
          .select("*")
          .eq("owner_id", user.id)
          .eq("lead_id", client.lead_id)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (requirementsResult.error) {
    throw new Error(
      `Failed to load client requirements: ${requirementsResult.error.message}`,
    );
  }

  if (projectsResult.error) {
    throw new Error(
      `Failed to load client projects: ${projectsResult.error.message}`,
    );
  }

  if (paymentsResult.error) {
    throw new Error(
      `Failed to load client payments: ${paymentsResult.error.message}`,
    );
  }

  if (activitiesResult.error) {
    throw new Error(
      `Failed to load client activities: ${activitiesResult.error.message}`,
    );
  }

  let proposals: Awaited<
    ReturnType<typeof getClientProposals>
  > = [];

  if (client.lead_id) {
    proposals = await getClientProposals(client.lead_id, user.id);
  }

  return {
    client,
    requirements: requirementsResult.data ?? [],
    projects: projectsResult.data ?? [],
    proposals,
    payments: paymentsResult.data ?? [],
    activities: activitiesResult.data ?? [],
  };
}

async function getClientProposals(leadId: string, ownerId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("proposals")
    .select("*")
    .eq("lead_id", leadId)
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(
      `Failed to load client proposals: ${error.message}`,
    );
  }

  return data ?? [];
}
