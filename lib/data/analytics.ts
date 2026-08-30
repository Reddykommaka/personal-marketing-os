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

export async function getAnalytics() {
  const { supabase, user } = await getAuthenticatedUser();

  const [
    leadsResult,
    opportunitiesResult,
    proposalsResult,
    paymentsResult,
    projectsResult,
    contentResult,
    messagesResult,
    activitiesResult,
    workflowRunsResult,
  ] = await Promise.all([
    supabase
      .from("leads")
      .select("id, status, created_at")
      .eq("owner_id", user.id),

    supabase
      .from("opportunities")
      .select("id, status, stage, value, probability, created_at")
      .eq("owner_id", user.id),

    supabase
      .from("proposals")
      .select("id, status, pricing, created_at")
      .eq("owner_id", user.id),

    supabase
      .from("payments")
      .select("id, amount, status, created_at")
      .eq("owner_id", user.id),

    supabase
      .from("projects")
      .select("id, status, created_at, updated_at")
      .eq("owner_id", user.id),

    supabase
      .from("content_items")
      .select("id, status, content_type, channel, created_at, published_at")
      .eq("owner_id", user.id),

    supabase
      .from("messages")
      .select("id, channel, message_type, approved, sent_at, created_at")
      .eq("owner_id", user.id),

    supabase
      .from("activities")
      .select(
        "id, lead_id, opportunity_id, type, title, description, metadata, created_at",
      )
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),

    supabase
      .from("workflow_runs")
      .select("id, workflow_id, status, started_at, completed_at, created_at")
      .eq("owner_id", user.id),
  ]);

  const results = [
    leadsResult,
    opportunitiesResult,
    proposalsResult,
    paymentsResult,
    projectsResult,
    contentResult,
    messagesResult,
    activitiesResult,
    workflowRunsResult,
  ];

  const failed = results.find((result) => result.error);

  if (failed?.error) {
    throw new Error(`Failed to load analytics: ${failed.error.message}`);
  }

  const leads = leadsResult.data ?? [];
  const opportunities = opportunitiesResult.data ?? [];
  const proposals = proposalsResult.data ?? [];
  const payments = paymentsResult.data ?? [];
  const projects = projectsResult.data ?? [];
  const content = contentResult.data ?? [];
  const messages = messagesResult.data ?? [];
  const activities = activitiesResult.data ?? [];
  const workflowRuns = workflowRunsResult.data ?? [];

  const wonOpportunities = opportunities.filter(
    (item) => item.status === "WON",
  );

  const acceptedProposals = proposals.filter(
    (item) => item.status === "ACCEPTED",
  );

  const successfulPayments = payments.filter(
    (item) =>
      item.status === "PAID" ||
      item.status === "COMPLETED" ||
      item.status === "SUCCESS",
  );

  const pipelineValue = opportunities.reduce(
    (total, item) => total + Number(item.value || 0),
    0,
  );

  const wonValue = wonOpportunities.reduce(
    (total, item) => total + Number(item.value || 0),
    0,
  );

  const proposalValue = proposals.reduce(
    (total, item) => total + Number(item.pricing || 0),
    0,
  );

  const acceptedProposalValue = acceptedProposals.reduce(
    (total, item) => total + Number(item.pricing || 0),
    0,
  );

  const revenue = successfulPayments.reduce(
    (total, item) => total + Number(item.amount || 0),
    0,
  );

  const leadCount = leads.length;
  const wonCount = wonOpportunities.length;

  return {
    overview: {
      leads: leadCount,
      qualifiedLeads: leads.filter(
        (item) => item.status === "QUALIFIED",
      ).length,
      opportunities: opportunities.length,
      pipelineValue,
      wonValue,
      revenue,
      conversionRate:
        leadCount > 0
          ? Number(((wonCount / leadCount) * 100).toFixed(1))
          : 0,
    },

    funnel: {
      leads: leadCount,
      qualified: leads.filter(
        (item) => item.status === "QUALIFIED",
      ).length,
      opportunities: opportunities.length,
      proposals: proposals.length,
      accepted: acceptedProposals.length,
      won: wonCount,
    },
    revenue: {
      total: revenue,
      pipelineValue,
      proposalValue,
      acceptedProposalValue,
      wonValue,
      payments: successfulPayments.length,
    },

    marketing: {
      content: content.length,
      publishedContent: content.filter(
        (item) => item.status === "PUBLISHED",
      ).length,
      outreach: messages.length,
      approvedOutreach: messages.filter((item) => item.approved).length,
      sentOutreach: messages.filter((item) => item.sent_at).length,
    },

    operations: {
      projects: projects.length,
      activeProjects: projects.length,
      workflowRuns: workflowRuns.length,
      successfulWorkflowRuns: workflowRuns.filter(
        (item) => item.status !== "FAILED" && item.status !== "CANCELLED",
      ).length,
      activities: activities.length,
    },

    recentActivity: activities,

    distributions: {
      leadsByStatus: Object.entries(
        leads.reduce<Record<string, number>>((acc, item) => {
          acc[item.status] = (acc[item.status] ?? 0) + 1;
          return acc;
        }, {}),
      ).map(([status, count]) => ({ status, count })),

      contentByChannel: Object.entries(
        content.reduce<Record<string, number>>((acc, item) => {
          const channel = item.channel || "Unassigned";
          acc[channel] = (acc[channel] ?? 0) + 1;
          return acc;
        }, {}),
      ).map(([channel, count]) => ({ channel, count })),
    },
  };
}
